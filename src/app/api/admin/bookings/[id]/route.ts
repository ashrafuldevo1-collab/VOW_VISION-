import { NextRequest } from 'next/server'
import { z } from 'zod'
import { Prisma } from '@prisma/client'
import { BOOKING_STATUSES } from '@/lib/constants'
import { bad, ok, getAdminSession, parseBody, sameOriginGuard, logActivity, toIsoDate } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { ConflictError, errorResponse, mapBookingAdmin, createUniqueAccessCodeTx, assertVenueFreeTx, bookVenueDateTx, eventTypeLabel } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

const BodySchema = z.object({
  status: z.enum(BOOKING_STATUSES).optional(),
  adminNotes: z.string().trim().max(2000).optional(),
  rejectionReason: z.string().trim().max(2000).optional(),
})

/** Full booking fetch used for responses. */
async function loadBooking(id: string) {
  const b = await db.booking.findUnique({
    where: { id },
    include: { pkg: true, _count: { select: { quotations: true } } },
  })
  return b ? mapBookingAdmin(b) : null
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const { id } = await params
    const existing = await db.booking.findUnique({ where: { id } })
    if (!existing) return bad('Booking not found', 404)

    const parsed = await parseBody(req, BodySchema)
    if ('error' in parsed) return parsed.error
    const { status, adminNotes, rejectionReason } = parsed.data

    // ---------- APPROVED: create client + event + availability atomically ----------
    if (status === 'APPROVED' && !existing.eventId) {
      let bookingId: string
      try {
        bookingId = await db.$transaction(async (tx) => {
          // 1. find or create client by booking email
          let client = await tx.client.findFirst({ where: { email: existing.email } })
          if (!client) {
            const accessCode = await createUniqueAccessCodeTx(tx)
            client = await tx.client.create({
              data: { accessCode, name: existing.fullName, email: existing.email },
            })
          }

          // 2. fuzzy-match venue preference (case-insensitive on SQLite)
          let venueId: string | null = null
          const pref = existing.venuePreference?.trim()
          if (pref) {
            const venue = await tx.venue.findFirst({
              where: { name: { contains: pref }, isActive: true },
            })
            if (venue) venueId = venue.id
          }

          const dateIso = toIsoDate(existing.preferredDate)

          // 3. venue conflict check inside the same transaction
          if (venueId && existing.preferredDate) {
            await assertVenueFreeTx(tx, venueId, dateIso)
          }

          // 4. create the event
          const event = await tx.event.create({
            data: {
              title: `${existing.fullName} — ${eventTypeLabel(existing.eventType)}`,
              type: existing.eventType,
              status: 'PLANNING',
              eventDate: existing.preferredDate,
              guestCount: existing.guestCount,
              location: existing.eventLocation,
              packageId: existing.packageId,
              venueId,
              clientId: client.id,
              description: `Created from approved inquiry ${existing.id}`,
            },
          })

          // 5. block the venue date
          if (venueId && existing.preferredDate) {
            await bookVenueDateTx(tx, venueId, dateIso)
          }

          // 6. link booking to event and approve
          const updated = await tx.booking.update({
            where: { id: existing.id },
            data: {
              status: 'APPROVED',
              eventId: event.id,
              ...(adminNotes !== undefined ? { adminNotes } : {}),
              ...(rejectionReason !== undefined ? { rejectionReason } : {}),
            },
          })
          return updated.id
        })
      } catch (txErr) {
        if (txErr instanceof ConflictError) {
          return bad('Venue is already booked on this date. Please resolve the conflict.', 409)
        }
        throw txErr
      }

      await db.notification.create({
        data: {
          target: 'ADMIN',
          title: 'Inquiry approved',
          message: `Inquiry ${bookingId} was approved and converted into a planning event.`,
          kind: 'SUCCESS',
        },
      })
      await logActivity(session.email ?? 'admin', 'booking.approve', 'Booking', bookingId)

      const booking = await loadBooking(bookingId)
      return ok({ booking })
    }

    // ---------- generic status / notes update ----------
    const data: Prisma.BookingUpdateInput = {}
    if (adminNotes !== undefined) data.adminNotes = adminNotes
    if (rejectionReason !== undefined) data.rejectionReason = rejectionReason
    if (status !== undefined) data.status = status

    let linkedEvent: { venueId: string | null; eventDate: Date | null } | null = null
    if (status === 'CANCELLED' && existing.eventId) {
      linkedEvent = await db.event.findUnique({
        where: { id: existing.eventId },
        select: { venueId: true, eventDate: true },
      })
      data.event = { update: { status: 'CANCELLED' } }
    } else if (status === 'COMPLETED' && existing.eventId) {
      data.event = { update: { status: 'COMPLETED' } }
    }

    const booking = await db.booking.update({ where: { id }, data })

    // free the venue date when a linked event is cancelled
    if (status === 'CANCELLED' && linkedEvent?.venueId && linkedEvent.eventDate) {
      await db.venueAvailability.deleteMany({
        where: {
          venueId: linkedEvent.venueId,
          date: toIsoDate(linkedEvent.eventDate),
          status: 'BOOKED',
        },
      })
    }

    await logActivity(session.email ?? 'admin', 'booking.update', 'Booking', id, { status })
    return ok({ booking: await loadBooking(booking.id) })
  } catch (err) {
    return errorResponse(err, 'Booking update failed')
  }
}
