import { db } from '@/lib/db'
import { bad, ok } from '@/lib/api-utils'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const rows = await db.blogPost.findMany({
      where: { isPublished: true },
      orderBy: { publishedAt: 'desc' },
    })
    const posts = rows.map((p) => ({
      id: p.id,
      title: p.title,
      titleBn: p.titleBn,
      slug: p.slug,
      excerpt: p.excerpt,
      excerptBn: p.excerptBn,
      coverImage: p.coverImage,
      category: p.category,
      author: p.author,
      readTime: p.readTime,
      publishedAt: p.publishedAt,
    }))
    return ok({ posts })
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}
