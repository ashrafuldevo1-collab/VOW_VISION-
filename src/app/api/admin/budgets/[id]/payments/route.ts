import { NextRequest } from 'next/server'
import { z } from 'zod'
import { PAYMENT_METHODS } from '@/lib/constants'
import { bad, ok, getAdminSession, parseBody, sameOriginGuard, logActivity } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { errorResponse } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

const BodySchema = z.object({
  amount: z.coerce.number().min(0.01).max(100000000),
  method: z.enum(PAYMENT_METHODS).optional(),
  reference: z.string().trim().max(200).optional(),
  note: z.string().trim().max(2000).optional(),
  paidAt: z
    .string()
    .trim()
    .max(40)
    .refine((s) => !Number.isNaN(new Date(s).getTime()), { message: 'Invalid date' })
    .optional(),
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

    const payment = await db.payment.create({
      data: {
        budgetId: id,
        amount: d.amount,
        method: d.method ?? 'BANK_TRANSFER',
        reference: d.reference,
        note: d.note,
        paidAt: d.paidAt ? new Date(d.paidAt) : new Date(),
      },
    })

    await logActivity(session.email ?? 'admin', 'payment.create', 'Payment', payment.id, {
      budgetId: id,
      amount: d.amount,
    })
    return ok({ payment }, { status: 201 })
  } catch (err) {
    return errorResponse(err, 'Could not record payment')
  }
}
