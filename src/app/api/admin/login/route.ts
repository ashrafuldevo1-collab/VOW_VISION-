import { NextRequest } from 'next/server'
import { z } from 'zod'
import { bad, ok, parseBody, limited, sameOriginGuard, logActivity } from '@/lib/api-utils'
import { signToken, sessionCookie, verifyPassword } from '@/lib/auth'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

const BodySchema = z.object({
  email: z.string().trim().min(3).max(200),
  password: z.string().min(1).max(200),
})

const SEVEN_DAYS = 1000 * 60 * 60 * 24 * 7

export async function POST(req: NextRequest) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  const rl = limited(req, 'admin-login', 6, 15 * 60 * 1000)
  if (rl) return rl
  try {
    const parsed = await parseBody(req, BodySchema)
    if ('error' in parsed) return parsed.error
    const rawEmail = parsed.data.email.trim()
    const password = parsed.data.password

    let admin = await db.adminUser.findUnique({ where: { email: rawEmail } })
    if (!admin) admin = await db.adminUser.findUnique({ where: { email: rawEmail.toLowerCase() } })
    if (!admin || !admin.isActive) return bad('Invalid email or password', 401)

    const valid = await verifyPassword(password, admin.passwordHash)
    if (!valid) return bad('Invalid email or password', 401)

    const token = signToken(
      { sub: admin.id, role: admin.role, name: admin.name, email: admin.email },
      SEVEN_DAYS
    )

    const res = ok({ admin: { name: admin.name, email: admin.email, role: admin.role } })
    res.headers.append('Set-Cookie', sessionCookie(token))
    await logActivity(admin.email, 'admin.login')
    return res
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}
