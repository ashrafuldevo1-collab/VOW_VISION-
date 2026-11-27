'use client'

// ============================================================
// VOW & VISION — Admin shared UI kit & helpers
// ============================================================

import { useEffect, useState, type ReactNode } from 'react'
import { useStore } from '@/lib/store'
import { fmtMoney } from '@/lib/i18n'
import { ApiError } from '@/lib/client-api'
import { cn } from '@/lib/utils'
import { FieldLabel } from '@/components/brand/lux'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Trash2, RefreshCw, ImagePlus } from 'lucide-react'
import { LuxLoader } from '@/components/brand/lux'
import type { LPair } from './admin-types'
import { A, lp, useA } from './admin-labels'
import { MediaPickerDialog, fetchMediaAssets, createMediaByUrl } from './media-picker-dialog'

// ---------- generic helpers ----------

export function errMessage(e: unknown): string {
  if (e instanceof ApiError) return e.message
  if (e instanceof Error && e.message) return e.message
  return 'Request failed'
}

/** Normalize JSON-string-or-array fields into string[]. */
export function toArray(v: string[] | string | null | undefined): string[] {
  if (v == null) return []
  if (Array.isArray(v)) return v.map((x) => String(x))
  const raw = String(v).trim()
  if (!raw) return []
  if (raw.startsWith('[')) {
    try {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed.map((x) => (typeof x === 'string' ? x : JSON.stringify(x)))
    } catch {
      /* fall through */
    }
  }
  if (raw.includes('\n')) return raw.split('\n').map((s) => s.trim()).filter(Boolean)
  return raw.split(',').map((s) => s.trim()).filter(Boolean)
}

/** Normalize pairs ({en,bn}) stored as JSON string or array. */
export function toPairs(v: LPair[] | string | null | undefined): LPair[] {
  if (v == null) return []
  if (Array.isArray(v)) return v
  try {
    const parsed = JSON.parse(String(v))
    if (Array.isArray(parsed)) return parsed as LPair[]
  } catch {
    /* ignore */
  }
  return []
}

export function parseNum(v: string | number | null | undefined): number | undefined {
  if (v == null || v === '') return undefined
  const n = typeof v === 'number' ? v : Number(String(v).replace(/[^\d.-]/g, ''))
  return Number.isFinite(n) ? n : undefined
}

export function toDateInput(v?: string | null): string {
  if (!v) return ''
  const s = String(v)
  return s.length >= 10 ? s.slice(0, 10) : s
}

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.focus()
    ta.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(ta)
    return ok
  } catch {
    return false
  }
}

export function useFmtMoney() {
  const lang = useStore((s) => s.lang)
  return (n: number | null | undefined) => fmtMoney(n, lang)
}

export function shortRef(id: string): string {
  return id.slice(-8).toUpperCase()
}

// ---------- layout primitives ----------

