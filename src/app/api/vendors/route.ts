import { db } from '@/lib/db'
import { bad, ok } from '@/lib/api-utils'
import { mapPublicVendor } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const rows = await db.vendor.findMany({
      where: { isActive: true },
      orderBy: { businessName: 'asc' },
    })
    // NOTE: adminNotes intentionally excluded from public shape.
    return ok({ vendors: rows.map(mapPublicVendor) })
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}
