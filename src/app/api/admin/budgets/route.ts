import { NextRequest } from 'next/server'
import { z } from 'zod'
import { BUDGET_CATEGORIES, BUDGET_ITEM_STATUSES } from '@/lib/constants'
import { bad, ok, getAdminSession, parseBody, sameOriginGuard, logActivity } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { errorResponse, firstInvalidRef } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

const ItemSchema = z.object({
  category: z.enum(BUDGET_CATEGORIES),
  description: z.string().trim().min(1).max(500),
  estimatedAmount: z.coerce.number().min(0).max(100000000),
  actualAmount: z.coerce.number().min(0).max(100000000).optional(),
  status: z.enum(BUDGET_ITEM_STATUSES).optional(),
})

const PostBodySchema = z.object({
  eventId: z.string().trim().min(1).max(64),
  estimatedTotal: z.coerce.number().min(0).max(1000000000).optional(),
  items: z.array(ItemSchema).max(50).optional(),
})

export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const eventId = req.nextUrl.searchParams.get('eventId')
    if (!eventId) return ok({ budget: null })

    const budget = await db.budget.findUnique({
      where: { eventId },
      include: {
        items: { orderBy: { createdAt: 'asc' } },
        payments: { orderBy: { paidAt: 'desc' } },
      },
    })
    if (!budget) return ok({ budget: null })
    return ok({
      budget: {
        id: budget.id,
        eventId: budget.eventId,
        estimatedTotal: budget.estimatedTotal,
        items: budget.items,
        payments: budget.payments,
      },
    })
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

    const invalidRef = await firstInvalidRef({ eventId: d.eventId })
    if (invalidRef) return bad(`Invalid ${invalidRef}: related record not found`, 422)

    const exists = await db.budget.findUnique({ where: { eventId: d.eventId } })
    if (exists) return bad('Budget already exists for this event', 409)

    const budget = await db.budget.create({
      data: {
        eventId: d.eventId,
        estimatedTotal: d.estimatedTotal ?? 0,
        ...(d.items && d.items.length
          ? {
              items: {
                create: d.items.map((it) => ({
                  category: it.category,
                  description: it.description,
                  estimatedAmount: it.estimatedAmount,
                  ...(it.actualAmount !== undefined ? { actualAmount: it.actualAmount } : {}),
                  ...(it.status ? { status: it.status } : {}),
                })),
              },
            }
          : {}),
      },
      include: { items: true, payments: true },
    })

    await logActivity(session.email ?? 'admin', 'budget.create', 'Budget', budget.id, { eventId: d.eventId })
    return ok({ budget }, { status: 201 })
  } catch (err) {
    return errorResponse(err, 'Could not create budget')
  }
}
