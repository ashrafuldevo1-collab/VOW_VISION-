import { NextRequest } from 'next/server'
import { z } from 'zod'
import { DOCUMENT_TYPES } from '@/lib/constants'
import { bad, ok, getAdminSession, parseBody, sameOriginGuard, logActivity } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { errorResponse, firstInvalidRef } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

const PostBodySchema = z.object({
  eventId: z.string().trim().min(1).max(64),
  name: z.string().trim().min(1).max(200),
  url: z.string().trim().min(1).max(1000),
  type: z.enum(DOCUMENT_TYPES).optional(),
  isPrivate: z.boolean().optional(),
})

export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const eventId = req.nextUrl.searchParams.get('eventId') || undefined
    const documents = await db.eventDocument.findMany({
      where: eventId ? { eventId } : undefined,
      orderBy: { uploadedAt: 'desc' },
    })
    return ok({ documents })
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}

export async function POST(req: NextRequest) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const parsed = await parseBody(req, PostBodySchema)
    if ('error' in parsed) return parsed.error
    const d = parsed.data

    const invalidRef = await firstInvalidRef({ eventId: d.eventId })
    if (invalidRef) return bad(`Invalid ${invalidRef}: related record not found`, 422)

    const document = await db.eventDocument.create({
      data: {
        eventId: d.eventId,
        name: d.name,
        url: d.url,
        type: d.type ?? 'OTHER',
        isPrivate: d.isPrivate ?? true,
      },
    })

    await logActivity(session.email ?? 'admin', 'document.create', 'EventDocument', document.id, {
      name: d.name,
    })
    return ok({ document }, { status: 201 })
  } catch (err) {
    return errorResponse(err, 'Could not create document')
  }
}
