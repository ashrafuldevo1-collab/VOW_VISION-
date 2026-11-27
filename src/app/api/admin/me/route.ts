import { NextRequest } from 'next/server'
import { bad, ok, getAdminSession } from '@/lib/api-utils'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)
    return ok({ admin: { name: session.name, email: session.email ?? '', role: session.role } })
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}
