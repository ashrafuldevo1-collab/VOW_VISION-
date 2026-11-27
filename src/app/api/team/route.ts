import { db } from '@/lib/db'
import { bad, ok } from '@/lib/api-utils'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const rows = await db.teamMember.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
    })
    return ok({ team: rows })
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}
