import { db } from '@/lib/db'
import { bad, ok } from '@/lib/api-utils'
import { mapPublicVenue } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const rows = await db.venue.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    })
    return ok({ venues: rows.map(mapPublicVenue) })
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}
