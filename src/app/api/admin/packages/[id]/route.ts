import { NextRequest } from 'next/server'
import { z } from 'zod'
import { EVENT_TYPES, PRICING_TYPES } from '@/lib/constants'
import { bad, ok, forbidden, getAdminSession, parseBody, sameOriginGuard, logActivity } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { errorResponse, mapPackage, insufficientRole, isSuperOrManager, slugify } from '@/app/api/_shared'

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

const PatchBodySchema = z.object({
  name: z.string().trim().min(1).max(200).optional(),
  nameBn: z.string().trim().max(200).optional(),
  slug: z.string().trim().max(100).optional(),
  category: z.enum(EVENT_TYPES).optional(),
  description: z.string().trim().min(1).max(4000).optional(),
  descriptionBn: z.string().trim().max(4000).optional(),
  coverImage: z.string().trim().min(1).max(1000).optional(),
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

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const { id } = await params
    const existing = await db.eventPackage.findUnique({ where: { id } })
    if (!existing) return bad('Package not found', 404)

    const parsed = await parseBody(req, PatchBodySchema)
    if ('error' in parsed) return parsed.error
    const d = parsed.data

    const pkg = await db.eventPackage.update({
      where: { id },
      data: {
        ...(d.name !== undefined ? { name: d.name } : {}),
        ...(d.nameBn !== undefined ? { nameBn: d.nameBn } : {}),
        ...(d.slug !== undefined ? { slug: slugify(d.slug) } : {}),
        ...(d.category !== undefined ? { category: d.category } : {}),
        ...(d.description !== undefined ? { description: d.description } : {}),
        ...(d.descriptionBn !== undefined ? { descriptionBn: d.descriptionBn } : {}),
        ...(d.coverImage !== undefined ? { coverImage: d.coverImage } : {}),
        ...(d.gallery !== undefined ? { gallery: JSON.stringify(d.gallery) } : {}),
        ...(d.startingPrice !== undefined ? { startingPrice: d.startingPrice } : {}),
        ...(d.currency !== undefined ? { currency: d.currency } : {}),
        ...(d.pricingType !== undefined ? { pricingType: d.pricingType } : {}),
        ...(d.includedServices !== undefined ? { includedServices: JSON.stringify(d.includedServices) } : {}),
        ...(d.addOns !== undefined ? { addOns: JSON.stringify(d.addOns) } : {}),
        ...(d.guestCapacity !== undefined ? { guestCapacity: d.guestCapacity } : {}),
        ...(d.duration !== undefined ? { duration: d.duration } : {}),
        ...(d.featured !== undefined ? { featured: d.featured } : {}),
        ...(d.isAvailable !== undefined ? { isAvailable: d.isAvailable } : {}),
        ...(d.order !== undefined ? { order: d.order } : {}),
      },
    })

    await logActivity(session.email ?? 'admin', 'package.update', 'EventPackage', id, d)
    return ok({ package: mapPackage(pkg) })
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
    const existing = await db.eventPackage.findUnique({ where: { id } })
    if (!existing) return bad('Package not found', 404)

    // detach references, then delete
    await db.booking.updateMany({ where: { packageId: id }, data: { packageId: null } })
    await db.event.updateMany({ where: { packageId: id }, data: { packageId: null } })
    await db.eventPackage.delete({ where: { id } })

    await logActivity(session.email ?? 'admin', 'package.delete', 'EventPackage', id, { name: existing.name })
    return ok({ ok: true })
  } catch (err) {
    return errorResponse(err, 'Package delete failed')
  }
}
