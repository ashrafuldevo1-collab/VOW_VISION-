'use client'

// ============================================================
// VOW & VISION — Admin Overview module
// ============================================================

import { useEffect, useState } from 'react'
import { useStore } from '@/lib/store'
import { fmtDate, fmtMoney, fmtNum } from '@/lib/i18n'
import { api } from '@/lib/client-api'
import { EVENT_TYPE_LABELS } from '@/lib/constants'
import { StatusBadge } from '@/components/brand/lux'
import { BOOKING_STATUS_LABELS } from '@/lib/constants'
import { Bell, CalendarCheck2, CalendarDays, CheckCircle2, Inbox, PhoneCall, Store, Users, Wallet } from 'lucide-react'
import type { AdminNotification, StatsPayload } from './admin-types'
import { ModuleHeader, SectionCard, AdminLoading, AdminError, errMessage, ScrollList } from './admin-shared'
import { A, lp, statusInfo, useA } from './admin-labels'

const L = {
  totalEvents: lp('Total Events', 'মোট ইভেন্ট'),
  upcomingEvents: lp('Upcoming Events', 'আসন্ন ইভেন্ট'),
  completedEvents: lp('Completed Events', 'সম্পন্ন ইভেন্ট'),
  pendingInquiries: lp('Pending Inquiries', 'অপেক্ষমান জানানো'),
  activeClients: lp('Active Clients', 'সক্রিয় ক্লায়েন্ট'),
  totalVendors: lp('Vendors', 'ভেন্ডর'),
  revenueTotal: lp('Total Revenue', 'মোট আয়'),
  upcomingConsultations: lp('Upcoming Consultations', 'আসন্ন পরামর্শ'),
  unreadNotifications: lp('Unread Alerts', 'অপঠিত সতর্কতা'),
  recentBookings: lp('Recent Bookings', 'সাম্প্রতিক বুকিংসমূহ'),
  recentActivity: lp('Recent Activity', 'সাম্প্রতিক কার্যক্রম'),
  eventsByType: lp('Events by Type', 'ধরন অনুযায়ী ইভেন্ট'),
  unreadList: lp('Unread Notifications', 'অপঠিত নোটিফিকেশন'),
  noActivity: lp('No activity recorded yet.', 'এখনো কোনো কার্যক্রম রেকর্ড হয়নি।'),
  noBookings: lp('No bookings yet.', 'এখনো কোনো বুকিং নেই।'),
  allClear: lp('No unread notifications — all clear.', 'কোনো অপঠিত নোটিফিকেশন নেই — সব ঠিক আছে।'),
}

type StatDef = {
  key: keyof StatsPayload['stats']
  label: { en: string; bn: string }
  icon: typeof Wallet
  money?: boolean
}

const STATS: StatDef[] = [
  { key: 'totalEvents', label: L.totalEvents, icon: CalendarDays },
  { key: 'upcomingEvents', label: L.upcomingEvents, icon: CalendarCheck2 },
  { key: 'completedEvents', label: L.completedEvents, icon: CheckCircle2 },
  { key: 'pendingInquiries', label: L.pendingInquiries, icon: Inbox },
  { key: 'activeClients', label: L.activeClients, icon: Users },
  { key: 'totalVendors', label: L.totalVendors, icon: Store },
  { key: 'revenueTotal', label: L.revenueTotal, icon: Wallet, money: true },
  { key: 'upcomingConsultations', label: L.upcomingConsultations, icon: PhoneCall },
  { key: 'unreadNotifications', label: L.unreadNotifications, icon: Bell },
]

