import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { bad, ok } from '@/lib/api-utils'

export const dynamic = 'force-dynamic'

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export async function GET(req: NextRequest) {
  try {
    const venueId = req.nextUrl.searchParams.get('venueId')
    const date = req.nextUrl.searchParams.get('date')
    if (!venueId || !date) return bad('venueId and date are required')
    if (!DATE_RE.test(date)) return bad('date must be in YYYY-MM-DD format')

    const conflict = await db.venueAvailability.findFirst({
      where: { venueId, date, status: { in: ['BOOKED', 'BLOCKED'] } },
    })
    return ok({ available: !conflict })
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}
