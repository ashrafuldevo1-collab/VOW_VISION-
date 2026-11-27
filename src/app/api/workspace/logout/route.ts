import { NextRequest } from 'next/server'
import { ok, bad, sameOriginGuard } from '@/lib/api-utils'
import { CLIENT_COOKIE, clearCookie } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  const res = ok({ ok: true })
  res.headers.append('Set-Cookie', clearCookie(CLIENT_COOKIE))
  return res
}
