'use client'

// ============================================================
// VOW & VISION — Admin Categories module (6 event categories)
// ============================================================

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { useStore, useLoc } from '@/lib/store'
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
import { EmptyState, StatusBadge } from '@/components/brand/lux'
import { Loader2, PencilLine, Shapes } from 'lucide-react'
import type { EventCategory, LPair } from './admin-types'
import {
  AdminError,
  AdminLoading,
  Field,
  ImageField,
  ImageUrlListEditor,
  ModuleHeader,
  SectionCard,
  TableWrap,
  errMessage,
  parseNum,
  toArray,
} from './admin-shared'
import { A, lp, useA } from './admin-labels'

const L = {
  lead: lp('The six signature experience categories of the house.', 'প্রতিষ্ঠানের ছয়টি সিগনেচার অভিজ্ঞতা বিভাগ।'),
  keyCol: lp('Key', 'কী'),
  editCategory: lp('Edit Category', 'বিভাগ সম্পাদনা'),
  tagline: lp('Tagline', 'ট্যাগলাইন'),
  taglineBn: lp('Tagline (Bangla)', 'ট্যাগলাইন (বাংলা)'),
  nameBn: lp('Name (Bangla)', 'নাম (বাংলা)'),
  descBn: lp('Description (Bangla)', 'বর্ণনা (বাংলা)'),
  longDescription: lp('Long Description', 'বিস্তারিত বর্ণনা'),
  longDescriptionBn: lp('Long Description (Bangla)', 'বিস্তারিত বর্ণনা (বাংলা)'),
  gallery: lp('Gallery', 'গ্যালারি'),
  published: lp('Published', 'প্রকাশিত'),
  emptyTitle: lp('No categories yet', 'এখনো কোনো বিভাগ নেই'),
  emptyBody: lp('Event categories seed the public experience pages.', 'ইভেন্ট বিভাগগুলো পাবলিক অভিজ্ঞতা পৃষ্ঠাগুলো গঠন করে।'),
}

