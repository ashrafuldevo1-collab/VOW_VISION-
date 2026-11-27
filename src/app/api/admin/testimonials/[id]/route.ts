import { NextRequest } from 'next/server'
import { z } from 'zod'
import { bad, ok, forbidden, getAdminSession, parseBody, sameOriginGuard, logActivity } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { errorResponse, insufficientRole, isSuperOrManager } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

const PatchBodySchema = z.object({
  clientName: z.string().trim().min(1).max(120).optional(),
  clientNameBn: z.string().trim().max(120).optional(),
  eventTitle: z.string().trim().max(200).optional(),
  eventType: z.string().trim().max(60).optional(),
  location: z.string().trim().max(200).optional(),
  quote: z.string().trim().min(5).max(2000).optional(),
  quoteBn: z.string().trim().max(2000).optional(),
  rating: z.coerce.number().int().min(1).max(5).optional(),
  avatar: z.string().trim().max(1000).optional(),
  isPublished: z.boolean().optional(),
  order: z.coerce.number().int().min(0).max(10000).optional(),
})

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const { id } = await params
    const existing = await db.testimonial.findUnique({ where: { id } })
    if (!existing) return bad('Testimonial not found', 404)

    const parsed = await parseBody(req, PatchBodySchema)
    if ('error' in parsed) return parsed.error
    const d = parsed.data

    const testimonial = await db.testimonial.update({
      where: { id },
      data: {
        ...(d.clientName !== undefined ? { clientName: d.clientName } : {}),
        ...(d.clientNameBn !== undefined ? { clientNameBn: d.clientNameBn } : {}),
        ...(d.eventTitle !== undefined ? { eventTitle: d.eventTitle } : {}),
        ...(d.eventType !== undefined ? { eventType: d.eventType } : {}),
        ...(d.location !== undefined ? { location: d.location } : {}),
        ...(d.quote !== undefined ? { quote: d.quote } : {}),
        ...(d.quoteBn !== undefined ? { quoteBn: d.quoteBn } : {}),
        ...(d.rating !== undefined ? { rating: d.rating } : {}),
        ...(d.avatar !== undefined ? { avatar: d.avatar } : {}),
        ...(d.isPublished !== undefined ? { isPublished: d.isPublished } : {}),
        ...(d.order !== undefined ? { order: d.order } : {}),
      },
    })

    await logActivity(session.email ?? 'admin', 'testimonial.update', 'Testimonial', id, d)
    return ok({ testimonial })
  } catch (err) {
    return errorResponse(err, 'Testimonial update failed')
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)
    if (!isSuperOrManager(session)) return insufficientRole()

    const { id } = await params
    const existing = await db.testimonial.findUnique({ where: { id } })
    if (!existing) return bad('Testimonial not found', 404)

    await db.testimonial.delete({ where: { id } })
    await logActivity(session.email ?? 'admin', 'testimonial.delete', 'Testimonial', id, {
      clientName: existing.clientName,
    })
    return ok({ ok: true })
  } catch (err) {
    return errorResponse(err, 'Testimonial delete failed')
  }
}
