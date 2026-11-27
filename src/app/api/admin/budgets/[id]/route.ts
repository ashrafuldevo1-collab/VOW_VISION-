import { NextRequest } from 'next/server'
import { z } from 'zod'
import { bad, ok, getAdminSession, parseBody, sameOriginGuard, logActivity } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { errorResponse } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

const PatchBodySchema = z.object({
  estimatedTotal: z.coerce.number().min(0).max(1000000000).optional(),
})

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const { id } = await params
    const existing = await db.budget.findUnique({ where: { id } })
    if (!existing) return bad('Budget not found', 404)

    const parsed = await parseBody(req, PatchBodySchema)
    if ('error' in parsed) return parsed.error

    const budget = await db.budget.update({
      where: { id },
      data: {
        ...(parsed.data.estimatedTotal !== undefined ? { estimatedTotal: parsed.data.estimatedTotal } : {}),
      },
      include: {
        items: { orderBy: { createdAt: 'asc' } },
        payments: { orderBy: { paidAt: 'desc' } },
      },
    })

    await logActivity(session.email ?? 'admin', 'budget.update', 'Budget', id, parsed.data)
    return ok({ budget })
  } catch (err) {
    return errorResponse(err, 'Budget update failed')
  }
}
