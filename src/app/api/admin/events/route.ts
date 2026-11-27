import { NextRequest } from 'next/server'
import { z } from 'zod'
import { EVENT_TYPES, EVENT_STATUSES } from '@/lib/constants'
import { bad, ok, getAdminSession, parseBody, sameOriginGuard, logActivity, toIsoDate } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { ConflictError, errorResponse, firstInvalidRef, assertVenueFreeTx, bookVenueDateTx } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

const BodySchema = z.object({
  title: z.string().trim().min(1).max(200),
  type: z.enum(EVENT_TYPES),
  status: z.enum(EVENT_STATUSES).optional(),
  eventDate: z
    .string()
    .trim()
    .max(40)
    .refine((s) => s === '' || !Number.isNaN(new Date(s).getTime()), { message: 'Invalid date' })
    .optional(),
  guestCount: z.coerce.number().int().min(1).max(5000).optional(),
  estimatedBudget: z.coerce.number().min(0).max(100000000).optional(),
  location: z.string().trim().max(200).optional(),
  venueId: z.string().trim().max(64).optional(),
  packageId: z.string().trim().max(64).optional(),
  coordinatorId: z.string().trim().max(64).optional(),
  clientId: z.string().trim().max(64).optional(),
  description: z.string().trim().max(4000).optional(),
  specialRequirements: z.string().trim().max(2000).optional(),
})

export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const sp = req.nextUrl.searchParams
    const status = sp.get('status') || undefined
    const type = sp.get('type') || undefined

    const events = await db.event.findMany({
      where: {
        ...(status ? { status } : {}),
        ...(type ? { type } : {}),
      },
      include: {
        client: { select: { id: true, name: true } },
        venue: { select: { id: true, name: true } },
        pkg: { select: { id: true, name: true } },
        coordinator: { select: { id: true, name: true } },
        _count: { select: { guests: true, tasks: true } },
        tasks: { select: { status: true } },
        budget: { select: { id: true } },
      },
      orderBy: { createdAt: 'desc' },
    })

    return ok({
      events: events.map((e) => ({
        id: e.id,
        title: e.title,
        type: e.type,
        status: e.status,
        eventDate: e.eventDate,
        guestCount: e.guestCount,
        estimatedBudget: e.estimatedBudget,
        location: e.location,
        createdAt: e.createdAt,
        client: e.client,
        venue: e.venue,
        package: e.pkg,
        coordinator: e.coordinator,
        guestsCount: e._count.guests,
        tasksTotal: e._count.tasks,
        tasksDone: e.tasks.filter((t) => t.status === 'COMPLETED').length,
        hasBudget: !!e.budget,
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

    const parsed = await parseBody(req, BodySchema)
    if ('error' in parsed) return parsed.error
    const d = parsed.data

    const invalidRef = await firstInvalidRef({
      venueId: d.venueId || undefined,
      packageId: d.packageId || undefined,
      coordinatorId: d.coordinatorId || undefined,
      clientId: d.clientId || undefined,
    })
    if (invalidRef) return bad(`Invalid ${invalidRef}: related record not found`, 422)

    const data = {
      title: d.title,
      type: d.type,
      status: d.status ?? 'PLANNING',
      eventDate: d.eventDate ? new Date(d.eventDate) : null,
      guestCount: d.guestCount,
      estimatedBudget: d.estimatedBudget,
      location: d.location,
      venueId: d.venueId || null,
      packageId: d.packageId || null,
      coordinatorId: d.coordinatorId || null,
      clientId: d.clientId || null,
      description: d.description,
      specialRequirements: d.specialRequirements,
    }

    let event
    if (d.venueId && d.eventDate) {
      const dateIso = toIsoDate(new Date(d.eventDate))
      try {
        event = await db.$transaction(async (tx) => {
          await assertVenueFreeTx(tx, d.venueId as string, dateIso)
          const ev = await tx.event.create({ data })
          await bookVenueDateTx(tx, d.venueId as string, dateIso)
          return ev
        })
      } catch (txErr) {
        if (txErr instanceof ConflictError) {
          return bad('Venue is already booked on this date. Please resolve the conflict.', 409)
        }
        throw txErr
      }
    } else {
      event = await db.event.create({ data })
    }

    await logActivity(session.email ?? 'admin', 'event.create', 'Event', event.id, { title: d.title })
    return ok({ event }, { status: 201 })
  } catch (err) {
    return errorResponse(err, 'Could not create event (duplicate value)')
  }
}
