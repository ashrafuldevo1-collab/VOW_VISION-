import { NextRequest } from 'next/server'
import { z } from 'zod'
import { bad, ok, parseBody, limited, logActivity, sameOriginGuard } from '@/lib/api-utils'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

const BodySchema = z.object({
  name: z.string().trim().max(120).optional(),
  email: z.string().trim().toLowerCase().email().max(200).optional(),
  message: z.string().trim().min(5).max(2000),
})

export async function POST(req: NextRequest) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  const rl = limited(req, 'contact', 5, 10 * 60 * 1000)
  if (rl) return rl
  try {
    const parsed = await parseBody(req, BodySchema)
    if ('error' in parsed) return parsed.error
    const d = parsed.data

    await db.notification.create({
      data: {
        target: 'ADMIN',
        title: 'Website message received',
        message: `${d.name || 'Anonymous visitor'}${d.email ? ` (${d.email})` : ''}: ${d.message.slice(0, 300)}`,
        kind: 'INFO',
      },
    })
    await logActivity('public', 'contact.message', 'Notification', undefined, {
      name: d.name,
      email: d.email,
    })

    return ok({ ok: true }, { status: 201 })
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}
