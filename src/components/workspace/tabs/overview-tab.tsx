'use client'

// ============================================================
// VOW & VISION — Workspace · Overview tab
// ============================================================

import { CheckCircle2, CalendarDays, Info, MapPin, Users } from 'lucide-react'
import mediaJson from '@/lib/media-generated.json'
import { useStore, useT } from '@/lib/store'
import { fmtDate, fmtMoney, fmtNum } from '@/lib/i18n'
import { EVENT_STATUS_LABELS, EVENT_TYPE_LABELS } from '@/lib/constants'
import { Kicker, StatBlock, StatusBadge } from '@/components/brand/lux'
import { Progress } from '@/components/ui/progress'
import type { TabProps } from '../types'
import { constLabel, constTone, LOCAL, pickLabel } from '../labels'

const MEDIA = mediaJson as unknown as Record<string, string[]>
const FALLBACK_IMAGE = MEDIA.champagne?.[0] || MEDIA.reception?.[0] || ''

export function OverviewTab({ data }: TabProps) {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const { event, tasks, notifications, budget } = data

  const tasksDone = tasks.filter((x) => x.status === 'COMPLETED').length
  const tasksTotal = tasks.length
  const pct = tasksTotal > 0 ? Math.round((tasksDone / tasksTotal) * 100) : 0

  const estimatedTotal =
    budget?.estimatedTotal ?? budget?.items.reduce((s, i) => s + (i.estimatedAmount || 0), 0) ?? 0
  const actualTotal =
    budget?.items.reduce((s, i) => s + (i.actualAmount ?? i.estimatedAmount ?? 0), 0) ?? 0
  const paidTotal = budget?.payments.reduce((s, p) => s + (p.amount || 0), 0) ?? 0
  const remaining = Math.max(estimatedTotal - paidTotal, 0)

  const upcoming = [...tasks]
    .filter((x) => x.status !== 'COMPLETED')
    .sort((a, b) => {
      const da = a.dueDate ? new Date(a.dueDate).getTime() : Number.POSITIVE_INFINITY
      const db = b.dueDate ? new Date(b.dueDate).getTime() : Number.POSITIVE_INFINITY
      if (da !== db) return da - db
      return (a.order ?? 0) - (b.order ?? 0)
    })
    .slice(0, 3)

  const latest = [...notifications]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3)

  const heroImage = event.venue?.coverImage || FALLBACK_IMAGE

  return (
    <div className="flex flex-col gap-8">
      {/* ---------- Event hero ---------- */}
      <section className="relative h-[300px] w-full overflow-hidden md:h-[380px]">
        <div
          className="absolute inset-0"
          style={{ backgroundImage: `url(${heroImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/45 to-ink/30" />
        <div className="relative z-10 flex h-full flex-col justify-end p-6 md:p-10">
          <Kicker tone="light" className="mb-3">
            {constLabel(EVENT_TYPE_LABELS, event.type, lang)}
          </Kicker>
          <h1 className="font-display text-3xl font-medium text-ivory md:text-5xl">{event.title}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-light text-ivory/85">
            <StatusBadge
              label={constLabel(EVENT_STATUS_LABELS, event.status, lang)}
              tone={constTone(EVENT_STATUS_LABELS, event.status)}
            />
            <span className="inline-flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-gold-bright" />
              {fmtDate(event.eventDate, lang)}
            </span>
            {event.location || event.venue?.location ? (
              <span className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4 text-gold-bright" />
                {event.venue?.location || event.location}
              </span>
            ) : null}
            {event.guestCount != null ? (
              <span className="inline-flex items-center gap-2">
                <Users className="h-4 w-4 text-gold-bright" />
                {fmtNum(event.guestCount, lang)} {t('common.guests')}
              </span>
            ) : null}
          </div>
        </div>
      </section>

      {/* ---------- Meta strip ---------- */}
      {event.coordinator || event.package || event.specialRequirements ? (
        <section className="grid gap-4 border border-border bg-card p-5 text-sm md:grid-cols-3">
          <div>
            <p className="kicker mb-1.5 text-muted-foreground">{pickLabel(LOCAL.coordinator, lang)}</p>
            <p className="font-medium text-foreground">{event.coordinator?.name || '—'}</p>
          </div>
          <div>
            <p className="kicker mb-1.5 text-muted-foreground">{pickLabel(LOCAL.package, lang)}</p>
            <p className="font-medium text-foreground">{event.package?.name || '—'}</p>
          </div>
          <div>
            <p className="kicker mb-1.5 text-muted-foreground">{pickLabel(LOCAL.specialRequirements, lang)}</p>
            <p className="font-light text-foreground">{event.specialRequirements || '—'}</p>
          </div>
        </section>
      ) : null}

      {event.description ? (
        <p className="max-w-3xl text-[0.95rem] font-light leading-relaxed text-muted-foreground">
          {event.description}
        </p>
      ) : null}

      {/* ---------- Progress + budget summary ---------- */}
      <section className="grid gap-6 lg:grid-cols-[1fr_1.6fr]">
        <div className="border border-border bg-card p-6">
          <p className="kicker mb-4 text-gold-deep dark:text-gold-bright">{t('ws.progress')}</p>
          <p className="font-display text-5xl font-medium text-foreground">{pct}%</p>
          <p className="mt-1 text-sm font-light text-muted-foreground">
            {tasksDone} / {tasksTotal} {t('ws.tasksDone')}
          </p>
          <Progress value={pct} className="mt-5 h-1.5 rounded-none bg-secondary" aria-label={t('ws.progress')} />
        </div>
        <div className="grid grid-cols-2 gap-px border border-border bg-border md:grid-cols-4">
          <div className="bg-card p-5 text-center">
            <StatBlock value={fmtMoney(estimatedTotal, lang)} label={t('ws.estimated')} />
          </div>
          <div className="bg-card p-5 text-center">
            <StatBlock value={fmtMoney(actualTotal, lang)} label={t('ws.actual')} />
          </div>
          <div className="bg-card p-5 text-center">
            <StatBlock value={fmtMoney(paidTotal, lang)} label={t('ws.paid')} />
          </div>
          <div className="bg-card p-5 text-center">
            <StatBlock value={fmtMoney(remaining, lang)} label={t('ws.remaining')} />
          </div>
        </div>
        <p className="text-xs font-light italic text-muted-foreground lg:col-span-2">{t('ws.budgetNote')}</p>
      </section>

      {/* ---------- Upcoming tasks + latest notifications ---------- */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="border border-border bg-card p-6">
          <p className="kicker mb-5 text-gold-deep dark:text-gold-bright">{pickLabel(LOCAL.upcomingTasks, lang)}</p>
          {upcoming.length === 0 ? (
            <p className="flex items-center gap-2 text-sm font-light text-muted-foreground">
              <CheckCircle2 className="h-4 w-4 text-gold" />
              {pickLabel(LOCAL.allDone, lang)}
            </p>
          ) : (
            <ul className="flex flex-col divide-y divide-border">
              {upcoming.map((task) => (
                <li key={task.id} className="flex items-baseline justify-between gap-4 py-3">
                  <span className="text-sm font-medium text-foreground">{task.title}</span>
                  <span className="whitespace-nowrap text-xs font-light text-muted-foreground">
                    {task.dueDate ? `${pickLabel(LOCAL.dueBy, lang)} ${fmtDate(task.dueDate, lang)}` : '—'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="border border-border bg-card p-6">
          <p className="kicker mb-5 text-gold-deep dark:text-gold-bright">{pickLabel(LOCAL.latestUpdates, lang)}</p>
          {latest.length === 0 ? (
            <p className="flex items-center gap-2 text-sm font-light text-muted-foreground">
              <Info className="h-4 w-4 text-gold" />
              {pickLabel(LOCAL.emptyNotificationsBody, lang)}
            </p>
          ) : (
            <ul className="flex flex-col divide-y divide-border">
              {latest.map((n) => (
                <li key={n.id} className="py-3">
                  <p className="text-sm font-medium text-foreground">{n.title}</p>
                  {n.message ? (
                    <p className="mt-0.5 line-clamp-2 text-xs font-light text-muted-foreground">{n.message}</p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  )
}
