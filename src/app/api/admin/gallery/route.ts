import { NextRequest } from 'next/server'
import { z } from 'zod'
import { bad, ok, getAdminSession, parseBody, sameOriginGuard, logActivity } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { errorResponse } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

const PostBodySchema = z.object({
  title: z.string().trim().min(1).max(200),
  titleBn: z.string().trim().max(200).optional(),
  category: z.string().trim().max(60).optional(),
  imageUrl: z.string().trim().min(1).max(1000),
  caption: z.string().trim().max(500).optional(),
  order: z.coerce.number().int().min(0).max(10000).optional(),
  isPublished: z.boolean().optional(),
})

export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const items = await db.galleryItem.findMany({ orderBy: { order: 'asc' } })
    return ok({ items })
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

    const item = await db.galleryItem.create({
      data: {
        title: d.title,
        titleBn: d.titleBn,
        category: d.category ?? 'WEDDING',
        imageUrl: d.imageUrl,
        caption: d.caption,
        order: d.order ?? 0,
        isPublished: d.isPublished ?? true,
      },
    })

    await logActivity(session.email ?? 'admin', 'gallery.create', 'GalleryItem', item.id, { title: d.title })
    return ok({ item }, { status: 201 })
  } catch (err) {
    return errorResponse(err, 'Could not create gallery item')
  }
}
