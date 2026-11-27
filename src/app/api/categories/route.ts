import { db } from '@/lib/db'
import { bad, ok, jsonArr } from '@/lib/api-utils'

export const dynamic = 'force-dynamic'

interface Highlight {
  title: string
  titleBn?: string
  en: string
  bn: string
}

export async function GET() {
  try {
    const rows = await db.eventCategory.findMany({
      where: { isPublished: true },
      orderBy: { order: 'asc' },
    })
    const categories = rows.map((r) => ({
      id: r.id,
      key: r.key,
      name: r.name,
      nameBn: r.nameBn,
      tagline: r.tagline,
      taglineBn: r.taglineBn,
      description: r.description,
      descriptionBn: r.descriptionBn,
      longDescription: r.longDescription,
      longDescriptionBn: r.longDescriptionBn,
      heroImage: r.heroImage,
      gallery: jsonArr<string>(r.gallery),
      highlights: jsonArr<Highlight>(r.highlights),
      order: r.order,
    }))
    return ok({ categories })
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}
