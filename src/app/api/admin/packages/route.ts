import { NextRequest } from 'next/server'
import { z } from 'zod'
import { EVENT_TYPES, PRICING_TYPES } from '@/lib/constants'
import { bad, ok, getAdminSession, parseBody, sameOriginGuard, logActivity } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { errorResponse, mapPackage, slugify } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

const ServiceSchema = z.object({
  en: z.string().trim().max(500),
  bn: z.string().trim().max(500),
})
const AddOnSchema = z.object({
  en: z.string().trim().max(500),
  bn: z.string().trim().max(500),
  price: z.union([z.number(), z.string()]).optional(),
})

const PostBodySchema = z.object({
  name: z.string().trim().min(1).max(200),
  nameBn: z.string().trim().max(200).optional(),
  slug: z.string().trim().max(100).optional(),
  category: z.enum(EVENT_TYPES),
  description: z.string().trim().min(1).max(4000),
  descriptionBn: z.string().trim().max(4000).optional(),
  coverImage: z.string().trim().min(1).max(1000),
  gallery: z.array(z.string().max(1000)).max(20).optional(),
  startingPrice: z.coerce.number().min(0).max(100000000).optional(),
  currency: z.string().trim().max(10).optional(),
  pricingType: z.enum(PRICING_TYPES).optional(),
  includedServices: z.array(ServiceSchema).max(40).optional(),
  addOns: z.array(AddOnSchema).max(40).optional(),
  guestCapacity: z.string().trim().max(100).optional(),
  duration: z.string().trim().max(100).optional(),
  featured: z.boolean().optional(),
  isAvailable: z.boolean().optional(),
  order: z.coerce.number().int().min(0).max(10000).optional(),
})

export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const packages = await db.eventPackage.findMany({ orderBy: { order: 'asc' } })
    return ok({ packages: packages.map(mapPackage) })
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

    const pkg = await db.eventPackage.create({
      data: {
        name: d.name,
        nameBn: d.nameBn,
        slug: d.slug ? slugify(d.slug) : slugify(d.name),
        category: d.category,
        description: d.description,
        descriptionBn: d.descriptionBn,
        coverImage: d.coverImage,
        gallery: d.gallery ? JSON.stringify(d.gallery) : '[]',
        startingPrice: d.startingPrice ?? 0,
        currency: d.currency ?? 'USD',
        pricingType: d.pricingType ?? 'CUSTOM',
        includedServices: d.includedServices ? JSON.stringify(d.includedServices) : '[]',
        addOns: d.addOns ? JSON.stringify(d.addOns) : '[]',
        guestCapacity: d.guestCapacity,
        duration: d.duration,
        featured: d.featured ?? false,
        isAvailable: d.isAvailable ?? true,
        order: d.order ?? 0,
      },
    })

    await logActivity(session.email ?? 'admin', 'package.create', 'EventPackage', pkg.id, { name: d.name })
    return ok({ package: mapPackage(pkg) }, { status: 201 })
  } catch (err) {
    return errorResponse(err, 'Slug or value already exists')
  }
}
