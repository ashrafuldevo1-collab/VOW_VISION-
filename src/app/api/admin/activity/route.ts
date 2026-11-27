import { NextRequest } from 'next/server'
import { bad, ok, getAdminSession } from '@/lib/api-utils'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const logs = await db.activityLog.findMany({ orderBy: { createdAt: 'desc' }, take: 50 })
    return ok({ logs })
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}
