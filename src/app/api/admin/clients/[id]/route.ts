import { NextRequest } from 'next/server'
import { z } from 'zod'
import { bad, ok, getAdminSession, parseBody, sameOriginGuard, logActivity } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { errorResponse } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

const BodySchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  email: z.string().trim().toLowerCase().email().max(200).optional(),
  phone: z.string().trim().max(30).optional(),
  notes: z.string().trim().max(2000).optional(),
})

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const { id } = await params
    const existing = await db.client.findUnique({ where: { id } })
    if (!existing) return bad('Client not found', 404)

    const parsed = await parseBody(req, BodySchema)
    if ('error' in parsed) return parsed.error
    const d = parsed.data

    const client = await db.client.update({
      where: { id },
      data: {
        ...(d.name !== undefined ? { name: d.name } : {}),
        ...(d.email !== undefined ? { email: d.email } : {}),
        ...(d.phone !== undefined ? { phone: d.phone } : {}),
        ...(d.notes !== undefined ? { notes: d.notes } : {}),
      },
    })

    await logActivity(session.email ?? 'admin', 'client.update', 'Client', id, d)
    return ok({ client })
  } catch (err) {
    return errorResponse(err, 'Client update failed')
  }
}
