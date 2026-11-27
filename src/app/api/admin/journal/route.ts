import { NextRequest } from 'next/server'
import { z } from 'zod'
import { BLOG_CATEGORIES } from '@/lib/constants'
import { bad, ok, getAdminSession, parseBody, sameOriginGuard, logActivity } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { errorResponse, slugify } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

const PostBodySchema = z.object({
  title: z.string().trim().min(1).max(200),
  titleBn: z.string().trim().max(200).optional(),
  slug: z.string().trim().max(120).optional(),
  excerpt: z.string().trim().min(5).max(500),
  excerptBn: z.string().trim().max(500).optional(),
  content: z.string().trim().min(1).max(20000),
  contentBn: z.string().trim().max(20000).optional(),
  coverImage: z.string().trim().min(1).max(1000),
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

export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const posts = await db.blogPost.findMany({ orderBy: { publishedAt: 'desc' } })
    return ok({ posts })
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

    const post = await db.blogPost.create({
      data: {
        title: d.title,
        titleBn: d.titleBn,
        slug: d.slug ? slugify(d.slug) : slugify(d.title),
        excerpt: d.excerpt,
        excerptBn: d.excerptBn,
        content: d.content,
        contentBn: d.contentBn,
        coverImage: d.coverImage,
        category: d.category ?? 'INSPIRATION',
        author: d.author ?? 'VOW & VISION Editorial',
        readTime: d.readTime ?? 5,
        isPublished: d.isPublished ?? true,
        ...(d.publishedAt ? { publishedAt: new Date(d.publishedAt) } : {}),
      },
    })

    await logActivity(session.email ?? 'admin', 'journal.create', 'BlogPost', post.id, { title: d.title })
    return ok({ post }, { status: 201 })
  } catch (err) {
    return errorResponse(err, 'Slug or value already exists')
  }
}
