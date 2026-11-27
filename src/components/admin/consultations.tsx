'use client'

// ============================================================
// VOW & VISION — Admin Consultations module
// ============================================================

import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { useStore } from '@/lib/store'
import { fmtDate } from '@/lib/i18n'
import { api } from '@/lib/client-api'
import { CONSULTATION_STATUSES, CONSULTATION_STATUS_LABELS, EVENT_TYPE_LABELS } from '@/lib/constants'
import { Button } from '@/components/ui/button'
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
import { Loader2, Mail, NotebookPen, Phone, PhoneCall, Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import type { Consultation } from './admin-types'
import { AdminError, AdminLoading, EnumSelect, ModuleHeader, SectionCard, TableWrap, errMessage } from './admin-shared'
import { A, lp, statusInfo, useA } from './admin-labels'

const L = {
  lead: lp('Schedule and track private consultation calls.', 'ব্যক্তিগত পরামর্শ কল নির্ধারণ ও ট্র্যাক করুন।'),
  search: lp('Search by name…', 'নাম দিয়ে খুঁজুন…'),
  client: lp('Client', 'ক্লায়েন্ট'),
  eventType: lp('Event Type', 'ইভেন্টের ধরন'),
  preferred: lp('Preferred Slot', 'পছন্দের সময়'),
  notes: lp('Internal Notes', 'অভ্যন্তরীণ নোট'),
  message: lp('Client Message', 'ক্লায়েন্টের বার্তা'),
  emptyTitle: lp('No consultations found', 'কোনো পরামর্শ পাওয়া যায়নি'),
  emptyBody: lp('Consultation requests from the website will appear here.', 'ওয়েবসাইট থেকে পরামর্শের অনুরোধ এখানে দেখা যাবে।'),
}

export function ConsultationsModule() {
  const a = useA()
  const lang = useStore((s) => s.lang)
  const [rows, setRows] = useState<Consultation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<Consultation | null>(null)

  useEffect(() => {
    let live = true
    setLoading(true)
    setError('')
    api<{ consultations: Consultation[] }>('/api/admin/consultations')
      .then((res) => {
        if (live) setRows(res.consultations || [])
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
    if (!q) return rows
    return rows.filter((c) => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q))
  }, [rows, search])

  const changeStatus = async (id: string, status: string) => {
    try {
      const res = await api<{ consultation: Consultation }>(`/api/admin/consultations/${id}`, {
        method: 'PATCH',
        body: { status },
      })
      setRows((prev) => prev.map((c) => (c.id === id ? res.consultation : c)))
      toast.success(a(A.toastUpdated))
    } catch (e) {
      toast.error(errMessage(e))
    }
  }

  const saveNotes = async (id: string, adminNotes: string) => {
    const res = await api<{ consultation: Consultation }>(`/api/admin/consultations/${id}`, {
      method: 'PATCH',
      body: { adminNotes },
    })
    setRows((prev) => prev.map((c) => (c.id === id ? res.consultation : c)))
    toast.success(a(A.toastSaved))
    setEditing(null)
  }

  const reload = () => setReloadKey((k) => k + 1)

  return (
    <div>
      <ModuleHeader title={a(A.consultations)} lead={lang === 'bn' ? L.lead.bn : L.lead.en} />

      <SectionCard
        bodyClassName="p-0 md:p-0"
        actions={
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={lang === 'bn' ? L.search.bn : L.search.en}
              className="h-8 w-44 rounded-none pl-8 text-xs md:w-56"
              aria-label={a(A.search)}
            />
          </div>
        }
      >
        {loading ? (
          <AdminLoading label={a(A.loadingShort)} />
        ) : error ? (
          <div className="p-5"><AdminError message={error} onRetry={reload} /></div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<PhoneCall className="h-8 w-8" />}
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
                  <TableHead>{lang === 'bn' ? L.preferred.bn : L.preferred.en}</TableHead>
                  <TableHead>{a(A.status)}</TableHead>
                  <TableHead className="text-right">{a(A.actions)}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((c) => {
                  const si = statusInfo(CONSULTATION_STATUS_LABELS, c.status, lang)
                  const ti = c.eventType ? EVENT_TYPE_LABELS[c.eventType] : null
                  return (
                    <TableRow key={c.id}>
                      <TableCell>
                        <p className="font-medium text-foreground">{c.name}</p>
                        <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[0.7rem] text-muted-foreground">
                          <a href={`tel:${c.phone}`} className="inline-flex items-center gap-1 hover:text-gold-deep dark:hover:text-gold-bright">
                            <Phone className="h-3 w-3" aria-hidden />{c.phone}
                          </a>
                          <a href={`mailto:${c.email}`} className="inline-flex items-center gap-1 hover:text-gold-deep dark:hover:text-gold-bright">
                            <Mail className="h-3 w-3" aria-hidden />{c.email}
                          </a>
                        </p>
                      </TableCell>
                      <TableCell className="text-xs">{ti ? (lang === 'bn' ? ti.bn : ti.en) : c.eventType || '—'}</TableCell>
                      <TableCell className="whitespace-nowrap text-xs">
                        {fmtDate(c.preferredDate, lang)}
                        {c.preferredTime ? <span className="block text-[0.68rem] text-muted-foreground">{c.preferredTime}</span> : null}
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1.5">
                          <StatusBadge label={si.label} tone={si.tone} />
                          <EnumSelect
                            value={c.status}
                            onChange={(v) => void changeStatus(c.id, v)}
                            options={CONSULTATION_STATUSES}
                            labels={CONSULTATION_STATUS_LABELS}
                            className="w-36"
                          />
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="rounded-none"
                          aria-label={lang === 'bn' ? L.notes.bn : L.notes.en}
                          onClick={() => setEditing(c)}
                        >
                          <NotebookPen className="h-4 w-4" aria-hidden />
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

      {editing ? (
        <NotesDialog consultation={editing} onClose={() => setEditing(null)} onSave={saveNotes} lang={lang} />
      ) : null}
    </div>
  )
}

function NotesDialog({
  consultation,
  onClose,
  onSave,
  lang,
}: {
  consultation: Consultation
  onClose: () => void
  onSave: (id: string, notes: string) => Promise<void>
  lang: 'en' | 'bn'
}) {
  const a = useA()
  const [notes, setNotes] = useState(consultation.adminNotes || '')
  const [busy, setBusy] = useState(false)

  const submit = async () => {
    setBusy(true)
    try {
      await onSave(consultation.id, notes)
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
          <DialogTitle className="font-display">{consultation.name}</DialogTitle>
          <DialogDescription>
            {fmtDate(consultation.preferredDate, lang, true)}
            {consultation.preferredTime ? ` · ${consultation.preferredTime}` : ''}
          </DialogDescription>
        </DialogHeader>

        {consultation.message ? (
          <div className="border-l-2 border-gold bg-muted/50 px-3 py-2">
            <p className="text-[0.66rem] uppercase tracking-[0.14em] text-muted-foreground">
              {lang === 'bn' ? L.message.bn : L.message.en}
            </p>
            <p className="mt-1 whitespace-pre-wrap text-sm font-light text-foreground">{consultation.message}</p>
          </div>
        ) : null}

        <div>
          <label className="mb-1.5 block text-[0.7rem] font-medium uppercase tracking-[0.14em] text-foreground/70">
            {lang === 'bn' ? L.notes.bn : L.notes.en}
          </label>
          <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={4} className="rounded-none text-sm" />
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
