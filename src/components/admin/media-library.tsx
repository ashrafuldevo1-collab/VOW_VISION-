'use client'

// ============================================================
// VOW & VISION — Admin Media Library module
// ============================================================

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import { useStore } from '@/lib/store'
import { fmtDate } from '@/lib/i18n'
import { api } from '@/lib/client-api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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
import { EmptyState, StatusBadge } from '@/components/brand/lux'
import { Copy, FolderOpen, Images, Loader2, Trash2, Upload } from 'lucide-react'
import type { MediaAsset } from './admin-types'
import { uploadMediaDataUrl } from './media-picker-dialog'
import {
  AdminError,
  AdminLoading,
  DeleteConfirm,
  Field,
  ModuleHeader,
  SectionCard,
  copyText,
  createMediaByUrl,
  errMessage,
  fetchMediaAssets,
} from './admin-shared'
import { A, lp, useA } from './admin-labels'

const L = {
  lead: lp('Central library of images used across the platform.', 'প্ল্যাটফর্মজুড়ে ব্যবহৃত ইমেজের কেন্দ্রীয় লাইব্রেরি।'),
  upload: lp('Upload Image', 'ইমেজ আপলোড'),
  addUrl: lp('Add by URL', 'URL দিয়ে যোগ করুন'),
  assetName: lp('Asset name', 'অ্যাসেটের নাম'),
  imageUrl: lp('Image URL', 'ইমেজ URL'),
  folder: lp('Folder', 'ফোল্ডার'),
  allFolders: lp('All folders', 'সব ফোল্ডার'),
  sizeLimit: lp('Maximum 2.5MB per image.', 'প্রতি ইমেজ সর্বোচ্চ ২.৫MB।'),
  copyUrl: lp('Copy URL', 'URL কপি করুন'),
  urlCopied: lp('URL copied to clipboard', 'URL ক্লিপবোর্ডে কপি হয়েছে'),
  uploaded: lp('Uploaded', 'আপলোড হয়েছে'),
  source: lp('Source', 'উৎস'),
  emptyTitle: lp('No media assets yet', 'এখনো কোনো মিডিয়া অ্যাসেট নেই'),
  emptyBody: lp('Upload images or add them by URL to build the library.', 'লাইব্রেরি গঠন করতে ইমেজ আপলোড করুন বা URL দিয়ে যোগ করুন।'),
}

const MAX_UPLOAD_BYTES = 2.5 * 1024 * 1024