export function OverviewModule() {
  const a = useA()
  const lang = useStore((s) => s.lang)
  const [data, setData] = useState<StatsPayload | null>(null)
  const [notifications, setNotifications] = useState<AdminNotification[]>([])
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let live = true
    setError('')
    api<StatsPayload>('/api/admin/stats')
      .then((res) => {
        if (live) setData(res)
      })
      .catch((e) => {
        if (live) setError(errMessage(e))
      })
    api<{ notifications: AdminNotification[] }>('/api/admin/notifications')
      .then((res) => {
        if (live) setNotifications(res.notifications || [])
      })
      .catch(() => {
        /* notifications are optional on overview */
      })
    return () => {
      live = false
    }
  }, [reloadKey])

  if (error) return <AdminError message={error} onRetry={() => setReloadKey((k) => k + 1)} />
  if (!data) return <AdminLoading label={a(A.loadingShort)} />

  const { stats, recentBookings, recentActivity, eventsByType } = data
  const unread = notifications.filter((n) => !n.isRead)
  const maxType = Math.max(1, ...eventsByType.map((e) => e.count))

  return (
    <div>
      <ModuleHeader
        title={a(A.overview)}
        lead={lang === 'bn' ? 'কমান্ড সেন্টারের এক নজরে অবস্থা।' : 'Command center at a glance.'}
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {STATS.map(({ key, label, icon: Icon, money }) => {
          const value = stats[key]
          return (
            <div key={key} className="group border border-border bg-card p-4 transition-colors hover:border-gold/50">
              <div className="flex items-start justify-between">
                <Icon className="h-4 w-4 text-gold-deep dark:text-gold-bright" aria-hidden />
                <span className="hairline w-8" aria-hidden />
              </div>
              <p className="mt-4 font-display text-[1.7rem] font-medium leading-none text-foreground">
                {money ? fmtMoney(value, lang) : fmtNum(value, lang)}
              </p>
              <p className="mt-2 text-[0.66rem] uppercase tracking-[0.16em] text-muted-foreground">
                {lang === 'bn' ? label.bn : label.en}
              </p>
            </div>
          )
        })}
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        {/* Events by type */}
        <SectionCard title={lang === 'bn' ? L.eventsByType.bn : L.eventsByType.en}>
          {eventsByType.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">{a(A.emptyBody)}</p>
          ) : (
            <div className="space-y-3">
              {eventsByType.map((row) => (
                <div key={row.type}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="text-foreground">
                      {EVENT_TYPE_LABELS[row.type] ? (lang === 'bn' ? EVENT_TYPE_LABELS[row.type].bn : EVENT_TYPE_LABELS[row.type].en) : row.type}
                    </span>
                    <span className="text-muted-foreground">{fmtNum(row.count, lang)}</span>
                  </div>
                  <div className="h-1.5 w-full bg-muted">
                    <div
                      className="h-full bg-gradient-to-r from-gold-deep to-gold-bright transition-all duration-700"
                      style={{ width: `${Math.round((row.count / maxType) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        {/* Recent bookings */}
        <SectionCard title={lang === 'bn' ? L.recentBookings.bn : L.recentBookings.en}>
          {recentBookings.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">{lang === 'bn' ? L.noBookings.bn : L.noBookings.en}</p>
          ) : (
            <ScrollList className="max-h-72 pr-1">
              <ul className="space-y-3">
                {recentBookings.map((b) => {
                  const si = statusInfo(BOOKING_STATUS_LABELS, b.status, lang)
                  return (
                    <li key={b.id} className="flex items-center justify-between gap-3 border-b border-border/60 pb-3 last:border-0 last:pb-0">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">{b.fullName}</p>
                        <p className="mt-0.5 text-[0.7rem] text-muted-foreground">
                          {EVENT_TYPE_LABELS[b.eventType] ? (lang === 'bn' ? EVENT_TYPE_LABELS[b.eventType].bn : EVENT_TYPE_LABELS[b.eventType].en) : b.eventType}
                          {' · '}
                          {fmtDate(b.preferredDate, lang)}
                        </p>
                      </div>
                      <StatusBadge label={si.label} tone={si.tone} />
                    </li>
                  )
                })}
              </ul>
            </ScrollList>
          )}
        </SectionCard>

        {/* Recent activity timeline */}
        <SectionCard title={lang === 'bn' ? L.recentActivity.bn : L.recentActivity.en}>
          {recentActivity.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">{lang === 'bn' ? L.noActivity.bn : L.noActivity.en}</p>
          ) : (
            <ScrollList className="max-h-80 pr-1">
              <ol className="relative space-y-4 border-l border-gold/30 pl-5">
                {recentActivity.map((log) => (
                  <li key={log.id} className="relative">
                    <span className="absolute -left-[1.62rem] top-1.5 h-2 w-2 rotate-45 border border-gold bg-background" aria-hidden />
                    <p className="text-xs text-foreground">
                      <span className="font-medium">{log.actor}</span>{' '}
                      <span className="text-muted-foreground">{log.action}</span>
                      {log.entity ? <span className="text-muted-foreground"> · {log.entity}</span> : null}
                    </p>
                    {log.details ? <p className="mt-0.5 line-clamp-2 text-[0.72rem] font-light text-muted-foreground">{log.details}</p> : null}
                    <p className="mt-0.5 text-[0.62rem] uppercase tracking-wider text-muted-foreground/70">{fmtDate(log.createdAt, lang, true)}</p>
                  </li>
                ))}
              </ol>
            </ScrollList>
          )}
        </SectionCard>

        {/* Unread notifications */}
        <SectionCard title={lang === 'bn' ? L.unreadList.bn : L.unreadList.en}>
          {unread.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">{lang === 'bn' ? L.allClear.bn : L.allClear.en}</p>
          ) : (
            <ScrollList className="max-h-80 pr-1">
              <ul className="space-y-3">
                {unread.map((n) => (
                  <li key={n.id} className="border-l-2 border-gold bg-gold-soft/40 px-3 py-2.5 dark:bg-gold/[0.07]">
                    <p className="text-xs font-medium text-foreground">{n.title}</p>
                    <p className="mt-0.5 line-clamp-2 text-[0.72rem] font-light text-muted-foreground">{n.message}</p>
                    <p className="mt-1 text-[0.62rem] uppercase tracking-wider text-muted-foreground/70">{fmtDate(n.createdAt, lang, true)}</p>
                  </li>
                ))}
              </ul>
            </ScrollList>
          )}
        </SectionCard>
      </div>
    </div>
  )
}