export function CategoriesModule() {
  const a = useA()
  const lang = useStore((s) => s.lang)
  const loc = useLoc()
  const [rows, setRows] = useState<EventCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [editing, setEditing] = useState<EventCategory | null>(null)

  useEffect(() => {
    let live = true
    setLoading(true)
    setError('')
    api<{ categories: EventCategory[] }>('/api/admin/categories')
      .then((res) => {
        if (live) setRows(res.categories || [])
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

  const togglePublished = async (cat: EventCategory, isPublished: boolean) => {
    try {
      await api(`/api/admin/categories/${cat.id}`, { method: 'PATCH', body: { isPublished } })
      setRows((prev) => prev.map((r) => (r.id === cat.id ? { ...r, isPublished } : r)))
      toast.success(a(A.toastUpdated))
    } catch (e) {
      toast.error(errMessage(e))
    }
  }

  const reload = () => setReloadKey((k) => k + 1)

  return (
    <div>
      <ModuleHeader title={a(A.categories)} lead={lang === 'bn' ? L.lead.bn : L.lead.en} />

      <SectionCard bodyClassName="p-0 md:p-0">
        {loading ? (
          <AdminLoading label={a(A.loadingShort)} />
        ) : error ? (
          <div className="p-5"><AdminError message={error} onRetry={reload} /></div>
        ) : rows.length === 0 ? (
          <EmptyState
            icon={<Shapes className="h-8 w-8" />}
            title={lang === 'bn' ? L.emptyTitle.bn : L.emptyTitle.en}
            body={lang === 'bn' ? L.emptyBody.bn : L.emptyBody.en}
          />
        ) : (
          <TableWrap>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{lang === 'bn' ? L.keyCol.bn : L.keyCol.en}</TableHead>
                  <TableHead>{a(A.name)}</TableHead>
                  <TableHead>{lang === 'bn' ? L.tagline.bn : L.tagline.en}</TableHead>
                  <TableHead>{a(A.order)}</TableHead>
                  <TableHead>{lang === 'bn' ? L.published.bn : L.published.en}</TableHead>
                  <TableHead className="text-right">{a(A.actions)}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {[...rows]
                  .sort((x, y) => (x.order || 0) - (y.order || 0))
                  .map((cat) => (
                    <TableRow key={cat.id}>
                      <TableCell>
                        <StatusBadge label={cat.key} tone="gold" />
                      </TableCell>
                      <TableCell>
                        <p className="font-medium text-foreground">{loc(cat.name, cat.nameBn)}</p>
                        {cat.heroImage ? (
                          <span className="mt-1 block h-10 w-16 overflow-hidden border border-border bg-muted">
                            { }
                            <img src={cat.heroImage} alt={cat.name} className="h-full w-full object-cover" loading="lazy" />
                          </span>
                        ) : null}
                      </TableCell>
                      <TableCell className="max-w-[16rem] truncate text-xs text-muted-foreground">
                        {loc(cat.tagline, cat.taglineBn) || '—'}
                      </TableCell>
                      <TableCell className="text-xs">{cat.order}</TableCell>
                      <TableCell>
                        <Switch checked={cat.isPublished} onCheckedChange={(v) => void togglePublished(cat, v)} aria-label={lang === 'bn' ? L.published.bn : L.published.en} />
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" className="rounded-none" aria-label={a(A.edit)} onClick={() => setEditing(cat)}>
                          <PencilLine className="h-4 w-4" aria-hidden />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </TableWrap>
        )}
      </SectionCard>

      {editing ? (
        <CategoryDialog
          category={editing}
          onClose={() => setEditing(null)}
          onSaved={(cat) => {
            setRows((prev) => prev.map((r) => (r.id === cat.id ? cat : r)))
            setEditing(null)
          }}
        />
      ) : null}
    </div>
  )
}

function CategoryDialog({
  category,
  onClose,
  onSaved,
}: {
  category: EventCategory
  onClose: () => void
  onSaved: (cat: EventCategory) => void
}) {
  const a = useA()
  const lang = useStore((s) => s.lang)
  const [form, setForm] = useState({
    name: category.name || '',
    nameBn: category.nameBn || '',
    tagline: category.tagline || '',
    taglineBn: category.taglineBn || '',
    description: category.description || '',
    descriptionBn: category.descriptionBn || '',
    longDescription: category.longDescription || '',
    longDescriptionBn: category.longDescriptionBn || '',
    heroImage: category.heroImage || '',
    gallery: toArray(category.gallery),
    order: String(category.order ?? 0),
    isPublished: category.isPublished,
  })
  const [busy, setBusy] = useState(false)
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }))

  const submit = async () => {
    if (!form.name.trim()) return
    setBusy(true)
    const body = {
      name: form.name.trim(),
      nameBn: form.nameBn.trim() || undefined,
      tagline: form.tagline.trim() || undefined,
      taglineBn: form.taglineBn.trim() || undefined,
      description: form.description.trim() || undefined,
      descriptionBn: form.descriptionBn.trim() || undefined,
      longDescription: form.longDescription.trim() || undefined,
      longDescriptionBn: form.longDescriptionBn.trim() || undefined,
      heroImage: form.heroImage.trim() || undefined,
      gallery: form.gallery,
      order: parseNum(form.order) ?? 0,
      isPublished: form.isPublished,
    }
    try {
      await api(`/api/admin/categories/${category.id}`, { method: 'PATCH', body })
      toast.success(a(A.toastSaved))
      onSaved({ ...category, ...(body as Partial<EventCategory>) })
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
            {lang === 'bn' ? L.editCategory.bn : L.editCategory.en} — {category.key}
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
          <Field label={lang === 'bn' ? L.tagline.bn : L.tagline.en}>
            <Input value={form.tagline} onChange={(e) => set({ tagline: e.target.value })} className="h-9 rounded-none text-sm" />
          </Field>
          <Field label={lang === 'bn' ? L.taglineBn.bn : L.taglineBn.en}>
            <Input value={form.taglineBn} onChange={(e) => set({ taglineBn: e.target.value })} className="h-9 rounded-none text-sm" />
          </Field>
          <Field label={a(A.description)} className="md:col-span-2">
            <Textarea value={form.description} onChange={(e) => set({ description: e.target.value })} rows={3} className="rounded-none text-sm" />
          </Field>
          <Field label={lang === 'bn' ? L.descBn.bn : L.descBn.en} className="md:col-span-2">
            <Textarea value={form.descriptionBn} onChange={(e) => set({ descriptionBn: e.target.value })} rows={2} className="rounded-none text-sm" />
          </Field>
          <Field label={lang === 'bn' ? L.longDescription.bn : L.longDescription.en} className="md:col-span-2">
            <Textarea value={form.longDescription} onChange={(e) => set({ longDescription: e.target.value })} rows={5} className="rounded-none text-sm" />
          </Field>
          <Field label={lang === 'bn' ? L.longDescriptionBn.bn : L.longDescriptionBn.en} className="md:col-span-2">
            <Textarea value={form.longDescriptionBn} onChange={(e) => set({ longDescriptionBn: e.target.value })} rows={5} className="rounded-none text-sm" />
          </Field>
          <Field label="Hero Image" className="md:col-span-2">
            <ImageField value={form.heroImage} onChange={(url) => set({ heroImage: url })} placeholder="https://…" />
          </Field>
          <Field label={lang === 'bn' ? L.gallery.bn : L.gallery.en} className="md:col-span-2">
            <ImageUrlListEditor value={form.gallery} onChange={(urls) => set({ gallery: urls })} />
          </Field>
          <Field label={a(A.order)}>
            <Input type="number" min="0" value={form.order} onChange={(e) => set({ order: e.target.value })} className="h-9 rounded-none text-sm" />
          </Field>
          <div className="flex items-center gap-3 sm:mt-6">
            <Switch checked={form.isPublished} onCheckedChange={(v) => set({ isPublished: v })} id="cat-published" aria-label={lang === 'bn' ? L.published.bn : L.published.en} />
            <label htmlFor="cat-published" className="text-sm text-muted-foreground">{lang === 'bn' ? L.published.bn : L.published.en}</label>
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" className="rounded-none text-xs" onClick={onClose}>
            {a(A.cancel)}
          </Button>
          <Button className="rounded-none text-xs" disabled={busy} onClick={() => void submit()}>
            {busy ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" aria-hidden /> : null}
            {a(A.saveChanges)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
