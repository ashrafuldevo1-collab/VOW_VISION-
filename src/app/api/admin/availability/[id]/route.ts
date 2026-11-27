import { NextRequest } from 'next/server'
import { bad, ok, forbidden, getAdminSession, sameOriginGuard, logActivity } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { errorResponse, insufficientRole, isSuperOrManager } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  try {
    const session = await getAdminSession(req)
    if (!session) return bad('Unauthorized', 401)
    if (!isSuperOrManager(session)) return insufficientRole()

    const { id } = await params
    const existing = await db.venueAvailability.findUnique({ where: { id } })
    if (!existing) return bad('Availability row not found', 404)

    await db.venueAvailability.delete({ where: { id } })
    await logActivity(session.email ?? 'admin', 'availability.delete', 'VenueAvailability', id, {
      venueId: existing.venueId,
      date: existing.date,
    })
    return ok({ ok: true })
  } catch (err) {
    return errorResponse(err, 'Availability delete failed')
  }
}
