import { NextRequest } from 'next/server'
import { z } from 'zod'
import { EVENT_TYPES } from '@/lib/constants'
import { bad, ok, parseBody, limited, logActivity, sameOriginGuard } from '@/lib/api-utils'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

const BodySchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().email().max(200),
  phone: z.string().trim().min(5).max(30),
  eventType: z.enum(EVENT_TYPES).optional(),
  preferredDate: z
    .string()
    .trim()
    .min(4)
    .max(40)
    .refine((s) => !Number.isNaN(new Date(s).getTime()), { message: 'Invalid date' }),
  preferredTime: z.string().trim().max(60).optional(),
  message: z.string().trim().max(2000).optional(),
})

export async function POST(req: NextRequest) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  const rl = limited(req, 'consultations', 5, 10 * 60 * 1000)
  if (rl) return rl
  try {
    const parsed = await parseBody(req, BodySchema)
    if ('error' in parsed) return parsed.error
    const d = parsed.data

    const consultation = await db.consultation.create({
      data: {
        name: d.name,
        email: d.email,
        phone: d.phone,
        eventType: d.eventType,
        preferredDate: new Date(d.preferredDate),
        preferredTime: d.preferredTime,
        message: d.message,
        status: 'PENDING',
      },
    })

    await db.notification.create({
      data: {
        target: 'ADMIN',
        title: 'Consultation requested',
        message: `${d.name} requested a consultation${d.eventType ? ` (${d.eventType})` : ''} on ${new Date(d.preferredDate).toISOString().slice(0, 10)}.`,
        kind: 'INFO',
      },
    })
    await logActivity('public', 'consultation.create', 'Consultation', consultation.id, {
      name: d.name,
    })

    return ok({ consultation: { id: consultation.id } }, { status: 201 })
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}
