import { NextRequest } from 'next/server'
import { z } from 'zod'
import { ASSIGNMENT_STATUSES } from '@/lib/constants'
import { bad, ok, getAdminSession, parseBody, sameOriginGuard, logActivity } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { errorResponse, firstInvalidRef } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

const PostBodySchema = z.object({
  vendorId: z.string().trim().min(1).max(64),
  eventId: z.string().trim().min(1).max(64),
  role: z.string().trim().max(200).optional(),
  status: z.enum(ASSIGNMENT_STATUSES).optional(),
  cost: z.coerce.number().min(0).max(100000000).optional(),
})

export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const eventId = req.nextUrl.searchParams.get('eventId') || undefined
    const assignments = await db.vendorAssignment.findMany({
      where: eventId ? { eventId } : undefined,
      include: {
        vendor: { select: { id: true, businessName: true, category: true } },
        event: { select: { id: true, title: true } },
      },
      orderBy: { assignedAt: 'desc' },
    })
    return ok({
      assignments: assignments.map((a) => ({
        id: a.id,
        vendorId: a.vendorId,
        eventId: a.eventId,
        role: a.role,
        status: a.status,
        cost: a.cost,
        assignedAt: a.assignedAt,
        vendor: a.vendor,
        event: a.event,
      })),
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

    const invalidRef = await firstInvalidRef({ vendorId: d.vendorId, eventId: d.eventId })
    if (invalidRef) return bad(`Invalid ${invalidRef}: related record not found`, 422)

    const assignment = await db.vendorAssignment.create({
      data: {
        vendorId: d.vendorId,
        eventId: d.eventId,
        role: d.role,
        status: d.status ?? 'PENDING',
        cost: d.cost,
      },
    })

    await logActivity(session.email ?? 'admin', 'assignment.create', 'VendorAssignment', assignment.id, {
      vendorId: d.vendorId,
      eventId: d.eventId,
    })
    return ok({ assignment }, { status: 201 })
  } catch (err) {
    return errorResponse(err, 'This vendor is already assigned to this event')
  }
}
