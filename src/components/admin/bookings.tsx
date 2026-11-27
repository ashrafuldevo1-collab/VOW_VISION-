'use client'

// ============================================================
// VOW & VISION — Admin Bookings module
// Inquiry review, status workflow, notes + quotation builder.
// ============================================================

import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { useStore } from '@/lib/store'
import { fmtDate, fmtMoney } from '@/lib/i18n'
import { api } from '@/lib/client-api'
import { BOOKING_STATUSES, BOOKING_STATUS_LABELS, EVENT_TYPE_LABELS } from '@/lib/constants'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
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
import { BadgeCheck, CalendarCheck2, Eye, FileText, Loader2, Plus, Search, Trash2 } from 'lucide-react'
import type { Booking, QuotationLineItem } from './admin-types'
import {
  AdminError,
  AdminLoading,
  EnumSelect,
  Field,
  ModuleHeader,
  SectionCard,
  TableWrap,
  errMessage,
  parseNum,
  toArray,
} from './admin-shared'
import { A, lp, statusInfo, useA } from './admin-labels'

const L = {
  searchName: lp('Search by name…', 'নাম দিয়ে খুঁজুন…'),
  client: lp('Client', 'ক্লায়েন্ট'),
  eventType: lp('Event Type', 'ইভেন্টের ধরন'),
  preferredDate: lp('Preferred Date', 'পছন্দের তারিখ'),
  guests: lp('Guests', 'অতিথি'),
  budget: lp('Budget', 'বাজেট'),
  quotation: lp('Quotation', 'মূল্যপত্র'),
  yes: lp('Created', 'তৈরি'),
  no: lp('None', 'নেই'),
  venuePreference: lp('Venue Preference', 'ভেন্যু পছন্দ'),
  eventLocation: lp('Event Location', 'ইভেন্টের অবস্থান'),
  specialRequirements: lp('Special Requirements', 'বিশেষ প্রয়োজনীয়তা'),
  adminNotes: lp('Admin Notes', 'অ্যাডমিন নোট'),
  rejectionReason: lp('Rejection Reason', 'প্রত্যাখ্যানের কারণ'),
  referenceImages: lp('Reference Images', 'রেফারেন্স ইমেজ'),
  approve: lp('Approve', 'অনুমোদন'),
  saveNotes: lp('Save Notes & Status', 'নোট ও অবস্থা সংরক্ষণ'),
  createQuotation: lp('Create Quotation', 'মূল্যপত্র তৈরি করুন'),
  packagePref: lp('Preferred Package', 'পছন্দের প্যাকেজ'),
  requestedOn: lp('Requested', 'অনুরোধ'),
  contact: lp('Contact', 'যোগাযোগ'),
  quotationTitle: lp('Quotation title', 'মূল্যপত্রের শিরোনাম'),
  lineItems: lp('Line items', 'লাইন আইটেমসমূহ'),
  itemDescription: lp('Description', 'বর্ণনা'),
  amount: lp('Amount', 'পরিমাণ'),
  addItem: lp('Add item', 'আইটেম যোগ করুন'),
  validUntil: lp('Valid until', 'বৈধতার শেষ তারিখ'),
  quotationNotes: lp('Notes', 'নোট'),
  emptyTitle: lp('No bookings found', 'কোনো বুকিং পাওয়া যায়নি'),
  emptyBody: lp('New inquiries from the website will appear here.', 'ওয়েবসাইট থেকে নতুন জানানো এখানে দেখা যাবে।'),
}

