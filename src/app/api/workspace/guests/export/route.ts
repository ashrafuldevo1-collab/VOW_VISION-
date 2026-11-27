import { NextRequest } from 'next/server'
import { bad, forbidden, getClientSession } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { guestsToCsv, csvResponse } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const session = await getClientSession(req)
    if (!session) return bad('Unauthorized', 401)

    const eventId = req.nextUrl.searchParams.get('eventId')
    if (!eventId) return bad('eventId is required')

    const event = await db.event.findUnique({ where: { id: eventId } })
    if (!event) return bad('Event not found', 404)
    if (event.clientId !== session.sub) return forbidden('You do not have access to this event')

    const guests = await db.guest.findMany({
      where: { eventId },
      orderBy: { createdAt: 'asc' },
    })

    return csvResponse(guestsToCsv(guests), `guests-${eventId}.csv`)
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}
