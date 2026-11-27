'use client'

// ============================================================
// VOW & VISION — Admin Budgets module
// Per-event budget editor with hand-rolled SVG donut chart.
// ============================================================

import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { useStore } from '@/lib/store'
import { fmtDate, fmtMoney } from '@/lib/i18n'
import { api } from '@/lib/client-api'
import {
  BUDGET_CATEGORIES,
  BUDGET_CATEGORY_LABELS,
  BUDGET_ITEM_STATUSES,
  BUDGET_ITEM_STATUS_LABELS,
  PAYMENT_METHODS,
  PAYMENT_METHOD_LABELS,
} from '@/lib/constants'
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { EmptyState, StatusBadge } from '@/components/brand/lux'
import { Loader2, PencilLine, Plus, Trash2, Wallet } from 'lucide-react'
import type { BudgetData, BudgetItem, EventListItem } from './admin-types'
import {
  AdminError,
  AdminLoading,
  DeleteConfirm,
  EnumSelect,
  Field,
  ModuleHeader,
  SectionCard,
  TableWrap,
  errMessage,
  parseNum,
} from './admin-shared'
import { A, lp, statusInfo, useA } from './admin-labels'

const L = {
  lead: lp('Financial planning per event — estimates, spend and payments.', 'প্রতি ইভেন্টের আর্থিক পরিকল্পনা — আনুমানিক খরচ, ব্যয় ও পেমেন্ট।'),
  pickEvent: lp('Select an event to manage its budget.', 'বাজেট পরিচালনার জন্য একটি ইভেন্ট নির্বাচন করুন।'),
  noBudgetTitle: lp('No budget yet', 'এখনো কোনো বাজেট নেই'),
  noBudgetBody: lp('Create a budget with an estimated total to begin tracking spend.', 'ব্যয় ট্র্যাক করা শুরু করতে একটি আনুমানিক মোট মূল্যসহ বাজেট তৈরি করুন।'),
  createBudget: lp('Create Budget', 'বাজেট তৈরি করুন'),
  estimatedTotal: lp('Estimated Total', 'আনুমানিক মোট'),
  actual: lp('Actual', 'প্রকৃত'),
  paid: lp('Paid', 'পরিশোধিত'),
  remaining: lp('Remaining', 'অবশিষ্ট'),
  byCategory: lp('Spend by Category', 'বিভাগ অনুযায়ী ব্যয়'),
  items: lp('Budget Items', 'বাজেট আইটেমসমূহ'),
  payments: lp('Payments', 'পেমেন্টসমূহ'),
  estimatedCol: lp('Estimated', 'আনুমানিক'),
  addItem: lp('Add Item', 'আইটেম যোগ করুন'),
  editItem: lp('Edit Item', 'আইটেম সম্পাদনা'),
  itemDesc: lp('Description', 'বর্ণনা'),
  actualAmount: lp('Actual Amount', 'প্রকৃত পরিমাণ'),
  optional: lp('optional', 'ঐচ্ছিক'),
  addPayment: lp('Record Payment', 'পেমেন্ট রেকর্ড করুন'),
  method: lp('Method', 'মাধ্যম'),
  reference: lp('Reference', 'রেফারেন্স'),
  note: lp('Note', 'নোট'),
  saveTotal: lp('Update Total', 'মোট আপডেট করুন'),
}

const DONUT_COLORS = ['#a17e35', '#c6a15b', '#dfc08a', '#b98d72', '#8c6f46', '#e3cdbc', '#d8b56a', '#efe3cb']

