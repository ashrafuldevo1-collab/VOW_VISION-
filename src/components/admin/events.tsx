'use client'

// ============================================================
// VOW & VISION — Admin Events module
// ============================================================

import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { useStore } from '@/lib/store'
import { fmtDate, fmtMoney } from '@/lib/i18n'
import { api } from '@/lib/client-api'
import { EVENT_STATUSES, EVENT_STATUS_LABELS, EVENT_TYPES, EVENT_TYPE_LABELS } from '@/lib/constants'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { EmptyState, StatusBadge } from '@/components/brand/lux'
import { CalendarDays, Eye, PencilLine, Plus, Search, Wallet } from 'lucide-react'
import type { EntityRef, EventListItem } from './admin-types'
import {
  AdminError,
  AdminLoading,
  DeleteConfirm,
  ModuleHeader,
  SectionCard,
  TableWrap,
  errMessage,
} from './admin-shared'
import { A, lp, statusInfo, useA } from './admin-labels'
import { EventFormDialog } from './event-form'
import { EventsDetailSheet } from './events-detail'

const L = {
  lead: lp('Plan and coordinate every celebration.', 'প্রতিটি আয়োজন পরিকল্পনা ও সমন্বয় করুন।'),
  search: lp('Search events…', 'ইভেন্ট খুঁজুন…'),
  venue: lp('Venue', 'ভেন্যু'),
  client: lp('Client', 'ক্লায়েন্ট'),
  coordinator: lp('Coordinator', 'সমন্বয়কারী'),
  progress: lp('Progress', 'অগ্রগতি'),
  guests: lp('Guests', 'অতিথি'),
  budget: lp('Budget', 'বাজেট'),
  createEvent: lp('Create Event', 'ইভেন্ট তৈরি করুন'),
  emptyTitle: lp('No events yet', 'এখনো কোনো ইভেন্ট নেই'),
  emptyBody: lp('Approved bookings and manually created events will appear here.', 'অনুমোদিত বুকিং ও ম্যানুয়ালি তৈরি ইভেন্ট এখানে দেখা যাবে।'),
}

