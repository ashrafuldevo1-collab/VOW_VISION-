import { NextRequest } from 'next/server'
import { z } from 'zod'
import { RSVP_STATUSES } from '@/lib/constants'
import { bad, ok, forbidden, getAdminSession, parseBody, sameOriginGuard, logActivity } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { errorResponse, mapGuest, insufficientRole, isSuperOrManager, normalizeGuestCategory } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

const PatchBodySchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  email: z.string().trim().toLowerCase().email().max(200).optional(),
  phone: z.string().trim().max(30).optional(),
  category: z.string().trim().max(30).optional(),
  rsvpStatus: z.enum(RSVP_STATUSES).optional(),
  tableAssignment: z.string().trim().max(60).optional(),
  dietaryPreference: z.string().trim().max(200).optional(),
  plusOne: z.boolean().optional(),
})

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const { id } = await params
    const existing = await db.guest.findUnique({ where: { id } })
    if (!existing) return bad('Guest not found', 404)

    const parsed = await parseBody(req, PatchBodySchema)
    if ('error' in parsed) return parsed.error
    const d = parsed.data

    const guest = await db.guest.update({
      where: { id },
      data: {
        ...(d.name !== undefined ? { name: d.name } : {}),
        ...(d.email !== undefined ? { email: d.email } : {}),
        ...(d.phone !== undefined ? { phone: d.phone } : {}),
        ...(d.category !== undefined ? { category: normalizeGuestCategory(d.category) } : {}),
        ...(d.rsvpStatus !== undefined ? { rsvpStatus: d.rsvpStatus } : {}),
        ...(d.tableAssignment !== undefined ? { tableAssignment: d.tableAssignment } : {}),
        ...(d.dietaryPreference !== undefined ? { dietaryPreference: d.dietaryPreference } : {}),
        ...(d.plusOne !== undefined ? { plusOne: d.plusOne } : {}),
      },
    })

    await logActivity(session.email ?? 'admin', 'guest.update', 'Guest', id, d)
    return ok({ guest: mapGuest(guest) })
  } catch (err) {
    return errorResponse(err, 'Guest update failed')
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)
    if (!isSuperOrManager(session)) return insufficientRole()

    const { id } = await params
    const existing = await db.guest.findUnique({ where: { id } })
    if (!existing) return bad('Guest not found', 404)

    await db.guest.delete({ where: { id } })
    await logActivity(session.email ?? 'admin', 'guest.delete', 'Guest', id, { name: existing.name })
    return ok({ ok: true })
  } catch (err) {
    return errorResponse(err, 'Guest delete failed')
  }
}
