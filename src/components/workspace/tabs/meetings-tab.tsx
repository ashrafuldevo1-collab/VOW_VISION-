'use client'

// ============================================================
// VOW & VISION — Workspace · Meetings tab (consultations)
// ============================================================

import { CalendarDays, Clock, Mail, Phone } from 'lucide-react'
import { useStore, useT } from '@/lib/store'
import { fmtDate } from '@/lib/i18n'
import { CONSULTATION_STATUS_LABELS } from '@/lib/constants'
import { EmptyState, StatusBadge } from '@/components/brand/lux'
import type { TabProps } from '../types'
import { constLabel, constTone, LOCAL, pickLabel } from '../labels'

export function MeetingsTab({ data }: TabProps) {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const meetings = [...data.meetings].sort(
    (a, b) => new Date(b.preferredDate).getTime() - new Date(a.preferredDate).getTime()
  )

  if (meetings.length === 0) {
    return (
      <EmptyState
        title={pickLabel(LOCAL.emptyMeetings, lang)}
        body={pickLabel(LOCAL.emptyMeetingsBody, lang)}
      />
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <ul className="max-h-96 divide-y divide-border overflow-y-auto lux-scroll border border-border bg-card">
        {meetings.map((m) => (
          <li key={m.id} className="flex flex-wrap items-start justify-between gap-x-8 gap-y-3 px-5 py-4">
            <div className="min-w-0">
              <p className="font-display text-xl font-medium text-foreground">{m.name}</p>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs font-light text-muted-foreground">
                {m.email ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="h-3 w-3 text-gold/70" />
                    {m.email}
                  </span>
                ) : null}
                {m.phone ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="h-3 w-3 text-gold/70" />
                    {m.phone}
                  </span>
                ) : null}
              </div>
              {m.message ? (
                <p className="mt-2 max-w-xl text-sm font-light italic text-muted-foreground">“{m.message}”</p>
              ) : null}
            </div>
            <div className="flex flex-col items-start gap-2 md:items-end">
              <StatusBadge
                label={constLabel(CONSULTATION_STATUS_LABELS, m.status, lang)}
                tone={constTone(CONSULTATION_STATUS_LABELS, m.status)}
              />
              <p className="inline-flex items-center gap-1.5 text-sm text-foreground">
                <CalendarDays className="h-3.5 w-3.5 text-gold-deep dark:text-gold-bright" />
                {fmtDate(m.preferredDate, lang, true)}
              </p>
              {m.preferredTime ? (
                <p className="inline-flex items-center gap-1.5 text-xs font-light text-muted-foreground">
                  <Clock className="h-3 w-3 text-gold/70" />
                  {m.preferredTime}
                </p>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
      <p className="text-xs font-light italic text-muted-foreground">{t('ws.meetingNote')}</p>
    </div>
  )
}
