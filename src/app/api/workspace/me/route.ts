import { NextRequest } from 'next/server'
import { bad, ok, getClientSession } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { clientEventSummaries } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const session = await getClientSession(req)
    if (!session) return bad('Unauthorized', 401)

    const client = await db.client.findUnique({ where: { id: session.sub } })
    if (!client) return bad('Unauthorized', 401)

    const events = await clientEventSummaries(client.id)
    return ok({ client: { id: client.id, name: client.name }, events })
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}
