import { NextRequest } from 'next/server'
import { z } from 'zod'
import { VENDOR_CATEGORIES, VENDOR_STATUSES } from '@/lib/constants'
import { bad, ok, forbidden, getAdminSession, parseBody, sameOriginGuard, logActivity } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { errorResponse, mapVendor, insufficientRole, isSuperOrManager } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

const PatchBodySchema = z.object({
  businessName: z.string().trim().min(1).max(200).optional(),
  businessNameBn: z.string().trim().max(200).optional(),
  category: z.enum(VENDOR_CATEGORIES).optional(),
  contactPerson: z.string().trim().max(120).optional(),
  phone: z.string().trim().max(30).optional(),
  email: z.string().trim().toLowerCase().email().max(200).optional(),
  description: z.string().trim().min(1).max(4000).optional(),
  coverImage: z.string().trim().max(1000).optional(),
  portfolioImages: z.array(z.string().max(1000)).max(20).optional(),
  serviceAreas: z.array(z.string().max(100)).max(30).optional(),
  adminNotes: z.string().trim().max(2000).optional(),
  availabilityStatus: z.enum(VENDOR_STATUSES).optional(),
  rating: z.coerce.number().min(0).max(5).optional(),
  isActive: z.boolean().optional(),
})

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const { id } = await params
    const existing = await db.vendor.findUnique({ where: { id } })
    if (!existing) return bad('Vendor not found', 404)

    const parsed = await parseBody(req, PatchBodySchema)
    if ('error' in parsed) return parsed.error
    const d = parsed.data

    const vendor = await db.vendor.update({
      where: { id },
      data: {
        ...(d.businessName !== undefined ? { businessName: d.businessName } : {}),
        ...(d.businessNameBn !== undefined ? { businessNameBn: d.businessNameBn } : {}),
        ...(d.category !== undefined ? { category: d.category } : {}),
        ...(d.contactPerson !== undefined ? { contactPerson: d.contactPerson } : {}),
        ...(d.phone !== undefined ? { phone: d.phone } : {}),
        ...(d.email !== undefined ? { email: d.email } : {}),
        ...(d.description !== undefined ? { description: d.description } : {}),
        ...(d.coverImage !== undefined ? { coverImage: d.coverImage } : {}),
        ...(d.portfolioImages !== undefined ? { portfolioImages: JSON.stringify(d.portfolioImages) } : {}),
        ...(d.serviceAreas !== undefined ? { serviceAreas: JSON.stringify(d.serviceAreas) } : {}),
        ...(d.adminNotes !== undefined ? { adminNotes: d.adminNotes } : {}),
        ...(d.availabilityStatus !== undefined ? { availabilityStatus: d.availabilityStatus } : {}),
        ...(d.rating !== undefined ? { rating: d.rating } : {}),
        ...(d.isActive !== undefined ? { isActive: d.isActive } : {}),
      },
    })

    await logActivity(session.email ?? 'admin', 'vendor.update', 'Vendor', id, d)
    return ok({ vendor: mapVendor(vendor) })
  } catch (err) {
    return errorResponse(err, 'Vendor update failed')
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)
    if (!isSuperOrManager(session)) return insufficientRole()

    const { id } = await params
    const existing = await db.vendor.findUnique({ where: { id } })
    if (!existing) return bad('Vendor not found', 404)

    // VendorAssignment.vendor has onDelete: Cascade -> assignments are removed automatically
    await db.vendor.delete({ where: { id } })

    await logActivity(session.email ?? 'admin', 'vendor.delete', 'Vendor', id, {
      businessName: existing.businessName,
    })
    return ok({ ok: true })
  } catch (err) {
    return errorResponse(err, 'Vendor delete failed')
  }
}
