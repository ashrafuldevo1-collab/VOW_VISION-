import { NextRequest } from 'next/server'
import { z } from 'zod'
import { BLOG_CATEGORIES } from '@/lib/constants'
import { bad, ok, forbidden, getAdminSession, parseBody, sameOriginGuard, logActivity } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { errorResponse, insufficientRole, isSuperOrManager, slugify } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

const PatchBodySchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  titleBn: z.string().trim().max(200).optional(),
  slug: z.string().trim().max(120).optional(),
  excerpt: z.string().trim().min(5).max(500).optional(),
  excerptBn: z.string().trim().max(500).optional(),
  content: z.string().trim().min(1).max(20000).optional(),
  contentBn: z.string().trim().max(20000).optional(),
  coverImage: z.string().trim().min(1).max(1000).optional(),
  category: z.enum(BLOG_CATEGORIES).optional(),
  author: z.string().trim().max(120).optional(),
  readTime: z.coerce.number().int().min(1).max(120).optional(),
  isPublished: z.boolean().optional(),
  publishedAt: z
    .string()
    .trim()
    .max(40)
    .refine((s) => !Number.isNaN(new Date(s).getTime()), { message: 'Invalid date' })
    .optional(),
})

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const { id } = await params
    const existing = await db.blogPost.findUnique({ where: { id } })
    if (!existing) return bad('Post not found', 404)

    const parsed = await parseBody(req, PatchBodySchema)
    if ('error' in parsed) return parsed.error
    const d = parsed.data

    const post = await db.blogPost.update({
      where: { id },
      data: {
        ...(d.title !== undefined ? { title: d.title } : {}),
        ...(d.titleBn !== undefined ? { titleBn: d.titleBn } : {}),
        ...(d.slug !== undefined ? { slug: slugify(d.slug) } : {}),
        ...(d.excerpt !== undefined ? { excerpt: d.excerpt } : {}),
        ...(d.excerptBn !== undefined ? { excerptBn: d.excerptBn } : {}),
        ...(d.content !== undefined ? { content: d.content } : {}),
        ...(d.contentBn !== undefined ? { contentBn: d.contentBn } : {}),
        ...(d.coverImage !== undefined ? { coverImage: d.coverImage } : {}),
        ...(d.category !== undefined ? { category: d.category } : {}),
        ...(d.author !== undefined ? { author: d.author } : {}),
        ...(d.readTime !== undefined ? { readTime: d.readTime } : {}),
        ...(d.isPublished !== undefined ? { isPublished: d.isPublished } : {}),
        ...(d.publishedAt !== undefined ? { publishedAt: new Date(d.publishedAt) } : {}),
      },
    })

    await logActivity(session.email ?? 'admin', 'journal.update', 'BlogPost', id, d)
    return ok({ post })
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
    const existing = await db.blogPost.findUnique({ where: { id } })
    if (!existing) return bad('Post not found', 404)

    await db.blogPost.delete({ where: { id } })
    await logActivity(session.email ?? 'admin', 'journal.delete', 'BlogPost', id, { title: existing.title })
    return ok({ ok: true })
  } catch (err) {
    return errorResponse(err, 'Post delete failed')
  }
}
