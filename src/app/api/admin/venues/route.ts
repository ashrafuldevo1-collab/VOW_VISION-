import { NextRequest } from 'next/server'
import { z } from 'zod'
import { VENUE_TYPES } from '@/lib/constants'
import { bad, ok, getAdminSession, parseBody, sameOriginGuard, logActivity } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { errorResponse, mapVenue, slugify } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

const AmenitySchema = z.object({
  en: z.string().trim().max(200),
  bn: z.string().trim().max(200),
})

const PostBodySchema = z.object({
  name: z.string().trim().min(1).max(200),
  nameBn: z.string().trim().max(200).optional(),
  slug: z.string().trim().max(100).optional(),
  type: z.enum(VENUE_TYPES),
  description: z.string().trim().min(1).max(4000),
  descriptionBn: z.string().trim().max(4000).optional(),
  location: z.string().trim().min(1).max(200),
  locationBn: z.string().trim().max(200).optional(),
  capacityMin: z.coerce.number().int().min(0).max(100000).optional(),
  capacityMax: z.coerce.number().int().min(0).max(100000).optional(),
  priceFrom: z.coerce.number().min(0).max(100000000).optional(),
  coverImage: z.string().trim().min(1).max(1000),
  images: z.array(z.string().max(1000)).max(20).optional(),
  amenities: z.array(AmenitySchema).max(30).optional(),
  isActive: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  blockedDates: z.array(z.string().max(10)).max(365).optional(),
})

export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const venues = await db.venue.findMany({ orderBy: { createdAt: 'desc' } })
    return ok({ venues: venues.map(mapVenue) })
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

    const venue = await db.venue.create({
      data: {
        name: d.name,
        nameBn: d.nameBn,
        slug: d.slug ? slugify(d.slug) : slugify(d.name),
        type: d.type,
        description: d.description,
        descriptionBn: d.descriptionBn,
        location: d.location,
        locationBn: d.locationBn,
        capacityMin: d.capacityMin ?? 50,
        capacityMax: d.capacityMax ?? 500,
        priceFrom: d.priceFrom ?? 0,
        coverImage: d.coverImage,
        images: d.images ? JSON.stringify(d.images) : '[]',
        amenities: d.amenities ? JSON.stringify(d.amenities) : '[]',
        isActive: d.isActive ?? true,
        isFeatured: d.isFeatured ?? false,
      },
    })

    if (d.blockedDates && d.blockedDates.length) {
      const dates = Array.from(
        new Set(d.blockedDates.map((s) => s.trim()).filter((s) => /^\d{4}-\d{2}-\d{2}$/.test(s)))
      )
      for (const date of dates) {
        await db.venueAvailability.upsert({
          where: { venueId_date: { venueId: venue.id, date } },
          create: { venueId: venue.id, date, status: 'BLOCKED' },
          update: { status: 'BLOCKED' },
        })
      }
    }

    await logActivity(session.email ?? 'admin', 'venue.create', 'Venue', venue.id, { name: d.name })
    return ok({ venue: mapVenue(venue) }, { status: 201 })
  } catch (err) {
    return errorResponse(err, 'Slug or value already exists')
  }
}
