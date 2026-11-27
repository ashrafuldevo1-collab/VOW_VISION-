'use client'

// ============================================================
// VOW & VISION — Admin Packages module
// ============================================================

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { useStore, useLoc } from '@/lib/store'
import { fmtMoney } from '@/lib/i18n'
import { api } from '@/lib/client-api'
import { EVENT_TYPES, EVENT_TYPE_LABELS, PRICING_TYPES, PRICING_TYPE_LABELS } from '@/lib/constants'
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
import { Loader2, Package, PencilLine, Plus, Trash2 } from 'lucide-react'
import type { EventPackage, LPair } from './admin-types'
import {
  AdminError,
  AdminLoading,
  AddOnsEditor,
  DeleteConfirm,
  EnumSelect,
  Field,
  ImageField,
  ImageUrlListEditor,
  ModuleHeader,
  PairsEditor,
  errMessage,
  parseNum,
  toPairs,
  toArray,
} from './admin-shared'
import { A, lp, useA } from './admin-labels'

const L = {
  lead: lp('Signature collections clients can choose from.', 'ক্লায়েন্টদের জন্য সিগনেচার সংগ্রহসমূহ।'),
  createPkg: lp('Create Package', 'প্যাকেজ তৈরি করুন'),
  editPkg: lp('Edit Package', 'প্যাকেজ সম্পাদনা'),
  nameBn: lp('Name (Bangla)', 'নাম (বাংলা)'),
  descBn: lp('Description (Bangla)', 'বর্ণনা (বাংলা)'),
  gallery: lp('Gallery', 'গ্যালারি'),
  included: lp('Included Services', 'অন্তর্ভুক্ত সেবাসমূহ'),
  addOns: lp('Add-Ons', 'সংযোজনসমূহ'),
  guestCapacity: lp('Guest Capacity', 'অতিথি ধারণক্ষমতা'),
  duration: lp('Duration', 'সময়কাল'),
  startingPrice: lp('Starting Price', 'প্রারম্ভিক মূল্য'),
  available: lp('Available', 'উপলব্ধ'),
  featured: lp('Featured', 'বিশেষভাবে উপস্থাপিত'),
  emptyTitle: lp('No packages yet', 'এখনো কোনো প্যাকেজ নেই'),
  emptyBody: lp('Signature collections will appear here.', 'সিগনেচার সংগ্রহসমূহ এখানে দেখা যাবে।'),
}