export function ModuleHeader({
  title,
  lead,
  actions,
}: {
  title: string
  lead?: string
  actions?: ReactNode
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <div className="hairline mb-3 w-10" />
        <h1 className="font-display text-3xl font-medium leading-tight text-foreground md:text-4xl">{title}</h1>
        {lead ? <p className="mt-2 max-w-xl text-sm font-light text-muted-foreground">{lead}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  )
}

export function SectionCard({
  title,
  lead,
  actions,
  children,
  className,
  bodyClassName,
}: {
  title?: string
  lead?: string
  actions?: ReactNode
  children: ReactNode
  className?: string
  bodyClassName?: string
}) {
  return (
    <section className={cn('border border-border bg-card', className)}>
      {title || actions ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 md:px-5">
          <div>
            {title ? <h2 className="font-display text-lg font-medium text-foreground">{title}</h2> : null}
            {lead ? <p className="mt-0.5 text-xs text-muted-foreground">{lead}</p> : null}
          </div>
          {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
        </div>
      ) : null}
      <div className={cn('p-4 md:p-5', bodyClassName)}>{children}</div>
    </section>
  )
}

export function AdminLoading({ label }: { label?: string }) {
  return <LuxLoader label={label} className="py-12" />
}

export function AdminError({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const a = useA()
  return (
    <div className="flex flex-col items-center gap-3 border border-destructive/40 bg-destructive/5 px-6 py-10 text-center">
      <p className="text-sm text-destructive">{message}</p>
      {onRetry ? (
        <Button variant="outline" size="sm" onClick={onRetry} className="rounded-none">
          <RefreshCw className="mr-2 h-3.5 w-3.5" />
          {a(lp('Retry', 'আবার চেষ্টা করুন'))}
        </Button>
      ) : null}
    </div>
  )
}

export function TableWrap({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('overflow-x-auto lux-scroll', className)}>{children}</div>
}

export function ScrollList({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('lux-scroll max-h-96 overflow-y-auto', className)}>{children}</div>
}

// ---------- form primitives ----------

export function Field({
  label,
  required,
  hint,
  children,
  className,
}: {
  label: string
  required?: boolean
  hint?: string
  children: ReactNode
  className?: string
}) {
  return (
    <div className={className}>
      <FieldLabel required={required}>{label}</FieldLabel>
      {children}
      {hint ? <p className="mt-1 text-[0.68rem] text-muted-foreground">{hint}</p> : null}
    </div>
  )
}

/** Status / enum select bound to a labels map. */
export function EnumSelect({
  value,
  options,
  labels,
  onChange,
  className,
  disabled,
  placeholder,
}: {
  value: string
  options: readonly string[]
  labels: Record<string, LPair>
  onChange: (v: string) => void
  className?: string
  disabled?: boolean
  placeholder?: string
}) {
  const a = useA()
  return (
    <Select value={value} onValueChange={onChange} disabled={disabled}>
      <SelectTrigger className={cn('h-8 w-full rounded-none text-xs', className)}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((opt) => (
          <SelectItem key={opt} value={opt} className="text-xs">
            {labels[opt] ? a(labels[opt]) : opt}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

// ---------- destructive action ----------

export function DeleteConfirm({
  onConfirm,
  title,
  body,
  trigger,
  confirmLabel,
  size = 'icon',
}: {
  onConfirm: () => void
  title?: string
  body?: string
  trigger?: ReactNode
  confirmLabel?: string
  size?: 'icon' | 'sm'
}) {
  const a = useA()
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        {trigger || (
          <Button variant="ghost" size={size} className={cn('text-muted-foreground hover:text-destructive', size === 'sm' && 'rounded-none')} aria-label={a(A.del)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </AlertDialogTrigger>
      <AlertDialogContent className="rounded-none">
        <AlertDialogHeader>
          <AlertDialogTitle className="font-display">{title || a(A.confirmDeleteTitle)}</AlertDialogTitle>
          <AlertDialogDescription>{body || a(A.confirmDeleteBody)}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="rounded-none">{a(A.cancel)}</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className="rounded-none bg-destructive text-white hover:bg-destructive/90"
          >
            {confirmLabel || a(A.yesDelete)}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

// ---------- media-linked editors ----------

/** Single image URL field with a Media Library picker button. */
export function ImageField({
  value,
  onChange,
  placeholder,
  className,
}: {
  value: string
  onChange: (url: string) => void
  placeholder?: string
  className?: string
}) {
  const [open, setOpen] = useState(false)
  return (
    <div className={cn('flex gap-2', className)}>
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-9 rounded-none text-sm"
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="shrink-0 rounded-none px-3"
        onClick={() => setOpen(true)}
        aria-label="Browse media"
      >
        <ImagePlus className="h-4 w-4" />
      </Button>
      <MediaPickerDialog
        open={open}
        onOpenChange={setOpen}
        onSelect={(url) => {
          onChange(url)
          setOpen(false)
        }}
      />
    </div>
  )
}

/** Editable list of image URLs with picker append + thumbnails. */
export function ImageUrlListEditor({
  value,
  onChange,
  addLabel,
}: {
  value: string[]
  onChange: (urls: string[]) => void
  addLabel?: string
}) {
  const [draft, setDraft] = useState('')
  const [open, setOpen] = useState(false)

  const add = (url: string) => {
    const u = url.trim()
    if (!u || value.includes(u)) return
    onChange([...value, u])
  }

  return (
    <div className="space-y-2">
      {value.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {value.map((url, i) => (
            <div key={`${url}-${i}`} className="group relative h-16 w-16 overflow-hidden border border-border bg-muted">
              { }
              <img src={url} alt={`image ${i + 1}`} className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => onChange(value.filter((_, idx) => idx !== i))}
                className="absolute right-0 top-0 flex h-5 w-5 items-center justify-center bg-ink/80 text-ivory opacity-0 transition-opacity group-hover:opacity-100"
                aria-label="Remove image"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      ) : null}
      <div className="flex gap-2">
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="https://…"
          className="h-8 rounded-none text-xs"
        />
        <Button type="button" variant="outline" size="sm" className="rounded-none px-2 text-[0.65rem]" onClick={() => { add(draft); setDraft('') }}>
          {addLabel || 'Add URL'}
        </Button>
        <Button type="button" variant="outline" size="sm" className="rounded-none px-2" onClick={() => setOpen(true)} aria-label="Browse media">
          <ImagePlus className="h-4 w-4" />
        </Button>
      </div>
      <MediaPickerDialog
        open={open}
        onOpenChange={setOpen}
        onSelect={(url) => {
          add(url)
          setOpen(false)
        }}
      />
    </div>
  )
}

/** Editor for {en,bn} pair lists (amenities, included services…). */
export function PairsEditor({
  value,
  onChange,
  enPlaceholder,
  bnPlaceholder,
}: {
  value: LPair[]
  onChange: (v: LPair[]) => void
  enPlaceholder?: string
  bnPlaceholder?: string
}) {
  const update = (i: number, patch: Partial<LPair>) => {
    onChange(value.map((p, idx) => (idx === i ? { ...p, ...patch } : p)))
  }
  return (
    <div className="space-y-2">
      {value.map((p, i) => (
        <div key={i} className="flex items-center gap-2">
          <Input value={p.en} onChange={(e) => update(i, { en: e.target.value })} placeholder={enPlaceholder || 'English'} className="h-8 rounded-none text-xs" />
          <Input value={p.bn} onChange={(e) => update(i, { bn: e.target.value })} placeholder={bnPlaceholder || 'বাংলা'} className="h-8 rounded-none text-xs" />
          <Button type="button" variant="ghost" size="icon" className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive" onClick={() => onChange(value.filter((_, idx) => idx !== i))} aria-label="Remove">
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" className="rounded-none text-[0.68rem]" onClick={() => onChange([...value, { en: '', bn: '' }])}>
        + Add
      </Button>
    </div>
  )
}

/** Editor for {en,bn,price} add-on lists. */
export function AddOnsEditor({
  value,
  onChange,
}: {
  value: (LPair & { price: number })[]
  onChange: (v: (LPair & { price: number })[]) => void
}) {
  const update = (i: number, patch: Partial<LPair & { price: number }>) => {
    onChange(value.map((p, idx) => (idx === i ? { ...p, ...patch } : p)))
  }
  return (
    <div className="space-y-2">
      {value.map((p, i) => (
        <div key={i} className="flex items-center gap-2">
          <Input value={p.en} onChange={(e) => update(i, { en: e.target.value })} placeholder="English" className="h-8 rounded-none text-xs" />
          <Input value={p.bn} onChange={(e) => update(i, { bn: e.target.value })} placeholder="বাংলা" className="h-8 rounded-none text-xs" />
          <Input
            type="number"
            value={p.price}
            onChange={(e) => update(i, { price: Number(e.target.value) || 0 })}
            placeholder="0"
            className="h-8 w-24 shrink-0 rounded-none text-xs"
          />
          <Button type="button" variant="ghost" size="icon" className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive" onClick={() => onChange(value.filter((_, idx) => idx !== i))} aria-label="Remove">
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" className="rounded-none text-[0.68rem]" onClick={() => onChange([...value, { en: '', bn: '', price: 0 }])}>
        + Add
      </Button>
    </div>
  )
}

// ---------- media library integration ----------

export { fetchMediaAssets, createMediaByUrl }
