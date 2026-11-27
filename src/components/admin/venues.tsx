'use client'

// ============================================================
// VOW & VISION — Admin Venues module
// Cards grid, full editor (incl. blocked dates) and an
// availability manager per venue.
// ============================================================

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { useStore, useLoc } from '@/lib/store'
import { fmtMoney } from '@/lib/i18n'
import { api } from '@/lib/client-api'
import { VENUE_TYPES, VENUE_TYPE_LABELS } from '@/lib/constants'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { EmptyState, StatusBadge } from '@/components/brand/lux'
import { Building2, CalendarOff, Loader2, PencilLine, Plus, Trash2, Users } from 'lucide-react'
import type { LPair, Venue, VenueAvailability } from './admin-types'
import {
  AdminError,
  AdminLoading,
  EnumSelect,
  Field,
  ImageField,
  ImageUrlListEditor,
  ModuleHeader,
  PairsEditor,
  SectionCard,
  ScrollList,
  DeleteConfirm,
  errMessage,
  parseNum,
  toPairs,
  toArray,
} from './admin-shared'
import { A, lp, useA } from './admin-labels'

const L = {
  lead: lp('The luxury venue collection.', 'লাক্সারি ভেন্যু সংগ্রহ।'),
  capacity: lp('Capacity', 'ধারণক্ষমতা'),
  priceFrom: lp('Price from', 'শুরু মূল্য'),
  createVenue: lp('Create Venue', 'ভেন্যু তৈরি করুন'),
  editVenue: lp('Edit Venue', 'ভেন্যু সম্পাদনা'),
  nameBn: lp('Name (Bangla)', 'নাম (বাংলা)'),
  locationBn: lp('Location (Bangla)', 'অবস্থান (বাংলা)'),
  descriptionBn: lp('Description (Bangla)', 'বর্ণনা (বাংলা)'),
  capacityMin: lp('Capacity Min', 'সর্বনিম্ন ধারণক্ষমতা'),
  capacityMax: lp('Capacity Max', 'সর্বোচ্চ ধারণক্ষমতা'),
  images: lp('Gallery Images', 'গ্যালারি ইমেজ'),
  amenities: lp('Amenities', 'সুবিধাদি'),
  blockedDates: lp('Blocked Dates', 'অবরুদ্ধ তারিখসমূহ'),
  blockedHint: lp('These dates will be unavailable for booking.', 'এই তারিখগুলো বুকিংয়ের জন্য অনুপলব্ধ থাকবে।'),
  featured: lp('Featured', 'বিশেষভাবে উপস্থাপিত'),
  manageAvailability: lp('Availability', 'প্রাপ্যতা'),
  availAdd: lp('Add availability row', 'প্রাপ্যতা যোগ করুন'),
  booked: lp('BOOKED', 'বুকড'),
  blocked: lp('BLOCKED', 'অবরুদ্ধ'),
  emptyTitle: lp('No venues yet', 'এখনো কোনো ভেন্যু নেই'),
  emptyBody: lp('Estates, ballrooms and shores will appear here.', 'এস্টেট, বলরুম ও সৈকত এখানে দেখা যাবে।'),
}

