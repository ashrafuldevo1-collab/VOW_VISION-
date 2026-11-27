import { NextRequest } from 'next/server'
import { z } from 'zod'
import { bad, ok, forbidden, getAdminSession, parseBody, sameOriginGuard, logActivity } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { errorResponse, insufficientRole, isSuperOrManager } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

const PatchBodySchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  nameBn: z.string().trim().max(120).optional(),
  role: z.string().trim().min(1).max(120).optional(),
  roleBn: z.string().trim().max(120).optional(),
  bio: z.string().trim().max(2000).optional(),
  bioBn: z.string().trim().max(2000).optional(),
  photo: z.string().trim().min(1).max(1000).optional(),
  email: z.string().trim().toLowerCase().email().max(200).optional(),
  order: z.coerce.number().int().min(0).max(10000).optional(),
  isActive: z.boolean().optional(),
})

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const { id } = await params
    const existing = await db.teamMember.findUnique({ where: { id } })
    if (!existing) return bad('Team member not found', 404)

    const parsed = await parseBody(req, PatchBodySchema)
    if ('error' in parsed) return parsed.error
    const d = parsed.data

    const member = await db.teamMember.update({
      where: { id },
      data: {
        ...(d.name !== undefined ? { name: d.name } : {}),
        ...(d.nameBn !== undefined ? { nameBn: d.nameBn } : {}),
        ...(d.role !== undefined ? { role: d.role } : {}),
        ...(d.roleBn !== undefined ? { roleBn: d.roleBn } : {}),
        ...(d.bio !== undefined ? { bio: d.bio } : {}),
        ...(d.bioBn !== undefined ? { bioBn: d.bioBn } : {}),
        ...(d.photo !== undefined ? { photo: d.photo } : {}),
        ...(d.email !== undefined ? { email: d.email } : {}),
        ...(d.order !== undefined ? { order: d.order } : {}),
        ...(d.isActive !== undefined ? { isActive: d.isActive } : {}),
      },
    })

    await logActivity(session.email ?? 'admin', 'team.update', 'TeamMember', id, d)
    return ok({ member })
  } catch (err) {
    return errorResponse(err, 'Team member update failed')
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)
    if (!isSuperOrManager(session)) return insufficientRole()

    const { id } = await params
    const existing = await db.teamMember.findUnique({ where: { id } })
    if (!existing) return bad('Team member not found', 404)

    await db.teamMember.delete({ where: { id } })
    await logActivity(session.email ?? 'admin', 'team.delete', 'TeamMember', id, { name: existing.name })
    return ok({ ok: true })
  } catch (err) {
    return errorResponse(err, 'Team member delete failed')
  }
}
