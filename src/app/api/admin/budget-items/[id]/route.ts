import { NextRequest } from 'next/server'
import { z } from 'zod'
import { BUDGET_CATEGORIES, BUDGET_ITEM_STATUSES } from '@/lib/constants'
import { bad, ok, forbidden, getAdminSession, parseBody, sameOriginGuard, logActivity } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { errorResponse, insufficientRole, isSuperOrManager } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

const PatchBodySchema = z.object({
  category: z.enum(BUDGET_CATEGORIES).optional(),
  description: z.string().trim().min(1).max(500).optional(),
  estimatedAmount: z.coerce.number().min(0).max(100000000).optional(),
  actualAmount: z.coerce.number().min(0).max(100000000).optional(),
  status: z.enum(BUDGET_ITEM_STATUSES).optional(),
})

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const { id } = await params
    const existing = await db.budgetItem.findUnique({ where: { id } })
    if (!existing) return bad('Budget item not found', 404)

    const parsed = await parseBody(req, PatchBodySchema)
    if ('error' in parsed) return parsed.error
    const d = parsed.data

    const item = await db.budgetItem.update({
      where: { id },
      data: {
        ...(d.category !== undefined ? { category: d.category } : {}),
        ...(d.description !== undefined ? { description: d.description } : {}),
        ...(d.estimatedAmount !== undefined ? { estimatedAmount: d.estimatedAmount } : {}),
        ...(d.actualAmount !== undefined ? { actualAmount: d.actualAmount } : {}),
        ...(d.status !== undefined ? { status: d.status } : {}),
      },
    })

    await logActivity(session.email ?? 'admin', 'budget.item.update', 'BudgetItem', id, d)
    return ok({ item })
  } catch (err) {
    return errorResponse(err, 'Budget item update failed')
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)
    if (!isSuperOrManager(session)) return insufficientRole()

    const { id } = await params
    const existing = await db.budgetItem.findUnique({ where: { id } })
    if (!existing) return bad('Budget item not found', 404)

    await db.budgetItem.delete({ where: { id } })
    await logActivity(session.email ?? 'admin', 'budget.item.delete', 'BudgetItem', id)
    return ok({ ok: true })
  } catch (err) {
    return errorResponse(err, 'Budget item delete failed')
  }
}
