import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { bad, ok } from '@/lib/api-utils'

export const dynamic = 'force-dynamic'

/**
 * Public portfolio event detail.
 * Sensitive fields (client contact, guests, budget, quotations, admin notes)
 * are intentionally stripped.
 */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const event = await db.event.findUnique({
      where: { id },
      include: { venue: true, pkg: true },
    })
    if (!event) return bad('Event not found', 404)

    return ok({
      event: {
        id: event.id,
        title: event.title,
        type: event.type,
        status: event.status,
        eventDate: event.eventDate,
        location: event.location,
        description: event.description,
        venue: event.venue
          ? {
              name: event.venue.name,
              slug: event.venue.slug,
              coverImage: event.venue.coverImage,
              location: event.venue.location,
            }
          : null,
        package: event.pkg
          ? {
              name: event.pkg.name,
              slug: event.pkg.slug,
              coverImage: event.pkg.coverImage,
            }
          : null,
      },
    })
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}
