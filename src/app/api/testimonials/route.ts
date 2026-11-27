import { db } from '@/lib/db'
import { bad, ok } from '@/lib/api-utils'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const rows = await db.testimonial.findMany({
      where: { isPublished: true },
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
    })
    return ok({ testimonials: rows })
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}
