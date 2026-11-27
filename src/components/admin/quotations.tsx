'use client'

// ============================================================
// VOW & VISION — Admin Quotations module
// ============================================================

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { useStore } from '@/lib/store'
import { fmtDate, fmtMoney } from '@/lib/i18n'
import { api } from '@/lib/client-api'
import { QUOTATION_STATUSES, QUOTATION_STATUS_LABELS } from '@/lib/constants'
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { EmptyState, StatusBadge } from '@/components/brand/lux'
import { FileText, Loader2 } from 'lucide-react'
import type { Quotation } from './admin-types'
import {
  AdminError,
  AdminLoading,
  DeleteConfirm,
  EnumSelect,
  Field,
  ModuleHeader,
  SectionCard,
  TableWrap,
  errMessage,
  shortRef,
  toDateInput,
} from './admin-shared'
import { A, lp, statusInfo, useA } from './admin-labels'

const L = {
  lead: lp('Build, send and track price proposals.', 'মূল্য প্রস্তাব তৈরি, প্রেরণ ও ট্র্যাক করুন।'),
  linked: lp('Linked to', 'সংযুক্ত'),
  booking: lp('Booking', 'বুকিং'),
  event: lp('Event', 'ইভেন্ট'),
  validUntil: lp('Valid Until', 'বৈধতার শেষ তারিখ'),
  created: lp('Created', 'তৈরি'),
  items: lp('Line Items', 'লাইন আইটেমসমূহ'),
  notes: lp('Notes', 'নোট'),
  editTitle: lp('Edit Quotation', 'মূল্যপত্র সম্পাদনা'),
  emptyTitle: lp('No quotations yet', 'এখনো কোনো মূল্যপত্র নেই'),
  emptyBody: lp('Create quotations from bookings to see them here.', 'বুকিং থেকে মূল্যপত্র তৈরি করলে এখানে দেখা যাবে।'),
}

