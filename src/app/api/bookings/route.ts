import { NextRequest } from 'next/server'
import { z } from 'zod'
import { EVENT_TYPES } from '@/lib/constants'
import { bad, ok, parseBody, limited, logActivity, sameOriginGuard, toIsoDate } from '@/lib/api-utils'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

const BodySchema = z.object({
  fullName: z.string().trim().min(3).max(120),
  phone: z.string().trim().min(5).max(30),
  email: z.string().trim().toLowerCase().email().max(200),
  eventType: z.enum(EVENT_TYPES),
  preferredDate: z
    .string()
    .trim()
    .min(4)
    .max(40)
    .refine((s) => !Number.isNaN(new Date(s).getTime()), { message: 'Invalid date' }),
  venuePreference: z.string().trim().max(200).optional(),
  guestCount: z.coerce.number().int().min(1).max(5000).optional(),
  estimatedBudget: z.string().trim().max(60).optional(),
  packageId: z.string().trim().max(64).optional(),
  eventLocation: z.string().trim().max(200).optional(),
  specialRequirements: z.string().trim().max(2000).optional(),
  referenceImages: z.array(z.string().max(500)).max(6).optional(),
})

export async function POST(req: NextRequest) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  const rl = limited(req, 'bookings', 5, 10 * 60 * 1000)
  if (rl) return rl
  try {
    const parsed = await parseBody(req, BodySchema)
    if ('error' in parsed) return parsed.error
    const d = parsed.data

    if (d.packageId) {
      const pkg = await db.eventPackage.findUnique({ where: { id: d.packageId } })
      if (!pkg) return bad('Selected package does not exist', 422)
    }

    const booking = await db.booking.create({
      data: {
        fullName: d.fullName,
        phone: d.phone,
        email: d.email,
        eventType: d.eventType,
        preferredDate: new Date(d.preferredDate),
        venuePreference: d.venuePreference,
        guestCount: d.guestCount,
        estimatedBudget: d.estimatedBudget,
        packageId: d.packageId,
        eventLocation: d.eventLocation,
        specialRequirements: d.specialRequirements,
        referenceImages: d.referenceImages ? JSON.stringify(d.referenceImages) : '[]',
        status: 'PENDING',
      },
    })

    await db.notification.create({
      data: {
        target: 'ADMIN',
        title: 'New inquiry pending review',
        message: `${d.fullName} submitted a ${d.eventType} inquiry for ${toIsoDate(new Date(d.preferredDate))}.`,
        kind: 'INFO',
      },
    })
    await logActivity('public', 'booking.create', 'Booking', booking.id, {
      fullName: d.fullName,
      eventType: d.eventType,
    })

    return ok({ booking: { id: booking.id, status: booking.status } }, { status: 201 })
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}
