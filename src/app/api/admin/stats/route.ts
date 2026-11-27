import { NextRequest } from 'next/server'
import { bad, ok, getAdminSession } from '@/lib/api-utils'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const now = new Date()
    const [
      totalEvents,
      upcomingEvents,
      completedEvents,
      pendingInquiries,
      activeClients,
      totalVendors,
      revenueAgg,
      upcomingConsultations,
      unreadNotifications,
      recentBookings,
      recentActivity,
      eventsByType,
    ] = await Promise.all([
      db.event.count(),
      db.event.count({ where: { eventDate: { gte: now }, status: { not: 'CANCELLED' } } }),
      db.event.count({ where: { status: 'COMPLETED' } }),
      db.booking.count({ where: { status: 'PENDING' } }),
      db.client.count({ where: { events: { some: {} } } }),
      db.vendor.count({ where: { isActive: true } }),
      db.payment.aggregate({ _sum: { amount: true } }),
      db.consultation.count({
        where: { status: { in: ['PENDING', 'SCHEDULED'] }, preferredDate: { gte: now } },
      }),
      db.notification.count({ where: { target: 'ADMIN', isRead: false } }),
      db.booking.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: { id: true, fullName: true, eventType: true, preferredDate: true, status: true },
      }),
      db.activityLog.findMany({ orderBy: { createdAt: 'desc' }, take: 10 }),
      db.event.groupBy({ by: ['type'], _count: { _all: true } }),
    ])

    return ok({
      stats: {
        totalEvents,
        upcomingEvents,
        completedEvents,
        pendingInquiries,
        activeClients,
        totalVendors,
        revenueTotal: revenueAgg._sum.amount ?? 0,
        upcomingConsultations,
        unreadNotifications,
      },
      recentBookings,
      recentActivity,
      eventsByType: eventsByType.map((g) => ({ type: g.type, count: g._count._all })),
    })
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}
