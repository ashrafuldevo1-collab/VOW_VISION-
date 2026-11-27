import { NextRequest } from 'next/server'
import { z } from 'zod'
import { bad, ok, forbidden, getAdminSession, parseBody, sameOriginGuard, logActivity, jsonObj } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { errorResponse, insufficientRole, isSuperOrManager } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

const PutBodySchema = z.object({
  key: z.string().trim().min(1).max(60),
  value: z.record(z.string(), z.unknown()),
})

export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)

    const rows = await db.websiteSettings.findMany()
    const settings: Record<string, unknown> = {}
    for (const row of rows) {
      settings[row.key] = jsonObj<Record<string, unknown>>(row.value, {})
    }
    return ok({ settings })
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}

export async function PUT(req: NextRequest) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)
    if (!isSuperOrManager(session)) return insufficientRole()

    const parsed = await parseBody(req, PutBodySchema)
    if ('error' in parsed) return parsed.error
    const { key, value } = parsed.data

    const setting = await db.websiteSettings.upsert({
      where: { key },
      create: { key, value: JSON.stringify(value) },
      update: { value: JSON.stringify(value) },
    })

    await logActivity(session.email ?? 'admin', 'settings.update', 'WebsiteSettings', key)
    return ok({ setting: { key: setting.key, value: jsonObj<Record<string, unknown>>(setting.value, {}) } })
  } catch (err) {
    return errorResponse(err, 'Could not save setting')
  }
}
