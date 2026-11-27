import { NextRequest } from 'next/server'
import { z } from 'zod'
import { BUDGET_CATEGORIES, BUDGET_ITEM_STATUSES } from '@/lib/constants'
import { bad, ok, getAdminSession, parseBody, sameOriginGuard, logActivity } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { errorResponse } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

const BodySchema = z.object({
  category: z.enum(BUDGET_CATEGORIES),
  description: z.string().trim().min(1).max(500),
  estimatedAmount: z.coerce.number().min(0).max(100000000),
  actualAmount: z.coerce.number().min(0).max(100000000).optional(),
  status: z.enum(BUDGET_ITEM_STATUSES).optional(),
})

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const { id } = await params
    const budget = await db.budget.findUnique({ where: { id } })
    if (!budget) return bad('Budget not found', 404)

    const parsed = await parseBody(req, BodySchema)
    if ('error' in parsed) return parsed.error
    const d = parsed.data

    const item = await db.budgetItem.create({
      data: {
        budgetId: id,
        category: d.category,
        description: d.description,
        estimatedAmount: d.estimatedAmount,
        ...(d.actualAmount !== undefined ? { actualAmount: d.actualAmount } : {}),
        ...(d.status ? { status: d.status } : {}),
      },
    })

    await logActivity(session.email ?? 'admin', 'budget.item.create', 'BudgetItem', item.id, { budgetId: id })
    return ok({ item }, { status: 201 })
  } catch (err) {
    return errorResponse(err, 'Could not create budget item')
  }
}
