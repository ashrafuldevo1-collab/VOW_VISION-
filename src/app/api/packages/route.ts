import { db } from '@/lib/db'
import { bad, ok } from '@/lib/api-utils'
import { mapPackage } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const rows = await db.eventPackage.findMany({
      where: { isAvailable: true },
      orderBy: { order: 'asc' },
    })
    return ok({ packages: rows.map(mapPackage) })
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}
