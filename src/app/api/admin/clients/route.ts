import { NextRequest } from 'next/server'
import { z } from 'zod'
import { bad, ok, getAdminSession, parseBody, sameOriginGuard, logActivity } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { errorResponse, createUniqueAccessCode } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

const BodySchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().toLowerCase().email().max(200).optional(),
  phone: z.string().trim().max(30).optional(),
})

export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const clients = await db.client.findMany({
      include: { _count: { select: { events: true } } },
      orderBy: { createdAt: 'desc' },
    })
    return ok({
      clients: clients.map((c) => ({
        id: c.id,
        accessCode: c.accessCode,
        name: c.name,
        email: c.email,
        phone: c.phone,
        eventsCount: c._count.events,
        createdAt: c.createdAt,
      })),
    })
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}

export async function POST(req: NextRequest) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const parsed = await parseBody(req, BodySchema)
    if ('error' in parsed) return parsed.error
    const d = parsed.data

    const accessCode = await createUniqueAccessCode()
    const client = await db.client.create({
      data: {
        accessCode,
        name: d.name,
        email: d.email,
        phone: d.phone,
      },
    })

    await logActivity(session.email ?? 'admin', 'client.create', 'Client', client.id, { name: d.name })
    return ok({ client }, { status: 201 })
  } catch (err) {
    return errorResponse(err, 'Could not create client')
  }
}
