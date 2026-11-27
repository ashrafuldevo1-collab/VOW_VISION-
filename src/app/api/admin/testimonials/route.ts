import { NextRequest } from 'next/server'
import { z } from 'zod'
import { bad, ok, getAdminSession, parseBody, sameOriginGuard, logActivity } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { errorResponse } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

const PostBodySchema = z.object({
  clientName: z.string().trim().min(1).max(120),
  clientNameBn: z.string().trim().max(120).optional(),
  eventTitle: z.string().trim().max(200).optional(),
  eventType: z.string().trim().max(60).optional(),
  location: z.string().trim().max(200).optional(),
  quote: z.string().trim().min(5).max(2000),
  quoteBn: z.string().trim().max(2000).optional(),
  rating: z.coerce.number().int().min(1).max(5).optional(),
  avatar: z.string().trim().max(1000).optional(),
  isPublished: z.boolean().optional(),
  order: z.coerce.number().int().min(0).max(10000).optional(),
})

export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const testimonials = await db.testimonial.findMany({
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
    })
    return ok({ testimonials })
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}

export async function POST(req: NextRequest) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const parsed = await parseBody(req, PostBodySchema)
    if ('error' in parsed) return parsed.error
    const d = parsed.data

    const testimonial = await db.testimonial.create({
      data: {
        clientName: d.clientName,
        clientNameBn: d.clientNameBn,
        eventTitle: d.eventTitle,
        eventType: d.eventType,
        location: d.location,
        quote: d.quote,
        quoteBn: d.quoteBn,
        rating: d.rating ?? 5,
        avatar: d.avatar,
        isPublished: d.isPublished ?? true,
        order: d.order ?? 0,
      },
    })

    await logActivity(session.email ?? 'admin', 'testimonial.create', 'Testimonial', testimonial.id, {
      clientName: d.clientName,
    })
    return ok({ testimonial }, { status: 201 })
  } catch (err) {
    return errorResponse(err, 'Could not create testimonial')
  }
}
