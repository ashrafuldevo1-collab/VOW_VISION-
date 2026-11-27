import { NextRequest } from 'next/server'
import { bad, ok, getAdminSession } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { mapBookingAdmin } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const status = req.nextUrl.searchParams.get('status') || undefined
    const bookings = await db.booking.findMany({
      where: status ? { status } : undefined,
      include: { pkg: true, _count: { select: { quotations: true } } },
      orderBy: { createdAt: 'desc' },
    })
    return ok({ bookings: bookings.map(mapBookingAdmin) })
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}
