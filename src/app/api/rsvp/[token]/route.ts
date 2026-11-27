import { NextRequest } from 'next/server'
import { z } from 'zod'
import { bad, ok, parseBody, limited, sameOriginGuard } from '@/lib/api-utils'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

const BodySchema = z.object({
  rsvpStatus: z.enum(['ATTENDING', 'DECLINED', 'MAYBE']),
  dietaryPreference: z.string().trim().max(200).optional(),
})

export async function GET(_req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await params
    const guest = await db.guest.findUnique({
      where: { rsvpToken: token },
      include: { event: true },
    })
    if (!guest) return bad('Invitation not found', 404)

    return ok({
      guest: {
        name: guest.name,
        rsvpStatus: guest.rsvpStatus,
        category: guest.category,
        dietaryPreference: guest.dietaryPreference,
      },
      event: {
        title: guest.event.title,
        type: guest.event.type,
        eventDate: guest.event.eventDate,
        location: guest.event.location,
      },
    })
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  const rl = limited(req, 'rsvp', 10, 60 * 60 * 1000)
  if (rl) return rl
  try {
    const { token } = await params
    const parsed = await parseBody(req, BodySchema)
    if ('error' in parsed) return parsed.error
    const d = parsed.data

    const guest = await db.guest.findUnique({ where: { rsvpToken: token } })
    if (!guest) return bad('Invitation not found', 404)

    const updated = await db.guest.update({
      where: { id: guest.id },
      data: {
        rsvpStatus: d.rsvpStatus,
        respondedAt: new Date(),
        ...(d.dietaryPreference !== undefined ? { dietaryPreference: d.dietaryPreference } : {}),
      },
    })

    return ok({ guest: { rsvpStatus: updated.rsvpStatus } })
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}
