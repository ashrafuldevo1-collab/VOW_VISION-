import { NextRequest } from 'next/server'
import { z } from 'zod'
import { bad, ok, forbidden, getAdminSession, parseBody, sameOriginGuard, logActivity } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { errorResponse, insufficientRole, isSuperOrManager } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

const PatchBodySchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  titleBn: z.string().trim().max(200).optional(),
  category: z.string().trim().max(60).optional(),
  imageUrl: z.string().trim().min(1).max(1000).optional(),
  caption: z.string().trim().max(500).optional(),
  order: z.coerce.number().int().min(0).max(10000).optional(),
  isPublished: z.boolean().optional(),
})

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const { id } = await params
    const existing = await db.galleryItem.findUnique({ where: { id } })
    if (!existing) return bad('Gallery item not found', 404)

    const parsed = await parseBody(req, PatchBodySchema)
    if ('error' in parsed) return parsed.error
    const d = parsed.data

    const item = await db.galleryItem.update({
      where: { id },
      data: {
        ...(d.title !== undefined ? { title: d.title } : {}),
        ...(d.titleBn !== undefined ? { titleBn: d.titleBn } : {}),
        ...(d.category !== undefined ? { category: d.category } : {}),
        ...(d.imageUrl !== undefined ? { imageUrl: d.imageUrl } : {}),
        ...(d.caption !== undefined ? { caption: d.caption } : {}),
        ...(d.order !== undefined ? { order: d.order } : {}),
        ...(d.isPublished !== undefined ? { isPublished: d.isPublished } : {}),
      },
    })

    await logActivity(session.email ?? 'admin', 'gallery.update', 'GalleryItem', id, d)
    return ok({ item })
  } catch (err) {
    return errorResponse(err, 'Gallery item update failed')
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)
    if (!isSuperOrManager(session)) return insufficientRole()

    const { id } = await params
    const existing = await db.galleryItem.findUnique({ where: { id } })
    if (!existing) return bad('Gallery item not found', 404)

    await db.galleryItem.delete({ where: { id } })
    await logActivity(session.email ?? 'admin', 'gallery.delete', 'GalleryItem', id, { title: existing.title })
    return ok({ ok: true })
  } catch (err) {
    return errorResponse(err, 'Gallery item delete failed')
  }
}
