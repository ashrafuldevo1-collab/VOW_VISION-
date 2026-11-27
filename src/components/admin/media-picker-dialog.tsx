'use client'

// ============================================================
// VOW & VISION — Reusable Media Library picker + media helpers
// Used by every image field across the admin dashboard.
// ============================================================

import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { api } from '@/lib/client-api'
import { cn } from '@/lib/utils'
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
import { LuxLoader } from '@/components/brand/lux'
import { Link2, Upload } from 'lucide-react'
import type { MediaAsset } from './admin-types'

const MAX_UPLOAD_BYTES = 2.5 * 1024 * 1024 // server limit: 2.5MB data URLs

// ---------- media helpers (shared) ----------

export async function fetchMediaAssets(folder?: string): Promise<MediaAsset[]> {
  const qs = folder && folder !== 'ALL' ? `?folder=${encodeURIComponent(folder)}` : ''
  const res = await api<{ assets: MediaAsset[] }>(`/api/admin/media${qs}`)
  return res.assets || []
}

export async function createMediaByUrl(name: string, url: string, folder?: string): Promise<MediaAsset> {
  const res = await api<{ asset: MediaAsset }>('/api/admin/media', {
    method: 'POST',
    body: { name, url, folder: folder && folder !== 'ALL' ? folder : 'general' },
  })
  return res.asset
}

export async function uploadMediaDataUrl(name: string, dataUrl: string, folder?: string): Promise<MediaAsset> {
  const res = await api<{ asset: MediaAsset }>('/api/admin/media', {
    method: 'POST',
    body: { name, dataUrl, folder: folder && folder !== 'ALL' ? folder : 'general' },
  })
  return res.asset
}

// ---------- picker dialog ----------

export function MediaPickerDialog({
  open,
  onOpenChange,
  onSelect,
  folder,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSelect: (url: string) => void
  folder?: string
}) {
  const [assets, setAssets] = useState<MediaAsset[]>([])
  const [folders, setFolders] = useState<string[]>([])
  const [activeFolder, setActiveFolder] = useState<string>(folder || 'ALL')
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [urlDraft, setUrlDraft] = useState({ name: '', url: '' })
  const [showAddUrl, setShowAddUrl] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const load = useCallback(async (f: string) => {
    setLoading(true)
    try {
      const list = await fetchMediaAssets(f)
      setAssets(list)
      const unique = Array.from(new Set(['general', ...list.map((x) => x.folder || 'general')]))
      setFolders(unique)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to load media')
      setAssets([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (open) void load(activeFolder)
     
  }, [open, activeFolder])

  const handleFile = async (file: File) => {
    if (file.size > MAX_UPLOAD_BYTES) {
      toast.error('File exceeds the 2.5MB limit. Choose a smaller image or add by URL.')
      return
    }
    setUploading(true)
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(String(reader.result))
        reader.onerror = () => reject(new Error('Could not read the file'))
        reader.readAsDataURL(file)
      })
      await uploadMediaDataUrl(file.name, dataUrl, activeFolder)
      toast.success('Image uploaded')
      await load(activeFolder)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Upload failed')
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const addByUrl = async () => {
    if (!urlDraft.url.trim()) return
    setUploading(true)
    try {
      await createMediaByUrl(urlDraft.name.trim() || 'Image', urlDraft.url.trim(), activeFolder)
      toast.success('Image added to library')
      setUrlDraft({ name: '', url: '' })
      setShowAddUrl(false)
      await load(activeFolder)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not add image')
    } finally {
      setUploading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[85vh] flex-col rounded-none sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display">Media Library</DialogTitle>
          <DialogDescription>Select an image, upload a file, or add one by URL.</DialogDescription>
        </DialogHeader>

        <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
          <Select value={activeFolder} onValueChange={setActiveFolder}>
            <SelectTrigger className="h-8 w-44 rounded-none text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL" className="text-xs">All folders</SelectItem>
              {folders.map((f) => (
                <SelectItem key={f} value={f} className="text-xs">{f}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) void handleFile(f)
            }}
          />
          <Button type="button" variant="outline" size="sm" className="rounded-none text-xs" disabled={uploading} onClick={() => fileRef.current?.click()}>
            <Upload className="mr-1.5 h-3.5 w-3.5" />
            {uploading ? 'Uploading…' : 'Upload'}
          </Button>
          <Button type="button" variant="ghost" size="sm" className="rounded-none text-xs" onClick={() => setShowAddUrl((v) => !v)}>
            <Link2 className="mr-1.5 h-3.5 w-3.5" />
            Add by URL
          </Button>
        </div>

        {showAddUrl ? (
          <div className="grid gap-2 border-b border-border pb-3 sm:grid-cols-[1fr_2fr_auto]">
            <Input value={urlDraft.name} onChange={(e) => setUrlDraft((d) => ({ ...d, name: e.target.value }))} placeholder="Name" className="h-8 rounded-none text-xs" />
            <Input value={urlDraft.url} onChange={(e) => setUrlDraft((d) => ({ ...d, url: e.target.value }))} placeholder="https://… image URL" className="h-8 rounded-none text-xs" />
            <Button type="button" size="sm" className="rounded-none text-xs" disabled={uploading} onClick={() => void addByUrl()}>Save</Button>
          </div>
        ) : null}

        <div className="lux-scroll min-h-0 flex-1 overflow-y-auto py-3">
          {loading ? (
            <LuxLoader className="py-10" />
          ) : assets.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">No media assets in this folder yet.</p>
          ) : (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
              {assets.map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => onSelect(asset.url)}
                  className={cn(
                    'group flex flex-col gap-1 border border-border bg-card p-1 text-left transition-colors hover:border-gold'
                  )}
                  title={asset.name}
                >
                  <span className="block aspect-square w-full overflow-hidden bg-muted">
                    { }
                    <img src={asset.url} alt={asset.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  </span>
                  <span className="truncate px-0.5 text-[0.62rem] text-muted-foreground">{asset.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button type="button" variant="ghost" className="rounded-none text-xs" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
