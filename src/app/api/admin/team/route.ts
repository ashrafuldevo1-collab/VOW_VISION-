import { NextRequest } from 'next/server'
import { z } from 'zod'
import { bad, ok, getAdminSession, parseBody, sameOriginGuard, logActivity } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { errorResponse } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

const PostBodySchema = z.object({
  name: z.string().trim().min(1).max(120),
  nameBn: z.string().trim().max(120).optional(),
  role: z.string().trim().min(1).max(120),
  roleBn: z.string().trim().max(120).optional(),
  bio: z.string().trim().max(2000).optional(),
  bioBn: z.string().trim().max(2000).optional(),
  photo: z.string().trim().min(1).max(1000),
  email: z.string().trim().toLowerCase().email().max(200).optional(),
  order: z.coerce.number().int().min(0).max(10000).optional(),
  isActive: z.boolean().optional(),
})

export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const team = await db.teamMember.findMany({ orderBy: { order: 'asc' } })
    return ok({ team })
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

    const member = await db.teamMember.create({
      data: {
        name: d.name,
        nameBn: d.nameBn,
        role: d.role,
        roleBn: d.roleBn,
        bio: d.bio,
        bioBn: d.bioBn,
        photo: d.photo,
        email: d.email,
        order: d.order ?? 0,
        isActive: d.isActive ?? true,
      },
    })

    await logActivity(session.email ?? 'admin', 'team.create', 'TeamMember', member.id, { name: d.name })
    return ok({ member }, { status: 201 })
  } catch (err) {
    return errorResponse(err, 'Could not create team member')
  }
}
