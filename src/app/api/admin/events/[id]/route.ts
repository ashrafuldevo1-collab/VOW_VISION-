import { NextRequest } from 'next/server'
import { z } from 'zod'
import { EVENT_TYPES, EVENT_STATUSES } from '@/lib/constants'
import { bad, ok, forbidden, getAdminSession, parseBody, sameOriginGuard, logActivity, toIsoDate, jsonArr } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { errorResponse, firstInvalidRef, insufficientRole, isSuperOrManager, ConflictError, mapTask, mapTimeline, mapGuest, mapQuotation } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

const BodySchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  type: z.enum(EVENT_TYPES).optional(),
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

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const { id } = await params
    const event = await db.event.findUnique({
      where: { id },
      include: {
        client: true,
        venue: true,
        pkg: true,
        coordinator: { select: { id: true, name: true, email: true } },
        timelines: { orderBy: { order: 'asc' } },
        tasks: { orderBy: { order: 'asc' } },
        guests: { orderBy: { createdAt: 'asc' } },
        budget: {
          include: {
            items: { orderBy: { createdAt: 'asc' } },
            payments: { orderBy: { paidAt: 'desc' } },
          },
        },
        vendorAssignments: { include: { vendor: true }, orderBy: { assignedAt: 'desc' } },
        documents: { orderBy: { uploadedAt: 'desc' } },
        quotations: { orderBy: { createdAt: 'desc' } },
        consultations: { orderBy: { createdAt: 'desc' } },
      },
    })
    if (!event) return bad('Event not found', 404)

    return ok({
      event: {
        id: event.id,
        title: event.title,
        type: event.type,
        status: event.status,
        eventDate: event.eventDate,
        guestCount: event.guestCount,
        estimatedBudget: event.estimatedBudget,
        location: event.location,
        description: event.description,
        specialRequirements: event.specialRequirements,
        referenceImages: jsonArr<string>(event.referenceImages),
        createdAt: event.createdAt,
        updatedAt: event.updatedAt,
        client: event.client
          ? {
              id: event.client.id,
              name: event.client.name,
              email: event.client.email,
              phone: event.client.phone,
              accessCode: event.client.accessCode,
            }
          : null,
        venue: event.venue
          ? {
              id: event.venue.id,
              name: event.venue.name,
              slug: event.venue.slug,
              location: event.venue.location,
              coverImage: event.venue.coverImage,
            }
          : null,
        package: event.pkg ? { id: event.pkg.id, name: event.pkg.name, slug: event.pkg.slug } : null,
        coordinator: event.coordinator,
      },
      timelines: event.timelines.map(mapTimeline),
      tasks: event.tasks.map(mapTask),
      guests: event.guests.map(mapGuest),
      budget: event.budget
        ? {
            id: event.budget.id,
            eventId: event.budget.eventId,
            estimatedTotal: event.budget.estimatedTotal,
            items: event.budget.items,
            payments: event.budget.payments,
          }
        : null,
      vendorAssignments: event.vendorAssignments.map((va) => ({
        id: va.id,
        vendorId: va.vendorId,
        eventId: va.eventId,
        role: va.role,
        status: va.status,
        cost: va.cost,
        assignedAt: va.assignedAt,
        vendor: {
          id: va.vendor.id,
          businessName: va.vendor.businessName,
          category: va.vendor.category,
        },
      })),
      documents: event.documents.map((doc) => ({
        id: doc.id,
        name: doc.name,
        url: doc.url,
        type: doc.type,
        isPrivate: doc.isPrivate,
        uploadedAt: doc.uploadedAt,
      })),
      quotations: event.quotations.map(mapQuotation),
      consultations: event.consultations.map((c) => ({
        id: c.id,
        name: c.name,
        email: c.email,
        phone: c.phone,
        eventType: c.eventType,
        preferredDate: c.preferredDate,
        preferredTime: c.preferredTime,
        status: c.status,
        message: c.message,
        adminNotes: c.adminNotes,
        createdAt: c.createdAt,
      })),
    })
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const { id } = await params
    const existing = await db.event.findUnique({ where: { id } })
    if (!existing) return bad('Event not found', 404)

    const parsed = await parseBody(req, BodySchema)
    if ('error' in parsed) return parsed.error
    const d = parsed.data

    // resolve the effective venueId / eventDate after this patch
    const newVenueId = d.venueId !== undefined ? d.venueId || null : existing.venueId
    const newDate =
      d.eventDate !== undefined ? (d.eventDate ? new Date(d.eventDate) : null) : existing.eventDate

    const invalidRef = await firstInvalidRef({
      venueId: d.venueId || undefined,
      packageId: d.packageId || undefined,
      coordinatorId: d.coordinatorId || undefined,
      clientId: d.clientId || undefined,
    })
    if (invalidRef) return bad(`Invalid ${invalidRef}: related record not found`, 422)

    const data = {
      ...(d.title !== undefined ? { title: d.title } : {}),
      ...(d.type !== undefined ? { type: d.type } : {}),
      ...(d.status !== undefined ? { status: d.status } : {}),
      ...(d.eventDate !== undefined ? { eventDate: d.eventDate ? new Date(d.eventDate) : null } : {}),
      ...(d.guestCount !== undefined ? { guestCount: d.guestCount } : {}),
      ...(d.estimatedBudget !== undefined ? { estimatedBudget: d.estimatedBudget } : {}),
      ...(d.location !== undefined ? { location: d.location } : {}),
      ...(d.venueId !== undefined ? { venueId: d.venueId || null } : {}),
      ...(d.packageId !== undefined ? { packageId: d.packageId || null } : {}),
      ...(d.coordinatorId !== undefined ? { coordinatorId: d.coordinatorId || null } : {}),
      ...(d.clientId !== undefined ? { clientId: d.clientId || null } : {}),
      ...(d.description !== undefined ? { description: d.description } : {}),
      ...(d.specialRequirements !== undefined ? { specialRequirements: d.specialRequirements } : {}),
    }

    const oldDateIso = existing.eventDate ? toIsoDate(existing.eventDate) : null
    const newDateIso = newDate ? toIsoDate(newDate) : null
    const pairChanged =
      !!newVenueId && !!newDateIso && (newVenueId !== existing.venueId || newDateIso !== oldDateIso)

    if (pairChanged) {
      // availability enforcement in a single transaction: free old pair, verify new pair, book it
      try {
        await db.$transaction(async (tx) => {
          if (existing.venueId && oldDateIso && (existing.venueId !== newVenueId || oldDateIso !== newDateIso)) {
            await tx.venueAvailability.deleteMany({
              where: { venueId: existing.venueId, date: oldDateIso, status: 'BOOKED' },
            })
          }
          const conflict = await tx.venueAvailability.findFirst({
            where: { venueId: newVenueId as string, date: newDateIso as string, status: { in: ['BOOKED', 'BLOCKED'] } },
          })
          if (conflict) throw new ConflictError()
          await tx.event.update({ where: { id }, data })
          await tx.venueAvailability.create({
            data: { venueId: newVenueId as string, date: newDateIso as string, status: 'BOOKED' },
          })
        })
      } catch (txErr) {
        if (txErr instanceof ConflictError) {
          return bad('Venue is already booked on this date. Please resolve the conflict.', 409)
        }
        throw txErr
      }
    } else {
      await db.event.update({ where: { id }, data })
    }

    // cancelling the event frees its BOOKED venue date
    if (d.status === 'CANCELLED' && newVenueId && newDateIso) {
      await db.venueAvailability.deleteMany({
        where: { venueId: newVenueId, date: newDateIso, status: 'BOOKED' },
      })
    }

    await logActivity(session.email ?? 'admin', 'event.update', 'Event', id, d)
    const event = await db.event.findUnique({ where: { id } })
    return ok({ event })
  } catch (err) {
    return errorResponse(err, 'Event update failed')
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)
    if (!isSuperOrManager(session)) return insufficientRole()

    const { id } = await params
    const existing = await db.event.findUnique({ where: { id } })
    if (!existing) return bad('Event not found', 404)

    // free the BOOKED venue date
    if (existing.venueId && existing.eventDate) {
      await db.venueAvailability.deleteMany({
        where: { venueId: existing.venueId, date: toIsoDate(existing.eventDate), status: 'BOOKED' },
      })
    }

    // Quotation.eventId has no cascade in the schema -> delete manually
    await db.quotation.deleteMany({ where: { eventId: id } })
    // Consultation / Booking references have no cascade -> detach
    await db.consultation.updateMany({ where: { eventId: id }, data: { eventId: null } })
    await db.booking.updateMany({ where: { eventId: id }, data: { eventId: null } })

    // timelines, tasks, guests, assignments, budget, documents, notifications cascade
    await db.event.delete({ where: { id } })

    await logActivity(session.email ?? 'admin', 'event.delete', 'Event', id, { title: existing.title })
    return ok({ ok: true })
  } catch (err) {
    return errorResponse(err, 'Event delete failed')
  }
}
