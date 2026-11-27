import { NextRequest } from 'next/server'
import { z } from 'zod'
import { bad, ok, parseBody, limited, sameOriginGuard, logActivity } from '@/lib/api-utils'
import { signToken, clientCookie } from '@/lib/auth'
import { db } from '@/lib/db'
import { clientEventSummaries } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

const BodySchema = z.object({
  accessCode: z.string().trim().min(4).max(40),
})

const THIRTY_DAYS = 1000 * 60 * 60 * 24 * 30

export async function POST(req: NextRequest) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  const rl = limited(req, 'workspace-login', 10, 10 * 60 * 1000)
  if (rl) return rl
  try {
    const parsed = await parseBody(req, BodySchema)
    if ('error' in parsed) return parsed.error
    const code = parsed.data.accessCode.trim().toUpperCase()

    const client = await db.client.findUnique({ where: { accessCode: code } })
    if (!client) return bad('Invalid access code', 401)

    const token = signToken(
      { sub: client.id, role: 'CLIENT', name: client.name },
      THIRTY_DAYS
    )

    const events = await clientEventSummaries(client.id)

    const res = ok({ client: { id: client.id, name: client.name }, events })
    res.headers.append('Set-Cookie', clientCookie(token))
    await logActivity(`client:${code}`, 'workspace.login')
    return res
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}
