import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { bad, ok } from '@/lib/api-utils'

export const dynamic = 'force-dynamic'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params
    const post = await db.blogPost.findUnique({ where: { slug } })
    if (!post || !post.isPublished) return bad('Post not found', 404)
    return ok({ post })
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}
