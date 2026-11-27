'use client'

// ============================================================
// VOW & VISION — Admin Events: detail sheet
// Timeline, tasks, guests, vendor assignments, documents,
// quotations and budget summary for a single event.
// ============================================================

import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { useStore } from '@/lib/store'
import { fmtDate, fmtMoney } from '@/lib/i18n'
import { api } from '@/lib/client-api'
import {
  ASSIGNMENT_STATUSES,
  ASSIGNMENT_STATUS_LABELS,
  BUDGET_CATEGORY_LABELS,
  DOCUMENT_TYPES,
  DOCUMENT_TYPE_LABELS,
  EVENT_STATUSES,
  EVENT_STATUS_LABELS,
  EVENT_TYPE_LABELS,
  GUEST_CATEGORY_LABELS,
  RSVP_STATUSES,
  RSVP_STATUS_LABELS,
  TASK_STATUS_LABELS,
  VENDOR_CATEGORY_LABELS,
} from '@/lib/constants'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { EmptyState, StatusBadge } from '@/components/brand/lux'
import { CalendarDays, FileText, Loader2, Plus, Trash2 } from 'lucide-react'
import type { BudgetData, EntityRef, EventDetailPayload, EventListItem, LPair } from './admin-types'
import {
  AdminError,
  AdminLoading,
  EnumSelect,
  Field,
  ScrollList,
  SectionCard,
  TableWrap,
  errMessage,
  parseNum,
  shortRef,
  toArray,
} from './admin-shared'
import { A, lp, statusInfo, useA } from './admin-labels'

const L = {
  overview: lp('Overview', 'সারসংক্ষেপ'),
  timeline: lp('Timeline', 'টাইমলাইন'),
  tasks: lp('Tasks', 'কাজসমূহ'),
  guestsTab: lp('Guests', 'অতিথি'),
  vendorsTab: lp('Vendors', 'ভেন্ডর'),
  documents: lp('Documents', 'ডকুমেন্ট'),
  finance: lp('Finance', 'আর্থিক'),
  venue: lp('Venue', 'ভেন্যু'),
  client: lp('Client', 'ক্লায়েন্ট'),
  coordinator: lp('Coordinator', 'সমন্বয়কারী'),
  pkg: lp('Package', 'প্যাকেজ'),
  eventDate: lp('Event Date', 'ইভেন্টের তারিখ'),
  guestCount: lp('Guests', 'অতিথি'),
  location: lp('Location', 'অবস্থান'),
  budget: lp('Budget', 'বাজেট'),
  specialRequirements: lp('Special Requirements', 'বিশেষ প্রয়োজনীয়তা'),
  referenceImages: lp('Reference Images', 'রেফারেন্স ইমেজ'),
  noTimeline: lp('No timeline entries yet.', 'এখনো কোনো টাইমলাইন নেই।'),
  noTasks: lp('No planning tasks yet.', 'এখনো কোনো পরিকল্পনার কাজ নেই।'),
  rsvpSummary: lp('RSVP Summary', 'আরএসভিপি সারসংক্ষেপ'),
  noGuests: lp('No guests added yet. Manage guest lists in the Guests module.', 'এখনো কোনো অতিথি যোগ করা হয়নি। অতিথি মডিউলে তালিকা পরিচালনা করুন।'),
  addAssignment: lp('Assign Vendor', 'ভেন্ডর নির্ধারণ করুন'),
  vendor: lp('Vendor', 'ভেন্ডর'),
  role: lp('Role', 'ভূমিকা'),
  cost: lp('Cost', 'খরচ'),
  assigned: lp('Assigned', 'নির্ধারিত'),
  noAssignments: lp('No vendors assigned yet.', 'এখনো কোনো ভেন্ডর নির্ধারিত হয়নি।'),
  noDocuments: lp('No documents uploaded yet.', 'এখনো কোনো ডকুমেন্ট আপলোড হয়নি।'),
  docName: lp('Document Name', 'ডকুমেন্টের নাম'),
  docUrl: lp('URL', 'URL'),
  isPrivate: lp('Private', 'গোপনীয়'),
  addDoc: lp('Add Document', 'ডকুমেন্ট যোগ করুন'),
  budgetSummary: lp('Budget Summary', 'বাজেট সারসংক্ষেপ'),
  noBudget: lp('No budget created yet. Manage budgets in the Budgets module.', 'এখনো কোনো বাজেট তৈরি হয়নি। বাজেট মডিউলে পরিচালনা করুন।'),
  paid: lp('Paid', 'পরিশোধিত'),
  quotations: lp('Quotations', 'মূল্যপত্র'),
  noQuotations: lp('No quotations linked to this event.', 'এই ইভেন্টের সাথে কোনো মূল্যপত্র নেই।'),
  estimated: lp('Estimated', 'আনুমানিক'),
  save: lp('Save', 'সংরক্ষণ'),
}

