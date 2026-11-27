import { NextRequest } from 'next/server'
import { bad, ok, getAdminSession, sameOriginGuard } from '@/lib/api-utils'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    await db.notification.updateMany({
      where: { target: 'ADMIN', isRead: false },
      data: { isRead: true },
    })
    return ok({ ok: true })
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}
