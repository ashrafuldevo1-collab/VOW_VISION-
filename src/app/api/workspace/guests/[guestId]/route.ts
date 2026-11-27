import { NextRequest } from 'next/server'
import { z } from 'zod'
import { RSVP_STATUSES } from '@/lib/constants'
import { bad, ok, forbidden, parseBody, getClientSession, sameOriginGuard } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { mapGuest, normalizeGuestCategory } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

const BodySchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  email: z.string().trim().toLowerCase().email().max(200).optional(),
  phone: z.string().trim().max(30).optional(),
  category: z.string().trim().max(30).optional(),
  tableAssignment: z.string().trim().max(60).optional(),
  dietaryPreference: z.string().trim().max(200).optional(),
  plusOne: z.boolean().optional(),
  rsvpStatus: z.enum(RSVP_STATUSES).optional(),
})

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ guestId: string }> }) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  try {
    const session = await getClientSession(req)
    if (!session) return bad('Unauthorized', 401)

    const { guestId } = await params
    const guest = await db.guest.findUnique({
      where: { id: guestId },
      include: { event: { select: { clientId: true } } },
    })
    if (!guest) return bad('Guest not found', 404)
    if (guest.event.clientId !== session.sub) return forbidden('You do not have access to this guest')

    const parsed = await parseBody(req, BodySchema)
    if ('error' in parsed) return parsed.error
    const d = parsed.data

    const updated = await db.guest.update({
      where: { id: guestId },
      data: {
        ...(d.name !== undefined ? { name: d.name } : {}),
        ...(d.email !== undefined ? { email: d.email } : {}),
        ...(d.phone !== undefined ? { phone: d.phone } : {}),
        ...(d.category !== undefined ? { category: normalizeGuestCategory(d.category) } : {}),
        ...(d.tableAssignment !== undefined ? { tableAssignment: d.tableAssignment } : {}),
        ...(d.dietaryPreference !== undefined ? { dietaryPreference: d.dietaryPreference } : {}),
        ...(d.plusOne !== undefined ? { plusOne: d.plusOne } : {}),
        ...(d.rsvpStatus !== undefined ? { rsvpStatus: d.rsvpStatus } : {}),
      },
    })
    return ok({ guest: mapGuest(updated) })
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ guestId: string }> }) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  try {
    const session = await getClientSession(req)
    if (!session) return bad('Unauthorized', 401)

    const { guestId } = await params
    const guest = await db.guest.findUnique({
      where: { id: guestId },
      include: { event: { select: { clientId: true } } },
    })
    if (!guest) return bad('Guest not found', 404)
    if (guest.event.clientId !== session.sub) return forbidden('You do not have access to this guest')

    await db.guest.delete({ where: { id: guestId } })
    return ok({ ok: true })
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}
