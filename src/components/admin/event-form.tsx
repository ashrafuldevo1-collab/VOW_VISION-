'use client'

// ============================================================
// VOW & VISION — Admin Events: create / edit dialog
// ============================================================

import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { useStore } from '@/lib/store'
import { api } from '@/lib/client-api'
import { EVENT_STATUSES, EVENT_STATUS_LABELS, EVENT_TYPES, EVENT_TYPE_LABELS } from '@/lib/constants'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Loader2 } from 'lucide-react'
import type { EntityRef, EventListItem, LPair } from './admin-types'
import { EnumSelect, Field, errMessage, parseNum, toDateInput } from './admin-shared'
import { A, lp, useA } from './admin-labels'

const L = {
  createTitle: lp('Create Event', 'ইভেন্ট তৈরি করুন'),
  editTitle: lp('Edit Event', 'ইভেন্ট সম্পাদনা'),
  createLead: lp('Turn an approved booking into a planned celebration.', 'অনুমোদিত বুকিংকে পরিকল্পিত আয়োজনে রূপ দিন।'),
  eventTitle: lp('Event Title', 'ইভেন্টের শিরোনাম'),
  eventDate: lp('Event Date', 'ইভেন্টের তারিখ'),
  guestCount: lp('Guest Count', 'অতিথি সংখ্যা'),
  estimatedBudget: lp('Estimated Budget', 'আনুমানিক বাজেট'),
  venue: lp('Venue', 'ভেন্যু'),
  pkg: lp('Package', 'প্যাকেজ'),
  client: lp('Client', 'ক্লায়েন্ট'),
  coordinator: lp('Coordinator', 'সমন্বয়কারী'),
  specialRequirements: lp('Special Requirements', 'বিশেষ প্রয়োজনীয়তা'),
  conflictHint: lp('Venue conflicts are rejected — pick another date or venue.', 'ভেন্যুর দিন দ্বন্দ্ব গৃহীত হবে না — অন্য তারিখ বা ভেন্যু নির্বাচন করুন।'),
}

export interface VenueOption extends EntityRef {
  type?: string
}

