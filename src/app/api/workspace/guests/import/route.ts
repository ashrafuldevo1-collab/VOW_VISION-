import { NextRequest } from 'next/server'
import { z } from 'zod'
import { bad, ok, forbidden, parseBody, getClientSession, sameOriginGuard } from '@/lib/api-utils'
import { db } from '@/lib/db'
import { parseCsv, strictGuestCategory } from '@/app/api/_shared'

export const dynamic = 'force-dynamic'

const BodySchema = z.object({
  eventId: z.string().trim().min(1).max(64),
  csv: z.string().min(1).max(20000),
})

const MAX_IMPORT = 200
const MAX_ERRORS = 20

/** Normalize a CSV header cell: lowercase, strip spaces/underscores. */
const normHeader = (s: string) => s.trim().toLowerCase().replace(/[\s_-]+/g, '')

export async function POST(req: NextRequest) {
  if (!sameOriginGuard(req)) return bad('Forbidden', 403)
  try {
    const session = await getClientSession(req)
    if (!session) return bad('Unauthorized', 401)

    const parsed = await parseBody(req, BodySchema)
    if ('error' in parsed) return parsed.error
    const { eventId, csv } = parsed.data

    const event = await db.event.findUnique({ where: { id: eventId } })
    if (!event) return bad('Event not found', 404)
    if (event.clientId !== session.sub) return forbidden('You do not have access to this event')

    const rows = parseCsv(csv)
    if (rows.length < 2) return ok({ imported: 0, skipped: 0, errors: ['No data rows found. A header row is required.'] })

    const header = rows[0].map(normHeader)
    const col = (name: string) => header.indexOf(name)
    const iName = col('name')
    const iEmail = col('email')
    const iPhone = col('phone')
    const iCategory = col('category')
    const iTable = col('tableassignment')
    const iDietary = col('dietarypreference')

    const cell = (row: string[], i: number) => (i >= 0 && i < row.length ? (row[i] ?? '').trim() : '')

    const errors: string[] = []
    const pushError = (msg: string) => {
      if (errors.length < MAX_ERRORS) errors.push(msg)
    }

    let skipped = 0
    const toCreate: {
      name: string
      email?: string
      phone?: string
      category: string
      tableAssignment?: string
      dietaryPreference?: string
    }[] = []

    for (let i = 1; i < rows.length; i++) {
      const row = rows[i]
      const lineNo = i + 1
      if (row.every((c) => c.trim() === '')) continue // ignore blank lines

      const name = cell(row, iName)
      if (!name) {
        skipped++
        pushError(`Row ${lineNo}: missing name`)
        continue
      }
      // Missing category column defaults to FRIENDS; present-but-invalid values are skipped.
      const category = iCategory >= 0 ? strictGuestCategory(cell(row, iCategory)) : 'FRIENDS'
      if (!category) {
        skipped++
        pushError(`Row ${lineNo}: invalid category "${cell(row, iCategory).slice(0, 30)}"`)
        continue
      }
      if (toCreate.length >= MAX_IMPORT) {
        skipped++
        pushError(`Row ${lineNo}: import cap of ${MAX_IMPORT} rows reached`)
        continue
      }
      toCreate.push({
        name: name.slice(0, 120),
        email: cell(row, iEmail) ? cell(row, iEmail).slice(0, 200) : undefined,
        phone: cell(row, iPhone) ? cell(row, iPhone).slice(0, 30) : undefined,
        category,
        tableAssignment: cell(row, iTable) ? cell(row, iTable).slice(0, 60) : undefined,
        dietaryPreference: cell(row, iDietary) ? cell(row, iDietary).slice(0, 200) : undefined,
      })
    }

    for (const g of toCreate) {
      await db.guest.create({ data: { eventId, ...g } })
    }

    return ok({ imported: toCreate.length, skipped, errors })
  } catch (err) {
    return bad(err instanceof Error ? err.message : 'Server error', 500)
  }
}
