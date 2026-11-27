'use client'

// ============================================================
// VOW & VISION — Admin Guests module
// Per-event guest lists, RSVP tracking, CSV export, RSVP links.
// ============================================================

import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { useStore } from '@/lib/store'
import { api } from '@/lib/client-api'
import {
  GUEST_CATEGORIES,
  GUEST_CATEGORY_LABELS,
  RSVP_STATUSES,
  RSVP_STATUS_LABELS,
} from '@/lib/constants'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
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
import { Download, Link2, Loader2, PencilLine, Plus, Trash2, UserRound, Users } from 'lucide-react'
import type { EventListItem, Guest } from './admin-types'
import {
  AdminError,
  AdminLoading,
  DeleteConfirm,
  EnumSelect,
  Field,
  ModuleHeader,
  SectionCard,
  TableWrap,
  copyText,
  errMessage,
} from './admin-shared'
import { A, lp, statusInfo, useA } from './admin-labels'

const L = {
  lead: lp('Guest lists, seating and RSVP tracking per event.', 'প্রতি ইভেন্টে অতিথি তালিকা, টেবিল ও আরএসভিপি ট্র্যাকিং।'),
  pickEvent: lp('Select an event to manage its guest list.', 'অতিথি তালিকা পরিচালনার জন্য একটি ইভেন্ট নির্বাচন করুন।'),
  rsvpLink: lp('RSVP Link', 'আরএসভিপি লিঙ্ক'),
  linkCopied: lp('RSVP link copied', 'আরএসভিপি লিঙ্ক কপি হয়েছে'),
  addGuest: lp('Add Guest', 'অতিথি যোগ করুন'),
  editGuest: lp('Edit Guest', 'অতিথি সম্পাদনা'),
  table: lp('Table', 'টেবিল'),
  dietary: lp('Dietary', 'খাদ্যাভ্যাস'),
  plusOne: lp('Plus One', 'সঙ্গী'),
  exportCsv: lp('Export CSV', 'CSV রপ্তানি'),
  emptyTitle: lp('No guests yet', 'এখনো কোনো অতিথি নেই'),
  emptyBody: lp('Add guests to start collecting RSVP responses.', 'আরএসভিপি সংগ্রহ শুরু করতে অতিথি যোগ করুন।'),
  noEvent: lp('Create an event first, then manage its guest list here.', 'প্রথমে একটি ইভেন্ট তৈরি করুন, তারপর এখানে অতিথি তালিকা পরিচালনা করুন।'),
}

