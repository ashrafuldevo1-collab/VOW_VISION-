import { NextRequest } from 'next/server'
import { z } from 'zod'
import { TASK_STATUSES } from '@/lib/constants'
import { bad, ok, forbidden, parseBody, getClientSession, sameOriginGuard } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { mapTask } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

const BodySchema = z.object({
  status: z.enum(TASK_STATUSES),
})

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ taskId: string }> }) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  try {
    const session = await getClientSession(req)
    if (!session) return bad('Unauthorized', 401)

    const { taskId } = await params
    const task = await db.planningTask.findUnique({
      where: { id: taskId },
      include: { event: { select: { clientId: true } } },
    })
    if (!task) return bad('Task not found', 404)
    if (task.event.clientId !== session.sub) return forbidden('You do not have access to this task')

    const parsed = await parseBody(req, BodySchema)
    if ('error' in parsed) return parsed.error

    const updated = await db.planningTask.update({
      where: { id: taskId },
      data: { status: parsed.data.status },
    })
    return ok({ task: mapTask(updated) })
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}