export function PackagesModule() {
  const a = useA()
  const lang = useStore((s) => s.lang)
  const loc = useLoc()
  const [packages, setPackages] = useState<EventPackage[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<EventPackage | null>(null)

  useEffect(() => {
    let live = true
    setLoading(true)
    setError('')
    api<{ packages: EventPackage[] }>('/api/admin/packages')
      .then((res) => {
        if (live) setPackages(res.packages || [])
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

  const toggleField = async (pkg: EventPackage, patch: Record<string, unknown>) => {
    try {
      const res = await api<{ package: EventPackage }>(`/api/admin/packages/${pkg.id}`, { method: 'PATCH', body: patch })
      setPackages((prev) => prev.map((x) => (x.id === pkg.id ? res.package : x)))
      toast.success(a(A.toastUpdated))
    } catch (e) {
      toast.error(errMessage(e))
    }
  }

  const remove = async (id: string) => {
    try {
      await api(`/api/admin/packages/${id}`, { method: 'DELETE' })
      setPackages((prev) => prev.filter((p) => p.id !== id))
      toast.success(a(A.toastDeleted))
    } catch (e) {
      toast.error(errMessage(e))
    }
  }

  const reload = () => setReloadKey((k) => k + 1)

  return (
    <div>
      <ModuleHeader
        title={a(A.packages)}
        lead={lang === 'bn' ? L.lead.bn : L.lead.en}
        actions={
          <Button className="rounded-none text-xs" onClick={() => setCreating(true)}>
            <Plus className="mr-1.5 h-3.5 w-3.5" aria-hidden />
            {lang === 'bn' ? L.createPkg.bn : L.createPkg.en}
          </Button>
        }
      />

      {loading ? (
        <AdminLoading label={a(A.loadingShort)} />
      ) : error ? (
        <AdminError message={error} onRetry={reload} />
      ) : packages.length === 0 ? (
        <EmptyState
          icon={<Package className="h-8 w-8" />}
          title={lang === 'bn' ? L.emptyTitle.bn : L.emptyTitle.en}
          body={lang === 'bn' ? L.emptyBody.bn : L.emptyBody.en}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {packages.map((p) => {
            const ct = EVENT_TYPE_LABELS[p.category]
            const pt = PRICING_TYPE_LABELS[p.pricingType]
            return (
              <div key={p.id} className="flex flex-col border border-border bg-card">
                <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                  { }
                  <img src={p.coverImage} alt={p.name} className="h-full w-full object-cover" loading="lazy" />
                  <div className="absolute left-2 top-2 flex gap-1.5">
                    <StatusBadge label={ct ? (lang === 'bn' ? ct.bn : ct.en) : p.category} tone="gold" />
                    {p.featured ? <StatusBadge label={lang === 'bn' ? L.featured.bn : L.featured.en} tone="neutral" /> : null}
                  </div>
                </div>
                <div className="flex flex-1 flex-col gap-2 px-4 py-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="min-w-0 truncate font-display text-lg text-foreground">{loc(p.name, p.nameBn)}</h3>
                    <p className="whitespace-nowrap font-display text-base text-gold-deep dark:text-gold-bright">
                      {fmtMoney(p.startingPrice, lang)}
                      <span className="block text-center text-[0.56rem] uppercase tracking-[0.14em] text-muted-foreground">
                        {pt ? (lang === 'bn' ? pt.bn : pt.en) : p.pricingType}
                      </span>
                    </p>
                  </div>
                  <p className="line-clamp-2 text-xs font-light text-muted-foreground">{p.description}</p>
                  <div className="mt-auto flex items-center justify-between border-t border-border pt-3">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={p.isAvailable}
                        onCheckedChange={(v) => void toggleField(p, { isAvailable: v })}
                        id={`pkg-avail-${p.id}`}
                        aria-label={lang === 'bn' ? L.available.bn : L.available.en}
                      />
                      <label htmlFor={`pkg-avail-${p.id}`} className="text-[0.68rem] uppercase tracking-wider text-muted-foreground">
                        {lang === 'bn' ? L.available.bn : L.available.en}
                      </label>
                    </div>
                    <div className="flex items-center gap-0.5">
                      <Button variant="ghost" size="icon" className="rounded-none" aria-label={a(A.edit)} onClick={() => setEditing(p)}>
                        <PencilLine className="h-4 w-4" aria-hidden />
                      </Button>
                      <DeleteConfirm onConfirm={() => void remove(p.id)} title={p.name} />
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {creating ? (
        <PackageDialog pkg={null} onClose={() => setCreating(false)} onSaved={(p) => { setPackages((prev) => [p, ...prev]); setCreating(false) }} />
      ) : null}
      {editing ? (
        <PackageDialog pkg={editing} onClose={() => setEditing(null)} onSaved={(p) => { setPackages((prev) => prev.map((x) => (x.id === p.id ? p : x))); setEditing(null) }} />
      ) : null}
    </div>
  )
}

function PackageDialog({
  pkg,
  onClose,
  onSaved,
}: {
  pkg: EventPackage | null
  onClose: () => void
  onSaved: (p: EventPackage) => void
}) {
  const a = useA()
  const lang = useStore((s) => s.lang)
  const [form, setForm] = useState({
    name: pkg?.name || '',
    nameBn: pkg?.nameBn || '',
    category: pkg?.category || 'WEDDING',
    description: pkg?.description || '',
    descriptionBn: pkg?.descriptionBn || '',
    coverImage: pkg?.coverImage || '',
    gallery: toArray(pkg?.gallery),
    includedServices: toPairs(pkg?.includedServices),
    addOns: toPairs(pkg?.addOns) as (LPair & { price: number })[],
    guestCapacity: pkg?.guestCapacity || '',
    duration: pkg?.duration || '',
    pricingType: pkg?.pricingType || 'CUSTOM',
    startingPrice: pkg?.startingPrice != null ? String(pkg.startingPrice) : '0',
    featured: pkg?.featured ?? false,
    isAvailable: pkg?.isAvailable ?? true,
    order: pkg?.order != null ? String(pkg.order) : '0',
  })
  const [busy, setBusy] = useState(false)
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }))

  const submit = async () => {
    if (!form.name.trim() || !form.description.trim() || !form.coverImage.trim()) {
      toast.error(lang === 'bn' ? 'নাম, বর্ণনা ও কভার ইমেজ প্রয়োজন।' : 'Name, description and cover image are required.')
      return
    }
    setBusy(true)
    const body = {
      name: form.name.trim(),
      nameBn: form.nameBn.trim() || undefined,
      category: form.category,
      description: form.description.trim(),
      descriptionBn: form.descriptionBn.trim() || undefined,
      coverImage: form.coverImage.trim(),
      gallery: form.gallery,
      includedServices: form.includedServices.filter((p) => p.en.trim() || p.bn.trim()),
      addOns: form.addOns.filter((p) => p.en.trim() || p.bn.trim()),
      guestCapacity: form.guestCapacity.trim() || undefined,
      duration: form.duration.trim() || undefined,
      pricingType: form.pricingType,
      startingPrice: parseNum(form.startingPrice) ?? 0,
      featured: form.featured,
      isAvailable: form.isAvailable,
      order: parseNum(form.order) ?? 0,
    }
    try {
      const res = pkg
        ? await api<{ package: EventPackage }>(`/api/admin/packages/${pkg.id}`, { method: 'PATCH', body })
        : await api<{ package: EventPackage }>('/api/admin/packages', { method: 'POST', body })
      toast.success(pkg ? a(A.toastSaved) : a(A.toastCreated))
      onSaved(res.package)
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
            {pkg ? (lang === 'bn' ? L.editPkg.bn : L.editPkg.en) : lang === 'bn' ? L.createPkg.bn : L.createPkg.en}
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
          <Field label={a(A.category)} required>
            <EnumSelect value={form.category} onChange={(v) => set({ category: v })} options={EVENT_TYPES} labels={EVENT_TYPE_LABELS} className="h-9" />
          </Field>
          <Field label={a(A.price)}>
            <EnumSelect value={form.pricingType} onChange={(v) => set({ pricingType: v })} options={PRICING_TYPES} labels={PRICING_TYPE_LABELS} className="h-9" />
          </Field>
          <Field label={a(A.description)} required className="md:col-span-2">
            <Textarea value={form.description} onChange={(e) => set({ description: e.target.value })} rows={3} className="rounded-none text-sm" />
          </Field>
          <Field label={lang === 'bn' ? L.descBn.bn : L.descBn.en} className="md:col-span-2">
            <Textarea value={form.descriptionBn} onChange={(e) => set({ descriptionBn: e.target.value })} rows={2} className="rounded-none text-sm" />
          </Field>
          <Field label="Cover Image" required className="md:col-span-2">
            <ImageField value={form.coverImage} onChange={(url) => set({ coverImage: url })} placeholder="https://…" />
          </Field>
          <Field label={lang === 'bn' ? L.gallery.bn : L.gallery.en} className="md:col-span-2">
            <ImageUrlListEditor value={form.gallery} onChange={(urls) => set({ gallery: urls })} />
          </Field>
          <Field label={lang === 'bn' ? L.included.bn : L.included.en} className="md:col-span-2">
            <PairsEditor value={form.includedServices} onChange={(pairs) => set({ includedServices: pairs })} />
          </Field>
          <Field label={lang === 'bn' ? L.addOns.bn : L.addOns.en} className="md:col-span-2">
            <AddOnsEditor value={form.addOns} onChange={(items) => set({ addOns: items })} />
          </Field>
          <Field label={lang === 'bn' ? L.guestCapacity.bn : L.guestCapacity.en}>
            <Input value={form.guestCapacity} onChange={(e) => set({ guestCapacity: e.target.value })} placeholder="100 – 400" className="h-9 rounded-none text-sm" />
          </Field>
          <Field label={lang === 'bn' ? L.duration.bn : L.duration.en}>
            <Input value={form.duration} onChange={(e) => set({ duration: e.target.value })} placeholder="8 hours" className="h-9 rounded-none text-sm" />
          </Field>
          <Field label={lang === 'bn' ? L.startingPrice.bn : L.startingPrice.en}>
            <Input type="number" min="0" value={form.startingPrice} onChange={(e) => set({ startingPrice: e.target.value })} className="h-9 rounded-none text-sm" />
          </Field>
          <Field label={a(A.order)}>
            <Input type="number" min="0" value={form.order} onChange={(e) => set({ order: e.target.value })} className="h-9 rounded-none text-sm" />
          </Field>
          <div className="flex items-center gap-3">
            <Switch checked={form.featured} onCheckedChange={(v) => set({ featured: v })} id="pkg-featured" aria-label={lang === 'bn' ? L.featured.bn : L.featured.en} />
            <label htmlFor="pkg-featured" className="text-sm text-muted-foreground">{lang === 'bn' ? L.featured.bn : L.featured.en}</label>
          </div>
          <div className="flex items-center gap-3">
            <Switch checked={form.isAvailable} onCheckedChange={(v) => set({ isAvailable: v })} id="pkg-available" aria-label={lang === 'bn' ? L.available.bn : L.available.en} />
            <label htmlFor="pkg-available" className="text-sm text-muted-foreground">{lang === 'bn' ? L.available.bn : L.available.en}</label>
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" className="rounded-none text-xs" onClick={onClose}>
            {a(A.cancel)}
          </Button>
          <Button className="rounded-none text-xs" disabled={busy} onClick={() => void submit()}>
            {busy ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" aria-hidden /> : null}
            {pkg ? a(A.saveChanges) : a(A.create)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
