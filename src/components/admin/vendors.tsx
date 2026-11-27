'use client'

// ============================================================
// VOW & VISION — Admin Vendors module
// ============================================================

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { useStore, useLoc } from '@/lib/store'
import { api } from '@/lib/client-api'
import { VENDOR_CATEGORIES, VENDOR_CATEGORY_LABELS, VENDOR_STATUSES, VENDOR_STATUS_LABELS } from '@/lib/constants'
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
import { EmptyState, StatusBadge } from '@/components/brand/lux'
import { Loader2, PencilLine, Plus, Store, Trash2 } from 'lucide-react'
import type { Vendor } from './admin-types'
import {
  AdminError,
  AdminLoading,
  EnumSelect,
  Field,
  ImageField,
  ImageUrlListEditor,
  ModuleHeader,
  SectionCard,
  TableWrap,
  DeleteConfirm,
  errMessage,
  parseNum,
  toArray,
} from './admin-shared'
import { A, lp, statusInfo, useA } from './admin-labels'

const L = {
  lead: lp('The artisans and partners behind every celebration.', 'প্রতিটি আয়োজনের আড়ালের শিল্পী ও পার্টনারগণ।'),
  areas: lp('Service Areas', 'সেবা এলাকা'),
  contact: lp('Contact', 'যোগ করুন'),
  contactPerson: lp('Contact Person', 'যোগাযোগের ব্যক্তি'),
  createVendor: lp('Create Vendor', 'ভেন্ডর তৈরি করুন'),
  editVendor: lp('Edit Vendor', 'ভেন্ডর সম্পাদনা'),
  businessName: lp('Business Name', 'প্রতিষ্ঠানের নাম'),
  businessNameBn: lp('Business Name (Bangla)', 'প্রতিষ্ঠানের নাম (বাংলা)'),
  availability: lp('Availability', 'প্রাপ্যতা'),
  portfolio: lp('Portfolio Images', 'পোর্টফোলিও ইমেজ'),
  areasHint: lp('Comma separated — e.g. Dhaka, Cox\u2019s Bazar', 'কমা দিয়ে আলাদা করুন — যেমন ঢাকা, কক্সবাজার'),
  emptyTitle: lp('No vendors yet', 'এখনো কোনো ভেন্ডর নেই'),
  emptyBody: lp('Photographers, caterers, florists and partners will appear here.', 'ফটোগ্রাফার, ক্যাটারার, ফুলবিশারদ ও পার্টনারগণ এখানে দেখা যাবে।'),
}

