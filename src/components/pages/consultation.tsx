'use client'

// ============================================================
// VOW & VISION — Consultation / inquiry page (booking entry)
// ============================================================

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { CheckCircle2, ChevronRight, Clock, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import { useStore, useT } from '@/lib/store'
import { api, ApiError } from '@/lib/client-api'
import { EVENT_TYPES, EVENT_TYPE_LABELS } from '@/lib/constants'
import { Kicker, LuxButton, Ornament, Reveal, SectionHeading } from '@/components/brand/lux'
import { Field, Img, m, useApiData, type Package, type Venue } from './shared'

// ------------------------------------------------------------
// Local bilingual copy
// ------------------------------------------------------------

const L = {
  reassurance1: { en: 'No registration required', bn: 'নিবন্ধনের প্রয়োজন নেই' },
  reassurance2: { en: 'Response within one business day', bn: 'এক কর্মদিবসের মধ্যে সাড়া' },
  reassurance3: { en: 'Prices indicative — not confirmed quotations', bn: 'মূল্য নির্দেশক — নিশ্চিত মূল্য নয়' },
  budgetPlaceholder: { en: 'e.g. 15,000 – 25,000', bn: 'যেমন ১৫,০০০ – ২৫,০০০' },
  errEmail: { en: 'Please enter a valid email address.', bn: 'অনুগ্রহ করে একটি সঠিক ইমেইল ঠিকানা দিন।' },
  errRefMax: { en: 'Please paste at most six reference links.', bn: 'অনুগ্রহ করে সর্বোচ্চ ছয়টি রেফারেন্স লিঙ্ক দিন।' },
  step1: { en: 'Share your dream', bn: 'আপনার স্বপ্ন জানান' },
  step1Body: { en: 'Send the inquiry below — dates, guests, venue wishes, anything you know so far.', bn: 'নিচের ফর্মে জানান — তারিখ, অতিথি, ভেন্যুর পছন্দ, যা এখন পর্যন্ত জানেন।' },
  step2: { en: 'We listen and respond', bn: 'আমরা শুনি ও সাড়া দিই' },
  step2Body: { en: 'A senior planner reviews your inquiry and replies within one business day.', bn: 'একজন সিনিয়র পরিকল্পনাকারী আপনার জানানো পর্যালোচনা করে এক কর্মদিবসের মধ্যে উত্তর দেন।' },
  step3: { en: 'Meet, design, celebrate', bn: 'সাক্ষাৎ, রূপকল্প, উদযাপন' },
  step3Body: { en: 'We meet for a private consultation, then compose a proposal entirely yours.', bn: 'একটি ব্যক্তিগত পরামর্শে সাক্ষাৎ করে আমরা সম্পূর্ণ আপনার একটি প্রস্তাবনা রচনা করি।' },
  slot1: { en: '10:00 AM', bn: 'সকাল ১০টা' },
  slot2: { en: '11:30 AM', bn: 'সকাল ১১টা ৩০' },
  slot3: { en: '2:00 PM', bn: 'দুপুর ২টা' },
  slot4: { en: '4:30 PM', bn: 'বিকেল ৪টা ৩০' },
  slot5: { en: '6:30 PM', bn: 'সন্ধ্যা ৬টা ৩০' },
} as const

const SLOT_KEYS = ['slot1', 'slot2', 'slot3', 'slot4', 'slot5'] as const
const NONE = '__none__'

const initialInquiry = {
  fullName: '',
  phone: '',
  email: '',
  eventType: '',
  preferredDate: '',
  guestCount: '',
  estimatedBudget: '',
  venuePreference: NONE,
  packageId: NONE,
  eventLocation: '',
  specialRequirements: '',
  referenceImages: '',
}

const initialConsult = {
  name: '',
  email: '',
  phone: '',
  preferredDate: '',
  preferredTime: NONE,
  message: '',
}

export function ConsultationPage() {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const loc = (en: string | null | undefined, bn: string | null | undefined) =>
    lang === 'bn' ? (bn && bn.trim()) || en || '' : en || bn || ''
  const query = useStore((s) => s.route.query)
  const l = (key: keyof typeof L): string => {
    const entry: { en: string; bn: string } = L[key]
    return lang === 'bn' ? entry.bn || entry.en : entry.en
  }

  const venues = useApiData<{ venues: Venue[] }>('/api/venues')
  const packages = useApiData<{ packages: Package[] }>('/api/packages')
  const venueList = venues.data?.venues ?? []
  const packageList = packages.data?.packages ?? []

  const todayIso = new Date().toISOString().slice(0, 10)

  const [form, setForm] = useState({ ...initialInquiry })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [bookingId, setBookingId] = useState<string | null>(null)
  const pkgApplied = useRef(false)
  const venueApplied = useRef(false)
  const typeApplied = useRef(false)

  const [cForm, setCForm] = useState({ ...initialConsult })
  const [cErrors, setCErrors] = useState<Record<string, string>>({})
  const [cSubmitting, setCSubmitting] = useState(false)
  const [cDone, setCDone] = useState(false)

  // Prefill from route query (?package=slug, ?venue=slug, ?type=KEY)
  useEffect(() => {
    const pkgSlug = query['package']
    const venueSlug = query['venue']
    const typeKey = (query['type'] || '').toUpperCase()

    if (pkgSlug && !pkgApplied.current && packageList.length > 0) {
      const found = packageList.find((p) => p.slug === pkgSlug)
      if (found) {
        pkgApplied.current = true
        setForm((f) => ({ ...f, packageId: found.id }))
      }
    }
    if (venueSlug && !venueApplied.current && venueList.length > 0) {
      const found = venueList.find((v) => v.slug === venueSlug)
      if (found) {
        venueApplied.current = true
        setForm((f) => ({ ...f, venuePreference: found.slug }))
      }
    }
    if (typeKey && !typeApplied.current && EVENT_TYPES.includes(typeKey as (typeof EVENT_TYPES)[number])) {
      typeApplied.current = true
      setForm((f) => ({ ...f, eventType: typeKey }))
    }
  }, [query, packageList, venueList])

  const set = (k: keyof typeof initialInquiry, v: string) => {
    setForm((f) => ({ ...f, [k]: v }))
    setErrors((e) => (e[k] ? { ...e, [k]: '' } : e))
  }

  const validateInquiry = (): boolean => {
    const e: Record<string, string> = {}
    const req = t('booking.errRequired')
    if (!form.fullName.trim()) e.fullName = req
    if (!form.phone.trim()) e.phone = req
    if (!form.email.trim()) e.email = req
    else if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) e.email = l('errEmail')
    if (!form.eventType) e.eventType = req
    if (!form.preferredDate) e.preferredDate = req
    else if (form.preferredDate < todayIso) e.preferredDate = t('booking.errDate')
    const refLines = form.referenceImages.split('\n').map((s) => s.trim()).filter(Boolean)
    if (refLines.length > 6) e.referenceImages = l('errRefMax')
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submitInquiry = async (ev: FormEvent) => {
    ev.preventDefault()
    if (!validateInquiry()) return
    setSubmitting(true)
    try {
      const refLines = form.referenceImages.split('\n').map((s) => s.trim()).filter(Boolean)
      const body: Record<string, unknown> = {
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        eventType: form.eventType,
        preferredDate: form.preferredDate,
      }
      if (form.venuePreference !== NONE) body.venuePreference = form.venuePreference
      if (form.guestCount && Number(form.guestCount) > 0) body.guestCount = Number(form.guestCount)
      if (form.estimatedBudget.trim()) body.estimatedBudget = form.estimatedBudget.trim()
      if (form.packageId !== NONE) body.packageId = form.packageId
      if (form.eventLocation.trim()) body.eventLocation = form.eventLocation.trim()
      if (form.specialRequirements.trim()) body.specialRequirements = form.specialRequirements.trim()
      if (refLines.length > 0) body.referenceImages = refLines.slice(0, 6)

      const res = await api<{ booking: { id: string; status: string } }>('/api/bookings', {
        method: 'POST',
        body,
      })
      setBookingId(res.booking?.id ?? null)
    } catch (err) {
      const message = err instanceof ApiError ? err.message : undefined
      toast.error(t('booking.errSubmit'), message ? { description: message } : undefined)
    } finally {
      setSubmitting(false)
    }
  }

  const setC = (k: keyof typeof initialConsult, v: string) => {
    setCForm((f) => ({ ...f, [k]: v }))
    setCErrors((e) => (e[k] ? { ...e, [k]: '' } : e))
  }

  const submitConsult = async (ev: FormEvent) => {
    ev.preventDefault()
    const e: Record<string, string> = {}
    const req = t('booking.errRequired')
    if (!cForm.name.trim()) e.name = req
    if (!cForm.email.trim()) e.email = req
    else if (!/^\S+@\S+\.\S+$/.test(cForm.email.trim())) e.email = l('errEmail')
    if (!cForm.phone.trim()) e.phone = req
    if (!cForm.preferredDate) e.preferredDate = req
    else if (cForm.preferredDate < todayIso) e.preferredDate = t('booking.errDate')
    setCErrors(e)
    if (Object.keys(e).length > 0) return
    setCSubmitting(true)
    try {
      const body: Record<string, unknown> = {
        name: cForm.name.trim(),
        email: cForm.email.trim(),
        phone: cForm.phone.trim(),
        preferredDate: cForm.preferredDate,
      }
      if (cForm.preferredTime !== NONE) body.preferredTime = cForm.preferredTime
      if (cForm.message.trim()) body.message = cForm.message.trim()
      await api('/api/consultations', { method: 'POST', body })
      setCDone(true)
    } catch (err) {
      const message = err instanceof ApiError ? err.message : undefined
      toast.error(t('booking.errSubmit'), message ? { description: message } : undefined)
    } finally {
      setCSubmitting(false)
    }
  }

  return (
    <main className="flex-1">
      {/* Editorial pitch + inquiry form */}
      <section className="bg-sand dark:bg-charcoal pt-28 pb-20 md:pt-32 md:pb-28">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Left — editorial pitch */}
            <Reveal className="lg:col-span-5">
              <Kicker>{t('booking.kicker')}</Kicker>
              <h1 className="mt-4 font-display text-4xl font-medium leading-[1.12] text-foreground md:text-5xl">
                {t('booking.title')}
              </h1>
              <span className="hairline mt-6 block w-16" aria-hidden />
              <p className="mt-6 text-[0.98rem] font-light leading-[1.9] text-foreground/80">{t('booking.lead')}</p>

              <ul className="mt-8 space-y-3.5">
                {(['reassurance1', 'reassurance2', 'reassurance3'] as const).map((k) => (
                  <li key={k} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border border-gold/50 bg-gold-soft text-gold-deep dark:bg-gold/15 dark:text-gold-bright">
                      <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden>
                        <path d="M1.5 5.5l2.4 2.4L8.6 2.6" fill="none" stroke="currentColor" strokeWidth="1.4" />
                      </svg>
                    </span>
                    <span className="text-[0.9rem] font-light text-foreground/85">{l(k)}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-10 overflow-hidden">
                <Img src={m('champagne', 1)} alt={lang === 'bn' ? 'পরিকল্পনার শুরু' : 'The beginning of a plan'} className="aspect-[16/10]" />
              </div>

              {/* Three steps */}
              <div className="mt-10 space-y-6">
                {(['step1', 'step2', 'step3'] as const).map((k, i) => (
                  <div key={k} className="flex items-start gap-4">
                    <span className="font-display text-3xl leading-none text-gold/70" aria-hidden>
                      {['I', 'II', 'III'][i]}
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-medium text-foreground">{l(k)}</h3>
                      <p className="mt-1 text-[0.85rem] font-light leading-relaxed text-muted-foreground">{l(`${k}Body` as keyof typeof L)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>

            {/* Right — the inquiry form */}
            <Reveal delay={0.12} className="lg:col-span-7">
              <div className="border border-border bg-card p-6 shadow-[0_24px_70px_rgba(26,21,18,0.10)] md:p-8">
                {bookingId ? (
                  <div className="flex flex-col items-center py-10 text-center">
                    <span className="flex h-16 w-16 items-center justify-center rounded-full border border-gold/50 bg-gold-soft text-gold-deep dark:bg-gold/15 dark:text-gold-bright">
                      <CheckCircle2 className="h-7 w-7" aria-hidden />
                    </span>
                    <h2 className="mt-6 font-display text-3xl font-medium text-foreground">{t('booking.successTitle')}</h2>
                    <p className="mt-4 max-w-md text-[0.92rem] font-light leading-relaxed text-muted-foreground">
                      {t('booking.successBody')}
                    </p>
                    <div className="mt-7">
                      <p className="kicker text-muted-foreground">{t('booking.reference')}</p>
                      <p className="mt-2 inline-block border border-gold/40 bg-secondary px-4 py-2 font-mono text-sm text-foreground">
                        {bookingId}
                      </p>
                    </div>
                    <LuxButton
                      variantStyle="outline"
                      className="mt-9"
                      onClick={() => {
                        setBookingId(null)
                        setForm({ ...initialInquiry })
                        setErrors({})
                      }}
                    >
                      {t('booking.another')}
                    </LuxButton>
                  </div>
                ) : (
                  <form onSubmit={submitInquiry} noValidate>
                    <h2 className="font-display text-2xl font-medium text-foreground md:text-[1.7rem]">
                      {t('booking.kicker')}
                    </h2>
                    <span className="hairline mt-4 block w-12" aria-hidden />

                    <div className="mt-7 grid gap-5 md:grid-cols-2">
                      <Field label={t('booking.fullName')} required error={errors.fullName}>
                        <input
                          type="text"
                          value={form.fullName}
                          onChange={(e) => set('fullName', e.target.value)}
                          autoComplete="name"
                          className="h-11 w-full rounded-none border border-input bg-transparent px-3 text-sm outline-none transition-colors focus:border-gold"
                        />
                      </Field>
                      <Field label={t('common.phone')} required error={errors.phone}>
                        <input
                          type="tel"
                          value={form.phone}
                          onChange={(e) => set('phone', e.target.value)}
                          autoComplete="tel"
                          className="h-11 w-full rounded-none border border-input bg-transparent px-3 text-sm outline-none transition-colors focus:border-gold"
                        />
                      </Field>
                      <Field label={t('common.email')} required error={errors.email}>
                        <input
                          type="email"
                          value={form.email}
                          onChange={(e) => set('email', e.target.value)}
                          autoComplete="email"
                          className="h-11 w-full rounded-none border border-input bg-transparent px-3 text-sm outline-none transition-colors focus:border-gold"
                        />
                      </Field>
                      <Field label={t('booking.eventType')} required error={errors.eventType}>
                        <select
                          value={form.eventType}
                          onChange={(e) => set('eventType', e.target.value)}
                          className="h-11 w-full rounded-none border border-input bg-transparent px-3 text-sm outline-none transition-colors focus:border-gold"
                        >
                          <option value="">{t('common.selectPlaceholder')}</option>
                          {EVENT_TYPES.map((k) => (
                            <option key={k} value={k}>
                              {lang === 'bn' ? EVENT_TYPE_LABELS[k].bn : EVENT_TYPE_LABELS[k].en}
                            </option>
                          ))}
                        </select>
                      </Field>
                      <Field label={t('booking.preferredDate')} required error={errors.preferredDate}>
                        <input
                          type="date"
                          min={todayIso}
                          value={form.preferredDate}
                          onChange={(e) => set('preferredDate', e.target.value)}
                          className="h-11 w-full rounded-none border border-input bg-transparent px-3 text-sm outline-none transition-colors focus:border-gold"
                        />
                      </Field>
                      <Field label={t('booking.guestCount')}>
                        <input
                          type="number"
                          min={1}
                          value={form.guestCount}
                          onChange={(e) => set('guestCount', e.target.value)}
                          className="h-11 w-full rounded-none border border-input bg-transparent px-3 text-sm outline-none transition-colors focus:border-gold"
                        />
                      </Field>
                      <Field label={t('booking.budget')} hint={t('booking.budgetHint')}>
                        <input
                          type="text"
                          placeholder={l('budgetPlaceholder')}
                          value={form.estimatedBudget}
                          onChange={(e) => set('estimatedBudget', e.target.value)}
                          className="h-11 w-full rounded-none border border-input bg-transparent px-3 text-sm outline-none transition-colors focus:border-gold"
                        />
                      </Field>
                      <Field label={t('booking.venuePreference')}>
                        <select
                          value={form.venuePreference}
                          onChange={(e) => set('venuePreference', e.target.value)}
                          className="h-11 w-full rounded-none border border-input bg-transparent px-3 text-sm outline-none transition-colors focus:border-gold"
                        >
                          <option value={NONE}>{t('booking.noPreference')}</option>
                          {venueList.map((v) => (
                            <option key={v.id} value={v.slug}>
                              {loc(v.name, v.nameBn)}
                            </option>
                          ))}
                        </select>
                      </Field>
                      <Field label={t('booking.package')}>
                        <select
                          value={form.packageId}
                          onChange={(e) => set('packageId', e.target.value)}
                          className="h-11 w-full rounded-none border border-input bg-transparent px-3 text-sm outline-none transition-colors focus:border-gold"
                        >
                          <option value={NONE}>{t('booking.noPackage')}</option>
                          {packageList.map((p) => (
                            <option key={p.id} value={p.id}>
                              {loc(p.name, p.nameBn)}
                            </option>
                          ))}
                        </select>
                      </Field>
                      <Field label={t('booking.eventLocation')}>
                        <input
                          type="text"
                          value={form.eventLocation}
                          onChange={(e) => set('eventLocation', e.target.value)}
                          className="h-11 w-full rounded-none border border-input bg-transparent px-3 text-sm outline-none transition-colors focus:border-gold"
                        />
                      </Field>
                      <Field label={t('booking.specialRequirements')} hint={t('booking.specialHint')} className="md:col-span-2">
                        <textarea
                          rows={4}
                          value={form.specialRequirements}
                          onChange={(e) => set('specialRequirements', e.target.value)}
                          className="w-full rounded-none border border-input bg-transparent px-3 py-2 text-sm outline-none transition-colors focus:border-gold"
                        />
                      </Field>
                      <Field label={t('booking.referenceImages')} hint={t('booking.referenceHint')} error={errors.referenceImages} className="md:col-span-2">
                        <textarea
                          rows={3}
                          value={form.referenceImages}
                          onChange={(e) => set('referenceImages', e.target.value)}
                          className="w-full rounded-none border border-input bg-transparent px-3 py-2 text-sm outline-none transition-colors focus:border-gold"
                        />
                      </Field>
                    </div>

                    <div className="mt-8">
                      <LuxButton variantStyle="gold" type="submit" className="w-full" disabled={submitting}>
                        {submitting ? t('booking.submitting') : t('booking.submit')}
                      </LuxButton>
                    </div>
                    <p className="mt-4 text-center text-[0.72rem] font-light italic text-muted-foreground">
                      {t('packages.priceNote')}
                    </p>
                  </form>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Prefer a conversation — consultation mini-form */}
      <section className="py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <SectionHeading kicker={t('booking.consultSection')} title={t('booking.consultBody')} align="center" />
          <Reveal>
            <div className="mx-auto max-w-2xl border border-border bg-card p-6 shadow-[0_16px_50px_rgba(26,21,18,0.07)] md:p-8">
              {cDone ? (
                <div className="flex flex-col items-center py-8 text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full border border-gold/50 bg-gold-soft text-gold-deep dark:bg-gold/15 dark:text-gold-bright">
                    <CheckCircle2 className="h-6 w-6" aria-hidden />
                  </span>
                  <p className="mt-6 max-w-md text-[0.92rem] font-light leading-relaxed text-foreground">
                    {t('booking.consultSuccess')}
                  </p>
                  <Ornament className="mt-8" />
                </div>
              ) : (
                <form onSubmit={submitConsult} noValidate>
                  <div className="grid gap-5 md:grid-cols-2">
                    <Field label={t('common.name')} required error={cErrors.name}>
                      <input
                        type="text"
                        value={cForm.name}
                        onChange={(e) => setC('name', e.target.value)}
                        autoComplete="name"
                        className="h-11 w-full rounded-none border border-input bg-transparent px-3 text-sm outline-none transition-colors focus:border-gold"
                      />
                    </Field>
                    <Field label={t('common.email')} required error={cErrors.email}>
                      <input
                        type="email"
                        value={cForm.email}
                        onChange={(e) => setC('email', e.target.value)}
                        autoComplete="email"
                        className="h-11 w-full rounded-none border border-input bg-transparent px-3 text-sm outline-none transition-colors focus:border-gold"
                      />
                    </Field>
                    <Field label={t('common.phone')} required error={cErrors.phone}>
                      <input
                        type="tel"
                        value={cForm.phone}
                        onChange={(e) => setC('phone', e.target.value)}
                        autoComplete="tel"
                        className="h-11 w-full rounded-none border border-input bg-transparent px-3 text-sm outline-none transition-colors focus:border-gold"
                      />
                    </Field>
                    <Field label={t('booking.preferredDate')} required error={cErrors.preferredDate}>
                      <input
                        type="date"
                        min={todayIso}
                        value={cForm.preferredDate}
                        onChange={(e) => setC('preferredDate', e.target.value)}
                        className="h-11 w-full rounded-none border border-input bg-transparent px-3 text-sm outline-none transition-colors focus:border-gold"
                      />
                    </Field>
                    <Field label={t('booking.preferredTime')}>
                      <select
                        value={cForm.preferredTime}
                        onChange={(e) => setC('preferredTime', e.target.value)}
                        className="h-11 w-full rounded-none border border-input bg-transparent px-3 text-sm outline-none transition-colors focus:border-gold"
                      >
                        <option value={NONE}>{t('common.selectPlaceholder')}</option>
                        {SLOT_KEYS.map((k) => (
                          <option key={k} value={L[k].en}>
                            {L[k][lang]}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label={t('common.message')} className="md:col-span-2">
                      <textarea
                        rows={3}
                        value={cForm.message}
                        onChange={(e) => setC('message', e.target.value)}
                        className="w-full rounded-none border border-input bg-transparent px-3 py-2 text-sm outline-none transition-colors focus:border-gold"
                      />
                    </Field>
                  </div>
                  <div className="mt-7 flex flex-col items-center gap-3">
                    <LuxButton variantStyle="dark" type="submit" disabled={cSubmitting} className="w-full sm:w-auto">
                      <span className="inline-flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5" aria-hidden />
                        {cSubmitting ? t('booking.submitting') : t('booking.scheduleConsult')}
                      </span>
                    </LuxButton>
                    <p className="flex items-center gap-1.5 text-[0.72rem] font-light text-muted-foreground">
                      <Sparkles className="h-3 w-3 text-gold" aria-hidden />
                      {l('reassurance2')}
                      <ChevronRight className="h-3 w-3" aria-hidden />
                    </p>
                  </div>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  )
}
