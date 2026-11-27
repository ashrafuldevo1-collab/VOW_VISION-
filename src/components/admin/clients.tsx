'use client'

// ============================================================
// VOW & VISION — Admin Clients module
// ============================================================

import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { useStore } from '@/lib/store'
import { fmtDate } from '@/lib/i18n'
import { api } from '@/lib/client-api'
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
import { EmptyState } from '@/components/brand/lux'
import { Copy, Loader2, PencilLine, Plus, Search, Users } from 'lucide-react'
import type { Client } from './admin-types'
import {
  AdminError,
  AdminLoading,
  Field,
  ModuleHeader,
  SectionCard,
  TableWrap,
  copyText,
  errMessage,
} from './admin-shared'
import { A, lp, useA } from './admin-labels'

const L = {
  lead: lp('Private client accounts for the planning workspace.', 'পরিকল্পনা ওয়ার্কস্পেসের জন্য ব্যক্তিগত ক্লায়েন্ট অ্যাকাউন্ট।'),
  search: lp('Search clients…', 'ক্লায়েন্ট খুঁজুন…'),
  accessCode: lp('Access Code', 'অ্যাক্সেস কোড'),
  events: lp('Events', 'ইভেন্ট'),
  createClient: lp('Create Client', 'ক্লায়েন্ট তৈরি করুন'),
  createLead: lp('A secure access code will be generated automatically.', 'স্বয়ংক্রিয়ভাবে একটি নিরাপদ অ্যাক্সেস কোড তৈরি হবে।'),
  clientNotes: lp('Internal Notes', 'অভ্যন্তরীণ নোট'),
  codeReady: lp('Share this access code with the client', 'এই অ্যাক্সেস কোডটি ক্লায়েন্টের সাথে শেয়ার করুন'),
  copied: lp('Access code copied', 'অ্যাক্সেস কোড কপি হয়েছে'),
  emptyTitle: lp('No clients yet', 'এখনো কোনো ক্লায়েন্ট নেই'),
  emptyBody: lp('Clients created here can access the planning workspace.', 'এখানে তৈরি করা ক্লায়েন্টরা পরিকল্পনা ওয়ার্কস্পেসে প্রবেশ করতে পারবে।'),
}

