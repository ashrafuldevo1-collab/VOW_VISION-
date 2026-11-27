'use client'

// ============================================================
// VOW & VISION — Workspace · Notifications tab
// ============================================================

import { useState } from 'react'
import { toast } from 'sonner'
import { AlertTriangle, Bell, CheckCheck, CheckCircle2, Info } from 'lucide-react'
import { useStore, useT } from '@/lib/store'
import { api } from '@/lib/client-api'
import { fmtDate } from '@/lib/i18n'
import { EmptyState } from '@/components/brand/lux'
import { cn } from '@/lib/utils'
import type { NotificationItem, TabProps } from '../types'
import { LOCAL, pickLabel } from '../labels'

const KIND_STYLES: Record<string, { icon: typeof Info; classes: string; ring: string }> = {
  INFO: { icon: Info, classes: 'text-gold-deep dark:text-gold-bright', ring: 'border-gold/40 bg-gold-soft dark:bg-gold/10' },
  SUCCESS: { icon: CheckCircle2, classes: 'text-[#4a6b41] dark:text-[#a9c9a0]', ring: 'border-[#c4d4bd] bg-[#e8efe4] dark:border-[#3d4a37] dark:bg-[#2a3127]' },
  WARNING: { icon: AlertTriangle, classes: 'text-[#8c6d24] dark:text-[#dfc284]', ring: 'border-[#e2d3ae] bg-[#f7edd8] dark:border-[#4a3d22] dark:bg-[#33291a]' },
}

export function NotificationsTab({ data, updateCache }: TabProps) {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const [busy, setBusy] = useState(false)
  const notifications = [...data.notifications].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )
  const unread = notifications.filter((n) => !n.isRead).length

  const markAllRead = async () => {
    if (busy || unread === 0) return
    setBusy(true)
    try {
      await api('/api/workspace/notifications/read', { method: 'POST' })
      updateCache((p) => ({
        ...p,
        notifications: p.notifications.map((n) => ({ ...n, isRead: true })),
      }))
      toast.success(pickLabel(LOCAL.markAllRead, lang))
    } catch {
      toast.error(t('common.error'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-4">
        <p className="kicker text-gold-deep dark:text-gold-bright">{t('ws.notifications')}</p>
        <button
          type="button"
          onClick={() => void markAllRead()}
          disabled={busy || unread === 0}
          className="inline-flex items-center gap-2 border border-border px-3 py-2 text-[0.68rem] font-medium uppercase lux-tracking text-muted-foreground transition-colors hover:border-gold/50 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
        >
          <CheckCheck className="h-3.5 w-3.5" />
          {pickLabel(LOCAL.markAllRead, lang)}
        </button>
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-8 w-8" />}
          title={pickLabel(LOCAL.emptyNotifications, lang)}
          body={pickLabel(LOCAL.emptyNotificationsBody, lang)}
        />
      ) : (
        <ul className="max-h-96 divide-y divide-border overflow-y-auto lux-scroll border border-border bg-card">
          {notifications.map((n) => (
            <NotificationRow key={n.id} notification={n} />
          ))}
        </ul>
      )}
    </div>
  )
}

function NotificationRow({ notification: n }: { notification: NotificationItem }) {
  const lang = useStore((s) => s.lang)
  const kind = KIND_STYLES[n.kind] || KIND_STYLES.INFO
  const Icon = kind.icon
  return (
    <li
      className={cn(
        'flex items-start gap-4 px-5 py-4 transition-colors',
        n.isRead ? 'opacity-70' : 'border-l-2 border-gold bg-gold-soft/40 dark:bg-gold/10'
      )}
    >
      <span className={cn('mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center border', kind.ring, kind.classes)}>
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className={cn('text-sm text-foreground', n.isRead ? 'font-light' : 'font-semibold')}>{n.title}</p>
        {n.message ? <p className="mt-1 text-xs font-light leading-relaxed text-muted-foreground">{n.message}</p> : null}
        <p className="mt-1.5 text-[0.68rem] font-light text-muted-foreground">{fmtDate(n.createdAt, lang, true)}</p>
      </div>
      {!n.isRead ? (
        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-gold" aria-hidden />
      ) : null}
    </li>
  )
}
