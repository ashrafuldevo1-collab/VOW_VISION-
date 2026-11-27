import { NextRequest } from 'next/server'
import { bad, ok, getAdminSession } from '@/lib/api-utils'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const consultations = await db.consultation.findMany({
      orderBy: { createdAt: 'desc' },
    })
    return ok({ consultations })
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}
