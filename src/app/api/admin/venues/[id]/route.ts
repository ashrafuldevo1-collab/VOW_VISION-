import { NextRequest } from 'next/server'
import { z } from 'zod'
import { VENUE_TYPES } from '@/lib/constants'
import { bad, ok, forbidden, getAdminSession, parseBody, sameOriginGuard, logActivity } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { errorResponse, mapVenue, insufficientRole, isSuperOrManager, slugify } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

const AmenitySchema = z.object({
  en: z.string().trim().max(200),
  bn: z.string().trim().max(200),
})

const PatchBodySchema = z.object({
  name: z.string().trim().min(1).max(200).optional(),
  nameBn: z.string().trim().max(200).optional(),
  slug: z.string().trim().max(100).optional(),
  type: z.enum(VENUE_TYPES).optional(),
  description: z.string().trim().min(1).max(4000).optional(),
  descriptionBn: z.string().trim().max(4000).optional(),
  location: z.string().trim().min(1).max(200).optional(),
  locationBn: z.string().trim().max(200).optional(),
  capacityMin: z.coerce.number().int().min(0).max(100000).optional(),
  capacityMax: z.coerce.number().int().min(0).max(100000).optional(),
  priceFrom: z.coerce.number().min(0).max(100000000).optional(),
  coverImage: z.string().trim().min(1).max(1000).optional(),
  images: z.array(z.string().max(1000)).max(20).optional(),
  amenities: z.array(AmenitySchema).max(30).optional(),
  isActive: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  blockedDates: z.array(z.string().max(10)).max(365).optional(),
})

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const { id } = await params
    const existing = await db.venue.findUnique({ where: { id } })
    if (!existing) return bad('Venue not found', 404)

    const parsed = await parseBody(req, PatchBodySchema)
    if ('error' in parsed) return parsed.error
    const d = parsed.data

    const venue = await db.venue.update({
      where: { id },
      data: {
        ...(d.name !== undefined ? { name: d.name } : {}),
        ...(d.nameBn !== undefined ? { nameBn: d.nameBn } : {}),
        ...(d.slug !== undefined ? { slug: slugify(d.slug) } : {}),
        ...(d.type !== undefined ? { type: d.type } : {}),
        ...(d.description !== undefined ? { description: d.description } : {}),
        ...(d.descriptionBn !== undefined ? { descriptionBn: d.descriptionBn } : {}),
        ...(d.location !== undefined ? { location: d.location } : {}),
        ...(d.locationBn !== undefined ? { locationBn: d.locationBn } : {}),
        ...(d.capacityMin !== undefined ? { capacityMin: d.capacityMin } : {}),
        ...(d.capacityMax !== undefined ? { capacityMax: d.capacityMax } : {}),
        ...(d.priceFrom !== undefined ? { priceFrom: d.priceFrom } : {}),
        ...(d.coverImage !== undefined ? { coverImage: d.coverImage } : {}),
        ...(d.images !== undefined ? { images: JSON.stringify(d.images) } : {}),
        ...(d.amenities !== undefined ? { amenities: JSON.stringify(d.amenities) } : {}),
        ...(d.isActive !== undefined ? { isActive: d.isActive } : {}),
        ...(d.isFeatured !== undefined ? { isFeatured: d.isFeatured } : {}),
      },
    })

    // sync blocked dates: upsert listed, remove stale BLOCKED rows no longer listed
    if (d.blockedDates !== undefined) {
      const dates = Array.from(
        new Set(d.blockedDates.map((s) => s.trim()).filter((s) => /^\d{4}-\d{2}-\d{2}$/.test(s)))
      )
      for (const date of dates) {
        await db.venueAvailability.upsert({
          where: { venueId_date: { venueId: id, date } },
          create: { venueId: id, date, status: 'BLOCKED' },
          update: { status: 'BLOCKED' },
        })
      }
      await db.venueAvailability.deleteMany({
        where: { venueId: id, status: 'BLOCKED', date: { notIn: dates } },
      })
    }

    await logActivity(session.email ?? 'admin', 'venue.update', 'Venue', id, d)
    return ok({ venue: mapVenue(venue) })
  } catch (err) {
    return errorResponse(err, 'Slug or value already exists')
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)
    if (!isSuperOrManager(session)) return insufficientRole()

    const { id } = await params
    const existing = await db.venue.findUnique({ where: { id } })
    if (!existing) return bad('Venue not found', 404)

    await db.event.updateMany({ where: { venueId: id }, data: { venueId: null } })
    // availability rows cascade with the venue
    await db.venue.delete({ where: { id } })

    await logActivity(session.email ?? 'admin', 'venue.delete', 'Venue', id, { name: existing.name })
    return ok({ ok: true })
  } catch (err) {
    return errorResponse(err, 'Venue delete failed')
  }
}
