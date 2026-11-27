import { NextRequest } from 'next/server'
import { z } from 'zod'
import { CONSULTATION_STATUSES } from '@/lib/constants'
import { bad, ok, getAdminSession, parseBody, sameOriginGuard, logActivity } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { errorResponse } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

const BodySchema = z.object({
  status: z.enum(CONSULTATION_STATUSES).optional(),
  adminNotes: z.string().trim().max(2000).optional(),
})

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const { id } = await params
    const existing = await db.consultation.findUnique({ where: { id } })
    if (!existing) return bad('Consultation not found', 404)

    const parsed = await parseBody(req, BodySchema)
    if ('error' in parsed) return parsed.error
    const d = parsed.data

    const consultation = await db.consultation.update({
      where: { id },
      data: {
        ...(d.status !== undefined ? { status: d.status } : {}),
        ...(d.adminNotes !== undefined ? { adminNotes: d.adminNotes } : {}),
      },
    })

    await logActivity(session.email ?? 'admin', 'consultation.update', 'Consultation', id, d)
    return ok({ consultation })
  } catch (err) {
    return errorResponse(err, 'Consultation update failed')
  }
}
