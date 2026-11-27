import { NextRequest } from 'next/server'
import { bad, ok, getAdminSession } from '@/lib/api-utils'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const notifications = await db.notification.findMany({
      where: { target: 'ADMIN' },
      orderBy: { createdAt: 'desc' },
      take: 30,
    })
    return ok({ notifications })
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}
