import { NextRequest } from 'next/server'
import { z } from 'zod'
import { VENDOR_CATEGORIES, VENDOR_STATUSES } from '@/lib/constants'
import { bad, ok, getAdminSession, parseBody, sameOriginGuard, logActivity } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { errorResponse, mapVendor } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

const PostBodySchema = z.object({
  businessName: z.string().trim().min(1).max(200),
  businessNameBn: z.string().trim().max(200).optional(),
  category: z.enum(VENDOR_CATEGORIES),
  contactPerson: z.string().trim().max(120).optional(),
  phone: z.string().trim().max(30).optional(),
  email: z.string().trim().toLowerCase().email().max(200).optional(),
  description: z.string().trim().min(1).max(4000),
  coverImage: z.string().trim().max(1000).optional(),
  portfolioImages: z.array(z.string().max(1000)).max(20).optional(),
  serviceAreas: z.array(z.string().max(100)).max(30).optional(),
  adminNotes: z.string().trim().max(2000).optional(),
  availabilityStatus: z.enum(VENDOR_STATUSES).optional(),
  rating: z.coerce.number().min(0).max(5).optional(),
  isActive: z.boolean().optional(),
})

export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const vendors = await db.vendor.findMany({ orderBy: { createdAt: 'desc' } })
    return ok({ vendors: vendors.map(mapVendor) })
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

    const vendor = await db.vendor.create({
      data: {
        businessName: d.businessName,
        businessNameBn: d.businessNameBn,
        category: d.category,
        contactPerson: d.contactPerson,
        phone: d.phone,
        email: d.email,
        description: d.description,
        coverImage: d.coverImage,
        portfolioImages: d.portfolioImages ? JSON.stringify(d.portfolioImages) : '[]',
        serviceAreas: d.serviceAreas ? JSON.stringify(d.serviceAreas) : '[]',
        adminNotes: d.adminNotes,
        availabilityStatus: d.availabilityStatus ?? 'AVAILABLE',
        rating: d.rating ?? 4.5,
        isActive: d.isActive ?? true,
      },
    })

    await logActivity(session.email ?? 'admin', 'vendor.create', 'Vendor', vendor.id, {
      businessName: d.businessName,
    })
    return ok({ vendor: mapVendor(vendor) }, { status: 201 })
  } catch (err) {
    return errorResponse(err, 'Could not create vendor')
  }
}
