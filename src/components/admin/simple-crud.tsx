'use client'

// ============================================================
// VOW & VISION — Admin generic CRUD engine
// Drives the CMS modules (testimonials, journal, gallery, team)
// from declarative field/column configs.
// ============================================================

import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { useStore } from '@/lib/store'
import { api } from '@/lib/client-api'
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { EmptyState } from '@/components/brand/lux'
import { Loader2, PencilLine, Plus, Search } from 'lucide-react'
import type { LPair } from './admin-types'
import {
  AdminError,
  AdminLoading,
  DeleteConfirm,
  EnumSelect,
  Field,
  ImageField,
  ModuleHeader,
  SectionCard,
  TableWrap,
  errMessage,
  parseNum,
} from './admin-shared'
import { A, useA } from './admin-labels'

export interface CrudField {
  key: string
  label: LPair
  type: 'text' | 'textarea' | 'number' | 'select' | 'image' | 'switch'
  options?: readonly string[]
  optionLabels?: Record<string, LPair>
  required?: boolean
  full?: boolean
  placeholder?: LPair
  defaultValue?: string | number | boolean
  hint?: LPair
}

export interface CrudColumn<T> {
  key: string
  label: LPair
  render: (row: T, lang: 'en' | 'bn') => ReactNode
}

export interface CrudConfig<T extends { id: string }> {
  endpoint: string
  title: LPair
  lead: LPair
  createLabel: LPair
  fields: CrudField[]
  columns: CrudColumn<T>[]
  searchValue?: (row: T) => string
  toBody: (form: Record<string, string | boolean>) => Record<string, unknown>
  rowName: (row: T) => string
}

type FormState = Record<string, string | boolean>

function initForm<T extends { id: string }>(config: CrudConfig<T>, row: T | null): FormState {
  const state: FormState = {}
  for (const f of config.fields) {
    if (f.type === 'switch') {
      state[f.key] = row ? Boolean((row as unknown as Record<string, unknown>)[f.key]) : Boolean(f.defaultValue ?? false)
    } else {
      const raw = row ? (row as unknown as Record<string, unknown>)[f.key] : undefined
      state[f.key] = raw != null && raw !== '' ? String(raw) : String(f.defaultValue ?? '')
    }
  }
  return state
}