export function ClientsModule() {
  const a = useA()
  const lang = useStore((s) => s.lang)
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [search, setSearch] = useState('')
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<Client | null>(null)

  useEffect(() => {
    let live = true
    setLoading(true)
    setError('')
    api<{ clients: Client[] }>('/api/admin/clients')
      .then((res) => {
        if (live) setClients(res.clients || [])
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
    if (!q) return clients
    return clients.filter(
      (c) => c.name.toLowerCase().includes(q) || (c.email || '').toLowerCase().includes(q) || c.accessCode.toLowerCase().includes(q)
    )
  }, [clients, search])

  const copyCode = async (code: string) => {
    const ok = await copyText(code)
    if (ok) toast.success(lang === 'bn' ? L.copied.bn : L.copied.en)
    else toast.error(a(A.toastError))
  }

  const reload = () => setReloadKey((k) => k + 1)

  return (
    <div>
      <ModuleHeader
        title={a(A.clients)}
        lead={lang === 'bn' ? L.lead.bn : L.lead.en}
        actions={
          <Button className="rounded-none text-xs" onClick={() => setCreating(true)}>
            <Plus className="mr-1.5 h-3.5 w-3.5" aria-hidden />
            {lang === 'bn' ? L.createClient.bn : L.createClient.en}
          </Button>
        }
      />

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
            icon={<Users className="h-8 w-8" />}
            title={lang === 'bn' ? L.emptyTitle.bn : L.emptyTitle.en}
            body={lang === 'bn' ? L.emptyBody.bn : L.emptyBody.en}
          />
        ) : (
          <TableWrap>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{a(A.name)}</TableHead>
                  <TableHead>{a(A.email)}</TableHead>
                  <TableHead>{a(A.phone)}</TableHead>
                  <TableHead>{lang === 'bn' ? L.events.bn : L.events.en}</TableHead>
                  <TableHead>{lang === 'bn' ? L.accessCode.bn : L.accessCode.en}</TableHead>
                  <TableHead className="text-right">{a(A.actions)}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell>
                      <p className="font-medium text-foreground">{c.name}</p>
                      <p className="text-[0.68rem] text-muted-foreground">{fmtDate(c.createdAt, lang)}</p>
                    </TableCell>
                    <TableCell className="text-xs">{c.email || '—'}</TableCell>
                    <TableCell className="text-xs">{c.phone || '—'}</TableCell>
                    <TableCell className="text-center text-xs">{c.eventsCount ?? 0}</TableCell>
                    <TableCell>
                      <button
                        type="button"
                        onClick={() => void copyCode(c.accessCode)}
                        className="inline-flex items-center gap-2 border border-gold/40 bg-gold-soft/40 px-2.5 py-1 font-mono text-xs tracking-widest text-gold-deep transition-colors hover:bg-gold hover:text-primary-foreground dark:bg-gold/10 dark:text-gold-bright"
                        title={lang === 'bn' ? L.accessCode.bn : L.accessCode.en}
                      >
                        {c.accessCode}
                        <Copy className="h-3 w-3" aria-hidden />
                      </button>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" className="rounded-none" aria-label={a(A.edit)} onClick={() => setEditing(c)}>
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

      {creating ? (
        <CreateClientDialog
          onClose={() => setCreating(false)}
          onCreated={(c) => {
            setClients((prev) => [c, ...prev])
          }}
        />
      ) : null}
      {editing ? (
        <EditClientDialog
          client={editing}
          onClose={() => setEditing(null)}
          onSaved={(c) => {
            setClients((prev) => prev.map((x) => (x.id === c.id ? c : x)))
            setEditing(null)
          }}
        />
      ) : null}
    </div>
  )
}

function CreateClientDialog({ onClose, onCreated }: { onClose: () => void; onCreated: (c: Client) => void }) {
  const a = useA()
  const lang = useStore((s) => s.lang)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [busy, setBusy] = useState(false)
  const [created, setCreated] = useState<Client | null>(null)

  const submit = async () => {
    if (!name.trim()) return
    setBusy(true)
    try {
      const res = await api<{ client: Client }>('/api/admin/clients', {
        method: 'POST',
        body: { name: name.trim(), email: email.trim() || undefined, phone: phone.trim() || undefined },
      })
      toast.success(a(A.toastCreated))
      onCreated(res.client)
      setCreated(res.client)
    } catch (e) {
      toast.error(errMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const copyCode = async (code: string) => {
    const ok = await copyText(code)
    if (ok) toast.success(lang === 'bn' ? L.copied.bn : L.copied.en)
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="rounded-none sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display">{lang === 'bn' ? L.createClient.bn : L.createClient.en}</DialogTitle>
          <DialogDescription>{lang === 'bn' ? L.createLead.bn : L.createLead.en}</DialogDescription>
        </DialogHeader>

        {created ? (
          <div className="space-y-5 text-center">
            <div className="hairline mx-auto w-16" aria-hidden />
            <p className="text-[0.68rem] uppercase tracking-[0.18em] text-muted-foreground">
              {lang === 'bn' ? L.accessCode.bn : L.accessCode.en}
            </p>
            <button
              type="button"
              onClick={() => void copyCode(created.accessCode)}
              className="inline-flex items-center gap-3 border border-gold/50 bg-gold-soft/40 px-6 py-3 font-mono text-lg tracking-[0.3em] text-gold-deep transition-colors hover:bg-gold hover:text-primary-foreground dark:bg-gold/10 dark:text-gold-bright"
            >
              {created.accessCode}
              <Copy className="h-4 w-4" aria-hidden />
            </button>
            <p className="text-xs font-light text-muted-foreground">{lang === 'bn' ? L.codeReady.bn : L.codeReady.en}</p>
            <DialogFooter className="justify-center">
              <Button className="rounded-none text-xs" onClick={onClose}>
                {a(A.close)}
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              <Field label={a(A.name)} required>
                <Input value={name} onChange={(e) => setName(e.target.value)} className="h-9 rounded-none text-sm" />
              </Field>
              <Field label={a(A.email)}>
                <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-9 rounded-none text-sm" />
              </Field>
              <Field label={a(A.phone)}>
                <Input value={phone} onChange={(e) => setPhone(e.target.value)} className="h-9 rounded-none text-sm" />
              </Field>
            </div>
            <DialogFooter>
              <Button variant="ghost" className="rounded-none text-xs" onClick={onClose}>
                {a(A.cancel)}
              </Button>
              <Button className="rounded-none text-xs" disabled={busy || !name.trim()} onClick={() => void submit()}>
                {busy ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" aria-hidden /> : null}
                {a(A.create)}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

function EditClientDialog({
  client,
  onClose,
  onSaved,
}: {
  client: Client
  onClose: () => void
  onSaved: (c: Client) => void
}) {
  const a = useA()
  const lang = useStore((s) => s.lang)
  const [form, setForm] = useState({
    name: client.name,
    email: client.email || '',
    phone: client.phone || '',
    notes: client.notes || '',
  })
  const [busy, setBusy] = useState(false)

  const submit = async () => {
    setBusy(true)
    try {
      const res = await api<{ client: Client }>(`/api/admin/clients/${client.id}`, {
        method: 'PATCH',
        body: {
          name: form.name.trim(),
          email: form.email.trim() || undefined,
          phone: form.phone.trim() || undefined,
          notes: form.notes.trim() || undefined,
        },
      })
      toast.success(a(A.toastSaved))
      onSaved(res.client)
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
          <DialogTitle className="font-display">{client.name}</DialogTitle>
          <DialogDescription>
            {lang === 'bn' ? L.accessCode.bn : L.accessCode.en}: <span className="font-mono">{client.accessCode}</span>
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <Field label={a(A.name)} required>
            <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="h-9 rounded-none text-sm" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={a(A.email)}>
              <Input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} className="h-9 rounded-none text-sm" />
            </Field>
            <Field label={a(A.phone)}>
              <Input value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} className="h-9 rounded-none text-sm" />
            </Field>
          </div>
          <Field label={lang === 'bn' ? L.clientNotes.bn : L.clientNotes.en}>
            <Textarea value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} rows={3} className="rounded-none text-sm" />
          </Field>
        </div>
        <DialogFooter>
          <Button variant="ghost" className="rounded-none text-xs" onClick={onClose}>
            {a(A.cancel)}
          </Button>
          <Button className="rounded-none text-xs" disabled={busy || !form.name.trim()} onClick={() => void submit()}>
            {busy ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" aria-hidden /> : null}
            {a(A.save)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
