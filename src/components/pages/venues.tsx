'use client'

// ============================================================
// VOW & VISION — Venues list + venue detail pages
// (detail includes the date availability checker)
// ============================================================

import { useState } from 'react'
import { CalendarX2, CheckCircle2, Clock, MapPin, Users } from 'lucide-react'
import { useStore, useT } from '@/lib/store'
import { fmtDate, fmtMoney } from '@/lib/i18n'
import { Kicker, LuxButton, LuxLoader, PageHero, Reveal, SectionHeading, StatusBadge } from '@/components/brand/lux'
import {
  BackLink,
  CtaBand,
  DataState,
  EditorialSection,
  GalleryShowcase,
  Img,
  m,
  useApiData,
  venueTypeLabel,
  type Venue,
} from './shared'

// ------------------------------------------------------------
// VenuesPage
// ------------------------------------------------------------

export function VenuesPage() {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const loc = (en: string | null | undefined, bn: string | null | undefined) =>
    lang === 'bn' ? (bn && bn.trim()) || en || '' : en || bn || ''
  const navigate = useStore((s) => s.navigate)

  const state = useApiData<{ venues: Venue[] }>('/api/venues')
  const venues = state.data?.venues ?? []

  return (
    <main className="flex-1">
      <PageHero image={m('ballroom', 0)} kicker={t('venues.kicker')} title={t('venues.title')} lead={t('venues.lead')} />

      <EditorialSection>
        <DataState
          state={state}
          empty={
            <div className="mx-auto max-w-md">
              <div className="flex flex-col items-center justify-center gap-3 rounded-sm border border-dashed border-border bg-card px-6 py-14 text-center">
                <h3 className="font-display text-xl text-foreground">{lang === 'bn' ? 'এখনো কোনো ভেন্যু যোগ করা হয়নি' : 'No venues published yet'}</h3>
              </div>
            </div>
          }
        >
          {venues.length === 0 ? (
            <div className="mx-auto max-w-md">
              <div className="flex flex-col items-center justify-center gap-3 rounded-sm border border-dashed border-border bg-card px-6 py-14 text-center">
                <h3 className="font-display text-xl text-foreground">{lang === 'bn' ? 'এখনো কোনো ভেন্যু যোগ করা হয়নি' : 'No venues published yet'}</h3>
              </div>
            </div>
          ) : (
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {venues.map((v, i) => (
                <Reveal key={v.id} delay={(i % 3) * 0.07}>
                  <button
                    type="button"
                    onClick={() => navigate(`/venue/${v.slug}`)}
                    className="group block h-full w-full overflow-hidden border border-border bg-card text-left transition-all duration-500 hover:-translate-y-1.5 hover:shadow-xl"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <Img
                        src={v.coverImage}
                        alt={loc(v.name, v.nameBn)}
                        className="transition-transform duration-[1500ms] group-hover:scale-[1.07]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-ink/40 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" aria-hidden />
                      {v.isFeatured ? (
                        <StatusBadge label={t('common.featured')} tone="gold" className="absolute left-4 top-4 z-10 border-gold/60 bg-ink/60 text-gold-bright backdrop-blur-sm" />
                      ) : null}
                    </div>
                    <div className="p-6">
                      <p className="kicker text-gold-deep dark:text-gold-bright">{venueTypeLabel(lang, v.type)}</p>
                      <h3 className="mt-2 font-display text-2xl font-medium leading-snug text-foreground">{loc(v.name, v.nameBn)}</h3>
                      <p className="mt-2 flex items-center gap-1.5 text-[0.82rem] font-light text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5 text-gold" aria-hidden />
                        {loc(v.location, v.locationBn)}
                      </p>
                      <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                        <span className="inline-flex items-center gap-1.5 text-[0.8rem] font-light text-muted-foreground">
                          <Users className="h-3.5 w-3.5 text-gold" aria-hidden />
                          {v.capacityMin}–{v.capacityMax} {t('common.guests')}
                        </span>
                        <span className="font-display text-lg text-gold-deep dark:text-gold-bright">
                          {t('common.from')} {fmtMoney(v.priceFrom, lang)}
                        </span>
                      </div>
                    </div>
                  </button>
                </Reveal>
              ))}
            </div>
          )}
        </DataState>
      </EditorialSection>

      <CtaBand
        kicker={t('venues.kicker')}
        title={t('home.ctaTitle')}
        body={t('home.ctaBody')}
        ctaLabel={t('home.ctaPrimary')}
        onCta={() => navigate('/consultation')}
        image={m('ballroom', 3)}
      />
    </main>
  )
}

// ------------------------------------------------------------
// VenueDetailPage
// ------------------------------------------------------------

type AvailState =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'error' }
  | { kind: 'done'; available: boolean; date: string }