export function BookingsModule() {
  const a = useA()
  const lang = useStore((s) => s.lang)
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<Booking | null>(null)

  useEffect(() => {
    let live = true
    setLoading(true)
    setError('')
    api<{ bookings: Booking[] }>('/api/admin/bookings')
      .then((res) => {
        if (live) setBookings(res.bookings || [])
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

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return bookings.filter((b) => {
      if (statusFilter !== 'ALL' && b.status !== statusFilter) return false
      if (q && !b.fullName.toLowerCase().includes(q) && !b.email.toLowerCase().includes(q)) return false
      return true
    })
  }, [bookings, statusFilter, search])

  const patchBooking = async (id: string, body: Record<string, unknown>) => {
    const res = await api<{ booking: Booking }>(`/api/admin/bookings/${id}`, { method: 'PATCH', body })
    setBookings((prev) => prev.map((b) => (b.id === id ? res.booking : b)))
    return res.booking
  }

  const reload = () => setReloadKey((k) => k + 1)

  return (
    <div>
      <ModuleHeader title={a(A.bookings)} lead={lang === 'bn' ? 'ওয়েবসাইটের জানানো পর্যালোচনা ও অনুমোদন।' : 'Review and approve inquiries submitted from the website.'} />

      <SectionCard
        bodyClassName="p-0 md:p-0"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={lang === 'bn' ? L.searchName.bn : L.searchName.en}
                className="h-8 w-44 rounded-none pl-8 text-xs md:w-56"
                aria-label={a(A.search)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-8 w-40 rounded-none text-xs" aria-label={a(A.status)}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL" className="text-xs">{a(A.allStatuses)}</SelectItem>
                {BOOKING_STATUSES.map((s) => (
                  <SelectItem key={s} value={s} className="text-xs">{a(BOOKING_STATUS_LABELS[s])}</SelectItem>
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
            icon={<CalendarCheck2 className="h-8 w-8" />}
            title={lang === 'bn' ? L.emptyTitle.bn : L.emptyTitle.en}
            body={lang === 'bn' ? L.emptyBody.bn : L.emptyBody.en}
          />
        ) : (
          <TableWrap>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{lang === 'bn' ? L.client.bn : L.client.en}</TableHead>
                  <TableHead>{a(A.type)}</TableHead>
                  <TableHead>{lang === 'bn' ? L.preferredDate.bn : L.preferredDate.en}</TableHead>
                  <TableHead>{lang === 'bn' ? L.guests.bn : L.guests.en}</TableHead>
                  <TableHead>{lang === 'bn' ? L.budget.bn : L.budget.en}</TableHead>
                  <TableHead>{a(A.status)}</TableHead>
                  <TableHead>{lang === 'bn' ? L.quotation.bn : L.quotation.en}</TableHead>
                  <TableHead className="text-right">{a(A.actions)}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((b) => {
                  const si = statusInfo(BOOKING_STATUS_LABELS, b.status, lang)
                  const ti = EVENT_TYPE_LABELS[b.eventType]
                  return (
                    <TableRow key={b.id} className="cursor-pointer" onClick={() => setSelected(b)}>
                      <TableCell>
                        <p className="font-medium text-foreground">{b.fullName}</p>
                        <p className="text-[0.7rem] text-muted-foreground">{b.email}</p>
                      </TableCell>
                      <TableCell className="text-xs">{ti ? (lang === 'bn' ? ti.bn : ti.en) : b.eventType}</TableCell>
                      <TableCell className="whitespace-nowrap text-xs">{fmtDate(b.preferredDate, lang)}</TableCell>
                      <TableCell className="text-xs">{b.guestCount ?? '—'}</TableCell>
                      <TableCell className="whitespace-nowrap text-xs">{b.estimatedBudget || '—'}</TableCell>
                      <TableCell><StatusBadge label={si.label} tone={si.tone} /></TableCell>
                      <TableCell>
                        {b.hasQuotation ? (
                          <span className="inline-flex items-center gap-1 text-[0.7rem] text-gold-deep dark:text-gold-bright">
                            <FileText className="h-3.5 w-3.5" aria-hidden />
                            {lang === 'bn' ? L.yes.bn : L.yes.en}
                          </span>
                        ) : (
                          <span className="text-[0.7rem] text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="rounded-none"
                          aria-label={a(A.view)}
                          onClick={(e) => {
                            e.stopPropagation()
                            setSelected(b)
                          }}
                        >
                          <Eye className="h-4 w-4" aria-hidden />
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </TableWrap>
        )}
      </SectionCard>

      {selected ? (
        <BookingDetailDialog
          booking={selected}
          onClose={() => setSelected(null)}
          onPatched={(updated) => {
            setBookings((prev) => prev.map((b) => (b.id === updated.id ? updated : b)))
            setSelected(updated)
          }}
          onPatch={patchBooking}
        />
      ) : null}
    </div>
  )
}

// ---------- detail dialog ----------

function BookingDetailDialog({
  booking,
  onClose,
  onPatched,
  onPatch,
}: {
  booking: Booking
  onClose: () => void
  onPatched: (b: Booking) => void
  onPatch: (id: string, body: Record<string, unknown>) => Promise<Booking>
}) {
  const a = useA()
  const lang = useStore((s) => s.lang)
  const [status, setStatus] = useState(booking.status)
  const [adminNotes, setAdminNotes] = useState(booking.adminNotes || '')
  const [rejectionReason, setRejectionReason] = useState(booking.rejectionReason || '')
  const [saving, setSaving] = useState(false)
  const [approving, setApproving] = useState(false)
  const [quotationOpen, setQuotationOpen] = useState(false)

  const images = toArray(booking.referenceImages)
  const ti = EVENT_TYPE_LABELS[booking.eventType]
  const si = statusInfo(BOOKING_STATUS_LABELS, booking.status, lang)

  const saveAll = async () => {
    setSaving(true)
    try {
      const updated = await onPatch(booking.id, {
        status,
        adminNotes: adminNotes || undefined,
        rejectionReason: rejectionReason || undefined,
      })
      toast.success(a(A.toastSaved))
      onPatched(updated)
    } catch (e) {
      toast.error(errMessage(e))
    } finally {
      setSaving(false)
    }
  }

  const approve = async () => {
    setApproving(true)
    try {
      const updated = await onPatch(booking.id, { status: 'APPROVED' })
      setStatus('APPROVED')
      toast.success(a(A.toastUpdated))
      onPatched(updated)
    } catch (e) {
      // Surface venue-conflict 409 text prominently
      toast.error(errMessage(e), { duration: 7000 })
    } finally {
      setApproving(false)
    }
  }

  const setQuoted = () => {
    onPatched({ ...booking, hasQuotation: true })
  }

  return (
    <>
      <Dialog open onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="max-h-[92vh] overflow-y-auto rounded-none sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">{booking.fullName}</DialogTitle>
            <DialogDescription className="flex flex-wrap items-center gap-2">
              <span>{ti ? (lang === 'bn' ? ti.bn : ti.en) : booking.eventType}</span>
              <span aria-hidden>·</span>
              <span>{fmtDate(booking.preferredDate, lang)}</span>
              <StatusBadge label={si.label} tone={si.tone} />
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 text-sm md:grid-cols-2">
            <InfoRow label={a(A.email)} value={booking.email} href={`mailto:${booking.email}`} />
            <InfoRow label={a(A.phone)} value={booking.phone} href={`tel:${booking.phone}`} />
            <InfoRow label={lang === 'bn' ? L.venuePreference.bn : L.venuePreference.en} value={booking.venuePreference} />
            <InfoRow label={lang === 'bn' ? L.packagePref.bn : L.packagePref.en} value={booking.package?.name} />
            <InfoRow label={lang === 'bn' ? L.eventLocation.bn : L.eventLocation.en} value={booking.eventLocation} />
            <InfoRow label={lang === 'bn' ? L.guests.bn : L.guests.en} value={booking.guestCount != null ? String(booking.guestCount) : undefined} />
            <InfoRow label={lang === 'bn' ? L.budget.bn : L.budget.en} value={booking.estimatedBudget || undefined} />
            <InfoRow label={lang === 'bn' ? L.requestedOn.bn : L.requestedOn.en} value={fmtDate(booking.createdAt, lang, true)} />
          </div>

          {booking.specialRequirements ? (
            <div>
              <Label className="text-[0.68rem] uppercase tracking-[0.14em] text-muted-foreground">
                {lang === 'bn' ? L.specialRequirements.bn : L.specialRequirements.en}
              </Label>
              <p className="mt-1 whitespace-pre-wrap text-sm font-light text-foreground">{booking.specialRequirements}</p>
            </div>
          ) : null}

          {images.length > 0 ? (
            <div>
              <Label className="text-[0.68rem] uppercase tracking-[0.14em] text-muted-foreground">
                {lang === 'bn' ? L.referenceImages.bn : L.referenceImages.en}
              </Label>
              <div className="mt-2 flex flex-wrap gap-2">
                {images.map((url, i) => (
                  <a key={`${url}-${i}`} href={url} target="_blank" rel="noreferrer" className="block h-20 w-20 overflow-hidden border border-border">
                    { }
                    <img src={url} alt={`reference ${i + 1}`} className="h-full w-full object-cover transition-transform hover:scale-105" />
                  </a>
                ))}
              </div>
            </div>
          ) : null}

          <div className="grid gap-4 border-t border-border pt-4 md:grid-cols-2">
            <Field label={a(A.status)}>
              <EnumSelect
                value={status}
                onChange={setStatus}
                options={BOOKING_STATUSES}
                labels={BOOKING_STATUS_LABELS}
                className="h-9"
              />
            </Field>
            <Field label={lang === 'bn' ? L.rejectionReason.bn : L.rejectionReason.en} hint={status === 'REJECTED' ? undefined : lang === 'bn' ? `${L.rejectionReason.bn} (${a(A.optional)})` : `${L.rejectionReason.en} (${a(A.optional)})`}>
              <Textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                rows={2}
                className="rounded-none text-sm"
              />
            </Field>
            <Field label={lang === 'bn' ? L.adminNotes.bn : L.adminNotes.en} className="md:col-span-2">
              <Textarea
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                rows={3}
                className="rounded-none text-sm"
              />
            </Field>
          </div>

          <DialogFooter className="flex-wrap gap-2 sm:justify-between">
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" className="rounded-none text-xs" onClick={() => setQuotationOpen(true)}>
                <FileText className="mr-1.5 h-3.5 w-3.5" aria-hidden />
                {lang === 'bn' ? L.createQuotation.bn : L.createQuotation.en}
              </Button>
              <Button variant="outline" className="rounded-none text-xs" disabled={approving} onClick={() => void approve()}>
                {approving ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" aria-hidden /> : <BadgeCheck className="mr-1.5 h-3.5 w-3.5" aria-hidden />}
                {lang === 'bn' ? L.approve.bn : L.approve.en}
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="ghost" className="rounded-none text-xs" onClick={onClose}>
                {a(A.close)}
              </Button>
              <Button className="rounded-none text-xs" disabled={saving} onClick={() => void saveAll()}>
                {saving ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" aria-hidden /> : null}
                {lang === 'bn' ? L.saveNotes.bn : L.saveNotes.en}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {quotationOpen ? (
        <QuotationBuilderDialog
          booking={booking}
          onClose={() => setQuotationOpen(false)}
          onCreated={() => {
            setQuotationOpen(false)
            setQuoted()
          }}
        />
      ) : null}
    </>
  )
}

function InfoRow({ label, value, href }: { label: string; value?: string | null; href?: string }) {
  if (!value) return null
  return (
    <div>
      <Label className="text-[0.68rem] uppercase tracking-[0.14em] text-muted-foreground">{label}</Label>
      {href ? (
        <a href={href} className="mt-0.5 block text-sm text-gold-deep underline-offset-4 hover:underline dark:text-gold-bright">
          {value}
        </a>
      ) : (
        <p className="mt-0.5 text-sm font-light text-foreground">{value}</p>
      )}
    </div>
  )
}

// ---------- quotation builder ----------

function QuotationBuilderDialog({
  booking,
  onClose,
  onCreated,
}: {
  booking: Booking
  onClose: () => void
  onCreated: () => void
}) {
  const a = useA()
  const lang = useStore((s) => s.lang)
  const ti = EVENT_TYPE_LABELS[booking.eventType]
  const [title, setTitle] = useState(
    `${booking.fullName} — ${ti ? (lang === 'bn' ? ti.bn : ti.en) : booking.eventType}`
  )
  const [items, setItems] = useState<QuotationLineItem[]>([{ description: '', amount: 0 }])
  const [validUntil, setValidUntil] = useState('')
  const [notes, setNotes] = useState('')
  const [busy, setBusy] = useState(false)

  const total = items.reduce((sum, it) => sum + (parseNum(it.amount) || 0), 0)

  const submit = async () => {
    const lineItems = items
      .filter((it) => it.description.trim())
      .map((it) => ({ description: it.description.trim(), amount: parseNum(it.amount) || 0 }))
    if (!title.trim() || lineItems.length === 0) {
      toast.error(lang === 'bn' ? 'শিরোনাম ও অন্তত একটি লাইন আইটেম প্রয়োজন।' : 'A title and at least one line item are required.')
      return
    }
    setBusy(true)
    try {
      await api('/api/admin/quotations', {
        method: 'POST',
        body: {
          title: title.trim(),
          bookingId: booking.id,
          lineItems,
          validUntil: validUntil || undefined,
          notes: notes.trim() || undefined,
        },
      })
      toast.success(a(A.toastCreated))
      onCreated()
    } catch (e) {
      toast.error(errMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto rounded-none sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="font-display">{lang === 'bn' ? L.createQuotation.bn : L.createQuotation.en}</DialogTitle>
          <DialogDescription>
            {booking.fullName} · {fmtDate(booking.preferredDate, lang)}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Field label={lang === 'bn' ? L.quotationTitle.bn : L.quotationTitle.en} required>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} className="h-9 rounded-none text-sm" />
          </Field>

          <div>
            <Label className="text-[0.68rem] uppercase tracking-[0.14em] text-muted-foreground">
              {lang === 'bn' ? L.lineItems.bn : L.lineItems.en}
            </Label>
            <div className="mt-2 space-y-2">
              {items.map((it, i) => (
                <div key={i} className="flex items-center gap-2">
                  <Input
                    value={it.description}
                    onChange={(e) => setItems((prev) => prev.map((p, idx) => (idx === i ? { ...p, description: e.target.value } : p)))}
                    placeholder={lang === 'bn' ? L.itemDescription.bn : L.itemDescription.en}
                    className="h-8 flex-1 rounded-none text-xs"
                  />
                  <Input
                    type="number"
                    value={it.amount}
                    onChange={(e) => setItems((prev) => prev.map((p, idx) => (idx === i ? { ...p, amount: Number(e.target.value) } : p)))}
                    className="h-8 w-28 rounded-none text-xs"
                    aria-label={lang === 'bn' ? L.amount.bn : L.amount.en}
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 shrink-0 rounded-none text-muted-foreground hover:text-destructive"
                    onClick={() => setItems((prev) => prev.filter((_, idx) => idx !== i))}
                    aria-label={a(A.del)}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden />
                  </Button>
                </div>
              ))}
            </div>
            <div className="mt-2 flex items-center justify-between">
              <Button variant="outline" size="sm" className="rounded-none text-[0.68rem]" onClick={() => setItems((prev) => [...prev, { description: '', amount: 0 }])}>
                <Plus className="mr-1 h-3 w-3" aria-hidden />
                {lang === 'bn' ? L.addItem.bn : L.addItem.en}
              </Button>
              <p className="text-sm text-foreground">
                {lang === 'bn' ? L.amount.bn : L.amount.en}:{' '}
                <span className="font-medium">{fmtMoney(total, lang)}</span>
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={lang === 'bn' ? L.validUntil.bn : L.validUntil.en}>
              <Input type="date" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} className="h-9 rounded-none text-sm" />
            </Field>
            <Field label={lang === 'bn' ? L.quotationNotes.bn : L.quotationNotes.en}>
              <Input value={notes} onChange={(e) => setNotes(e.target.value)} className="h-9 rounded-none text-sm" />
            </Field>
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" className="rounded-none text-xs" onClick={onClose}>
            {a(A.cancel)}
          </Button>
          <Button className="rounded-none text-xs" disabled={busy} onClick={() => void submit()}>
            {busy ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" aria-hidden /> : null}
            {a(A.create)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
