import { NextRequest } from 'next/server'
import { z } from 'zod'
import { bad, ok, getAdminSession, parseBody, sameOriginGuard, logActivity } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { errorResponse } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

const MAX_DATA_URL = 2_500_000

const BodySchema = z.object({
  name: z.string().trim().min(1).max(200),
  url: z.string().trim().max(2000).optional(),
  dataUrl: z.string().optional(),
  folder: z.string().trim().max(60).optional(),
  source: z.string().trim().max(20).optional(),
})

export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const folder = req.nextUrl.searchParams.get('folder') || undefined
    const assets = await db.mediaAsset.findMany({
      where: folder ? { folder } : undefined,
      orderBy: { uploadedAt: 'desc' },
    })
    return ok({ assets })
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}

export async function POST(req: NextRequest) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const parsed = await parseBody(req, BodySchema)
    if ('error' in parsed) return parsed.error
    const d = parsed.data

    let asset
    if (d.dataUrl) {
      if (!d.dataUrl.startsWith('data:image/')) {
        return bad('dataUrl must be an image data URL (data:image/...)')
      }
      if (d.dataUrl.length > MAX_DATA_URL) {
        return bad('Image payload too large. Max 2,500,000 characters.', 413)
      }
      asset = await db.mediaAsset.create({
        data: {
          name: d.name,
          url: d.dataUrl,
          source: 'UPLOAD',
          folder: d.folder ?? 'general',
          sizeBytes: d.dataUrl.length,
        },
      })
    } else if (d.url) {
      asset = await db.mediaAsset.create({
        data: {
          name: d.name,
          url: d.url,
          source: 'URL',
          folder: d.folder ?? 'general',
        },
      })
    } else {
      return bad('Provide either url or dataUrl')
    }

    await logActivity(session.email ?? 'admin', 'media.create', 'MediaAsset', asset.id, { name: d.name })
    return ok({ asset }, { status: 201 })
  } catch (err) {
    return errorResponse(err, 'Could not create media asset')
  }
}
