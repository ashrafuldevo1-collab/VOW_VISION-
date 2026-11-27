import { db } from '@/lib/db'
import { bad, ok, jsonObj } from '@/lib/api-utils'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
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
