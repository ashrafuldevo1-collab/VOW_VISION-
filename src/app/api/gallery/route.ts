import { db } from '@/lib/db'
import { bad, ok } from '@/lib/api-utils'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const rows = await db.galleryItem.findMany({
      where: { isPublished: true },
      orderBy: { order: 'asc' },
    })
    return ok({ items: rows })
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}