export function BudgetsModule() {
  const a = useA()
  const lang = useStore((s) => s.lang)
  const [events, setEvents] = useState<EventListItem[]>([])
  const [eventId, setEventId] = useState('')
  const [budget, setBudget] = useState<BudgetData | null>(null)
  const [loadingEvents, setLoadingEvents] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [newTotal, setNewTotal] = useState('')
  const [itemDialog, setItemDialog] = useState<{ open: boolean; item: BudgetItem | null }>({ open: false, item: null })

  useEffect(() => {
    let live = true
    api<{ events: EventListItem[] }>('/api/admin/events')
      .then((res) => {
        if (!live) return
        setEvents(res.events || [])
        const first = (res.events || [])[0]
        if (first) setEventId((cur) => cur || first.id)
      })
      .catch((e) => {
        if (live) setError(errMessage(e))
      })
      .finally(() => {
        if (live) setLoadingEvents(false)
      })
    return () => {
      live = false
    }
  }, [])

  const loadBudget = useCallback(async (id: string) => {
    if (!id) return
    setLoading(true)
    setError('')
    try {
      const res = await api<{ budget: BudgetData | null }>(`/api/admin/budgets?eventId=${encodeURIComponent(id)}`)
      setBudget(res.budget)
    } catch (e) {
      setError(errMessage(e))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadBudget(eventId)
  }, [eventId, loadBudget, reloadKey])

  const actual = useMemo(() => (budget ? budget.items.reduce((s, it) => s + (it.actualAmount ?? it.estimatedAmount), 0) : 0), [budget])
  const paid = useMemo(() => (budget ? budget.payments.reduce((s, p) => s + p.amount, 0) : 0), [budget])
  const remaining = budget ? budget.estimatedTotal - paid : 0

  const categorySpend = useMemo(() => {
    if (!budget) return []
    const m = new Map<string, number>()
    for (const it of budget.items) {
      m.set(it.category, (m.get(it.category) || 0) + (it.actualAmount ?? it.estimatedAmount))
    }
    return Array.from(m.entries())
      .map(([category, amount]) => ({ category, amount }))
      .filter((x) => x.amount > 0)
      .sort((x, y) => y.amount - x.amount)
  }, [budget])

  const createBudget = async () => {
    const total = parseNum(newTotal)
    if (!eventId || total == null) return
    try {
      const res = await api<{ budget: BudgetData }>('/api/admin/budgets', {
        method: 'POST',
        body: { eventId, estimatedTotal: total },
      })
      setBudget(res.budget)
      toast.success(a(A.toastCreated))
    } catch (e) {
      toast.error(errMessage(e))
    }
  }

  const saveTotal = async () => {
    if (!budget) return
    const total = parseNum(newTotal)
    if (total == null) return
    try {
      const res = await api<{ budget: BudgetData }>(`/api/admin/budgets/${budget.id}`, {
        method: 'PATCH',
        body: { estimatedTotal: total },
      })
      setBudget(res.budget)
      toast.success(a(A.toastSaved))
    } catch (e) {
      toast.error(errMessage(e))
    }
  }

  const removeItem = async (id: string) => {
    if (!budget) return
    try {
      await api(`/api/admin/budget-items/${id}`, { method: 'DELETE' })
      setBudget((prev) => (prev ? { ...prev, items: prev.items.filter((it) => it.id !== id) } : prev))
      toast.success(a(A.toastDeleted))
    } catch (e) {
      toast.error(errMessage(e))
    }
  }

  const removePayment = async (id: string) => {
    if (!budget) return
    try {
      await api(`/api/admin/payments/${id}`, { method: 'DELETE' })
      setBudget((prev) => (prev ? { ...prev, payments: prev.payments.filter((p) => p.id !== id) } : prev))
      toast.success(a(A.toastDeleted))
    } catch (e) {
      toast.error(errMessage(e))
    }
  }

  const upsertItem = (item: BudgetItem) => {
    setBudget((prev) =>
      prev
        ? {
            ...prev,
            items: prev.items.some((x) => x.id === item.id) ? prev.items.map((x) => (x.id === item.id ? item : x)) : [...prev.items, item],
          }
        : prev
    )
    setItemDialog({ open: false, item: null })
  }

  const reload = () => setReloadKey((k) => k + 1)

  return (
    <div>
      <ModuleHeader title={a(A.budgets)} lead={lang === 'bn' ? L.lead.bn : L.lead.en} />

      <div className="mb-5 max-w-md">
        <label className="mb-1.5 block text-[0.7rem] font-medium uppercase tracking-[0.14em] text-foreground/70">
          {lang === 'bn' ? 'ইভেন্ট নির্বাচন করুন' : 'Select Event'}
        </label>
        <Select value={eventId} onValueChange={setEventId}>
          <SelectTrigger className="h-9 w-full rounded-none text-sm" aria-label={a(A.selectEvent)}>
            <SelectValue placeholder={lang === 'bn' ? L.pickEvent.bn : L.pickEvent.en} />
          </SelectTrigger>
          <SelectContent>
            {events.map((ev) => (
              <SelectItem key={ev.id} value={ev.id} className="text-sm">
                {ev.title}
                {ev.eventDate ? ` — ${ev.eventDate.slice(0, 10)}` : ''}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loadingEvents ? (
        <AdminLoading label={a(A.loadingShort)} />
      ) : !eventId ? (
        <EmptyState icon={<Wallet className="h-8 w-8" />} title={lang === 'bn' ? L.pickEvent.bn : L.pickEvent.en} body={lang === 'bn' ? L.lead.bn : L.lead.en} />
      ) : loading ? (
        <AdminLoading label={a(A.loadingShort)} />
      ) : error ? (
        <AdminError message={error} onRetry={reload} />
      ) : !budget ? (
        <SectionCard title={lang === 'bn' ? L.noBudgetTitle.bn : L.noBudgetTitle.en}>
          <p className="mb-4 text-sm font-light text-muted-foreground">{lang === 'bn' ? L.noBudgetBody.bn : L.noBudgetBody.en}</p>
          <div className="flex max-w-sm items-end gap-2">
            <Field label={lang === 'bn' ? L.estimatedTotal.bn : L.estimatedTotal.en} className="flex-1">
              <Input type="number" min="0" value={newTotal} onChange={(e) => setNewTotal(e.target.value)} className="h-9 rounded-none text-sm" />
            </Field>
            <Button className="rounded-none text-xs" disabled={parseNum(newTotal) == null} onClick={() => void createBudget()}>
              <Plus className="mr-1.5 h-3.5 w-3.5" aria-hidden />
              {lang === 'bn' ? L.createBudget.bn : L.createBudget.en}
            </Button>
          </div>
        </SectionCard>
      ) : (
        <div className="space-y-5">
          {/* Summary cards */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <SummaryCard label={lang === 'bn' ? L.estimatedTotal.bn : L.estimatedTotal.en} value={fmtMoney(budget.estimatedTotal, lang)} />
            <SummaryCard label={lang === 'bn' ? L.actual.bn : L.actual.en} value={fmtMoney(actual, lang)} />
            <SummaryCard label={lang === 'bn' ? L.paid.bn : L.paid.en} value={fmtMoney(paid, lang)} />
            <SummaryCard label={lang === 'bn' ? L.remaining.bn : L.remaining.en} value={fmtMoney(remaining, lang)} tone={remaining < 0 ? 'red' : 'gold'} />
          </div>

          <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
            {/* Items */}
            <SectionCard
              title={lang === 'bn' ? L.items.bn : L.items.en}
              actions={
                <Button variant="outline" size="sm" className="rounded-none text-xs" onClick={() => setItemDialog({ open: true, item: null })}>
                  <Plus className="mr-1 h-3 w-3" aria-hidden />
                  {lang === 'bn' ? L.addItem.bn : L.addItem.en}
                </Button>
              }
              bodyClassName="p-0 md:p-0"
            >
              {budget.items.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">{a(A.emptyBody)}</p>
              ) : (
                <TableWrap>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{a(A.category)}</TableHead>
                        <TableHead>{lang === 'bn' ? L.itemDesc.bn : L.itemDesc.en}</TableHead>
                        <TableHead className="text-right">{lang === 'bn' ? L.estimatedCol.bn : L.estimatedCol.en}</TableHead>
                        <TableHead className="text-right">{lang === 'bn' ? L.actual.bn : L.actual.en}</TableHead>
                        <TableHead>{a(A.status)}</TableHead>
                        <TableHead className="text-right">{a(A.actions)}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {budget.items.map((it) => {
                        const si = statusInfo(BUDGET_ITEM_STATUS_LABELS, it.status, lang)
                        const bl = BUDGET_CATEGORY_LABELS[it.category]
                        return (
                          <TableRow key={it.id}>
                            <TableCell className="text-xs">{bl ? (lang === 'bn' ? bl.bn : bl.en) : it.category}</TableCell>
                            <TableCell className="max-w-[14rem] truncate text-sm">{it.description}</TableCell>
                            <TableCell className="whitespace-nowrap text-right text-xs">{fmtMoney(it.estimatedAmount, lang)}</TableCell>
                            <TableCell className="whitespace-nowrap text-right text-xs">{fmtMoney(it.actualAmount ?? it.estimatedAmount, lang)}</TableCell>
                            <TableCell><StatusBadge label={si.label} tone={si.tone} /></TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-0.5">
                                <Button variant="ghost" size="icon" className="rounded-none" aria-label={a(A.edit)} onClick={() => setItemDialog({ open: true, item: it })}>
                                  <PencilLine className="h-4 w-4" aria-hidden />
                                </Button>
                                <DeleteConfirm onConfirm={() => void removeItem(it.id)} title={it.description} />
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

            {/* Donut */}
            <SectionCard title={lang === 'bn' ? L.byCategory.bn : L.byCategory.en}>
              <SpendDonut data={categorySpend} total={actual} lang={lang} />
            </SectionCard>
          </div>

          {/* Estimated total editor */}
          <SectionCard title={lang === 'bn' ? L.estimatedTotal.bn : L.estimatedTotal.en} className="max-w-md">
            <div className="flex items-end gap-2">
              <Field label={lang === 'bn' ? L.estimatedTotal.bn : L.estimatedTotal.en} className="flex-1">
                <Input
                  type="number"
                  min="0"
                  defaultValue={budget.estimatedTotal}
                  key={budget.estimatedTotal}
                  onBlur={(e) => {
                    const n = parseNum(e.target.value)
                    if (n != null && n !== budget.estimatedTotal) {
                      setNewTotal(String(n))
                      void saveTotal()
                    }
                  }}
                  className="h-9 rounded-none text-sm"
                />
              </Field>
              <p className="pb-2 text-[0.66rem] uppercase tracking-wider text-muted-foreground">{lang === 'bn' ? L.saveTotal.bn : L.saveTotal.en}</p>
            </div>
          </SectionCard>

          {/* Payments */}
          <PaymentsPanel budget={budget} lang={lang} onReload={reload} onRemoved={removePayment} />
        </div>
      )}

      {itemDialog.open ? (
        <BudgetItemDialog
          budgetId={budget?.id || ''}
          item={itemDialog.item}
          onClose={() => setItemDialog({ open: false, item: null })}
          onSaved={upsertItem}
        />
      ) : null}
    </div>
  )
}

function SummaryCard({ label, value, tone = 'dark' }: { label: string; value: string; tone?: 'dark' | 'gold' | 'red' }) {
  return (
    <div className="border border-border bg-card px-4 py-3.5">
      <p className={`font-display text-2xl ${tone === 'gold' ? 'text-gold-deep dark:text-gold-bright' : tone === 'red' ? 'text-destructive' : 'text-foreground'}`}>
        {value}
      </p>
      <p className="mt-1 text-[0.64rem] uppercase tracking-[0.16em] text-muted-foreground">{label}</p>
    </div>
  )
}

// ---------- SVG donut ----------

function SpendDonut({
  data,
  total,
  lang,
}: {
  data: { category: string; amount: number }[]
  total: number
  lang: 'en' | 'bn'
}) {
  const R = 56
  const C = 2 * Math.PI * R

  if (data.length === 0) {
    return <p className="py-10 text-center text-sm text-muted-foreground">{lang === 'bn' ? 'কোনো ব্যয় রেকর্ড হয়নি।' : 'No spend recorded yet.'}</p>
  }

  const arcs: { key: string; len: number; offset: number; color: string }[] = []
  {
    let acc = 0
    for (let i = 0; i < data.length; i++) {
      const frac = total > 0 ? data[i].amount / total : 0
      const len = frac * C
      arcs.push({ key: data[i].category, len, offset: acc, color: DONUT_COLORS[i % DONUT_COLORS.length] })
      acc += len
    }
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <svg width="160" height="160" viewBox="0 0 160 160" role="img" aria-label="Spend by category donut chart">
        <circle cx="80" cy="80" r={R} fill="none" stroke="var(--muted)" strokeWidth="18" />
        {arcs.map((seg) => (
          <circle
            key={seg.key}
            cx="80"
            cy="80"
            r={R}
            fill="none"
            stroke={seg.color}
            strokeWidth="18"
            strokeDasharray={`${seg.len} ${C - seg.len}`}
            strokeDashoffset={-seg.offset}
            transform="rotate(-90 80 80)"
            className="transition-all duration-700"
          />
        ))}
        <text x="80" y="76" textAnchor="middle" className="fill-foreground" style={{ font: '600 15px var(--font-display), Georgia, serif' }}>
          {fmtMoney(total, lang)}
        </text>
        <text x="80" y="94" textAnchor="middle" className="fill-muted-foreground" style={{ font: '500 8px var(--font-body), sans-serif', letterSpacing: '0.14em' }}>
          ACTUAL
        </text>
      </svg>
      <ul className="w-full space-y-1.5">
        {data.map((seg, i) => {
          const bl = BUDGET_CATEGORY_LABELS[seg.category]
          return (
            <li key={seg.category} className="flex items-center justify-between gap-2 text-xs">
              <span className="flex min-w-0 items-center gap-2">
                <span className="h-2.5 w-2.5 shrink-0" style={{ background: DONUT_COLORS[i % DONUT_COLORS.length] }} aria-hidden />
                <span className="truncate text-foreground">{bl ? (lang === 'bn' ? bl.bn : bl.en) : seg.category}</span>
              </span>
              <span className="whitespace-nowrap text-muted-foreground">
                {fmtMoney(seg.amount, lang)}
                {total > 0 ? ` · ${Math.round((seg.amount / total) * 100)}%` : ''}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

// ---------- budget item dialog ----------

function BudgetItemDialog({
  budgetId,
  item,
  onClose,
  onSaved,
}: {
  budgetId: string
  item: BudgetItem | null
  onClose: () => void
  onSaved: (item: BudgetItem) => void
}) {
  const a = useA()
  const lang = useStore((s) => s.lang)
  const [form, setForm] = useState({
    category: item?.category || 'VENUE',
    description: item?.description || '',
    estimatedAmount: item?.estimatedAmount != null ? String(item.estimatedAmount) : '',
    actualAmount: item?.actualAmount != null ? String(item.actualAmount) : '',
    status: item?.status || 'ESTIMATED',
  })
  const [busy, setBusy] = useState(false)
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }))

  const submit = async () => {
    if (!form.description.trim() || parseNum(form.estimatedAmount) == null) return
    setBusy(true)
    const body = {
      category: form.category,
      description: form.description.trim(),
      estimatedAmount: parseNum(form.estimatedAmount) || 0,
      actualAmount: parseNum(form.actualAmount),
      status: form.status,
    }
    try {
      const res = item
        ? await api<{ item: BudgetItem }>(`/api/admin/budget-items/${item.id}`, { method: 'PATCH', body })
        : await api<{ item: BudgetItem }>(`/api/admin/budgets/${budgetId}/items`, { method: 'POST', body })
      toast.success(item ? a(A.toastSaved) : a(A.toastCreated))
      onSaved(res.item)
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
          <DialogTitle className="font-display">
            {item ? (lang === 'bn' ? L.editItem.bn : L.editItem.en) : lang === 'bn' ? L.addItem.bn : L.addItem.en}
          </DialogTitle>
          <DialogDescription>{lang === 'bn' ? L.items.bn : L.items.en}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <Field label={a(A.category)} required>
            <EnumSelect value={form.category} onChange={(v) => set({ category: v })} options={BUDGET_CATEGORIES} labels={BUDGET_CATEGORY_LABELS} className="h-9" />
          </Field>
          <Field label={lang === 'bn' ? L.itemDesc.bn : L.itemDesc.en} required>
            <Input value={form.description} onChange={(e) => set({ description: e.target.value })} className="h-9 rounded-none text-sm" />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label={lang === 'bn' ? L.estimatedCol.bn : L.estimatedCol.en} required>
              <Input type="number" min="0" value={form.estimatedAmount} onChange={(e) => set({ estimatedAmount: e.target.value })} className="h-9 rounded-none text-sm" />
            </Field>
            <Field label={`${lang === 'bn' ? L.actualAmount.bn : L.actualAmount.en} (${lang === 'bn' ? L.optional.bn : L.optional.en})`}>
              <Input type="number" min="0" value={form.actualAmount} onChange={(e) => set({ actualAmount: e.target.value })} className="h-9 rounded-none text-sm" />
            </Field>
          </div>
          <Field label={a(A.status)}>
            <EnumSelect value={form.status} onChange={(v) => set({ status: v })} options={BUDGET_ITEM_STATUSES} labels={BUDGET_ITEM_STATUS_LABELS} className="h-9" />
          </Field>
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

// ---------- payments ----------

function PaymentsPanel({
  budget,
  lang,
  onReload,
  onRemoved,
}: {
  budget: BudgetData
  lang: 'en' | 'bn'
  onReload: () => void
  onRemoved: (id: string) => Promise<void>
}) {
  const a = useA()
  const [form, setForm] = useState({ amount: '', method: 'BANK_TRANSFER', reference: '', note: '' })
  const [busy, setBusy] = useState(false)

  const add = async () => {
    const amount = parseNum(form.amount)
    if (amount == null || amount <= 0) return
    setBusy(true)
    try {
      await api(`/api/admin/budgets/${budget.id}/payments`, {
        method: 'POST',
        body: {
          amount,
          method: form.method,
          reference: form.reference.trim() || undefined,
          note: form.note.trim() || undefined,
        },
      })
      toast.success(a(A.toastCreated))
      setForm({ amount: '', method: 'BANK_TRANSFER', reference: '', note: '' })
      onReload()
    } catch (e) {
      toast.error(errMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <SectionCard title={lang === 'bn' ? L.payments.bn : L.payments.en} bodyClassName="p-0 md:p-0">
      <div className="grid gap-2 border-b border-border px-4 py-3 md:grid-cols-[120px_1fr_1fr_1fr_auto] md:px-5">
        <Input type="number" min="0" value={form.amount} onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))} placeholder={lang === 'bn' ? L.estimatedTotal.bn : 'Amount'} className="h-8 rounded-none text-xs" aria-label={lang === 'bn' ? L.estimatedTotal.bn : 'Amount'} />
        <EnumSelect
          value={form.method}
          onChange={(v) => setForm((f) => ({ ...f, method: v }))}
          options={PAYMENT_METHODS}
          labels={PAYMENT_METHOD_LABELS}
        />
        <Input value={form.reference} onChange={(e) => setForm((f) => ({ ...f, reference: e.target.value }))} placeholder={lang === 'bn' ? L.reference.bn : L.reference.en} className="h-8 rounded-none text-xs" />
        <Input value={form.note} onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))} placeholder={lang === 'bn' ? L.note.bn : L.note.en} className="h-8 rounded-none text-xs" />
        <Button variant="outline" size="sm" className="rounded-none text-xs" disabled={busy || parseNum(form.amount) == null} onClick={() => void add()}>
          {busy ? <Loader2 className="mr-1 h-3 w-3 animate-spin" aria-hidden /> : <Plus className="mr-1 h-3 w-3" aria-hidden />}
          {lang === 'bn' ? L.addPayment.bn : L.addPayment.en}
        </Button>
      </div>

      {budget.payments.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          {lang === 'bn' ? 'কোনো পেমেন্ট রেকর্ড হয়নি।' : 'No payments recorded yet.'}
        </p>
      ) : (
        <TableWrap>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{lang === 'bn' ? L.estimatedTotal.bn : 'Amount'}</TableHead>
                <TableHead>{lang === 'bn' ? L.method.bn : L.method.en}</TableHead>
                <TableHead>{lang === 'bn' ? L.reference.bn : L.reference.en}</TableHead>
                <TableHead>{lang === 'bn' ? L.note.bn : L.note.en}</TableHead>
                <TableHead>{a(A.date)}</TableHead>
                <TableHead className="text-right">{a(A.actions)}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {budget.payments.map((p) => {
                const ml = PAYMENT_METHOD_LABELS[p.method]
                return (
                  <TableRow key={p.id}>
                    <TableCell className="whitespace-nowrap text-sm font-medium">{fmtMoney(p.amount, lang)}</TableCell>
                    <TableCell className="text-xs">{ml ? (lang === 'bn' ? ml.bn : ml.en) : p.method}</TableCell>
                    <TableCell className="text-xs">{p.reference || '—'}</TableCell>
                    <TableCell className="max-w-[12rem] truncate text-xs">{p.note || '—'}</TableCell>
                    <TableCell className="whitespace-nowrap text-xs">{fmtDate(p.paidAt, lang)}</TableCell>
                    <TableCell className="text-right">
                      <DeleteConfirm onConfirm={() => void onRemoved(p.id)} />
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </TableWrap>
      )}
    </SectionCard>
  )
}