export function QuotationsModule() {
  const a = useA()
  const lang = useStore((s) => s.lang)
  const [rows, setRows] = useState<Quotation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [editing, setEditing] = useState<Quotation | null>(null)
  const [viewing, setViewing] = useState<Quotation | null>(null)

  useEffect(() => {
    let live = true
    setLoading(true)
    setError('')
    api<{ quotations: Quotation[] }>('/api/admin/quotations')
      .then((res) => {
        if (live) setRows(res.quotations || [])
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

  const changeStatus = async (id: string, status: string) => {
    try {
      const res = await api<{ quotation: Quotation }>(`/api/admin/quotations/${id}`, {
        method: 'PATCH',
        body: { status },
      })
      setRows((prev) => prev.map((q) => (q.id === id ? res.quotation : q)))
      toast.success(a(A.toastUpdated))
    } catch (e) {
      toast.error(errMessage(e))
    }
  }

  const remove = async (id: string) => {
    try {
      await api(`/api/admin/quotations/${id}`, { method: 'DELETE' })
      setRows((prev) => prev.filter((q) => q.id !== id))
      toast.success(a(A.toastDeleted))
    } catch (e) {
      toast.error(errMessage(e))
    }
  }

  const reload = () => setReloadKey((k) => k + 1)

  return (
    <div>
      <ModuleHeader title={a(A.quotations)} lead={lang === 'bn' ? L.lead.bn : L.lead.en} />

      <SectionCard bodyClassName="p-0 md:p-0">
        {loading ? (
          <AdminLoading label={a(A.loadingShort)} />
        ) : error ? (
          <div className="p-5"><AdminError message={error} onRetry={reload} /></div>
        ) : rows.length === 0 ? (
          <EmptyState
            icon={<FileText className="h-8 w-8" />}
            title={lang === 'bn' ? L.emptyTitle.bn : L.emptyTitle.en}
            body={lang === 'bn' ? L.emptyBody.bn : L.emptyBody.en}
          />
        ) : (
          <TableWrap>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{a(A.name)}</TableHead>
                  <TableHead>{lang === 'bn' ? L.linked.bn : L.linked.en}</TableHead>
                  <TableHead>{lang === 'bn' ? L.validUntil.bn : L.validUntil.en}</TableHead>
                  <TableHead>{a(A.total)}</TableHead>
                  <TableHead>{a(A.status)}</TableHead>
                  <TableHead className="text-right">{a(A.actions)}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((q) => {
                  const si = statusInfo(QUOTATION_STATUS_LABELS, q.status, lang)
                  return (
                    <TableRow key={q.id}>
                      <TableCell>
                        <button type="button" className="text-left font-medium text-foreground hover:text-gold-deep dark:hover:text-gold-bright" onClick={() => setViewing(q)}>
                          {q.title}
                        </button>
                        <p className="text-[0.68rem] text-muted-foreground">{fmtDate(q.createdAt, lang)}</p>
                      </TableCell>
                      <TableCell className="text-xs">
                        {q.bookingId ? (
                          <span className="inline-flex items-center gap-1">
                            {lang === 'bn' ? L.booking.bn : L.booking.en} #{shortRef(q.bookingId)}
                          </span>
                        ) : q.eventId ? (
                          <span className="inline-flex items-center gap-1">
                            {lang === 'bn' ? L.event.bn : L.event.en} #{shortRef(q.eventId)}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-xs">{q.validUntil ? fmtDate(q.validUntil, lang) : '—'}</TableCell>
                      <TableCell className="whitespace-nowrap text-sm font-medium">{fmtMoney(q.totalAmount, lang)}</TableCell>
                      <TableCell>
                        <div className="space-y-1.5">
                          <StatusBadge label={si.label} tone={si.tone} />
                          <EnumSelect
                            value={q.status}
                            onChange={(v) => void changeStatus(q.id, v)}
                            options={QUOTATION_STATUSES}
                            labels={QUOTATION_STATUS_LABELS}
                            className="w-36"
                          />
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="sm" className="rounded-none text-[0.68rem]" onClick={() => setEditing(q)}>
                            {a(A.edit)}
                          </Button>
                          <DeleteConfirm onConfirm={() => void remove(q.id)} />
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

      {editing ? (
        <EditQuotationDialog
          quotation={editing}
          onClose={() => setEditing(null)}
          onSaved={(updated) => {
            setRows((prev) => prev.map((q) => (q.id === updated.id ? updated : q)))
            setEditing(null)
          }}
        />
      ) : null}

      {viewing ? (
        <Dialog open onOpenChange={(open) => !open && setViewing(null)}>
          <DialogContent className="rounded-none sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="font-display">{viewing.title}</DialogTitle>
              <DialogDescription>
                {viewing.validUntil ? `${lang === 'bn' ? L.validUntil.bn : L.validUntil.en}: ${fmtDate(viewing.validUntil, lang)}` : ''}
              </DialogDescription>
            </DialogHeader>
            <div className="border border-border">
              {viewing.lineItems.map((li, i) => (
                <div key={i} className="flex items-center justify-between gap-4 border-b border-border/60 px-3 py-2 text-sm last:border-0">
                  <span className="font-light text-foreground">{li.description}</span>
                  <span className="whitespace-nowrap text-muted-foreground">{fmtMoney(li.amount, lang)}</span>
                </div>
              ))}
              <div className="flex items-center justify-between bg-muted/60 px-3 py-2 text-sm font-medium">
                <span>{a(A.total)}</span>
                <span>{fmtMoney(viewing.totalAmount, lang)}</span>
              </div>
            </div>
            {viewing.notes ? <p className="text-xs font-light text-muted-foreground">{viewing.notes}</p> : null}
          </DialogContent>
        </Dialog>
      ) : null}
    </div>
  )
}

function EditQuotationDialog({
  quotation,
  onClose,
  onSaved,
}: {
  quotation: Quotation
  onClose: () => void
  onSaved: (q: Quotation) => void
}) {
  const a = useA()
  const lang = useStore((s) => s.lang)
  const [status, setStatus] = useState(quotation.status)
  const [notes, setNotes] = useState(quotation.notes || '')
  const [validUntil, setValidUntil] = useState(toDateInput(quotation.validUntil))
  const [busy, setBusy] = useState(false)

  const submit = async () => {
    setBusy(true)
    try {
      const res = await api<{ quotation: Quotation }>(`/api/admin/quotations/${quotation.id}`, {
        method: 'PATCH',
        body: { status, notes: notes.trim() || undefined, validUntil: validUntil || undefined },
      })
      toast.success(a(A.toastSaved))
      onSaved(res.quotation)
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
          <DialogTitle className="font-display">{lang === 'bn' ? L.editTitle.bn : L.editTitle.en}</DialogTitle>
          <DialogDescription>
            {quotation.title} · {fmtMoney(quotation.totalAmount, lang)}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <Field label={a(A.status)}>
            <EnumSelect value={status} onChange={setStatus} options={QUOTATION_STATUSES} labels={QUOTATION_STATUS_LABELS} className="h-9" />
          </Field>
          <Field label={lang === 'bn' ? L.validUntil.bn : L.validUntil.en}>
            <Input type="date" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} className="h-9 rounded-none text-sm" />
          </Field>
          <Field label={a(A.notes)}>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className="rounded-none text-sm" />
          </Field>
        </div>
        <DialogFooter>
          <Button variant="ghost" className="rounded-none text-xs" onClick={onClose}>
            {a(A.cancel)}
          </Button>
          <Button className="rounded-none text-xs" disabled={busy} onClick={() => void submit()}>
            {busy ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" aria-hidden /> : null}
            {a(A.save)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
