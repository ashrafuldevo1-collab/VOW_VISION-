import { NextRequest } from 'next/server'
import { z } from 'zod'
import { bad, ok, getAdminSession, parseBody, sameOriginGuard, logActivity, toIsoDate } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { errorResponse, firstInvalidRef } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

const PostBodySchema = z.object({
  venueId: z.string().trim().min(1).max(64),
  date: z.string().trim().regex(DATE_RE, 'date must be YYYY-MM-DD'),
  status: z.enum(['BOOKED', 'BLOCKED']),
})

export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const venueId = req.nextUrl.searchParams.get('venueId')
    if (!venueId) return bad('venueId is required')

    const today = toIsoDate(new Date())
    const horizon = toIsoDate(new Date(Date.now() + 365 * 24 * 60 * 60 * 1000))
    const availability = await db.venueAvailability.findMany({
      where: { venueId, date: { gte: today, lte: horizon } },
      orderBy: { date: 'asc' },
    })
    return ok({ availability })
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

    const invalidRef = await firstInvalidRef({ venueId: d.venueId })
    if (invalidRef) return bad(`Invalid ${invalidRef}: related record not found`, 422)

    const row = await db.venueAvailability.upsert({
      where: { venueId_date: { venueId: d.venueId, date: d.date } },
      create: { venueId: d.venueId, date: d.date, status: d.status },
      update: { status: d.status },
    })

    await logActivity(session.email ?? 'admin', 'availability.set', 'VenueAvailability', row.id, {
      venueId: d.venueId,
      date: d.date,
      status: d.status,
    })
    return ok({ availability: row }, { status: 201 })
  } catch (err) {
    return errorResponse(err, 'Could not set availability')
  }
}
