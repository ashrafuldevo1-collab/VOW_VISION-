import { NextRequest } from 'next/server'
import { bad, ok, forbidden, getClientSession } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { mapTimeline, mapTask, mapGuest } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest, { params }: { params: Promise<{ eventId: string }> }) {
  try {
    const session = await getClientSession(req)
    if (!session) return bad('Unauthorized', 401)

    const { eventId } = await params
    const event = await db.event.findUnique({
      where: { id: eventId },
      include: {
        venue: true,
        pkg: true,
        client: true,
        coordinator: true,
        timelines: { orderBy: { order: 'asc' } },
        tasks: { orderBy: { order: 'asc' } },
        guests: { orderBy: { createdAt: 'asc' } },
        vendorAssignments: { include: { vendor: true }, orderBy: { assignedAt: 'desc' } },
        documents: { orderBy: { uploadedAt: 'desc' } },
        quotations: { orderBy: { createdAt: 'desc' } },
        consultations: { orderBy: { createdAt: 'desc' } },
        budget: {
          include: {
            items: { orderBy: { createdAt: 'asc' } },
            payments: { orderBy: { paidAt: 'desc' } },
          },
        },
      },
    })
    if (!event) return bad('Event not found', 404)
    if (event.clientId !== session.sub) return forbidden('You do not have access to this event')

    const notifications = await db.notification.findMany({
      where: { target: 'CLIENT', clientId: session.sub },
      orderBy: { createdAt: 'desc' },
      take: 20,
    })

    return ok({
      event: {
        id: event.id,
        title: event.title,
        type: event.type,
        status: event.status,
        eventDate: event.eventDate,
        guestCount: event.guestCount,
        location: event.location,
        description: event.description,
        specialRequirements: event.specialRequirements,
        venue: event.venue
          ? {
              id: event.venue.id,
              name: event.venue.name,
              location: event.venue.location,
              coverImage: event.venue.coverImage,
            }
          : null,
        package: event.pkg ? { id: event.pkg.id, name: event.pkg.name, slug: event.pkg.slug } : null,
        coordinator: event.coordinator ? { name: event.coordinator.name } : null,
        client: { name: event.client?.name ?? 'Client' },
      },
      timelines: event.timelines.map(mapTimeline),
      tasks: event.tasks.map(mapTask),
      budget: event.budget
        ? {
            id: event.budget.id,
            estimatedTotal: event.budget.estimatedTotal,
            items: event.budget.items.map((it) => ({
              id: it.id,
              category: it.category,
              description: it.description,
              estimatedAmount: it.estimatedAmount,
              actualAmount: it.actualAmount,
              status: it.status,
            })),
            payments: event.budget.payments.map((p) => ({
              id: p.id,
              amount: p.amount,
              method: p.method,
              reference: p.reference,
              note: p.note,
              paidAt: p.paidAt,
            })),
          }
        : null,
      guests: event.guests.map(mapGuest),
      vendors: event.vendorAssignments.map((va) => ({
        id: va.id,
        vendorName: va.vendor.businessName,
        vendorCategory: va.vendor.category,
        role: va.role,
        status: va.status,
        cost: va.cost,
      })),
      documents: event.documents.map((doc) => ({
        id: doc.id,
        name: doc.name,
        url: doc.url,
        type: doc.type,
        isPrivate: doc.isPrivate,
        uploadedAt: doc.uploadedAt,
      })),
      quotations: event.quotations
        .filter((q) => q.status === 'SENT' || q.status === 'ACCEPTED')
        .map((q) => ({
          id: q.id,
          title: q.title,
          totalAmount: q.totalAmount,
          status: q.status,
          validUntil: q.validUntil,
        })),
      meetings: event.consultations.map((c) => ({
        id: c.id,
        name: c.name,
        email: c.email,
        phone: c.phone,
        preferredDate: c.preferredDate,
        preferredTime: c.preferredTime,
        status: c.status,
        message: c.message,
      })),
      notifications: notifications.map((n) => ({
        id: n.id,
        title: n.title,
        message: n.message,
        kind: n.kind,
        isRead: n.isRead,
        createdAt: n.createdAt,
      })),
    })
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}