export function VenueDetailPage({ slug }: { slug: string }) {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const loc = (en: string | null | undefined, bn: string | null | undefined) =>
    lang === 'bn' ? (bn && bn.trim()) || en || '' : en || bn || ''
  const navigate = useStore((s) => s.navigate)

  const state = useApiData<{ venue: Venue; bookedDates: string[] }>(`/api/venues/${slug}`)
  const venue = state.data?.venue ?? null
  const bookedDates = state.data?.bookedDates ?? []

  const [date, setDate] = useState('')
  const [avail, setAvail] = useState<AvailState>({ kind: 'idle' })
  const todayIso = new Date().toISOString().slice(0, 10)

  const checkAvailability = async () => {
    if (!venue || !date) return
    setAvail({ kind: 'loading' })
    try {
      const res = await fetch(
        `/api/venues/availability?venueId=${encodeURIComponent(venue.id)}&date=${encodeURIComponent(date)}`,
        { credentials: 'same-origin' }
      )
      const data = (await res.json()) as { available?: boolean }
      if (!res.ok) throw new Error('failed')
      setAvail({ kind: 'done', available: !!data.available, date })
    } catch {
      setAvail({ kind: 'error' })
    }
  }

  if (!state.loading && state.status === 404) {
    return (
      <main className="flex-1">
        <section className="flex min-h-[70vh] flex-col items-center justify-center gap-6 px-4 pt-28 text-center">
          <p className="font-display text-7xl text-gold/40">404</p>
          <h1 className="font-display text-3xl text-foreground">
            {lang === 'bn' ? 'ভেন্যুটি খুঁজে পাওয়া যায়নি' : 'This venue could not be found'}
          </h1>
          <LuxButton variantStyle="outline" onClick={() => navigate('/venues')}>
            {t('nav.venues')}
          </LuxButton>
        </section>
      </main>
    )
  }

  if (state.error) {
    return (
      <main className="flex-1">
        <section className="flex min-h-[70vh] flex-col items-center justify-center px-4 pt-28 text-center">
          <div className="flex flex-col items-center justify-center gap-3 rounded-sm border border-dashed border-border bg-card px-6 py-14 text-center">
            <h3 className="font-display text-xl text-foreground">{t('common.error')}</h3>
            <LuxButton variantStyle="outline" onClick={state.reload}>
              {t('common.confirm')}
            </LuxButton>
          </div>
        </section>
      </main>
    )
  }

  if (state.loading || !venue) {
    return (
      <main className="flex-1">
        <section className="pt-28">
          <LuxLoader className="py-24" label={t('common.loading')} />
        </section>
      </main>
    )
  }

  const images = [venue.coverImage, ...(venue.images || [])].filter(Boolean)
  const upcomingBooked = bookedDates.filter((d) => d >= todayIso).slice(0, 4)

  return (
    <main className="flex-1">
      <section className="pt-28 md:pt-32">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <BackLink onClick={() => navigate('/venues')} label={t('nav.venues')} />
        </div>
      </section>

      {/* Gallery + facts */}
      <section className="py-10 md:py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="grid gap-10 lg:grid-cols-12">
            <Reveal className="lg:col-span-7">
              <GalleryShowcase images={images} alt={loc(venue.name, venue.nameBn)} ratio="aspect-[4/3]" />
            </Reveal>
            <Reveal delay={0.1} className="lg:col-span-5">
              <div className="lg:sticky lg:top-24">
                <div className="border border-border bg-card p-8 shadow-[0_20px_60px_rgba(26,21,18,0.08)]">
                  <StatusBadge label={venueTypeLabel(lang, venue.type)} tone="gold" />
                  <h1 className="mt-4 font-display text-3xl font-medium leading-tight text-foreground md:text-4xl">
                    {loc(venue.name, venue.nameBn)}
                  </h1>
                  <p className="mt-3 flex items-center gap-2 text-[0.9rem] font-light text-muted-foreground">
                    <MapPin className="h-4 w-4 shrink-0 text-gold" aria-hidden />
                    {loc(venue.location, venue.locationBn)}
                  </p>
                  <span className="hairline mt-5 block w-16" aria-hidden />
                  <div className="mt-6 grid grid-cols-2 gap-4">
                    <div className="border border-border p-4">
                      <p className="kicker text-muted-foreground">{t('venues.capacity')}</p>
                      <p className="mt-2 flex items-center gap-2 text-sm text-foreground">
                        <Users className="h-4 w-4 text-gold" aria-hidden />
                        {venue.capacityMin}–{venue.capacityMax}
                      </p>
                    </div>
                    <div className="border border-border p-4">
                      <p className="kicker text-muted-foreground">{t('venues.priceFrom')}</p>
                      <p className="mt-2 font-display text-lg text-gold-deep dark:text-gold-bright">
                        {fmtMoney(venue.priceFrom, lang)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-7">
                    <LuxButton variantStyle="gold" className="w-full" onClick={() => navigate('/consultation', { venue: venue.slug })}>
                      {t('common.bookNow')}
                    </LuxButton>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Description + amenities */}
      <EditorialSection tone="alt">
        <div className="grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <SectionHeading
              kicker={t('venues.kicker')}
              title={loc('An estate of quiet drama', 'শান্ত দৃশ্যপটের এক এস্টেট')}
              align="left"
              titleClassName="md:text-[2.2rem]"
            />
            <div className="space-y-5 text-[0.97rem] font-light leading-[1.9] text-foreground/80">
              {(loc(venue.description, venue.descriptionBn) || '').split('\n').filter(Boolean).map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-5">
            <Kicker>{t('common.amenities')}</Kicker>
            <ul className="mt-6 grid gap-3">
              {(venue.amenities || []).map((a, i) => (
                <li key={i} className="flex items-start gap-3 border border-border bg-card p-4">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border border-gold/50 bg-gold-soft text-gold-deep dark:bg-gold/15 dark:text-gold-bright">
                    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden>
                      <path d="M1.5 5.5l2.4 2.4L8.6 2.6" fill="none" stroke="currentColor" strokeWidth="1.4" />
                    </svg>
                  </span>
                  <span className="text-[0.9rem] font-light leading-relaxed text-foreground/85">{loc(a.en, a.bn)}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </EditorialSection>

      {/* Availability checker */}
      <EditorialSection>
        <div className="mx-auto max-w-3xl">
          <SectionHeading kicker={t('venues.kicker')} title={t('venues.checkAvailability')} align="center" />
          <Reveal>
            <div className="border border-border bg-card p-8 shadow-[0_16px_50px_rgba(26,21,18,0.07)]">
              <label className="mb-1.5 block text-[0.7rem] font-medium uppercase lux-tracking text-foreground/70" htmlFor="venue-avail-date">
                {t('venues.selectDate')}
              </label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  id="venue-avail-date"
                  type="date"
                  min={todayIso}
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value)
                    setAvail({ kind: 'idle' })
                  }}
                  className="h-11 flex-1 rounded-none border border-input bg-transparent px-4 text-sm text-foreground outline-none transition-colors focus:border-gold"
                />
                <LuxButton variantStyle="dark" onClick={checkAvailability} disabled={!date}>
                  {t('venues.checkAvailability')}
                </LuxButton>
              </div>
              <p className="mt-3 text-[0.72rem] font-light text-muted-foreground">{t('venues.availHint')}</p>

              <div className="mt-6" aria-live="polite">
                {avail.kind === 'loading' ? (
                  <p className="flex items-center gap-2 text-sm font-light text-muted-foreground">
                    <Clock className="h-4 w-4 animate-pulse text-gold" aria-hidden />
                    {t('common.loading')}
                  </p>
                ) : null}
                {avail.kind === 'error' ? (
                  <StatusBadge label={t('common.error')} tone="amber" />
                ) : null}
                {avail.kind === 'done' && avail.available ? (
                  <div className="flex items-center gap-3 border border-[#c4d4bd] bg-[#e8efe4] px-5 py-4 dark:border-[#3d4a37] dark:bg-[#2a3127]">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[#4a6b41] dark:text-[#a9c9a0]" aria-hidden />
                    <span className="text-sm text-[#4a6b41] dark:text-[#a9c9a0]">{t('venues.available')}</span>
                  </div>
                ) : null}
                {avail.kind === 'done' && !avail.available ? (
                  <div className="flex items-center gap-3 border border-[#e2d3ae] bg-[#f7edd8] px-5 py-4 dark:border-[#4a3d22] dark:bg-[#33291a]">
                    <CalendarX2 className="h-5 w-5 shrink-0 text-[#8c6d24] dark:text-[#dfc284]" aria-hidden />
                    <span className="text-sm text-[#8c6d24] dark:text-[#dfc284]">{t('venues.booked')}</span>
                  </div>
                ) : null}
              </div>

              {upcomingBooked.length > 0 ? (
                <div className="mt-6 border-t border-border pt-5">
                  <p className="kicker text-muted-foreground">
                    {lang === 'bn' ? 'সাম্প্রতিক সংরক্ষিত তারিখ' : 'Recently reserved dates'}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {upcomingBooked.map((d) => (
                      <StatusBadge key={d} label={fmtDate(d, lang)} tone="neutral" />
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </Reveal>
        </div>
      </EditorialSection>

      <CtaBand
        kicker={t('venues.kicker')}
        title={t('home.ctaTitle')}
        body={t('home.ctaBody')}
        ctaLabel={t('home.ctaPrimary')}
        onCta={() => navigate('/consultation', { venue: venue.slug })}
        image={images[1] || images[0] || m('ballroom', 4)}
      />
    </main>
  )
}