const TASK_TONES: Record<string, string> = {
  PENDING: 'neutral',
  IN_PROGRESS: 'gold',
  COMPLETED: 'green',
}

const TABS: [string, LPair][] = [
  ['overview', { en: 'Overview', bn: 'সারসংক্ষেপ' }],
  ['timeline', { en: 'Timeline', bn: 'টাইমলাইন' }],
  ['tasks', { en: 'Tasks', bn: 'কাজসমূহ' }],
  ['guests', { en: 'Guests', bn: 'অতিথি' }],
  ['vendors', { en: 'Vendors', bn: 'ভেন্ডর' }],
  ['documents', { en: 'Documents', bn: 'ডকুমেন্ট' }],
  ['finance', { en: 'Finance', bn: 'আর্থিক' }],
]

export function EventsDetailSheet({
  eventId,
  onClose,
  onChanged,
}: {
  eventId: string
  onClose: () => void
  onChanged: (event: EventListItem) => void
}) {
  const a = useA()
  const lang = useStore((s) => s.lang)
  const [data, setData] = useState<EventDetailPayload | null>(null)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [vendors, setVendors] = useState<EntityRef[]>([])

  useEffect(() => {
    let live = true
    setError('')
    api<EventDetailPayload>(`/api/admin/events/${eventId}`)
      .then((res) => {
        if (live) setData(res)
      })
      .catch((e) => {
        if (live) setError(errMessage(e))
      })
    api<{ vendors: { id: string; businessName: string }[] }>('/api/admin/vendors')
      .then((res) => {
        if (live) setVendors((res.vendors || []).map((v) => ({ id: v.id, name: v.businessName })))
      })
      .catch(() => {
        /* assignment form degrades gracefully */
      })
    return () => {
      live = false
    }
  }, [eventId, reloadKey])

  const patchEvent = async (body: Record<string, unknown>) => {
    const res = await api<{ event: EventListItem }>(`/api/admin/events/${eventId}`, { method: 'PATCH', body })
    setData((prev) => (prev ? { ...prev, event: { ...prev.event, ...res.event } } : prev))
    onChanged(res.event)
    toast.success(a(A.toastUpdated))
  }

  const reload = () => setReloadKey((k) => k + 1)
  const ev = data?.event

  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right" className="w-full gap-0 overflow-y-auto lux-scroll p-0 sm:max-w-2xl">
        <SheetHeader className="space-y-2 border-b border-border px-5 py-4 text-left">
          <SheetTitle className="font-display text-xl leading-snug">
            {ev ? ev.title : a(A.loadingShort) + '…'}
          </SheetTitle>
          {ev ? (
            <>
              <SheetDescription className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span>{EVENT_TYPE_LABELS[ev.type] ? (lang === 'bn' ? EVENT_TYPE_LABELS[ev.type].bn : EVENT_TYPE_LABELS[ev.type].en) : ev.type}</span>
                <span aria-hidden>·</span>
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="h-3 w-3" aria-hidden />
                  {ev.eventDate ? fmtDate(ev.eventDate, lang) : '—'}
                </span>
                <span aria-hidden>·</span>
                <span>#{shortRef(ev.id)}</span>
              </SheetDescription>
              <EnumSelect
                value={ev.status}
                onChange={(v) => void patchEvent({ status: v })}
                options={EVENT_STATUSES}
                labels={EVENT_STATUS_LABELS}
                className="w-44"
              />
            </>
          ) : null}
        </SheetHeader>

        <div className="px-5 py-4">
          {error ? (
            <AdminError message={error} onRetry={reload} />
          ) : !data || !ev ? (
            <AdminLoading label={a(A.loadingShort)} />
          ) : (
            <Tabs defaultValue="overview" className="gap-4">
              <TabsList className="h-auto w-full flex-wrap justify-start rounded-none border-b border-border bg-transparent p-0">
                {TABS.map(([key, label]) => (
                  <TabsTrigger
                    key={key}
                    value={key}
                    className="rounded-none border-0 border-b-2 border-transparent px-3 py-2 text-[0.7rem] uppercase tracking-[0.14em] data-[state=active]:border-gold data-[state=active]:bg-transparent data-[state=active]:text-gold-deep dark:data-[state=active]:text-gold-bright"
                  >
                    {lang === 'bn' ? label.bn : label.en}
                  </TabsTrigger>
                ))}
              </TabsList>

              {/* ---------------- Overview ---------------- */}
              <TabsContent value="overview" className="mt-4 space-y-4">
                <div className="grid grid-cols-2 gap-3 text-sm md:grid-cols-3">
                  <Info label={lang === 'bn' ? L.venue.bn : L.venue.en} value={ev.venue?.name} />
                  <Info label={lang === 'bn' ? L.client.bn : L.client.en} value={ev.client?.name} />
                  <Info label={lang === 'bn' ? L.coordinator.bn : L.coordinator.en} value={ev.coordinator?.name} />
                  <Info label={lang === 'bn' ? L.pkg.bn : L.pkg.en} value={ev.package?.name} />
                  <Info label={lang === 'bn' ? L.guestCount.bn : L.guestCount.en} value={ev.guestCount != null ? String(ev.guestCount) : undefined} />
                  <Info
                    label={lang === 'bn' ? L.budget.bn : L.budget.en}
                    value={ev.estimatedBudget != null ? fmtMoney(ev.estimatedBudget, lang) : undefined}
                  />
                  <Info label={lang === 'bn' ? L.location.bn : L.location.en} value={ev.location} />
                  <Info label={a(A.created)} value={fmtDate(ev.createdAt, lang)} />
                </div>
                {data.event.description ? (
                  <p className="whitespace-pre-wrap border-l-2 border-gold/50 pl-3 text-sm font-light leading-relaxed text-foreground">
                    {data.event.description}
                  </p>
                ) : null}
                {data.event.specialRequirements ? (
                  <div>
                    <p className="text-[0.66rem] uppercase tracking-[0.14em] text-muted-foreground">
                      {lang === 'bn' ? L.specialRequirements.bn : L.specialRequirements.en}
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-sm font-light text-foreground">{data.event.specialRequirements}</p>
                  </div>
                ) : null}
                {toArray(data.event.referenceImages).length > 0 ? (
                  <div>
                    <p className="text-[0.66rem] uppercase tracking-[0.14em] text-muted-foreground">
                      {lang === 'bn' ? L.referenceImages.bn : L.referenceImages.en}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {toArray(data.event.referenceImages).map((url, i) => (
                        <a key={`${url}-${i}`} href={url} target="_blank" rel="noreferrer" className="block h-16 w-16 overflow-hidden border border-border">
                          { }
                          <img src={url} alt={`reference ${i + 1}`} className="h-full w-full object-cover" />
                        </a>
                      ))}
                    </div>
                  </div>
                ) : null}
              </TabsContent>

              {/* ---------------- Timeline ---------------- */}
              <TabsContent value="timeline" className="mt-4">
                {data.timelines.length === 0 ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">{lang === 'bn' ? L.noTimeline.bn : L.noTimeline.en}</p>
                ) : (
                  <ol className="relative space-y-4 border-l border-gold/40 pl-5">
                    {[...data.timelines]
                      .sort((x, y) => (x.order || 0) - (y.order || 0) || x.time.localeCompare(y.time))
                      .map((t) => (
                        <li key={t.id} className="relative">
                          <span className="absolute -left-[1.72rem] top-1 flex h-5 w-9 items-center justify-center bg-gold-soft text-[0.6rem] font-medium text-gold-deep dark:bg-gold/15 dark:text-gold-bright" aria-hidden>
                            {t.time}
                          </span>
                          <p className="text-sm font-medium text-foreground">
                            {lang === 'bn' && t.titleBn ? t.titleBn : t.title}
                          </p>
                          {t.description ? <p className="mt-0.5 text-xs font-light text-muted-foreground">{t.description}</p> : null}
                        </li>
                      ))}
                  </ol>
                )}
              </TabsContent>

              {/* ---------------- Tasks ---------------- */}
              <TabsContent value="tasks" className="mt-4">
                {data.tasks.length === 0 ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">{lang === 'bn' ? L.noTasks.bn : L.noTasks.en}</p>
                ) : (
                  <ScrollList className="max-h-[26rem] pr-1">
                    <ul className="space-y-2.5">
                      {data.tasks.map((task) => {
                        const tone = TASK_TONES[task.status] || 'neutral'
                        return (
                          <li key={task.id} className="flex items-center justify-between gap-3 border border-border px-3 py-2">
                            <div className="min-w-0">
                              <p className="truncate text-sm text-foreground">{lang === 'bn' && task.titleBn ? task.titleBn : task.title}</p>
                              <p className="text-[0.68rem] text-muted-foreground">
                                {task.dueDate ? fmtDate(task.dueDate, lang) : '—'}
                                {task.assignee ? ` · ${task.assignee}` : ''}
                              </p>
                            </div>
                            <StatusBadge
                              label={TASK_STATUS_LABELS[task.status] ? (lang === 'bn' ? TASK_STATUS_LABELS[task.status].bn : TASK_STATUS_LABELS[task.status].en) : task.status}
                              tone={tone}
                            />
                          </li>
                        )
                      })}
                    </ul>
                  </ScrollList>
                )}
              </TabsContent>

              {/* ---------------- Guests ---------------- */}
              <TabsContent value="guests" className="mt-4 space-y-4">
                <RsvpSummary guests={data.guests} lang={lang} />
                {data.guests.length === 0 ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">{lang === 'bn' ? L.noGuests.bn : L.noGuests.en}</p>
                ) : (
                  <ScrollList className="max-h-72 pr-1">
                    <ul className="space-y-2">
                      {data.guests.map((g) => {
                        const si = statusInfo(RSVP_STATUS_LABELS, g.rsvpStatus, lang)
                        return (
                          <li key={g.id} className="flex items-center justify-between gap-3 border border-border px-3 py-2">
                            <div className="min-w-0">
                              <p className="truncate text-sm text-foreground">{g.name}</p>
                              <p className="text-[0.68rem] text-muted-foreground">
                                {GUEST_CATEGORY_LABELS[g.category] ? (lang === 'bn' ? GUEST_CATEGORY_LABELS[g.category].bn : GUEST_CATEGORY_LABELS[g.category].en) : g.category}
                                {g.tableAssignment ? ` · ${g.tableAssignment}` : ''}
                                {g.plusOne ? ' · +1' : ''}
                              </p>
                            </div>
                            <StatusBadge label={si.label} tone={si.tone} />
                          </li>
                        )
                      })}
                    </ul>
                  </ScrollList>
                )}
              </TabsContent>

              {/* ---------------- Vendors ---------------- */}
              <TabsContent value="vendors" className="mt-4">
                <VendorAssignmentsPanel
                  assignments={data.vendorAssignments}
                  eventId={eventId}
                  vendors={vendors}
                  lang={lang}
                  onReload={reload}
                />
              </TabsContent>

              {/* ---------------- Documents ---------------- */}
              <TabsContent value="documents" className="mt-4">
                <DocumentsPanel eventId={eventId} documents={data.documents} lang={lang} onReload={reload} />
              </TabsContent>

              {/* ---------------- Finance ---------------- */}
              <TabsContent value="finance" className="mt-4 space-y-5">
                <SectionCard title={lang === 'bn' ? L.budgetSummary.bn : L.budgetSummary.en}>
                  {data.budget ? (
                    <BudgetSummary budget={data.budget} lang={lang} />
                  ) : (
                    <p className="py-4 text-center text-sm text-muted-foreground">{lang === 'bn' ? L.noBudget.bn : L.noBudget.en}</p>
                  )}
                </SectionCard>
                <SectionCard title={lang === 'bn' ? L.quotations.bn : L.quotations.en}>
                  {data.quotations.length === 0 ? (
                    <p className="py-4 text-center text-sm text-muted-foreground">{lang === 'bn' ? L.noQuotations.bn : L.noQuotations.en}</p>
                  ) : (
                    <ul className="space-y-2">
                      {data.quotations.map((q) => {
                        const si = statusInfo(
                          {
                            DRAFT: { en: 'Draft', bn: 'খসড়া', tone: 'neutral' },
                            SENT: { en: 'Sent', bn: 'প্রেরিত', tone: 'gold' },
                            ACCEPTED: { en: 'Accepted', bn: 'গৃহীত', tone: 'green' },
                            DECLINED: { en: 'Declined', bn: 'প্রত্যাখ্যাত', tone: 'red' },
                            EXPIRED: { en: 'Expired', bn: 'মেয়াদোত্তীর্ণ', tone: 'amber' },
                          },
                          q.status,
                          lang
                        )
                        return (
                          <li key={q.id} className="flex items-center justify-between gap-3 border border-border px-3 py-2">
                            <div className="min-w-0">
                              <p className="truncate text-sm text-foreground">{q.title}</p>
                              <p className="text-[0.68rem] text-muted-foreground">{fmtDate(q.createdAt, lang)}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="whitespace-nowrap text-sm font-medium">{fmtMoney(q.totalAmount, lang)}</span>
                              <StatusBadge label={si.label} tone={si.tone} />
                            </div>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </SectionCard>
              </TabsContent>
            </Tabs>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}

function Info({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="border border-border bg-muted/40 px-3 py-2">
      <p className="text-[0.62rem] uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
      <p className="mt-0.5 truncate text-sm text-foreground">{value || '—'}</p>
    </div>
  )
}

function RsvpSummary({ guests, lang }: { guests: { rsvpStatus: string }[]; lang: 'en' | 'bn' }) {
  const a = useA()
  void a
  const counts = useMemo(() => {
    const m: Record<string, number> = {}
    for (const s of RSVP_STATUSES) m[s] = 0
    for (const g of guests) m[g.rsvpStatus] = (m[g.rsvpStatus] || 0) + 1
    return m
  }, [guests])
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {RSVP_STATUSES.map((s) => {
        const si = statusInfo(RSVP_STATUS_LABELS, s, lang)
        return (
          <div key={s} className="border border-border px-3 py-2 text-center">
            <p className="font-display text-xl">{counts[s] ?? 0}</p>
            <StatusBadge label={si.label} tone={si.tone} className="mt-1" />
          </div>
        )
      })}
    </div>
  )
}

// ---------- vendor assignments ----------

function VendorAssignmentsPanel({
  assignments,
  eventId,
  vendors,
  lang,
  onReload,
}: {
  assignments: EventDetailPayload['vendorAssignments']
  eventId: string
  vendors: EntityRef[]
  lang: 'en' | 'bn'
  onReload: () => void
}) {
  const a = useA()
  const [vendorId, setVendorId] = useState('NONE')
  const [role, setRole] = useState('')
  const [cost, setCost] = useState('')
  const [busy, setBusy] = useState(false)

  const add = async () => {
    if (vendorId === 'NONE') return
    setBusy(true)
    try {
      await api('/api/admin/assignments', {
        method: 'POST',
        body: { vendorId, eventId, role: role.trim() || undefined, cost: parseNum(cost) },
      })
      toast.success(a(A.toastCreated))
      setVendorId('NONE')
      setRole('')
      setCost('')
      onReload()
    } catch (e) {
      toast.error(errMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const patch = async (id: string, body: Record<string, unknown>) => {
    try {
      await api(`/api/admin/assignments/${id}`, { method: 'PATCH', body })
      toast.success(a(A.toastUpdated))
      onReload()
    } catch (e) {
      toast.error(errMessage(e))
    }
  }

  const remove = async (id: string) => {
    try {
      await api(`/api/admin/assignments/${id}`, { method: 'DELETE' })
      toast.success(a(A.toastDeleted))
      onReload()
    } catch (e) {
      toast.error(errMessage(e))
    }
  }

  const vendorLabels: Record<string, { en: string; bn: string }> = { NONE: { en: a(A.none), bn: 'নেই' } }
  vendors.forEach((v) => {
    vendorLabels[v.id] = { en: v.name, bn: '' }
  })

  return (
    <div className="space-y-4">
      {assignments.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">{lang === 'bn' ? L.noAssignments.bn : L.noAssignments.en}</p>
      ) : (
        <ScrollList className="max-h-80 pr-1">
          <ul className="space-y-2.5">
            {assignments.map((asg) => {
              const vc = VENDOR_CATEGORY_LABELS[asg.vendor.category]
              const asi = statusInfo(ASSIGNMENT_STATUS_LABELS, asg.status, lang)
              return (
                <li key={asg.id} className="border border-border px-3 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">{asg.vendor.businessName}</p>
                      <p className="text-[0.68rem] text-muted-foreground">{vc ? (lang === 'bn' ? vc.bn : vc.en) : asg.vendor.category}</p>
                    </div>
                    <StatusBadge label={asi.label} tone={asi.tone} />
                  </div>
                  <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <Field label={lang === 'bn' ? L.role.bn : L.role.en} className="col-span-2 sm:col-span-1">
                      <Input
                        defaultValue={asg.role || ''}
                        onBlur={(e) => {
                          if ((e.target.value || '') !== (asg.role || '')) void patch(asg.id, { role: e.target.value || undefined })
                        }}
                        className="h-8 rounded-none text-xs"
                      />
                    </Field>
                    <Field label={lang === 'bn' ? L.cost.bn : L.cost.en}>
                      <Input
                        type="number"
                        defaultValue={asg.cost ?? ''}
                        onBlur={(e) => {
                          const n = parseNum(e.target.value)
                          if (n !== (asg.cost ?? undefined)) void patch(asg.id, { cost: n })
                        }}
                        className="h-8 rounded-none text-xs"
                      />
                    </Field>
                    <Field label={a(A.status)} className="col-span-2 sm:col-span-1">
                      <EnumSelect
                        value={asg.status}
                        onChange={(v) => void patch(asg.id, { status: v })}
                        options={ASSIGNMENT_STATUSES}
                        labels={ASSIGNMENT_STATUS_LABELS}
                      />
                    </Field>
                    <div className="col-span-2 flex items-end justify-end sm:col-span-1">
                      <Button variant="ghost" size="icon" className="rounded-none text-muted-foreground hover:text-destructive" onClick={() => void remove(asg.id)} aria-label={a(A.del)}>
                        <Trash2 className="h-4 w-4" aria-hidden />
                      </Button>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </ScrollList>
      )}

      <div className="border border-dashed border-border px-3 py-3">
        <p className="mb-2 text-[0.68rem] uppercase tracking-[0.14em] text-muted-foreground">
          {lang === 'bn' ? L.addAssignment.bn : L.addAssignment.en}
        </p>
        <div className="grid gap-2 sm:grid-cols-[1.4fr_1fr_0.7fr_auto]">
          <EnumSelect value={vendorId} onChange={setVendorId} options={['NONE', ...vendors.map((v) => v.id)]} labels={vendorLabels} />
          <Input value={role} onChange={(e) => setRole(e.target.value)} placeholder={lang === 'bn' ? L.role.bn : L.role.en} className="h-8 rounded-none text-xs" />
          <Input type="number" value={cost} onChange={(e) => setCost(e.target.value)} placeholder={lang === 'bn' ? L.cost.bn : L.cost.en} className="h-8 rounded-none text-xs" />
          <Button variant="outline" size="sm" className="rounded-none text-xs" disabled={busy || vendorId === 'NONE'} onClick={() => void add()}>
            {busy ? <Loader2 className="mr-1 h-3 w-3 animate-spin" aria-hidden /> : <Plus className="mr-1 h-3 w-3" aria-hidden />}
            {a(A.add)}
          </Button>
        </div>
      </div>
    </div>
  )
}

// ---------- documents ----------

function DocumentsPanel({
  eventId,
  documents,
  lang,
  onReload,
}: {
  eventId: string
  documents: EventDetailPayload['documents']
  lang: 'en' | 'bn'
  onReload: () => void
}) {
  const a = useA()
  const [form, setForm] = useState({ name: '', url: '', type: 'OTHER', isPrivate: true })
  const [busy, setBusy] = useState(false)

  const add = async () => {
    if (!form.name.trim() || !form.url.trim()) return
    setBusy(true)
    try {
      await api('/api/admin/docs', {
        method: 'POST',
        body: { eventId, name: form.name.trim(), url: form.url.trim(), type: form.type, isPrivate: form.isPrivate },
      })
      toast.success(a(A.toastCreated))
      setForm({ name: '', url: '', type: 'OTHER', isPrivate: true })
      onReload()
    } catch (e) {
      toast.error(errMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const remove = async (id: string) => {
    try {
      await api(`/api/admin/docs/${id}`, { method: 'DELETE' })
      toast.success(a(A.toastDeleted))
      onReload()
    } catch (e) {
      toast.error(errMessage(e))
    }
  }

  return (
    <div className="space-y-4">
      {documents.length === 0 ? (
        <EmptyState icon={<FileText className="h-7 w-7" />} title={lang === 'bn' ? L.noDocuments.bn : L.noDocuments.en} />
      ) : (
        <TableWrap>
          <table className="w-full text-sm">
            <tbody>
              {documents.map((d) => (
                <tr key={d.id} className="border-b border-border/60 last:border-0">
                  <td className="py-2 pr-3">
                    <a href={d.url} target="_blank" rel="noreferrer" className="font-medium text-foreground hover:text-gold-deep dark:hover:text-gold-bright">
                      {d.name}
                    </a>
                    <p className="text-[0.66rem] text-muted-foreground">{fmtDate(d.uploadedAt, lang, true)}</p>
                  </td>
                  <td className="py-2 pr-3">
                    <StatusBadge
                      label={DOCUMENT_TYPE_LABELS[d.type] ? (lang === 'bn' ? DOCUMENT_TYPE_LABELS[d.type].bn : DOCUMENT_TYPE_LABELS[d.type].en) : d.type}
                      tone="neutral"
                    />
                  </td>
                  <td className="py-2 pr-3 text-[0.66rem] uppercase tracking-wider text-muted-foreground">
                    {d.isPrivate ? (lang === 'bn' ? L.isPrivate.bn : L.isPrivate.en) : '—'}
                  </td>
                  <td className="py-2 text-right">
                    <Button variant="ghost" size="icon" className="rounded-none text-muted-foreground hover:text-destructive" onClick={() => void remove(d.id)} aria-label={a(A.del)}>
                      <Trash2 className="h-4 w-4" aria-hidden />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      )}

      <div className="border border-dashed border-border px-3 py-3">
        <p className="mb-2 text-[0.68rem] uppercase tracking-[0.14em] text-muted-foreground">
          {lang === 'bn' ? L.addDoc.bn : L.addDoc.en}
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder={lang === 'bn' ? L.docName.bn : L.docName.en} className="h-8 rounded-none text-xs" />
          <Input value={form.url} onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))} placeholder="https://…" className="h-8 rounded-none text-xs" />
          <EnumSelect
            value={form.type}
            onChange={(v) => setForm((f) => ({ ...f, type: v }))}
            options={DOCUMENT_TYPES}
            labels={DOCUMENT_TYPE_LABELS}
          />
          <div className="flex items-center gap-2">
            <Switch checked={form.isPrivate} onCheckedChange={(v) => setForm((f) => ({ ...f, isPrivate: v }))} aria-label={lang === 'bn' ? L.isPrivate.bn : L.isPrivate.en} />
            <span className="text-xs text-muted-foreground">{lang === 'bn' ? L.isPrivate.bn : L.isPrivate.en}</span>
            <Button variant="outline" size="sm" className="ml-auto rounded-none text-xs" disabled={busy || !form.name.trim() || !form.url.trim()} onClick={() => void add()}>
              {busy ? <Loader2 className="mr-1 h-3 w-3 animate-spin" aria-hidden /> : <Plus className="mr-1 h-3 w-3" aria-hidden />}
              {a(A.add)}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ---------- budget summary ----------

function BudgetSummary({ budget, lang }: { budget: BudgetData; lang: 'en' | 'bn' }) {
  const a = useA()
  const paid = budget.payments.reduce((s, p) => s + p.amount, 0)
  const spent = budget.items.reduce((s, it) => s + (it.actualAmount ?? it.estimatedAmount), 0)
  const remaining = budget.estimatedTotal - paid
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <MiniStat label={lang === 'bn' ? L.estimated.bn : L.estimated.en} value={fmtMoney(budget.estimatedTotal, lang)} />
        <MiniStat label={lang === 'bn' ? 'Actual' : 'Actual'} value={fmtMoney(spent, lang)} />
        <MiniStat label={lang === 'bn' ? L.paid.bn : L.paid.en} value={fmtMoney(paid, lang)} />
        <MiniStat label={lang === 'bn' ? 'Remaining' : 'Remaining'} value={fmtMoney(remaining, lang)} />
      </div>
      {budget.items.length > 0 ? (
        <TableWrap>
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border text-left uppercase tracking-wider text-muted-foreground">
                <th className="py-1.5 pr-2 font-medium">{lang === 'bn' ? 'Category' : 'Category'}</th>
                <th className="py-1.5 pr-2 font-medium">{a(A.description)}</th>
                <th className="py-1.5 pr-2 text-right font-medium">{lang === 'bn' ? 'Est.' : 'Est.'}</th>
                <th className="py-1.5 text-right font-medium">{lang === 'bn' ? 'Actual' : 'Actual'}</th>
              </tr>
            </thead>
            <tbody>
              {budget.items.slice(0, 12).map((it) => (
                <tr key={it.id} className="border-b border-border/50 last:border-0">
                  <td className="py-1.5 pr-2">{BUDGET_CATEGORY_LABELS[it.category] ? (lang === 'bn' ? BUDGET_CATEGORY_LABELS[it.category].bn : BUDGET_CATEGORY_LABELS[it.category].en) : it.category}</td>
                  <td className="max-w-[16rem] truncate py-1.5 pr-2">{it.description}</td>
                  <td className="py-1.5 pr-2 text-right">{fmtMoney(it.estimatedAmount, lang)}</td>
                  <td className="py-1.5 text-right">{fmtMoney(it.actualAmount ?? it.estimatedAmount, lang)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      ) : null}
    </div>
  )
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-border px-3 py-2 text-center">
      <p className="font-display text-base">{value}</p>
      <p className="mt-0.5 text-[0.62rem] uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
    </div>
  )
}