export function VendorsModule() {
  const a = useA()
  const lang = useStore((s) => s.lang)
  const loc = useLoc()
  const [vendors, setVendors] = useState<Vendor[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [editing, setEditing] = useState<Vendor | null>(null)
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    let live = true
    setLoading(true)
    setError('')
    api<{ vendors: Vendor[] }>('/api/admin/vendors')
      .then((res) => {
        if (live) setVendors(res.vendors || [])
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

  const toggleActive = async (v: Vendor, isActive: boolean) => {
    try {
      const res = await api<{ vendor: Vendor }>(`/api/admin/vendors/${v.id}`, { method: 'PATCH', body: { isActive } })
      setVendors((prev) => prev.map((x) => (x.id === v.id ? res.vendor : x)))
      toast.success(a(A.toastUpdated))
    } catch (e) {
      toast.error(errMessage(e))
    }
  }

  const remove = async (id: string) => {
    try {
      await api(`/api/admin/vendors/${id}`, { method: 'DELETE' })
      setVendors((prev) => prev.filter((v) => v.id !== id))
      toast.success(a(A.toastDeleted))
    } catch (e) {
      toast.error(errMessage(e))
    }
  }

  const reload = () => setReloadKey((k) => k + 1)

  return (
    <div>
      <ModuleHeader
        title={a(A.vendors)}
        lead={lang === 'bn' ? L.lead.bn : L.lead.en}
        actions={
          <Button className="rounded-none text-xs" onClick={() => setCreating(true)}>
            <Plus className="mr-1.5 h-3.5 w-3.5" aria-hidden />
            {lang === 'bn' ? L.createVendor.bn : L.createVendor.en}
          </Button>
        }
      />

      <SectionCard bodyClassName="p-0 md:p-0">
        {loading ? (
          <AdminLoading label={a(A.loadingShort)} />
        ) : error ? (
          <div className="p-5"><AdminError message={error} onRetry={reload} /></div>
        ) : vendors.length === 0 ? (
          <EmptyState
            icon={<Store className="h-8 w-8" />}
            title={lang === 'bn' ? L.emptyTitle.bn : L.emptyTitle.en}
            body={lang === 'bn' ? L.emptyBody.bn : L.emptyBody.en}
          />
        ) : (
          <TableWrap>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{lang === 'bn' ? L.businessName.bn : L.businessName.en}</TableHead>
                  <TableHead>{a(A.category)}</TableHead>
                  <TableHead>{a(A.status)}</TableHead>
                  <TableHead>{a(A.rating)}</TableHead>
                  <TableHead>{lang === 'bn' ? L.areas.bn : L.areas.en}</TableHead>
                  <TableHead>{a(A.active)}</TableHead>
                  <TableHead className="text-right">{a(A.actions)}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {vendors.map((v) => {
                  const ci = VENDOR_CATEGORY_LABELS[v.category]
                  const si = statusInfo(VENDOR_STATUS_LABELS, v.availabilityStatus, lang)
                  const areas = toArray(v.serviceAreas)
                  return (
                    <TableRow key={v.id}>
                      <TableCell>
                        <p className="font-medium text-foreground">{loc(v.businessName, v.businessNameBn)}</p>
                        <p className="text-[0.68rem] text-muted-foreground">{v.contactPerson || ''}{v.contactPerson && v.phone ? ' · ' : ''}{v.phone || ''}</p>
                      </TableCell>
                      <TableCell className="text-xs">{ci ? (lang === 'bn' ? ci.bn : ci.en) : v.category}</TableCell>
                      <TableCell><StatusBadge label={si.label} tone={si.tone} /></TableCell>
                      <TableCell className="text-xs">
                        <span className="text-gold-deep dark:text-gold-bright">{v.rating?.toFixed(1)}</span> / 5
                      </TableCell>
                      <TableCell>
                        <div className="flex max-w-[14rem] flex-wrap gap-1">
                          {areas.slice(0, 3).map((area) => (
                            <span key={area} className="border border-border px-1.5 py-0.5 text-[0.62rem] text-muted-foreground">
                              {area}
                            </span>
                          ))}
                          {areas.length > 3 ? <span className="text-[0.62rem] text-muted-foreground">+{areas.length - 3}</span> : null}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Switch checked={v.isActive} onCheckedChange={(checked) => void toggleActive(v, checked)} aria-label={a(A.active)} />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-0.5">
                          <Button variant="ghost" size="icon" className="rounded-none" aria-label={a(A.edit)} onClick={() => setEditing(v)}>
                            <PencilLine className="h-4 w-4" aria-hidden />
                          </Button>
                          <DeleteConfirm onConfirm={() => void remove(v.id)} title={v.businessName} />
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

      {creating ? (
        <VendorDialog vendor={null} onClose={() => setCreating(false)} onSaved={(v) => { setVendors((prev) => [v, ...prev]); setCreating(false) }} />
      ) : null}
      {editing ? (
        <VendorDialog vendor={editing} onClose={() => setEditing(null)} onSaved={(v) => { setVendors((prev) => prev.map((x) => (x.id === v.id ? v : x))); setEditing(null) }} />
      ) : null}
    </div>
  )
}

function VendorDialog({
  vendor,
  onClose,
  onSaved,
}: {
  vendor: Vendor | null
  onClose: () => void
  onSaved: (v: Vendor) => void
}) {
  const a = useA()
  const lang = useStore((s) => s.lang)
  const [form, setForm] = useState({
    businessName: vendor?.businessName || '',
    businessNameBn: vendor?.businessNameBn || '',
    category: vendor?.category || 'PHOTOGRAPHER',
    contactPerson: vendor?.contactPerson || '',
    phone: vendor?.phone || '',
    email: vendor?.email || '',
    description: vendor?.description || '',
    coverImage: vendor?.coverImage || '',
    portfolio: toArray(vendor?.portfolioImages),
    areas: toArray(vendor?.serviceAreas).join(', '),
    adminNotes: vendor?.adminNotes || '',
    availabilityStatus: vendor?.availabilityStatus || 'AVAILABLE',
    rating: vendor?.rating != null ? String(vendor.rating) : '4.5',
    isActive: vendor?.isActive ?? true,
  })
  const [busy, setBusy] = useState(false)
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }))

  const submit = async () => {
    if (!form.businessName.trim() || !form.description.trim()) {
      toast.error(lang === 'bn' ? 'প্রতিষ্ঠানের নাম ও বর্ণনা প্রয়োজন।' : 'Business name and description are required.')
      return
    }
    setBusy(true)
    const body = {
      businessName: form.businessName.trim(),
      businessNameBn: form.businessNameBn.trim() || undefined,
      category: form.category,
      contactPerson: form.contactPerson.trim() || undefined,
      phone: form.phone.trim() || undefined,
      email: form.email.trim() || undefined,
      description: form.description.trim(),
      coverImage: form.coverImage.trim() || undefined,
      portfolioImages: form.portfolio,
      serviceAreas: form.areas.split(',').map((s) => s.trim()).filter(Boolean),
      adminNotes: form.adminNotes.trim() || undefined,
      availabilityStatus: form.availabilityStatus,
      rating: parseNum(form.rating) ?? 4.5,
      isActive: form.isActive,
    }
    try {
      const res = vendor
        ? await api<{ vendor: Vendor }>(`/api/admin/vendors/${vendor.id}`, { method: 'PATCH', body })
        : await api<{ vendor: Vendor }>('/api/admin/vendors', { method: 'POST', body })
      toast.success(vendor ? a(A.toastSaved) : a(A.toastCreated))
      onSaved(res.vendor)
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
            {vendor ? (lang === 'bn' ? L.editVendor.bn : L.editVendor.en) : lang === 'bn' ? L.createVendor.bn : L.createVendor.en}
          </DialogTitle>
          <DialogDescription>{lang === 'bn' ? L.lead.bn : L.lead.en}</DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 md:grid-cols-2">
          <Field label={lang === 'bn' ? L.businessName.bn : L.businessName.en} required>
            <Input value={form.businessName} onChange={(e) => set({ businessName: e.target.value })} className="h-9 rounded-none text-sm" />
          </Field>
          <Field label={lang === 'bn' ? L.businessNameBn.bn : L.businessNameBn.en}>
            <Input value={form.businessNameBn} onChange={(e) => set({ businessNameBn: e.target.value })} className="h-9 rounded-none text-sm" />
          </Field>
          <Field label={a(A.category)} required>
            <EnumSelect value={form.category} onChange={(v) => set({ category: v })} options={VENDOR_CATEGORIES} labels={VENDOR_CATEGORY_LABELS} className="h-9" />
          </Field>
          <Field label={lang === 'bn' ? L.availability.bn : L.availability.en}>
            <EnumSelect value={form.availabilityStatus} onChange={(v) => set({ availabilityStatus: v })} options={VENDOR_STATUSES} labels={VENDOR_STATUS_LABELS} className="h-9" />
          </Field>
          <Field label={lang === 'bn' ? L.contactPerson.bn : L.contactPerson.en}>
            <Input value={form.contactPerson} onChange={(e) => set({ contactPerson: e.target.value })} className="h-9 rounded-none text-sm" />
          </Field>
          <Field label={a(A.phone)}>
            <Input value={form.phone} onChange={(e) => set({ phone: e.target.value })} className="h-9 rounded-none text-sm" />
          </Field>
          <Field label={a(A.email)}>
            <Input type="email" value={form.email} onChange={(e) => set({ email: e.target.value })} className="h-9 rounded-none text-sm" />
          </Field>
          <Field label={a(A.rating)}>
            <Input type="number" min="0" max="5" step="0.1" value={form.rating} onChange={(e) => set({ rating: e.target.value })} className="h-9 rounded-none text-sm" />
          </Field>
          <Field label={a(A.description)} required className="md:col-span-2">
            <Textarea value={form.description} onChange={(e) => set({ description: e.target.value })} rows={3} className="rounded-none text-sm" />
          </Field>
          <Field label="Cover Image" className="md:col-span-2">
            <ImageField value={form.coverImage} onChange={(url) => set({ coverImage: url })} placeholder="https://…" />
          </Field>
          <Field label={lang === 'bn' ? L.portfolio.bn : L.portfolio.en} className="md:col-span-2">
            <ImageUrlListEditor value={form.portfolio} onChange={(urls) => set({ portfolio: urls })} />
          </Field>
          <Field label={lang === 'bn' ? L.areas.bn : L.areas.en} hint={lang === 'bn' ? L.areasHint.bn : L.areasHint.en} className="md:col-span-2">
            <Input value={form.areas} onChange={(e) => set({ areas: e.target.value })} className="h-9 rounded-none text-sm" />
          </Field>
          <Field label={lang === 'bn' ? 'Admin Notes' : 'Admin Notes'} className="md:col-span-2">
            <Textarea value={form.adminNotes} onChange={(e) => set({ adminNotes: e.target.value })} rows={2} className="rounded-none text-sm" />
          </Field>
          <div className="flex items-center gap-3 md:col-span-2">
            <Switch checked={form.isActive} onCheckedChange={(v) => set({ isActive: v })} aria-label={a(A.active)} id="vendor-active" />
            <label htmlFor="vendor-active" className="text-sm text-muted-foreground">{a(A.active)}</label>
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" className="rounded-none text-xs" onClick={onClose}>
            {a(A.cancel)}
          </Button>
          <Button className="rounded-none text-xs" disabled={busy} onClick={() => void submit()}>
            {busy ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" aria-hidden /> : null}
            {vendor ? a(A.saveChanges) : a(A.create)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
