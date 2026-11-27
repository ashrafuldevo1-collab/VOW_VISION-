import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { bad, ok } from '@/lib/api-utils'
import { mapPackage } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params
    let row = await db.eventPackage.findUnique({ where: { slug } })
    if (!row) row = await db.eventPackage.findUnique({ where: { id: slug } })
    if (!row) return bad('Package not found', 404)
    return ok({ package: mapPackage(row) })
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}