export function EventFormDialog({
  event,
  coordinators,
  onClose,
  onSaved,
}: {
  event: EventListItem | null
  coordinators: EntityRef[]
  onClose: () => void
  onSaved: (event: EventListItem) => void
}) {
  const a = useA()
  const lang = useStore((s) => s.lang)
  const [venues, setVenues] = useState<VenueOption[]>([])
  const [packages, setPackages] = useState<EntityRef[]>([])
  const [clients, setClients] = useState<EntityRef[]>([])
  const [loadingOptions, setLoadingOptions] = useState(true)
  const [busy, setBusy] = useState(false)

  const [form, setForm] = useState({
    title: event?.title || '',
    type: event?.type || 'WEDDING',
    status: event?.status || 'PLANNING',
    eventDate: toDateInput(event?.eventDate),
    guestCount: event?.guestCount != null ? String(event.guestCount) : '',
    estimatedBudget: event?.estimatedBudget != null ? String(event.estimatedBudget) : '',
    location: event?.location || '',
    venueId: event?.venue?.id || '',
    packageId: event?.package?.id || '',
    clientId: event?.client?.id || '',
    coordinatorId: event?.coordinator?.id || '',
    description: '',
    specialRequirements: '',
  })

  useEffect(() => {
    let live = true
    setLoadingOptions(true)
    Promise.all([
      api<{ venues: { id: string; name: string; type: string }[] }>('/api/admin/venues').catch(() => ({ venues: [] })),
      api<{ packages: { id: string; name: string }[] }>('/api/admin/packages').catch(() => ({ packages: [] })),
      api<{ clients: { id: string; name: string }[] }>('/api/admin/clients').catch(() => ({ clients: [] })),
    ])
      .then(([v, p, c]) => {
        if (!live) return
        setVenues((v.venues || []).map((x) => ({ id: x.id, name: x.name, type: x.type })))
        setPackages((p.packages || []).map((x) => ({ id: x.id, name: x.name })))
        setClients((c.clients || []).map((x) => ({ id: x.id, name: x.name })))
      })
      .finally(() => {
        if (live) setLoadingOptions(false)
      })
    return () => {
      live = false
    }
     
  }, [])

  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }))

  const submit = async () => {
    if (!form.title.trim()) {
      toast.error(lang === 'bn' ? 'ইভেন্টের শিরোনাম প্রয়োজন।' : 'Event title is required.')
      return
    }
    setBusy(true)
    const body: Record<string, unknown> = {
      title: form.title.trim(),
      type: form.type,
      eventDate: form.eventDate || undefined,
      guestCount: parseNum(form.guestCount),
      estimatedBudget: parseNum(form.estimatedBudget),
      location: form.location.trim() || undefined,
      venueId: form.venueId || undefined,
      packageId: form.packageId || undefined,
      clientId: form.clientId || undefined,
      coordinatorId: form.coordinatorId || undefined,
      description: form.description.trim() || undefined,
      specialRequirements: form.specialRequirements.trim() || undefined,
    }
    if (event) {
      body.status = form.status
    }
    try {
      const res = event
        ? await api<{ event: EventListItem }>(`/api/admin/events/${event.id}`, { method: 'PATCH', body })
        : await api<{ event: EventListItem }>('/api/admin/events', { method: 'POST', body })
      toast.success(event ? a(A.toastUpdated) : a(A.toastCreated))
      onSaved(res.event)
    } catch (e) {
      // 409 venue/date conflicts surface here with the server message
      toast.error(errMessage(e), { duration: 7000 })
    } finally {
      setBusy(false)
    }
  }

  const noneLabel = a(A.none)

  const refLabels = (list: EntityRef[]): Record<string, LPair> => {
    const m: Record<string, LPair> = { NONE: { en: noneLabel, bn: 'নেই' } }
    list.forEach((x) => {
      const maybeBn = (x as unknown as { bn?: string }).bn
      m[x.id] = { en: x.name, bn: maybeBn || '' }
    })
    return m
  }

  const venueLabels = useMemo(() => refLabels(venues), [venues, noneLabel])  
  const packageLabels = useMemo(() => refLabels(packages), [packages, noneLabel])  
  const clientLabels = useMemo(() => refLabels(clients), [clients, noneLabel])  
  const coordinatorLabels = useMemo(() => refLabels(coordinators), [coordinators, noneLabel])  

  const refSelect = (
    value: string,
    onChange: (v: string) => void,
    list: EntityRef[],
    labels: Record<string, LPair>
  ) => (
    <EnumSelect
      value={value || 'NONE'}
      onChange={(v) => onChange(v === 'NONE' ? '' : v)}
      options={['NONE', ...list.map((x) => x.id)]}
      labels={labels}
      className="h-9"
    />
  )

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto rounded-none sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            {event ? (lang === 'bn' ? L.editTitle.bn : L.editTitle.en) : lang === 'bn' ? L.createTitle.bn : L.createTitle.en}
          </DialogTitle>
          <DialogDescription>{lang === 'bn' ? L.createLead.bn : L.createLead.en}</DialogDescription>
        </DialogHeader>

        {loadingOptions ? (
          <p className="py-6 text-center text-xs text-muted-foreground">{a(A.loadingShort)}…</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            <Field label={lang === 'bn' ? L.eventTitle.bn : L.eventTitle.en} required className="md:col-span-2">
              <Input value={form.title} onChange={(e) => set({ title: e.target.value })} className="h-9 rounded-none text-sm" />
            </Field>

            <Field label={a(A.type)} required>
              <EnumSelect value={form.type} onChange={(v) => set({ type: v })} options={EVENT_TYPES} labels={EVENT_TYPE_LABELS} className="h-9" />
            </Field>
            <Field label={a(A.status)}>
              <EnumSelect value={form.status} onChange={(v) => set({ status: v })} options={EVENT_STATUSES} labels={EVENT_STATUS_LABELS} className="h-9" />
            </Field>

            <Field label={lang === 'bn' ? L.eventDate.bn : L.eventDate.en}>
              <Input type="date" value={form.eventDate} onChange={(e) => set({ eventDate: e.target.value })} className="h-9 rounded-none text-sm" />
            </Field>
            <Field label={lang === 'bn' ? L.guestCount.bn : L.guestCount.en}>
              <Input type="number" min="0" value={form.guestCount} onChange={(e) => set({ guestCount: e.target.value })} className="h-9 rounded-none text-sm" />
            </Field>

            <Field label={lang === 'bn' ? L.estimatedBudget.bn : L.estimatedBudget.en}>
              <Input type="number" min="0" value={form.estimatedBudget} onChange={(e) => set({ estimatedBudget: e.target.value })} className="h-9 rounded-none text-sm" />
            </Field>
            <Field label={a(A.location)}>
              <Input value={form.location} onChange={(e) => set({ location: e.target.value })} className="h-9 rounded-none text-sm" />
            </Field>

            <Field label={lang === 'bn' ? L.venue.bn : L.venue.en} hint={lang === 'bn' ? L.conflictHint.bn : L.conflictHint.en}>
              {refSelect(form.venueId, (v) => set({ venueId: v }), venues, venueLabels)}
            </Field>
            <Field label={lang === 'bn' ? L.pkg.bn : L.pkg.en}>
              {refSelect(form.packageId, (v) => set({ packageId: v }), packages, packageLabels)}
            </Field>
            <Field label={lang === 'bn' ? L.client.bn : L.client.en}>
              {refSelect(form.clientId, (v) => set({ clientId: v }), clients, clientLabels)}
            </Field>
            <Field label={lang === 'bn' ? L.coordinator.bn : L.coordinator.en}>
              {refSelect(form.coordinatorId, (v) => set({ coordinatorId: v }), coordinators, coordinatorLabels)}
            </Field>

            <Field label={a(A.description)} className="md:col-span-2">
              <Textarea value={form.description} onChange={(e) => set({ description: e.target.value })} rows={3} className="rounded-none text-sm" />
            </Field>
            <Field label={lang === 'bn' ? L.specialRequirements.bn : L.specialRequirements.en} className="md:col-span-2">
              <Textarea value={form.specialRequirements} onChange={(e) => set({ specialRequirements: e.target.value })} rows={2} className="rounded-none text-sm" />
            </Field>
          </div>
        )}

        <DialogFooter>
          <Button variant="ghost" className="rounded-none text-xs" onClick={onClose}>
            {a(A.cancel)}
          </Button>
          <Button className="rounded-none text-xs" disabled={busy || loadingOptions} onClick={() => void submit()}>
            {busy ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" aria-hidden /> : null}
            {event ? a(A.saveChanges) : a(A.create)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
