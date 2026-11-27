'use client'

// ============================================================
// VOW & VISION — Workspace · Guests tab
// CRUD, CSV import/export, per-guest RSVP links, filters.
// ============================================================

import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Copy, Download, Lock, Pencil, Trash2, Upload, UserPlus, Users } from 'lucide-react'
import { useStore, useT } from '@/lib/store'
import { api } from '@/lib/client-api'
import {
  GUEST_CATEGORIES,
  GUEST_CATEGORY_LABELS,
  RSVP_STATUSES,
  RSVP_STATUS_LABELS,
} from '@/lib/constants'
import { EmptyState, LuxButton } from '@/components/brand/lux'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import type { GuestInputPayload, GuestItem, TabProps } from '../types'
import { constLabel, constTone, LOCAL, pickLabel } from '../labels'

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // fall through to legacy path
  }
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(ta)
    return ok
  } catch {
    return false
  }
}

export function GuestsTab({ data, eventId, updateCache, refresh }: TabProps) {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const guests = data.guests

  const [filter, setFilter] = useState<string>('ALL')
  const [addOpen, setAddOpen] = useState(false)
  const [editGuest, setEditGuest] = useState<GuestItem | null>(null)
  const [pendingDelete, setPendingDelete] = useState<GuestItem | null>(null)
  const [importOpen, setImportOpen] = useState(false)

  const counts = useMemo(() => {
    const map: Record<string, number> = { ALL: guests.length }
    for (const s of RSVP_STATUSES) map[s] = 0
    for (const g of guests) map[g.rsvpStatus] = (map[g.rsvpStatus] || 0) + 1
    return map
  }, [guests])

  const filtered = filter === 'ALL' ? guests : guests.filter((g) => g.rsvpStatus === filter)

  const copyRsvpLink = async (guest: GuestItem) => {
    const link = `${window.location.origin}/#/rsvp/${guest.rsvpToken}`
    const ok = await copyToClipboard(link)
    if (ok) toast.success(`${guest.name} — ${t('ws.linkCopied')}`)
    else toast.error(t('common.error'))
  }

  const handleSaved = (guest: GuestItem, mode: 'create' | 'edit') => {
    updateCache((p) => ({
      ...p,
      guests:
        mode === 'create'
          ? [...p.guests, guest]
          : p.guests.map((x) => (x.id === guest.id ? guest : x)),
    }))
    toast.success(mode === 'create' ? `${guest.name} — ${t('ws.addGuest')}` : `${guest.name} — ${t('common.save')}`)
    setAddOpen(false)
    setEditGuest(null)
  }

  const confirmDelete = async () => {
    if (!pendingDelete) return
    try {
      await api(`/api/workspace/guests/${pendingDelete.id}`, { method: 'DELETE' })
      updateCache((p) => ({ ...p, guests: p.guests.filter((x) => x.id !== pendingDelete.id) }))
      toast.success(`${pendingDelete.name} — ${pickLabel(LOCAL.deleteGuest, lang)}`)
    } catch {
      toast.error(t('common.error'))
    } finally {
      setPendingDelete(null)
    }
  }

  return (
    <div className="flex flex-col gap-5">
      {/* ---------- Toolbar ---------- */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(['ALL', ...RSVP_STATUSES] as string[]).map((status) => {
            const active = filter === status
            const label = status === 'ALL' ? t('common.all') : constLabel(RSVP_STATUS_LABELS, status, lang)
            return (
              <button
                key={status}
                type="button"
                onClick={() => setFilter(status)}
                aria-pressed={active}
                className={cn(
                  'inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[0.7rem] font-medium uppercase tracking-[0.08em] transition-colors',
                  active
                    ? 'border-gold bg-gold text-primary-foreground'
                    : 'border-border bg-transparent text-muted-foreground hover:border-gold/50 hover:text-foreground'
                )}
              >
                {label}
                <span className={cn('text-[0.65rem] font-semibold', active ? 'opacity-90' : 'text-gold-deep dark:text-gold-bright')}>
                  {counts[status] ?? 0}
                </span>
              </button>
            )
          })}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <LuxButton variantStyle="gold" className="px-4 py-2.5" onClick={() => setAddOpen(true)}>
            <UserPlus className="mr-2 h-3.5 w-3.5" />
            {t('ws.addGuest')}
          </LuxButton>
          <LuxButton variantStyle="outline" className="px-4 py-2.5" onClick={() => setImportOpen(true)}>
            <Upload className="mr-2 h-3.5 w-3.5" />
            {t('ws.importCsv')}
          </LuxButton>
          <ExportButton eventId={eventId} />
        </div>
      </div>

      {/* ---------- Privacy note ---------- */}
      <p className="flex items-center gap-2 text-xs font-light italic text-muted-foreground">
        <Lock className="h-3.5 w-3.5 shrink-0 text-gold" />
        {pickLabel(LOCAL.privacyNote, lang)}
      </p>

      {/* ---------- Guest table ---------- */}
      {guests.length === 0 ? (
        <EmptyState
          icon={<Users className="h-8 w-8" />}
          title={pickLabel(LOCAL.emptyGuests, lang)}
          body={pickLabel(LOCAL.emptyGuestsBody, lang)}
          action={
            <LuxButton variantStyle="outline" className="mt-3" onClick={() => setAddOpen(true)}>
              {t('ws.addGuest')}
            </LuxButton>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState title={t('common.filter')} body={t('common.all')} />
      ) : (
        <div className="max-h-96 overflow-y-auto lux-scroll border border-border bg-card">
          <table className="w-full text-sm">
            <thead className="sticky top-0 z-10 bg-card">
              <tr className="border-b border-border text-left text-[0.68rem] uppercase lux-tracking text-muted-foreground">
                <th className="px-4 py-3 font-medium">{t('common.name')}</th>
                <th className="px-4 py-3 font-medium">{t('common.category')}</th>
                <th className="px-4 py-3 font-medium">{t('ws.rsvp')}</th>
                <th className="px-4 py-3 font-medium">{t('ws.table')}</th>
                <th className="px-4 py-3 font-medium">{t('ws.dietary')}</th>
                <th className="px-4 py-3 font-medium">{pickLabel(LOCAL.plusOne, lang)}</th>
                <th className="px-4 py-3 text-right font-medium">{pickLabel(LOCAL.actions, lang)}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((guest) => (
                <tr key={guest.id} className="transition-colors hover:bg-secondary/40">
                  <td className="px-4 py-3">
                    <p className="font-medium text-foreground">{guest.name}</p>
                    {guest.email || guest.phone ? (
                      <p className="mt-0.5 text-xs font-light text-muted-foreground">
                        {[guest.email, guest.phone].filter(Boolean).join(' · ')}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 font-light text-muted-foreground">
                    {constLabel(GUEST_CATEGORY_LABELS, guest.category, lang)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusChip status={guest.rsvpStatus} />
                  </td>
                  <td className="px-4 py-3 font-light">{guest.tableAssignment || '—'}</td>
                  <td className="px-4 py-3 font-light text-muted-foreground">{guest.dietaryPreference || '—'}</td>
                  <td className="px-4 py-3">
                    {guest.plusOne ? (
                      <UserPlus className="h-4 w-4 text-gold-deep dark:text-gold-bright" aria-label={pickLabel(LOCAL.plusOne, lang)} />
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => void copyRsvpLink(guest)}
                        aria-label={`${t('ws.copyLink')} — ${guest.name}`}
                        title={t('ws.copyLink')}
                        className="flex h-8 w-8 items-center justify-center border border-transparent text-muted-foreground transition-colors hover:border-gold/50 hover:text-gold-deep dark:hover:text-gold-bright"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditGuest(guest)}
                        aria-label={`${pickLabel(LOCAL.edit, lang)} — ${guest.name}`}
                        title={pickLabel(LOCAL.edit, lang)}
                        className="flex h-8 w-8 items-center justify-center border border-transparent text-muted-foreground transition-colors hover:border-gold/50 hover:text-gold-deep dark:hover:text-gold-bright"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDelete(guest)}
                        aria-label={`${pickLabel(LOCAL.deleteGuest, lang)} — ${guest.name}`}
                        title={pickLabel(LOCAL.deleteGuest, lang)}
                        className="flex h-8 w-8 items-center justify-center border border-transparent text-muted-foreground transition-colors hover:border-destructive/50 hover:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ---------- Add / Edit dialogs ---------- */}
      <GuestDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        eventId={eventId}
        guest={null}
        onSaved={handleSaved}
      />
      {editGuest ? (
        <GuestDialog
          key={editGuest.id}
          open={!!editGuest}
          onOpenChange={(o) => !o && setEditGuest(null)}
          eventId={eventId}
          guest={editGuest}
          onSaved={handleSaved}
        />
      ) : null}

      {/* ---------- Delete confirm ---------- */}
      <AlertDialog open={!!pendingDelete} onOpenChange={(o) => !o && setPendingDelete(null)}>
        <AlertDialogContent className="rounded-none border-gold/40 sm:max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-2xl">
              {pickLabel(LOCAL.deleteGuestTitle, lang)}
            </AlertDialogTitle>
            <AlertDialogDescription className="font-light">
              {pendingDelete?.name} — {pickLabel(LOCAL.deleteGuestBody, lang)}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-none">{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => void confirmDelete()}
              className="rounded-none bg-destructive text-white hover:bg-destructive/90"
            >
              {t('common.confirm')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* ---------- CSV import ---------- */}
      <ImportDialog
        open={importOpen}
        onOpenChange={setImportOpen}
        eventId={eventId}
        onImported={() => refresh()}
      />
    </div>
  )
}

function StatusChip({ status }: { status: string }) {
  const lang = useStore((s) => s.lang)
  const tone = constTone(RSVP_STATUS_LABELS, status)
  const color =
    tone === 'green'
      ? 'bg-[#e8efe4] text-[#4a6b41] border-[#c4d4bd] dark:bg-[#2a3127] dark:text-[#a9c9a0] dark:border-[#3d4a37]'
      : tone === 'red'
        ? 'bg-[#f7e6e2] text-[#8c3a2b] border-[#e2c4bc] dark:bg-[#33231f] dark:text-[#e0a394] dark:border-[#4a2f28]'
        : tone === 'amber'
          ? 'bg-[#f7edd8] text-[#8c6d24] border-[#e2d3ae] dark:bg-[#33291a] dark:text-[#dfc284] dark:border-[#4a3d22]'
          : 'bg-secondary text-secondary-foreground border-border'
  return (
    <span className={cn('inline-flex whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[0.68rem] font-medium uppercase tracking-[0.08em]', color)}>
      {constLabel(RSVP_STATUS_LABELS, status, lang)}
    </span>
  )
}

// ============================================================
// Add / Edit guest dialog
// ============================================================

function GuestDialog({
  open,
  onOpenChange,
  eventId,
  guest,
  onSaved,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  eventId: string
  guest: GuestItem | null
  onSaved: (guest: GuestItem, mode: 'create' | 'edit') => void
}) {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const isEdit = !!guest

  const [name, setName] = useState(guest?.name ?? '')
  const [email, setEmail] = useState(guest?.email ?? '')
  const [phone, setPhone] = useState(guest?.phone ?? '')
  const [category, setCategory] = useState(guest?.category ?? 'OTHER')
  const [tableAssignment, setTableAssignment] = useState(guest?.tableAssignment ?? '')
  const [dietaryPreference, setDietaryPreference] = useState(guest?.dietaryPreference ?? '')
  const [plusOne, setPlusOne] = useState(guest?.plusOne ?? false)
  const [rsvpStatus, setRsvpStatus] = useState(guest?.rsvpStatus ?? 'PENDING')
  const [nameError, setNameError] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) {
      setNameError(true)
      return
    }
    setNameError(false)
    setSubmitting(true)
    const payload: GuestInputPayload = {
      name: trimmed,
      email: email.trim() || undefined,
      phone: phone.trim() || undefined,
      category,
      tableAssignment: tableAssignment.trim() || undefined,
      dietaryPreference: dietaryPreference.trim() || undefined,
      plusOne,
    }
    try {
      if (isEdit) {
        const res = await api<{ guest: GuestItem }>(`/api/workspace/guests/${guest.id}`, {
          method: 'PATCH',
          body: { ...payload, rsvpStatus },
        })
        onSaved(res.guest, 'edit')
      } else {
        const res = await api<{ guest: GuestItem }>('/api/workspace/guests', {
          method: 'POST',
          body: { eventId, ...payload },
        })
        onSaved(res.guest, 'create')
      }
    } catch {
      toast.error(t('common.error'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto lux-scroll rounded-none border-gold/40 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-medium text-foreground">
            {isEdit ? pickLabel(LOCAL.editGuest, lang) : t('ws.addGuest')}
          </DialogTitle>
          <DialogDescription className="font-light">{pickLabel(LOCAL.privacyNote, lang)}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-4">
          <div>
            <FieldRow label={t('common.name')} required error={nameError} errorMessage={t('booking.errRequired')} htmlFor="gg-name">
              <Input
                id="gg-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-invalid={nameError}
                className="rounded-none"
              />
            </FieldRow>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FieldRow label={t('common.email')} htmlFor="gg-email">
              <Input
                id="gg-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-none"
              />
            </FieldRow>
            <FieldRow label={t('common.phone')} htmlFor="gg-phone">
              <Input
                id="gg-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="rounded-none"
              />
            </FieldRow>
            <FieldRow label={t('common.category')} htmlFor="gg-category">
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger id="gg-category" aria-label={t('common.category')} className="w-full rounded-none">
                  <SelectValue placeholder={t('common.selectPlaceholder')} />
                </SelectTrigger>
                <SelectContent className="rounded-none">
                  {GUEST_CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c} className="rounded-none">
                      {constLabel(GUEST_CATEGORY_LABELS, c, lang)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FieldRow>
            {isEdit ? (
              <FieldRow label={t('ws.rsvp')} htmlFor="gg-rsvp">
                <Select value={rsvpStatus} onValueChange={setRsvpStatus}>
                  <SelectTrigger id="gg-rsvp" aria-label={t('ws.rsvp')} className="w-full rounded-none">
                    <SelectValue placeholder={t('common.selectPlaceholder')} />
                  </SelectTrigger>
                  <SelectContent className="rounded-none">
                    {RSVP_STATUSES.map((s) => (
                      <SelectItem key={s} value={s} className="rounded-none">
                        {constLabel(RSVP_STATUS_LABELS, s, lang)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FieldRow>
            ) : null}
            <FieldRow label={t('ws.table')} htmlFor="gg-table">
              <Input
                id="gg-table"
                value={tableAssignment}
                onChange={(e) => setTableAssignment(e.target.value)}
                className="rounded-none"
              />
            </FieldRow>
            <FieldRow label={t('ws.dietary')} htmlFor="gg-dietary">
              <Input
                id="gg-dietary"
                value={dietaryPreference}
                onChange={(e) => setDietaryPreference(e.target.value)}
                className="rounded-none"
              />
            </FieldRow>
          </div>
          <div className="flex items-center justify-between border border-border bg-secondary/40 px-4 py-3">
            <span className="text-[0.7rem] font-medium uppercase lux-tracking text-foreground/70">
              {pickLabel(LOCAL.plusOne, lang)}
            </span>
            <Switch checked={plusOne} onCheckedChange={setPlusOne} aria-label={pickLabel(LOCAL.plusOne, lang)} />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="mt-1 bg-primary px-7 py-3 text-[0.72rem] font-medium uppercase lux-tracking text-primary-foreground transition-colors hover:bg-gold-deep disabled:opacity-60"
          >
            {isEdit ? pickLabel(LOCAL.saveChanges, lang) : pickLabel(LOCAL.add, lang)}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function FieldRow({
  label,
  htmlFor,
  required,
  error,
  errorMessage,
  children,
}: {
  label: string
  htmlFor: string
  required?: boolean
  error?: boolean
  errorMessage?: string
  children: React.ReactNode
}) {
  return (
    <div className="w-full">
      <label
        htmlFor={htmlFor}
        className="mb-1.5 block text-[0.7rem] font-medium uppercase lux-tracking text-foreground/70"
      >
        {label}
        {required ? <span className="ml-1 text-gold-deep">*</span> : null}
      </label>
      {children}
      {error && errorMessage ? (
        <p className="mt-1 text-xs font-medium text-destructive" role="alert">
          {errorMessage}
        </p>
      ) : null}
    </div>
  )
}

// ============================================================
// CSV import dialog
// ============================================================

function ImportDialog({
  open,
  onOpenChange,
  eventId,
  onImported,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  eventId: string
  onImported: () => void
}) {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const [csv, setCsv] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<{ imported: number; skipped: number; errors: string[] } | null>(null)

  const runImport = async () => {
    if (!csv.trim()) return
    setSubmitting(true)
    try {
      const r = await api<{ imported: number; skipped: number; errors: string[] }>(
        '/api/workspace/guests/import',
        { method: 'POST', body: { eventId, csv } }
      )
      setResult(r)
      toast.success(
        `${r.imported} ${pickLabel(LOCAL.imported, lang)} · ${r.skipped} ${pickLabel(LOCAL.skipped, lang)}`
      )
      onImported()
    } catch {
      toast.error(t('common.error'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o)
        if (!o) {
          setResult(null)
          setCsv('')
        }
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto lux-scroll rounded-none border-gold/40 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-medium text-foreground">{t('ws.importCsv')}</DialogTitle>
          <DialogDescription className="font-light">{pickLabel(LOCAL.csvHeaderHint, lang)}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <Textarea
            value={csv}
            onChange={(e) => setCsv(e.target.value)}
            rows={8}
            placeholder="name,email,phone,category,tableAssignment,dietaryPreference"
            aria-label={pickLabel(LOCAL.csvPaste, lang)}
            className="rounded-none font-mono text-xs"
          />
          <div>
            <label className="mb-1.5 block text-[0.7rem] font-medium uppercase lux-tracking text-foreground/70">
              {pickLabel(LOCAL.csvOrFile, lang)}
            </label>
            <input
              type="file"
              accept=".csv,text/csv"
              aria-label={pickLabel(LOCAL.csvOrFile, lang)}
              onChange={async (e) => {
                const file = e.target.files?.[0]
                if (file) setCsv(await file.text())
              }}
              className="block w-full border border-input bg-transparent px-3 py-2 text-xs text-muted-foreground file:mr-3 file:border file:border-gold/50 file:bg-transparent file:px-3 file:py-1 file:text-[0.68rem] file:font-medium file:uppercase file:tracking-[0.14em] file:text-gold-deep dark:file:text-gold-bright"
            />
          </div>
          {result ? (
            <div className="border border-border bg-secondary/40 px-4 py-3 text-sm font-light">
              <p className="text-foreground">
                {result.imported} {pickLabel(LOCAL.imported, lang)} · {result.skipped} {pickLabel(LOCAL.skipped, lang)}
              </p>
              {result.errors.length > 0 ? (
                <ul className="mt-2 list-inside list-disc text-xs text-destructive">
                  {result.errors.slice(0, 5).map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}
          <button
            type="button"
            onClick={() => void runImport()}
            disabled={submitting || !csv.trim()}
            className="bg-primary px-7 py-3 text-[0.72rem] font-medium uppercase lux-tracking text-primary-foreground transition-colors hover:bg-gold-deep disabled:opacity-60"
          >
            {t('ws.importCsv')}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// ============================================================
// CSV export (blob download)
// ============================================================

function ExportButton({ eventId }: { eventId: string }) {
  const t = useT()
  const [busy, setBusy] = useState(false)

  const exportCsv = async () => {
    setBusy(true)
    try {
      const res = await fetch(`/api/workspace/guests/export?eventId=${encodeURIComponent(eventId)}`, {
        credentials: 'same-origin',
      })
      if (!res.ok) throw new Error('export failed')
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'guests.csv'
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
      toast.success(t('ws.exportCsv'))
    } catch {
      toast.error(t('common.error'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <LuxButton variantStyle="outline" className="px-4 py-2.5" onClick={() => void exportCsv()} disabled={busy}>
      <Download className="mr-2 h-3.5 w-3.5" />
      {t('ws.exportCsv')}
    </LuxButton>
  )
}
