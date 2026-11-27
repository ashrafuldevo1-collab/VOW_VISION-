import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { bad, ok, toIsoDate } from '@/lib/api-utils'
import { mapPublicVenue } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params
    let venue = await db.venue.findUnique({ where: { slug } })
    if (!venue) venue = await db.venue.findUnique({ where: { id: slug } })
    if (!venue || !venue.isActive) return bad('Venue not found', 404)

    const today = toIsoDate(new Date())
    const horizon = toIsoDate(new Date(Date.now() + 365 * 24 * 60 * 60 * 1000))
    const booked = await db.venueAvailability.findMany({
      where: {
        venueId: venue.id,
        status: { in: ['BOOKED', 'BLOCKED'] },
        date: { gte: today, lte: horizon },
      },
      orderBy: { date: 'asc' },
    })

    return ok({
      venue: mapPublicVenue(venue),
      bookedDates: booked.map((b) => b.date),
    })
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}
