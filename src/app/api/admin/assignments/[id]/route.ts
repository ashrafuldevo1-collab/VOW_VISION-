import { NextRequest } from 'next/server'
import { z } from 'zod'
import { ASSIGNMENT_STATUSES } from '@/lib/constants'
import { bad, ok, forbidden, getAdminSession, parseBody, sameOriginGuard, logActivity } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { errorResponse, insufficientRole, isSuperOrManager } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

const PatchBodySchema = z.object({
  role: z.string().trim().max(200).optional(),
  status: z.enum(ASSIGNMENT_STATUSES).optional(),
  cost: z.coerce.number().min(0).max(100000000).optional(),
})

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const { id } = await params
    const existing = await db.vendorAssignment.findUnique({ where: { id } })
    if (!existing) return bad('Assignment not found', 404)

    const parsed = await parseBody(req, PatchBodySchema)
    if ('error' in parsed) return parsed.error
    const d = parsed.data

    const assignment = await db.vendorAssignment.update({
      where: { id },
      data: {
        ...(d.role !== undefined ? { role: d.role } : {}),
        ...(d.status !== undefined ? { status: d.status } : {}),
        ...(d.cost !== undefined ? { cost: d.cost } : {}),
      },
    })

    await logActivity(session.email ?? 'admin', 'assignment.update', 'VendorAssignment', id, d)
    return ok({ assignment })
  } catch (err) {
    return errorResponse(err, 'Assignment update failed')
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)
    if (!isSuperOrManager(session)) return insufficientRole()

    const { id } = await params
    const existing = await db.vendorAssignment.findUnique({ where: { id } })
    if (!existing) return bad('Assignment not found', 404)

    await db.vendorAssignment.delete({ where: { id } })
    await logActivity(session.email ?? 'admin', 'assignment.delete', 'VendorAssignment', id)
    return ok({ ok: true })
  } catch (err) {
    return errorResponse(err, 'Assignment delete failed')
  }
}
