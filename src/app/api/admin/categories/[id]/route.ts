import { NextRequest } from 'next/server'
import { z } from 'zod'
import { bad, ok, getAdminSession, parseBody, sameOriginGuard, logActivity } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { errorResponse } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

const HighlightSchema = z.object({
  title: z.string().trim().max(200),
  titleBn: z.string().trim().max(200).optional(),
  en: z.string().trim().max(500),
  bn: z.string().trim().max(500),
})

const PatchBodySchema = z.object({
  key: z.string().trim().max(40).optional(),
  name: z.string().trim().max(200).optional(),
  nameBn: z.string().trim().max(200).optional(),
  tagline: z.string().trim().max(300).optional(),
  taglineBn: z.string().trim().max(300).optional(),
  description: z.string().trim().max(2000).optional(),
  descriptionBn: z.string().trim().max(2000).optional(),
  longDescription: z.string().trim().max(4000).optional(),
  longDescriptionBn: z.string().trim().max(4000).optional(),
  heroImage: z.string().trim().max(1000).optional(),
  gallery: z.array(z.string().max(1000)).max(20).optional(),
  highlights: z.array(HighlightSchema).max(20).optional(),
  order: z.coerce.number().int().min(0).max(10000).optional(),
  isPublished: z.boolean().optional(),
})

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const { id } = await params
    const existing = await db.eventCategory.findUnique({ where: { id } })
    if (!existing) return bad('Category not found', 404)

    const parsed = await parseBody(req, PatchBodySchema)
    if ('error' in parsed) return parsed.error
    const d = parsed.data

    const category = await db.eventCategory.update({
      where: { id },
      data: {
        ...(d.key !== undefined ? { key: d.key.toUpperCase() } : {}),
        ...(d.name !== undefined ? { name: d.name } : {}),
        ...(d.nameBn !== undefined ? { nameBn: d.nameBn } : {}),
        ...(d.tagline !== undefined ? { tagline: d.tagline } : {}),
        ...(d.taglineBn !== undefined ? { taglineBn: d.taglineBn } : {}),
        ...(d.description !== undefined ? { description: d.description } : {}),
        ...(d.descriptionBn !== undefined ? { descriptionBn: d.descriptionBn } : {}),
        ...(d.longDescription !== undefined ? { longDescription: d.longDescription } : {}),
        ...(d.longDescriptionBn !== undefined ? { longDescriptionBn: d.longDescriptionBn } : {}),
        ...(d.heroImage !== undefined ? { heroImage: d.heroImage } : {}),
        ...(d.gallery !== undefined ? { gallery: JSON.stringify(d.gallery) } : {}),
        ...(d.highlights !== undefined ? { highlights: JSON.stringify(d.highlights) } : {}),
        ...(d.order !== undefined ? { order: d.order } : {}),
        ...(d.isPublished !== undefined ? { isPublished: d.isPublished } : {}),
      },
    })

    await logActivity(session.email ?? 'admin', 'category.update', 'EventCategory', id, { key: category.key })
    return ok({ category })
  } catch (err) {
    return errorResponse(err, 'Category key already exists')
  }
}
