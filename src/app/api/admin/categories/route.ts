import { NextRequest } from 'next/server'
import { bad, ok, getAdminSession, jsonArr } from '@/lib/api-utils'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

interface Highlight {
  title: string
  titleBn?: string
  en: string
  bn: string
}

export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const categories = await db.eventCategory.findMany({ orderBy: { order: 'asc' } })
    return ok({
      categories: categories.map((c) => ({
        id: c.id,
        key: c.key,
        name: c.name,
        nameBn: c.nameBn,
        tagline: c.tagline,
        taglineBn: c.taglineBn,
        description: c.description,
        descriptionBn: c.descriptionBn,
        longDescription: c.longDescription,
        longDescriptionBn: c.longDescriptionBn,
        heroImage: c.heroImage,
        gallery: jsonArr<string>(c.gallery),
        highlights: jsonArr<Highlight>(c.highlights),
        order: c.order,
        isPublished: c.isPublished,
      })),
    })
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}