export function GuestsModule() {
  const a = useA()
  const lang = useStore((s) => s.lang)
  const [events, setEvents] = useState<EventListItem[]>([])
  const [eventId, setEventId] = useState('')
  const [guests, setGuests] = useState<Guest[]>([])
  const [loadingEvents, setLoadingEvents] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState<Guest | null>(null)

  useEffect(() => {
    let live = true
    api<{ events: EventListItem[] }>('/api/admin/events')
      .then((res) => {
        if (!live) return
        setEvents(res.events || [])
        const first = (res.events || [])[0]
        if (first) setEventId((cur) => cur || first.id)
      })
      .catch((e) => {
        if (live) setError(errMessage(e))
      })
      .finally(() => {
        if (live) setLoadingEvents(false)
      })
    return () => {
      live = false
    }
  }, [])

  const loadGuests = useCallback(async (id: string) => {
    if (!id) return
    setLoading(true)
    setError('')
    try {
      const res = await api<{ guests: Guest[] }>(`/api/admin/guests?eventId=${encodeURIComponent(id)}`)
      setGuests(res.guests || [])
    } catch (e) {
      setError(errMessage(e))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadGuests(eventId)
  }, [eventId, loadGuests])

  const rsvpCounts = useMemo(() => {
    const m: Record<string, number> = {}
    for (const s of RSVP_STATUSES) m[s] = 0
    for (const g of guests) m[g.rsvpStatus] = (m[g.rsvpStatus] || 0) + 1
    return m
  }, [guests])

  const copyLink = async (token: string) => {
    const url = `${window.location.origin}/#/rsvp/${token}`
    const ok = await copyText(url)
    if (ok) toast.success(lang === 'bn' ? L.linkCopied.bn : L.linkCopied.en)
    else toast.error(a(A.toastError))
  }

  const exportCsv = async () => {
    try {
      const res = await fetch(`/api/admin/guests/export?eventId=${encodeURIComponent(eventId)}`, {
        credentials: 'same-origin',
      })
      if (!res.ok) throw new Error(`Export failed (${res.status})`)
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = 'guests.csv'
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      URL.revokeObjectURL(url)
      toast.success(lang === 'bn' ? L.exportCsv.bn : L.exportCsv.en)
    } catch (e) {
      toast.error(errMessage(e))
    }
  }

  const remove = async (id: string) => {
    try {
      await api(`/api/admin/guests/${id}`, { method: 'DELETE' })
      setGuests((prev) => prev.filter((g) => g.id !== id))
      toast.success(a(A.toastDeleted))
    } catch (e) {
      toast.error(errMessage(e))
    }
  }

  const upsert = (g: Guest) => {
    setGuests((prev) => (prev.some((x) => x.id === g.id) ? prev.map((x) => (x.id === g.id ? g : x)) : [...prev, g]))
  }

  const selectedEvent = events.find((ev) => ev.id === eventId)

  return (
    <div>
      <ModuleHeader
        title={a(A.guests)}
        lead={lang === 'bn' ? L.lead.bn : L.lead.en}
        actions={
          eventId ? (
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" className="rounded-none text-xs" onClick={() => void exportCsv()}>
                <Download className="mr-1.5 h-3.5 w-3.5" aria-hidden />
                {lang === 'bn' ? L.exportCsv.bn : L.exportCsv.en}
              </Button>
              <Button className="rounded-none text-xs" onClick={() => setAdding(true)}>
                <Plus className="mr-1.5 h-3.5 w-3.5" aria-hidden />
                {lang === 'bn' ? L.addGuest.bn : L.addGuest.en}
              </Button>
            </div>
          ) : null
        }
      />

      <div className="mb-5 max-w-md">
        <label className="mb-1.5 block text-[0.7rem] font-medium uppercase tracking-[0.14em] text-foreground/70">
          {lang === 'bn' ? 'ইভেন্ট নির্বাচন করুন' : 'Select Event'}
        </label>
        <Select value={eventId} onValueChange={setEventId}>
          <SelectTrigger className="h-9 w-full rounded-none text-sm" aria-label={a(A.selectEvent)}>
            <SelectValue placeholder={lang === 'bn' ? L.pickEvent.bn : L.pickEvent.en} />
          </SelectTrigger>
          <SelectContent>
            {events.map((ev) => (
              <SelectItem key={ev.id} value={ev.id} className="text-sm">
                {ev.title}
                {ev.eventDate ? ` — ${ev.eventDate.slice(0, 10)}` : ''}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loadingEvents ? (
        <AdminLoading label={a(A.loadingShort)} />
      ) : events.length === 0 ? (
        <EmptyState icon={<Users className="h-8 w-8" />} title={lang === 'bn' ? L.emptyTitle.bn : L.emptyTitle.en} body={lang === 'bn' ? L.noEvent.bn : L.noEvent.en} />
      ) : (
        <>
          {selectedEvent ? (
            <div className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {RSVP_STATUSES.map((s) => {
                const si = statusInfo(RSVP_STATUS_LABELS, s, lang)
                return (
                  <div key={s} className="border border-border bg-card px-3 py-2.5 text-center">
                    <p className="font-display text-xl">{rsvpCounts[s] ?? 0}</p>
                    <StatusBadge label={si.label} tone={si.tone} className="mt-1" />
                  </div>
                )
              })}
            </div>
          ) : null}

          <SectionCard bodyClassName="p-0 md:p-0">
            {loading ? (
              <AdminLoading label={a(A.loadingShort)} />
            ) : error ? (
              <div className="p-5"><AdminError message={error} onRetry={() => void loadGuests(eventId)} /></div>
            ) : guests.length === 0 ? (
              <EmptyState
                icon={<UserRound className="h-8 w-8" />}
                title={lang === 'bn' ? L.emptyTitle.bn : L.emptyTitle.en}
                body={lang === 'bn' ? L.emptyBody.bn : L.emptyBody.en}
              />
            ) : (
              <TableWrap>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{a(A.name)}</TableHead>
                      <TableHead>{a(A.category)}</TableHead>
                      <TableHead>RSVP</TableHead>
                      <TableHead>{lang === 'bn' ? L.table.bn : L.table.en}</TableHead>
                      <TableHead>{lang === 'bn' ? L.dietary.bn : L.dietary.en}</TableHead>
                      <TableHead>{lang === 'bn' ? L.plusOne.bn : L.plusOne.en}</TableHead>
                      <TableHead className="text-right">{a(A.actions)}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {guests.map((g) => {
                      const si = statusInfo(RSVP_STATUS_LABELS, g.rsvpStatus, lang)
                      const gc = GUEST_CATEGORY_LABELS[g.category]
                      return (
                        <TableRow key={g.id}>
                          <TableCell>
                            <p className="font-medium text-foreground">{g.name}</p>
                            <p className="text-[0.68rem] text-muted-foreground">{g.email || g.phone || ''}</p>
                          </TableCell>
                          <TableCell className="text-xs">{gc ? (lang === 'bn' ? gc.bn : gc.en) : g.category}</TableCell>
                          <TableCell><StatusBadge label={si.label} tone={si.tone} /></TableCell>
                          <TableCell className="text-xs">{g.tableAssignment || '—'}</TableCell>
                          <TableCell className="text-xs">{g.dietaryPreference || '—'}</TableCell>
                          <TableCell className="text-xs">{g.plusOne ? '+1' : '—'}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-0.5">
                              <Button variant="ghost" size="icon" className="rounded-none" aria-label={lang === 'bn' ? L.rsvpLink.bn : L.rsvpLink.en} onClick={() => void copyLink(g.rsvpToken)}>
                                <Link2 className="h-4 w-4" aria-hidden />
                              </Button>
                              <Button variant="ghost" size="icon" className="rounded-none" aria-label={a(A.edit)} onClick={() => setEditing(g)}>
                                <PencilLine className="h-4 w-4" aria-hidden />
                              </Button>
                              <DeleteConfirm onConfirm={() => void remove(g.id)} title={g.name} />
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
        </>
      )}

      {adding ? (
        <GuestDialog eventId={eventId} guest={null} onClose={() => setAdding(false)} onSaved={(g) => { upsert(g); setAdding(false) }} />
      ) : null}
      {editing ? (
        <GuestDialog eventId={eventId} guest={editing} onClose={() => setEditing(null)} onSaved={(g) => { upsert(g); setEditing(null) }} />
      ) : null}
    </div>
  )
}

function GuestDialog({
  eventId,
  guest,
  onClose,
  onSaved,
}: {
  eventId: string
  guest: Guest | null
  onClose: () => void
  onSaved: (g: Guest) => void
}) {
  const a = useA()
  const lang = useStore((s) => s.lang)
  const [form, setForm] = useState({
    name: guest?.name || '',
    email: guest?.email || '',
    phone: guest?.phone || '',
    category: guest?.category || 'FRIENDS',
    tableAssignment: guest?.tableAssignment || '',
    dietaryPreference: guest?.dietaryPreference || '',
    plusOne: guest?.plusOne ?? false,
  })
  const [busy, setBusy] = useState(false)
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }))

  const submit = async () => {
    if (!form.name.trim()) return
    setBusy(true)
    const body = {
      eventId,
      name: form.name.trim(),
      email: form.email.trim() || undefined,
      phone: form.phone.trim() || undefined,
      category: form.category,
      tableAssignment: form.tableAssignment.trim() || undefined,
      dietaryPreference: form.dietaryPreference.trim() || undefined,
      plusOne: form.plusOne,
    }
    try {
      const res = guest
        ? await api<{ guest: Guest }>(`/api/admin/guests/${guest.id}`, { method: 'PATCH', body })
        : await api<{ guest: Guest }>('/api/admin/guests', { method: 'POST', body })
      toast.success(guest ? a(A.toastSaved) : a(A.toastCreated))
      onSaved(res.guest)
    } catch (e) {
      toast.error(errMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="rounded-none sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display">
            {guest ? (lang === 'bn' ? L.editGuest.bn : L.editGuest.en) : lang === 'bn' ? L.addGuest.bn : L.addGuest.en}
          </DialogTitle>
          <DialogDescription>
            {guest && guest.rsvpToken ? `${lang === 'bn' ? L.rsvpLink.bn : L.rsvpLink.en}: /#/rsvp/${guest.rsvpToken.slice(0, 10)}…` : ''}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={a(A.name)} required className="sm:col-span-2">
            <Input value={form.name} onChange={(e) => set({ name: e.target.value })} className="h-9 rounded-none text-sm" />
          </Field>
          <Field label={a(A.email)}>
            <Input type="email" value={form.email} onChange={(e) => set({ email: e.target.value })} className="h-9 rounded-none text-sm" />
          </Field>
          <Field label={a(A.phone)}>
            <Input value={form.phone} onChange={(e) => set({ phone: e.target.value })} className="h-9 rounded-none text-sm" />
          </Field>
          <Field label={a(A.category)}>
            <EnumSelect value={form.category} onChange={(v) => set({ category: v })} options={GUEST_CATEGORIES} labels={GUEST_CATEGORY_LABELS} className="h-9" />
          </Field>
          <Field label={lang === 'bn' ? L.table.bn : L.table.en}>
            <Input value={form.tableAssignment} onChange={(e) => set({ tableAssignment: e.target.value })} className="h-9 rounded-none text-sm" placeholder="A1" />
          </Field>
          <Field label={lang === 'bn' ? L.dietary.bn : L.dietary.en}>
            <Input value={form.dietaryPreference} onChange={(e) => set({ dietaryPreference: e.target.value })} className="h-9 rounded-none text-sm" />
          </Field>
          <div className="flex items-center gap-3 sm:mt-6">
            <Switch checked={form.plusOne} onCheckedChange={(v) => set({ plusOne: v })} id="guest-plus-one" aria-label={lang === 'bn' ? L.plusOne.bn : L.plusOne.en} />
            <label htmlFor="guest-plus-one" className="text-sm text-muted-foreground">{lang === 'bn' ? L.plusOne.bn : L.plusOne.en}</label>
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" className="rounded-none text-xs" onClick={onClose}>
            {a(A.cancel)}
          </Button>
          <Button className="rounded-none text-xs" disabled={busy || !form.name.trim()} onClick={() => void submit()}>
            {busy ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" aria-hidden /> : null}
            {guest ? a(A.save) : a(A.add)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
