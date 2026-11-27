import { NextRequest } from 'next/server'
import { z } from 'zod'
import { RSVP_STATUSES } from '@/lib/constants'
import { bad, ok, getAdminSession, parseBody, sameOriginGuard, logActivity } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { errorResponse, mapGuest, firstInvalidRef, normalizeGuestCategory } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

const PostBodySchema = z.object({
  eventId: z.string().trim().min(1).max(64),
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().toLowerCase().email().max(200).optional(),
  phone: z.string().trim().max(30).optional(),
  category: z.string().trim().max(30).optional(),
  rsvpStatus: z.enum(RSVP_STATUSES).optional(),
  tableAssignment: z.string().trim().max(60).optional(),
  dietaryPreference: z.string().trim().max(200).optional(),
  plusOne: z.boolean().optional(),
})

export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const eventId = req.nextUrl.searchParams.get('eventId') || undefined
    const guests = await db.guest.findMany({
      where: eventId ? { eventId } : undefined,
      orderBy: { createdAt: 'desc' },
      take: eventId ? undefined : 500,
    })
    return ok({ guests: guests.map(mapGuest) })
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

    const guest = await db.guest.create({
      data: {
        eventId: d.eventId,
        name: d.name,
        email: d.email,
        phone: d.phone,
        category: normalizeGuestCategory(d.category),
        rsvpStatus: d.rsvpStatus ?? 'PENDING',
        tableAssignment: d.tableAssignment,
        dietaryPreference: d.dietaryPreference,
        plusOne: d.plusOne ?? false,
      },
    })

    await logActivity(session.email ?? 'admin', 'guest.create', 'Guest', guest.id, { name: d.name })
    return ok({ guest: mapGuest(guest) }, { status: 201 })
  } catch (err) {
    return errorResponse(err, 'Could not create guest')
  }
}