export function VenuesModule() {
  const a = useA()
  const lang = useStore((s) => s.lang)
  const loc = useLoc()
  const [venues, setVenues] = useState<Venue[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [editing, setEditing] = useState<Venue | null>(null)
  const [creating, setCreating] = useState(false)
  const [availabilityFor, setAvailabilityFor] = useState<Venue | null>(null)

  useEffect(() => {
    let live = true
    setLoading(true)
    setError('')
    api<{ venues: Venue[] }>('/api/admin/venues')
      .then((res) => {
        if (live) setVenues(res.venues || [])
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

  const remove = async (id: string) => {
    try {
      await api(`/api/admin/venues/${id}`, { method: 'DELETE' })
      setVenues((prev) => prev.filter((v) => v.id !== id))
      toast.success(a(A.toastDeleted))
    } catch (e) {
      toast.error(errMessage(e))
    }
  }

  const reload = () => setReloadKey((k) => k + 1)

  return (
    <div>
      <ModuleHeader
        title={a(A.venues)}
        lead={lang === 'bn' ? L.lead.bn : L.lead.en}
        actions={
          <Button className="rounded-none text-xs" onClick={() => setCreating(true)}>
            <Plus className="mr-1.5 h-3.5 w-3.5" aria-hidden />
            {lang === 'bn' ? L.createVenue.bn : L.createVenue.en}
          </Button>
        }
      />

      {loading ? (
        <AdminLoading label={a(A.loadingShort)} />
      ) : error ? (
        <AdminError message={error} onRetry={reload} />
      ) : venues.length === 0 ? (
        <EmptyState
          icon={<Building2 className="h-8 w-8" />}
          title={lang === 'bn' ? L.emptyTitle.bn : L.emptyTitle.en}
          body={lang === 'bn' ? L.emptyBody.bn : L.emptyBody.en}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {venues.map((v) => {
            const vt = VENUE_TYPE_LABELS[v.type]
            return (
              <div key={v.id} className="flex flex-col border border-border bg-card">
                <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                  { }
                  <img src={v.coverImage} alt={v.name} className="h-full w-full object-cover" loading="lazy" />
                  <div className="absolute left-2 top-2 flex gap-1.5">
                    <StatusBadge label={vt ? (lang === 'bn' ? vt.bn : vt.en) : v.type} tone="gold" />
                    {v.isFeatured ? <StatusBadge label={lang === 'bn' ? L.featured.bn : L.featured.en} tone="neutral" /> : null}
                    {!v.isActive ? <StatusBadge label={lang === 'bn' ? 'Inactive' : 'Inactive'} tone="red" /> : null}
                  </div>
                </div>
                <div className="flex flex-1 flex-col gap-2 px-4 py-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate font-display text-lg text-foreground">{loc(v.name, v.nameBn)}</h3>
                      <p className="truncate text-[0.7rem] text-muted-foreground">{v.location}</p>
                    </div>
                    <p className="whitespace-nowrap font-display text-base text-gold-deep dark:text-gold-bright">
                      {fmtMoney(v.priceFrom, lang)}
                      <span className="block text-center text-[0.58rem] uppercase tracking-[0.14em] text-muted-foreground">
                        {lang === 'bn' ? L.priceFrom.bn : L.priceFrom.en}
                      </span>
                    </p>
                  </div>
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Users className="h-3.5 w-3.5" aria-hidden />
                    {v.capacityMin}–{v.capacityMax} {lang === 'bn' ? L.capacity.bn : L.capacity.en}
                  </p>
                  <div className="mt-auto flex items-center justify-between border-t border-border pt-3">
                    <div className="flex gap-1.5">
                      <Button variant="outline" size="sm" className="rounded-none px-2.5 text-[0.68rem]" onClick={() => setEditing(v)}>
                        <PencilLine className="mr-1 h-3 w-3" aria-hidden />
                        {a(A.edit)}
                      </Button>
                      <Button variant="ghost" size="sm" className="rounded-none px-2.5 text-[0.68rem]" onClick={() => setAvailabilityFor(v)}>
                        <CalendarOff className="mr-1 h-3 w-3" aria-hidden />
                        {lang === 'bn' ? L.manageAvailability.bn : L.manageAvailability.en}
                      </Button>
                    </div>
                    <DeleteConfirm onConfirm={() => void remove(v.id)} title={v.name} />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {creating ? (
        <VenueDialog venue={null} onClose={() => setCreating(false)} onSaved={(v) => { setVenues((prev) => [v, ...prev]); setCreating(false) }} />
      ) : null}
      {editing ? (
        <VenueDialog venue={editing} onClose={() => setEditing(null)} onSaved={(v) => { setVenues((prev) => prev.map((x) => (x.id === v.id ? v : x))); setEditing(null) }} />
      ) : null}
      {availabilityFor ? (
        <AvailabilityDialog venue={availabilityFor} onClose={() => setAvailabilityFor(null)} />
      ) : null}
    </div>
  )
}

// ---------- editor dialog ----------

function VenueDialog({
  venue,
  onClose,
  onSaved,
}: {
  venue: Venue | null
  onClose: () => void
  onSaved: (v: Venue) => void
}) {
  const a = useA()
  const lang = useStore((s) => s.lang)
  const [form, setForm] = useState({
    name: venue?.name || '',
    nameBn: venue?.nameBn || '',
    type: venue?.type || 'BALLROOM',
    description: venue?.description || '',
    descriptionBn: venue?.descriptionBn || '',
    location: venue?.location || '',
    locationBn: venue?.locationBn || '',
    capacityMin: venue?.capacityMin != null ? String(venue.capacityMin) : '50',
    capacityMax: venue?.capacityMax != null ? String(venue.capacityMax) : '500',
    priceFrom: venue?.priceFrom != null ? String(venue.priceFrom) : '0',
    coverImage: venue?.coverImage || '',
    images: toArray(venue?.images),
    amenities: toPairs(venue?.amenities),
    isActive: venue?.isActive ?? true,
    isFeatured: venue?.isFeatured ?? false,
  })
  const [blocked, setBlocked] = useState<string[]>([])
  const [blockedDraft, setBlockedDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }))

  const submit = async () => {
    if (!form.name.trim() || !form.description.trim() || !form.location.trim() || !form.coverImage.trim()) {
      toast.error(
        lang === 'bn'
          ? 'নাম, বর্ণনা, অবস্থান ও কভার ইমেজ প্রয়োজন।'
          : 'Name, description, location and cover image are required.'
      )
      return
    }
    setBusy(true)
    const body: Record<string, unknown> = {
      name: form.name.trim(),
      nameBn: form.nameBn.trim() || undefined,
      type: form.type,
      description: form.description.trim(),
      descriptionBn: form.descriptionBn.trim() || undefined,
      location: form.location.trim(),
      locationBn: form.locationBn.trim() || undefined,
      capacityMin: parseNum(form.capacityMin) ?? 50,
      capacityMax: parseNum(form.capacityMax) ?? 500,
      priceFrom: parseNum(form.priceFrom) ?? 0,
      coverImage: form.coverImage.trim(),
      images: form.images,
      amenities: form.amenities.filter((p) => p.en.trim() || p.bn.trim()),
      isActive: form.isActive,
      isFeatured: form.isFeatured,
    }
    if (blocked.length > 0) body.blockedDates = blocked
    try {
      const res = venue
        ? await api<{ venue: Venue }>(`/api/admin/venues/${venue.id}`, { method: 'PATCH', body })
        : await api<{ venue: Venue }>('/api/admin/venues', { method: 'POST', body })
      toast.success(venue ? a(A.toastSaved) : a(A.toastCreated))
      onSaved(res.venue)
    } catch (e) {
      toast.error(errMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto rounded-none sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display">
            {venue ? (lang === 'bn' ? L.editVenue.bn : L.editVenue.en) : lang === 'bn' ? L.createVenue.bn : L.createVenue.en}
          </DialogTitle>
          <DialogDescription>{lang === 'bn' ? L.lead.bn : L.lead.en}</DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 md:grid-cols-2">
          <Field label={a(A.name)} required>
            <Input value={form.name} onChange={(e) => set({ name: e.target.value })} className="h-9 rounded-none text-sm" />
          </Field>
          <Field label={lang === 'bn' ? L.nameBn.bn : L.nameBn.en}>
            <Input value={form.nameBn} onChange={(e) => set({ nameBn: e.target.value })} className="h-9 rounded-none text-sm" />
          </Field>
          <Field label={a(A.type)} required>
            <EnumSelect value={form.type} onChange={(v) => set({ type: v })} options={VENUE_TYPES} labels={VENUE_TYPE_LABELS} className="h-9" />
          </Field>
          <Field label={lang === 'bn' ? L.priceFrom.bn : L.priceFrom.en}>
            <Input type="number" min="0" value={form.priceFrom} onChange={(e) => set({ priceFrom: e.target.value })} className="h-9 rounded-none text-sm" />
          </Field>
          <Field label={lang === 'bn' ? L.capacityMin.bn : L.capacityMin.en}>
            <Input type="number" min="0" value={form.capacityMin} onChange={(e) => set({ capacityMin: e.target.value })} className="h-9 rounded-none text-sm" />
          </Field>
          <Field label={lang === 'bn' ? L.capacityMax.bn : L.capacityMax.en}>
            <Input type="number" min="0" value={form.capacityMax} onChange={(e) => set({ capacityMax: e.target.value })} className="h-9 rounded-none text-sm" />
          </Field>
          <Field label={a(A.location)} required>
            <Input value={form.location} onChange={(e) => set({ location: e.target.value })} className="h-9 rounded-none text-sm" />
          </Field>
          <Field label={lang === 'bn' ? L.locationBn.bn : L.locationBn.en}>
            <Input value={form.locationBn} onChange={(e) => set({ locationBn: e.target.value })} className="h-9 rounded-none text-sm" />
          </Field>
          <Field label={a(A.description)} required className="md:col-span-2">
            <Textarea value={form.description} onChange={(e) => set({ description: e.target.value })} rows={3} className="rounded-none text-sm" />
          </Field>
          <Field label={lang === 'bn' ? L.descriptionBn.bn : L.descriptionBn.en} className="md:col-span-2">
            <Textarea value={form.descriptionBn} onChange={(e) => set({ descriptionBn: e.target.value })} rows={2} className="rounded-none text-sm" />
          </Field>
          <Field label="Cover Image" required className="md:col-span-2">
            <ImageField value={form.coverImage} onChange={(url) => set({ coverImage: url })} placeholder="https://…" />
          </Field>
          <Field label={lang === 'bn' ? L.images.bn : L.images.en} className="md:col-span-2">
            <ImageUrlListEditor value={form.images} onChange={(urls) => set({ images: urls })} />
          </Field>
          <Field label={lang === 'bn' ? L.amenities.bn : L.amenities.en} className="md:col-span-2">
            <PairsEditor value={form.amenities} onChange={(pairs) => set({ amenities: pairs })} />
          </Field>

          {/* Blocked dates (synced via blockedDates on save) */}
          <Field label={lang === 'bn' ? L.blockedDates.bn : L.blockedDates.en} hint={lang === 'bn' ? L.blockedHint.bn : L.blockedHint.en} className="md:col-span-2">
            <div className="space-y-2">
              {blocked.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {blocked.map((d) => (
                    <span key={d} className="inline-flex items-center gap-1.5 border border-gold/40 bg-gold-soft/40 px-2 py-1 font-mono text-[0.68rem] text-gold-deep dark:bg-gold/10 dark:text-gold-bright">
                      {d}
                      <button type="button" onClick={() => setBlocked((prev) => prev.filter((x) => x !== d))} aria-label={`Remove ${d}`}>
                        <Trash2 className="h-3 w-3" aria-hidden />
                      </button>
                    </span>
                  ))}
                </div>
              ) : null}
              <div className="flex gap-2">
                <Input
                  type="date"
                  value={blockedDraft}
                  onChange={(e) => setBlockedDraft(e.target.value)}
                  className="h-8 w-40 rounded-none text-xs"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="rounded-none text-[0.68rem]"
                  disabled={!blockedDraft}
                  onClick={() => {
                    if (blockedDraft && !blocked.includes(blockedDraft)) setBlocked((prev) => [...prev, blockedDraft].sort())
                    setBlockedDraft('')
                  }}
                >
                  <Plus className="mr-1 h-3 w-3" aria-hidden />
                  {a(A.add)}
                </Button>
              </div>
            </div>
          </Field>

          <div className="flex items-center gap-3">
            <Switch checked={form.isActive} onCheckedChange={(v) => set({ isActive: v })} id="venue-active" aria-label={a(A.active)} />
            <label htmlFor="venue-active" className="text-sm text-muted-foreground">{a(A.active)}</label>
          </div>
          <div className="flex items-center gap-3">
            <Switch checked={form.isFeatured} onCheckedChange={(v) => set({ isFeatured: v })} id="venue-featured" aria-label={lang === 'bn' ? L.featured.bn : L.featured.en} />
            <label htmlFor="venue-featured" className="text-sm text-muted-foreground">{lang === 'bn' ? L.featured.bn : L.featured.en}</label>
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" className="rounded-none text-xs" onClick={onClose}>
            {a(A.cancel)}
          </Button>
          <Button className="rounded-none text-xs" disabled={busy} onClick={() => void submit()}>
            {busy ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" aria-hidden /> : null}
            {venue ? a(A.saveChanges) : a(A.create)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ---------- availability manager ----------

function AvailabilityDialog({ venue, onClose }: { venue: Venue; onClose: () => void }) {
  const a = useA()
  const lang = useStore((s) => s.lang)
  const [rows, setRows] = useState<VenueAvailability[]>([])
  const [loading, setLoading] = useState(true)
  const [date, setDate] = useState('')
  const [status, setStatus] = useState('BLOCKED')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let live = true
    setLoading(true)
    api<{ availability: VenueAvailability[] }>(`/api/admin/availability?venueId=${encodeURIComponent(venue.id)}`)
      .then((res) => {
        if (live) setRows(res.availability || [])
      })
      .catch((e) => {
        if (live) toast.error(errMessage(e))
      })
      .finally(() => {
        if (live) setLoading(false)
      })
    return () => {
      live = false
    }
  }, [venue.id])

  const add = async () => {
    if (!date) return
    setBusy(true)
    try {
      await api('/api/admin/availability', { method: 'POST', body: { venueId: venue.id, date, status } })
      const res = await api<{ availability: VenueAvailability[] }>(`/api/admin/availability?venueId=${encodeURIComponent(venue.id)}`)
      setRows(res.availability || [])
      setDate('')
      toast.success(a(A.toastCreated))
    } catch (e) {
      toast.error(errMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const remove = async (id: string) => {
    try {
      await api(`/api/admin/availability/${id}`, { method: 'DELETE' })
      setRows((prev) => prev.filter((r) => r.id !== id))
      toast.success(a(A.toastDeleted))
    } catch (e) {
      toast.error(errMessage(e))
    }
  }

  const statusLabels: Record<string, LPair> = { BOOKED: { en: 'Booked', bn: 'বুকড' }, BLOCKED: { en: 'Blocked', bn: 'অবরুদ্ধ' } }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="rounded-none sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display">{venue.name}</DialogTitle>
          <DialogDescription>{lang === 'bn' ? L.manageAvailability.bn : L.manageAvailability.en}</DialogDescription>
        </DialogHeader>

        <div className="flex gap-2">
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="h-8 rounded-none text-xs" />
          <EnumSelect value={status} onChange={setStatus} options={['BOOKED', 'BLOCKED']} labels={statusLabels} className="w-36" />
          <Button variant="outline" size="sm" className="rounded-none text-xs" disabled={busy || !date} onClick={() => void add()}>
            {busy ? <Loader2 className="mr-1 h-3 w-3 animate-spin" aria-hidden /> : <Plus className="mr-1 h-3 w-3" aria-hidden />}
            {a(A.add)}
          </Button>
        </div>

        <ScrollList className="max-h-72 border border-border">
          {loading ? (
            <p className="py-8 text-center text-xs text-muted-foreground">{a(A.loadingShort)}…</p>
          ) : rows.length === 0 ? (
            <p className="py-8 text-center text-xs text-muted-foreground">
              {lang === 'bn' ? 'কোনো প্রাপ্যতা রেকর্ড নেই।' : 'No availability records yet.'}
            </p>
          ) : (
            [...rows]
              .sort((x, y) => x.date.localeCompare(y.date))
              .map((r) => (
                <div key={r.id} className="flex items-center justify-between border-b border-border/60 px-3 py-2 last:border-0">
                  <span className="font-mono text-xs text-foreground">{r.date}</span>
                  <div className="flex items-center gap-2">
                    <StatusBadge label={r.status} tone={r.status === 'BOOKED' ? 'gold' : 'amber'} />
                    <Button variant="ghost" size="icon" className="h-7 w-7 rounded-none text-muted-foreground hover:text-destructive" onClick={() => void remove(r.id)} aria-label={a(A.del)}>
                      <Trash2 className="h-3.5 w-3.5" aria-hidden />
                    </Button>
                  </div>
                </div>
              ))
          )}
        </ScrollList>
      </DialogContent>
    </Dialog>
  )
}
