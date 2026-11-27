import { NextRequest } from 'next/server'
import { z } from 'zod'
import { QUOTATION_STATUSES } from '@/lib/constants'
import { bad, ok, forbidden, getAdminSession, parseBody, sameOriginGuard, logActivity } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { errorResponse, mapQuotation, insufficientRole, isSuperOrManager } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

const PatchBodySchema = z.object({
  status: z.enum(QUOTATION_STATUSES).optional(),
  notes: z.string().trim().max(2000).optional(),
  validUntil: z
    .string()
    .trim()
    .max(40)
    .refine((s) => !Number.isNaN(new Date(s).getTime()), { message: 'Invalid date' })
    .optional(),
})

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const { id } = await params
    const existing = await db.quotation.findUnique({ where: { id } })
    if (!existing) return bad('Quotation not found', 404)

    const parsed = await parseBody(req, PatchBodySchema)
    if ('error' in parsed) return parsed.error
    const d = parsed.data

    const quotation = await db.quotation.update({
      where: { id },
      data: {
        ...(d.status !== undefined ? { status: d.status } : {}),
        ...(d.notes !== undefined ? { notes: d.notes } : {}),
        ...(d.validUntil !== undefined ? { validUntil: new Date(d.validUntil) } : {}),
      },
    })

    await logActivity(session.email ?? 'admin', 'quotation.update', 'Quotation', id, d)
    return ok({ quotation: mapQuotation(quotation) })
  } catch (err) {
    return errorResponse(err, 'Quotation update failed')
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)
    if (!isSuperOrManager(session)) return insufficientRole()

    const { id } = await params
    const existing = await db.quotation.findUnique({ where: { id } })
    if (!existing) return bad('Quotation not found', 404)

    await db.quotation.delete({ where: { id } })
    await logActivity(session.email ?? 'admin', 'quotation.delete', 'Quotation', id, { title: existing.title })
    return ok({ ok: true })
  } catch (err) {
    return errorResponse(err, 'Quotation delete failed')
  }
}