export function EventsModule() {
  const a = useA()
  const lang = useStore((s) => s.lang)
  const [events, setEvents] = useState<EventListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [typeFilter, setTypeFilter] = useState('ALL')
  const [search, setSearch] = useState('')
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<EventListItem | null>(null)
  const [detailId, setDetailId] = useState<string | null>(null)

  useEffect(() => {
    let live = true
    setLoading(true)
    setError('')
    api<{ events: EventListItem[] }>('/api/admin/events')
      .then((res) => {
        if (live) setEvents(res.events || [])
      })
      .catch((e) => {
        if (live) setError(errMessage(e))
      })
      .finally(() => {
        if (live) setLoading(false)
      })
    return () => {
      live = false
    }
  }, [reloadKey])

  // Coordinators are sourced from existing events (no dedicated admin-users endpoint).
  const coordinators = useMemo(() => {
    const map = new Map<string, EntityRef>()
    for (const ev of events) {
      if (ev.coordinator) map.set(ev.coordinator.id, ev.coordinator)
    }
    return Array.from(map.values())
  }, [events])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return events.filter((ev) => {
      if (statusFilter !== 'ALL' && ev.status !== statusFilter) return false
      if (typeFilter !== 'ALL' && ev.type !== typeFilter) return false
      if (q && !ev.title.toLowerCase().includes(q) && !(ev.client?.name || '').toLowerCase().includes(q)) return false
      return true
    })
  }, [events, statusFilter, typeFilter, search])

  const remove = async (id: string) => {
    try {
      await api(`/api/admin/events/${id}`, { method: 'DELETE' })
      setEvents((prev) => prev.filter((ev) => ev.id !== id))
      toast.success(a(A.toastDeleted))
    } catch (e) {
      toast.error(errMessage(e))
    }
  }

  const upsert = (ev: EventListItem) => {
    setEvents((prev) => (prev.some((x) => x.id === ev.id) ? prev.map((x) => (x.id === ev.id ? ev : x)) : [...prev, ev]))
  }

  const reload = () => setReloadKey((k) => k + 1)

  return (
    <div>
      <ModuleHeader
        title={a(A.events)}
        lead={lang === 'bn' ? L.lead.bn : L.lead.en}
        actions={
          <Button className="rounded-none text-xs" onClick={() => setCreating(true)}>
            <Plus className="mr-1.5 h-3.5 w-3.5" aria-hidden />
            {lang === 'bn' ? L.createEvent.bn : L.createEvent.en}
          </Button>
        }
      />

      <SectionCard
        bodyClassName="p-0 md:p-0"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={lang === 'bn' ? L.search.bn : L.search.en}
                className="h-8 w-40 rounded-none pl-8 text-xs md:w-52"
                aria-label={a(A.search)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-8 w-36 rounded-none text-xs" aria-label={a(A.status)}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL" className="text-xs">{a(A.allStatuses)}</SelectItem>
                {EVENT_STATUSES.map((s) => (
                  <SelectItem key={s} value={s} className="text-xs">{a(EVENT_STATUS_LABELS[s])}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="h-8 w-36 rounded-none text-xs" aria-label={a(A.type)}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL" className="text-xs">{a(A.allTypes)}</SelectItem>
                {EVENT_TYPES.map((s) => (
                  <SelectItem key={s} value={s} className="text-xs">{a(EVENT_TYPE_LABELS[s])}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        }
      >
        {loading ? (
          <AdminLoading label={a(A.loadingShort)} />
        ) : error ? (
          <div className="p-5"><AdminError message={error} onRetry={reload} /></div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<CalendarDays className="h-8 w-8" />}
            title={lang === 'bn' ? L.emptyTitle.bn : L.emptyTitle.en}
            body={lang === 'bn' ? L.emptyBody.bn : L.emptyBody.en}
          />
        ) : (
          <TableWrap>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{a(A.name)}</TableHead>
                  <TableHead>{a(A.type)}</TableHead>
                  <TableHead>{a(A.date)}</TableHead>
                  <TableHead>{lang === 'bn' ? L.guests.bn : L.guests.en}</TableHead>
                  <TableHead>{lang === 'bn' ? L.venue.bn : L.venue.en}</TableHead>
                  <TableHead>{lang === 'bn' ? L.client.bn : L.client.en}</TableHead>
                  <TableHead>{lang === 'bn' ? L.progress.bn : L.progress.en}</TableHead>
                  <TableHead>{a(A.status)}</TableHead>
                  <TableHead className="text-right">{a(A.actions)}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((ev) => {
                  const si = statusInfo(EVENT_STATUS_LABELS, ev.status, lang)
                  const ti = EVENT_TYPE_LABELS[ev.type]
                  const done = ev.tasksDone ?? 0
                  const total = ev.tasksTotal ?? 0
                  const pct = total > 0 ? Math.round((done / total) * 100) : 0
                  return (
                    <TableRow key={ev.id} className="cursor-pointer" onClick={() => setDetailId(ev.id)}>
                      <TableCell>
                        <p className="font-medium text-foreground">{ev.title}</p>
                        {ev.estimatedBudget != null ? (
                          <p className="mt-0.5 inline-flex items-center gap-1 text-[0.68rem] text-muted-foreground">
                            <Wallet className="h-3 w-3" aria-hidden />
                            {fmtMoney(ev.estimatedBudget, lang)}
                            {ev.hasBudget ? <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-label="Budget ready" /> : null}
                          </p>
                        ) : null}
                      </TableCell>
                      <TableCell className="text-xs">{ti ? (lang === 'bn' ? ti.bn : ti.en) : ev.type}</TableCell>
                      <TableCell className="whitespace-nowrap text-xs">{ev.eventDate ? fmtDate(ev.eventDate, lang) : '—'}</TableCell>
                      <TableCell className="text-xs">{ev.guestCount ?? '—'}</TableCell>
                      <TableCell className="max-w-[9rem] truncate text-xs">{ev.venue?.name || '—'}</TableCell>
                      <TableCell className="max-w-[9rem] truncate text-xs">{ev.client?.name || '—'}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-16 bg-muted" aria-hidden>
                            <div className="h-full bg-gradient-to-r from-gold-deep to-gold-bright" style={{ width: `${pct}%` }} />
                          </div>
                          <span className="text-[0.68rem] text-muted-foreground">
                            {done}/{total}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell><StatusBadge label={si.label} tone={si.tone} /></TableCell>
                      <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-0.5">
                          <Button variant="ghost" size="icon" className="rounded-none" aria-label={a(A.view)} onClick={() => setDetailId(ev.id)}>
                            <Eye className="h-4 w-4" aria-hidden />
                          </Button>
                          <Button variant="ghost" size="icon" className="rounded-none" aria-label={a(A.edit)} onClick={() => setEditing(ev)}>
                            <PencilLine className="h-4 w-4" aria-hidden />
                          </Button>
                          <DeleteConfirm
                            onConfirm={() => void remove(ev.id)}
                            title={ev.title}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </TableWrap>
        )}
      </SectionCard>

      {creating ? (
        <EventFormDialog event={null} coordinators={coordinators} onClose={() => setCreating(false)} onSaved={(ev) => { upsert(ev); setCreating(false) }} />
      ) : null}
      {editing ? (
        <EventFormDialog event={editing} coordinators={coordinators} onClose={() => setEditing(null)} onSaved={(ev) => { upsert(ev); setEditing(null) }} />
      ) : null}
      {detailId ? (
        <EventsDetailSheet eventId={detailId} onClose={() => setDetailId(null)} onChanged={(ev) => upsert(ev)} />
      ) : null}
    </div>
  )
}
