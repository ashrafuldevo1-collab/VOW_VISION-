import { NextRequest } from 'next/server'
import { z } from 'zod'
import { bad, ok, getAdminSession, parseBody, sameOriginGuard, logActivity } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { errorResponse, mapQuotation, firstInvalidRef } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

const LineItemSchema = z.object({
  description: z.string().trim().min(1).max(500),
  amount: z.coerce.number().min(0).max(100000000),
})

const PostBodySchema = z.object({
  title: z.string().trim().min(1).max(200),
  bookingId: z.string().trim().max(64).optional(),
  eventId: z.string().trim().max(64).optional(),
  lineItems: z.array(LineItemSchema).min(1).max(50),
  validUntil: z
    .string()
    .trim()
    .max(40)
    .refine((s) => !Number.isNaN(new Date(s).getTime()), { message: 'Invalid date' })
    .optional(),
  notes: z.string().trim().max(2000).optional(),
})

export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const sp = req.nextUrl.searchParams
    const bookingId = sp.get('bookingId') || undefined
    const eventId = sp.get('eventId') || undefined

    const quotations = await db.quotation.findMany({
      where: {
        ...(bookingId ? { bookingId } : {}),
        ...(eventId ? { eventId } : {}),
      },
      orderBy: { createdAt: 'desc' },
    })
    return ok({ quotations: quotations.map(mapQuotation) })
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

    const invalidRef = await firstInvalidRef({
      bookingId: d.bookingId || undefined,
      eventId: d.eventId || undefined,
    })
    if (invalidRef) return bad(`Invalid ${invalidRef}: related record not found`, 422)

    const totalAmount = d.lineItems.reduce((sum, li) => sum + li.amount, 0)

    const quotation = await db.quotation.create({
      data: {
        title: d.title,
        bookingId: d.bookingId,
        eventId: d.eventId,
        lineItems: JSON.stringify(d.lineItems),
        totalAmount,
        notes: d.notes,
        validUntil: d.validUntil ? new Date(d.validUntil) : null,
        status: 'DRAFT',
      },
    })

    await logActivity(session.email ?? 'admin', 'quotation.create', 'Quotation', quotation.id, {
      title: d.title,
      totalAmount,
    })
    return ok({ quotation: mapQuotation(quotation) }, { status: 201 })
  } catch (err) {
    return errorResponse(err, 'Could not create quotation')
  }
}