export function MediaLibraryModule() {
  const a = useA()
  const lang = useStore((s) => s.lang)
  const [assets, setAssets] = useState<MediaAsset[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [folder, setFolder] = useState('ALL')
  const [busy, setBusy] = useState(false)
  const [urlOpen, setUrlOpen] = useState(false)
  const [preview, setPreview] = useState<MediaAsset | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const load = useCallback(async (f: string) => {
    setLoading(true)
    setError('')
    try {
      const list = await fetchMediaAssets(f)
      setAssets(list)
    } catch (e) {
      setError(errMessage(e))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load(folder)
  }, [folder, load])

  const folders = useMemo(() => {
    const set = new Set<string>(['general'])
    assets.forEach((x) => set.add(x.folder || 'general'))
    return Array.from(set).sort()
  }, [assets])

  const grouped = useMemo(() => {
    const map = new Map<string, MediaAsset[]>()
    for (const asset of assets) {
      const f = asset.folder || 'general'
      const list = map.get(f) || []
      list.push(asset)
      map.set(f, list)
    }
    return Array.from(map.entries()).sort(([x], [y]) => x.localeCompare(y))
  }, [assets])

  const uploadFile = async (file: File) => {
    if (file.size > MAX_UPLOAD_BYTES) {
      toast.error(lang === 'bn' ? L.sizeLimit.bn : L.sizeLimit.en)
      return
    }
    setBusy(true)
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(String(reader.result))
        reader.onerror = () => reject(new Error('Could not read the file'))
        reader.readAsDataURL(file)
      })
      await uploadMediaDataUrl(file.name, dataUrl, folder === 'ALL' ? 'general' : folder)
      toast.success(a(A.toastCreated))
      if (fileRef.current) fileRef.current.value = ''
      await load(folder)
    } catch (e) {
      toast.error(errMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const copyUrl = async (url: string) => {
    const ok = await copyText(url)
    if (ok) toast.success(lang === 'bn' ? L.urlCopied.bn : L.urlCopied.en)
  }

  const deleteAsset = async (id: string) => {
    try {
      await api(`/api/admin/media/${id}`, { method: 'DELETE' })
      setAssets((prev) => prev.filter((x) => x.id !== id))
      setPreview(null)
      toast.success(a(A.toastDeleted))
    } catch (e) {
      toast.error(errMessage(e))
    }
  }

  return (
    <div>
      <ModuleHeader
        title={a(A.media)}
        lead={lang === 'bn' ? L.lead.bn : L.lead.en}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) void uploadFile(f)
              }}
            />
            <Button variant="outline" className="rounded-none text-xs" disabled={busy} onClick={() => fileRef.current?.click()}>
              {busy ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" aria-hidden /> : <Upload className="mr-1.5 h-3.5 w-3.5" aria-hidden />}
              {lang === 'bn' ? L.upload.bn : L.upload.en}
            </Button>
            <Button className="rounded-none text-xs" onClick={() => setUrlOpen(true)}>
              <FolderOpen className="mr-1.5 h-3.5 w-3.5" aria-hidden />
              {lang === 'bn' ? L.addUrl.bn : L.addUrl.en}
            </Button>
          </div>
        }
      />

      <div className="mb-5">
        <label className="mb-1.5 block text-[0.7rem] font-medium uppercase tracking-[0.14em] text-foreground/70">
          {lang === 'bn' ? L.folder.bn : L.folder.en}
        </label>
        <Select value={folder} onValueChange={setFolder}>
          <SelectTrigger className="h-9 w-56 rounded-none text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL" className="text-sm">{lang === 'bn' ? L.allFolders.bn : L.allFolders.en}</SelectItem>
            {folders.map((f) => (
              <SelectItem key={f} value={f} className="text-sm">{f}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="mt-1.5 text-[0.68rem] text-muted-foreground">{lang === 'bn' ? L.sizeLimit.bn : L.sizeLimit.en}</p>
      </div>

      {loading ? (
        <AdminLoading label={a(A.loadingShort)} />
      ) : error ? (
        <AdminError message={error} onRetry={() => void load(folder)} />
      ) : assets.length === 0 ? (
        <EmptyState
          icon={<Images className="h-8 w-8" />}
          title={lang === 'bn' ? L.emptyTitle.bn : L.emptyTitle.en}
          body={lang === 'bn' ? L.emptyBody.bn : L.emptyBody.en}
        />
      ) : (
        <div className="space-y-6">
          {grouped.map(([group, list]) => (
            <SectionCard key={group} title={group} lead={`${list.length}`}>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
                {list.map((asset) => (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => setPreview(asset)}
                    className="group border border-border bg-card p-1.5 text-left transition-colors hover:border-gold"
                    title={asset.name}
                  >
                    <span className="block aspect-square w-full overflow-hidden bg-muted">
                      { }
                      <img src={asset.url} alt={asset.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
                    </span>
                    <span className="mt-1.5 block truncate px-0.5 text-[0.68rem] text-foreground">{asset.name}</span>
                    <span className="block px-0.5 text-[0.62rem] text-muted-foreground">
                      {asset.sizeBytes ? `${Math.round(asset.sizeBytes / 1024)} KB` : '—'}
                    </span>
                  </button>
                ))}
              </div>
            </SectionCard>
          ))}
        </div>
      )}

      {/* Add by URL */}
      {urlOpen ? (
        <AddByUrlDialog
          folder={folder === 'ALL' ? 'general' : folder}
          onClose={() => setUrlOpen(false)}
          onCreated={() => {
            setUrlOpen(false)
            void load(folder)
          }}
          lang={lang}
        />
      ) : null}

      {/* Preview */}
      {preview ? (
        <Dialog open onOpenChange={(open) => !open && setPreview(null)}>
          <DialogContent className="rounded-none sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="font-display truncate">{preview.name}</DialogTitle>
              <DialogDescription className="flex flex-wrap items-center gap-2">
                <StatusBadge label={preview.source} tone="gold" />
                <span>{preview.folder}</span>
                <span aria-hidden>·</span>
                <span>{fmtDate(preview.uploadedAt, lang, true)}</span>
              </DialogDescription>
            </DialogHeader>
            <div className="overflow-hidden border border-border bg-muted">
              { }
              <img src={preview.url} alt={preview.name} className="max-h-80 w-full object-contain" />
            </div>
            <p className="break-all text-[0.7rem] text-muted-foreground">{preview.url}</p>
            <DialogFooter className="sm:justify-between">
              <Button variant="outline" className="rounded-none text-xs" onClick={() => void copyUrl(preview.url)}>
                <Copy className="mr-1.5 h-3.5 w-3.5" aria-hidden />
                {lang === 'bn' ? L.copyUrl.bn : L.copyUrl.en}
              </Button>
              <DeleteConfirm onConfirm={() => void deleteAsset(preview.id)} title={preview.name} size="sm" />
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ) : null}
    </div>
  )
}

function AddByUrlDialog({
  folder,
  onClose,
  onCreated,
  lang,
}: {
  folder: string
  onClose: () => void
  onCreated: () => void
  lang: 'en' | 'bn'
}) {
  const a = useA()
  const [name, setName] = useState('')
  const [url, setUrl] = useState('')
  const [targetFolder, setTargetFolder] = useState(folder)
  const [busy, setBusy] = useState(false)

  const submit = async () => {
    if (!url.trim()) return
    setBusy(true)
    try {
      await createMediaByUrl(name.trim() || 'Image', url.trim(), targetFolder)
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
      <DialogContent className="rounded-none sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display">{lang === 'bn' ? L.addUrl.bn : L.addUrl.en}</DialogTitle>
          <DialogDescription>{lang === 'bn' ? L.lead.bn : L.lead.en}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <Field label={lang === 'bn' ? L.assetName.bn : L.assetName.en}>
            <Input value={name} onChange={(e) => setName(e.target.value)} className="h-9 rounded-none text-sm" />
          </Field>
          <Field label={lang === 'bn' ? L.imageUrl.bn : L.imageUrl.en} required>
            <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…" className="h-9 rounded-none text-sm" />
          </Field>
          <Field label={lang === 'bn' ? L.folder.bn : L.folder.en}>
            <Input value={targetFolder} onChange={(e) => setTargetFolder(e.target.value)} className="h-9 rounded-none text-sm" />
          </Field>
        </div>
        <DialogFooter>
          <Button variant="ghost" className="rounded-none text-xs" onClick={onClose}>
            {a(A.cancel)}
          </Button>
          <Button className="rounded-none text-xs" disabled={busy || !url.trim()} onClick={() => void submit()}>
            {busy ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" aria-hidden /> : null}
            {a(A.save)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