export function SimpleCrud<T extends { id: string }>({ config }: { config: CrudConfig<T> }) {
  const a = useA()
  const lang = useStore((s) => s.lang)
  const [rows, setRows] = useState<T[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [search, setSearch] = useState('')
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<T | null>(null)

  useEffect(() => {
    let live = true
    setLoading(true)
    setError('')
    api<{ [key: string]: T[] }>(config.endpoint)
      .then((res) => {
        if (!live) return
        // Response envelope: { <plural>: [...] } — take the first array found.
        const firstArray = Object.values(res).find((v) => Array.isArray(v)) as T[] | undefined
        setRows(firstArray || [])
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
  }, [config.endpoint, reloadKey])

  const filtered = useMemo(() => {
    if (!config.searchValue) return rows
    const q = search.trim().toLowerCase()
    if (!q) return rows
    return rows.filter((r) => config.searchValue?.(r).toLowerCase().includes(q))
  }, [rows, search, config])

  const remove = async (id: string) => {
    try {
      await api(`${config.endpoint}/${id}`, { method: 'DELETE' })
      setRows((prev) => prev.filter((r) => r.id !== id))
      toast.success(a(A.toastDeleted))
    } catch (e) {
      toast.error(errMessage(e))
    }
  }

  const upsert = (row: T) => {
    setRows((prev) => (prev.some((x) => x.id === row.id) ? prev.map((x) => (x.id === row.id ? row : x)) : [...prev, row]))
  }

  const reload = () => setReloadKey((k) => k + 1)

  return (
    <div>
      <ModuleHeader
        title={a(config.title)}
        lead={lang === 'bn' ? config.lead.bn : config.lead.en}
        actions={
          <Button className="rounded-none text-xs" onClick={() => setCreating(true)}>
            <Plus className="mr-1.5 h-3.5 w-3.5" aria-hidden />
            {lang === 'bn' ? config.createLabel.bn : config.createLabel.en}
          </Button>
        }
      />

      <SectionCard
        bodyClassName="p-0 md:p-0"
        actions={
          config.searchValue ? (
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={a(A.search) + '…'}
                className="h-8 w-44 rounded-none pl-8 text-xs md:w-56"
                aria-label={a(A.search)}
              />
            </div>
          ) : null
        }
      >
        {loading ? (
          <AdminLoading label={a(A.loadingShort)} />
        ) : error ? (
          <div className="p-5"><AdminError message={error} onRetry={reload} /></div>
        ) : filtered.length === 0 ? (
          <EmptyState
            title={lang === 'bn' ? A.emptyTitle.bn : A.emptyTitle.en}
            body={lang === 'bn' ? A.emptyBody.bn : A.emptyBody.en}
          />
        ) : (
          <TableWrap>
            <Table>
              <TableHeader>
                <TableRow>
                  {config.columns.map((col) => (
                    <TableHead key={col.key}>{lang === 'bn' ? col.label.bn : col.label.en}</TableHead>
                  ))}
                  <TableHead className="text-right">{a(A.actions)}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((row) => (
                  <TableRow key={row.id}>
                    {config.columns.map((col) => (
                      <TableCell key={col.key}>{col.render(row, lang)}</TableCell>
                    ))}
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-0.5">
                        <Button variant="ghost" size="icon" className="rounded-none" aria-label={a(A.edit)} onClick={() => setEditing(row)}>
                          <PencilLine className="h-4 w-4" aria-hidden />
                        </Button>
                        <DeleteConfirm onConfirm={() => void remove(row.id)} title={config.rowName(row)} />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableWrap>
        )}
      </SectionCard>

      {creating ? (
        <CrudDialog config={config} row={null} onClose={() => setCreating(false)} onSaved={(row) => { upsert(row); setCreating(false) }} />
      ) : null}
      {editing ? (
        <CrudDialog config={config} row={editing} onClose={() => setEditing(null)} onSaved={(row) => { upsert(row); setEditing(null) }} />
      ) : null}
    </div>
  )
}

function CrudDialog<T extends { id: string }>({
  config,
  row,
  onClose,
  onSaved,
}: {
  config: CrudConfig<T>
  row: T | null
  onClose: () => void
  onSaved: (row: T) => void
}) {
  const a = useA()
  const lang = useStore((s) => s.lang)
  const [form, setForm] = useState<FormState>(() => initForm(config, row))
  const [busy, setBusy] = useState(false)
  const set = (key: string, value: string | boolean) => setForm((f) => ({ ...f, [key]: value }))

  const submit = async () => {
    for (const f of config.fields) {
      if (f.required && (f.type === 'switch' ? false : !String(form[f.key] || '').trim())) {
        toast.error(lang === 'bn' ? `প্রয়োজনীয় ঘর পূরণ করুন: ${f.label.bn}` : `Please complete the required field: ${f.label.en}`)
        return
      }
    }
    setBusy(true)
    const body = config.toBody(form)
    try {
      const res = row
        ? await api<{ [key: string]: unknown }>(`${config.endpoint}/${row.id}`, { method: 'PATCH', body })
        : await api<{ [key: string]: unknown }>(config.endpoint, { method: 'POST', body })
      // Envelope: { <singular>: {...} } — take the first object value with an id.
      const saved = Object.values(res).find(
        (v) => v && typeof v === 'object' && !Array.isArray(v) && typeof (v as { id?: unknown }).id === 'string'
      ) as T | undefined
      toast.success(row ? a(A.toastSaved) : a(A.toastCreated))
      if (saved) onSaved(saved)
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
            {row
              ? `${lang === 'bn' ? config.title.bn : config.title.en} — ${config.rowName(row)}`
              : lang === 'bn' ? config.createLabel.bn : config.createLabel.en}
          </DialogTitle>
          <DialogDescription>{lang === 'bn' ? config.lead.bn : config.lead.en}</DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 md:grid-cols-2">
          {config.fields.map((f) => {
            const label = lang === 'bn' ? f.label.bn : f.label.en
            const hint = f.hint ? (lang === 'bn' ? f.hint.bn : f.hint.en) : undefined
            const requiredStar = f.required ? '*' : ''
            if (f.type === 'switch') {
              return (
                <div key={f.key} className="flex items-center gap-3 md:col-span-1">
                  <Switch checked={Boolean(form[f.key])} onCheckedChange={(v) => set(f.key, v)} id={`crud-${f.key}`} aria-label={label} />
                  <label htmlFor={`crud-${f.key}`} className="text-sm text-muted-foreground">
                    {label}
                    {requiredStar}
                  </label>
                </div>
              )
            }
            return (
              <Field key={f.key} label={`${label}${requiredStar}`} hint={hint} className={f.full ? 'md:col-span-2' : ''}>
                {f.type === 'textarea' ? (
                  <Textarea value={String(form[f.key] || '')} onChange={(e) => set(f.key, e.target.value)} rows={4} className="rounded-none text-sm" placeholder={f.placeholder ? (lang === 'bn' ? f.placeholder.bn : f.placeholder.en) : ''} />
                ) : f.type === 'number' ? (
                  <Input type="number" value={String(form[f.key] || '')} onChange={(e) => set(f.key, e.target.value)} className="h-9 rounded-none text-sm" />
                ) : f.type === 'select' ? (
                  <EnumSelect
                    value={String(form[f.key] || f.options?.[0] || '')}
                    onChange={(v) => set(f.key, v)}
                    options={f.options || []}
                    labels={f.optionLabels || {}}
                    className="h-9"
                  />
                ) : f.type === 'image' ? (
                  <ImageField value={String(form[f.key] || '')} onChange={(url) => set(f.key, url)} placeholder="https://…" />
                ) : (
                  <Input value={String(form[f.key] || '')} onChange={(e) => set(f.key, e.target.value)} className="h-9 rounded-none text-sm" placeholder={f.placeholder ? (lang === 'bn' ? f.placeholder.bn : f.placeholder.en) : ''} />
                )}
              </Field>
            )
          })}
        </div>

        <DialogFooter>
          <Button variant="ghost" className="rounded-none text-xs" onClick={onClose}>
            {a(A.cancel)}
          </Button>
          <Button className="rounded-none text-xs" disabled={busy} onClick={() => void submit()}>
            {busy ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" aria-hidden /> : null}
            {row ? a(A.saveChanges) : a(A.create)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// parseNum is re-exported for module configs building bodies.
export { parseNum }
