'use client'

// ============================================================
// VOW & VISION — Packages list + package detail pages
// ============================================================

import { useState } from 'react'
import { Clock, Users } from 'lucide-react'
import { useStore, useT } from '@/lib/store'
import { fmtMoney } from '@/lib/i18n'
import { EVENT_TYPES } from '@/lib/constants'
import { Kicker, LuxButton, LuxLoader, PageHero, Reveal, SectionHeading, StatusBadge } from '@/components/brand/lux'
import {
  BackLink,
  Chip,
  ChipRow,
  CtaBand,
  DataState,
  EditorialSection,
  eventTypeLabel,
  GalleryShowcase,
  Img,
  m,
  PriceLine,
  useApiData,
  type Package,
  type Venue,
} from './shared'

// ------------------------------------------------------------
// PackagesPage
// ------------------------------------------------------------

export function PackagesPage() {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const loc = (en: string | null | undefined, bn: string | null | undefined) =>
    lang === 'bn' ? (bn && bn.trim()) || en || '' : en || bn || ''
  const navigate = useStore((s) => s.navigate)
  const [filter, setFilter] = useState<string>('ALL')

  const state = useApiData<{ packages: Package[] }>('/api/packages')
  const all = state.data?.packages ?? []
  const filtered = filter === 'ALL' ? all : all.filter((p) => p.category === filter)

  return (
    <main className="flex-1">
      <PageHero image={m('floral', 0)} kicker={t('packages.kicker')} title={t('packages.title')} lead={t('packages.lead')} />

      <EditorialSection>
        <ChipRow className="mb-12 justify-center">
          <Chip active={filter === 'ALL'} onClick={() => setFilter('ALL')}>
            {t('common.all')}
          </Chip>
          {EVENT_TYPES.map((k) => (
            <Chip key={k} active={filter === k} onClick={() => setFilter(k)}>
              {eventTypeLabel(lang, k)}
            </Chip>
          ))}
        </ChipRow>

        <DataState state={state} empty={<EmptyBlock />}>
          {filtered.length === 0 ? (
            <EmptyBlock />
          ) : (
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((p, i) => (
                <Reveal key={p.id} delay={(i % 3) * 0.07}>
                  <button
                    type="button"
                    onClick={() => navigate(`/package/${p.slug}`)}
                    className="group block h-full w-full overflow-hidden border border-border bg-card text-left transition-all duration-500 hover:-translate-y-1 hover:shadow-xl"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <Img
                        src={p.coverImage}
                        alt={loc(p.name, p.nameBn)}
                        className="transition-transform duration-[1400ms] group-hover:scale-[1.06]"
                      />
                      {p.featured ? (
                        <StatusBadge label={t('common.featured')} tone="gold" className="absolute left-4 top-4 z-10 border-gold/60 bg-ink/60 text-gold-bright backdrop-blur-sm" />
                      ) : null}
                    </div>
                    <div className="p-6">
                      <p className="kicker text-gold-deep dark:text-gold-bright">{eventTypeLabel(lang, p.category)}</p>
                      <h3 className="mt-2 font-display text-2xl font-medium leading-snug text-foreground">{loc(p.name, p.nameBn)}</h3>
                      <span className="hairline mt-4 block w-12" aria-hidden />
                      <div className="mt-4 flex items-center gap-5 text-[0.78rem] font-light text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5">
                          <Users className="h-3.5 w-3.5 text-gold" aria-hidden />
                          {p.guestCapacity} {t('common.guests')}
                        </span>
                        {p.duration ? (
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5 text-gold" aria-hidden />
                            {p.duration}
                          </span>
                        ) : null}
                      </div>
                      <div className="mt-5 flex items-center justify-between">
                        <PriceLine pkg={p} />
                        <span className="text-[0.68rem] font-medium uppercase lux-tracking text-muted-foreground transition-colors group-hover:text-gold-deep dark:group-hover:text-gold-bright">
                          {t('common.viewDetails')}
                        </span>
                      </div>
                    </div>
                  </button>
                </Reveal>
              ))}
            </div>
          )}
        </DataState>

        <Reveal className="mt-14 text-center">
          <p className="mx-auto max-w-xl text-[0.72rem] font-light italic text-muted-foreground">{t('packages.priceNote')}</p>
        </Reveal>
      </EditorialSection>

      <CtaBand
        kicker={t('packages.kicker')}
        title={t('home.ctaTitle')}
        body={t('home.ctaBody')}
        ctaLabel={t('home.ctaPrimary')}
        onCta={() => navigate('/consultation')}
        image={m('floral', 3)}
      />
    </main>
  )
}

function EmptyBlock() {
  const t = useT()
  return (
    <div className="mx-auto max-w-md">
      <div className="flex flex-col items-center justify-center gap-3 rounded-sm border border-dashed border-border bg-card px-6 py-14 text-center">
        <h3 className="font-display text-xl text-foreground">{t('packages.empty')}</h3>
      </div>
    </div>
  )
}

// ------------------------------------------------------------
// PackageDetailPage
// ------------------------------------------------------------

export function PackageDetailPage({ slug }: { slug: string }) {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const loc = (en: string | null | undefined, bn: string | null | undefined) =>
    lang === 'bn' ? (bn && bn.trim()) || en || '' : en || bn || ''
  const navigate = useStore((s) => s.navigate)

  const state = useApiData<{ package: Package }>(`/api/packages/${slug}`)
  const pkg = state.data?.package ?? null

  if (!state.loading && state.status === 404) {
    return (
      <main className="flex-1">
        <section className="flex min-h-[70vh] flex-col items-center justify-center gap-6 px-4 pt-28 text-center">
          <p className="font-display text-7xl text-gold/40">404</p>
          <h1 className="font-display text-3xl text-foreground">
            {lang === 'bn' ? 'প্যাকেজটি খুঁজে পাওয়া যায়নি' : 'This collection could not be found'}
          </h1>
          <LuxButton variantStyle="outline" onClick={() => navigate('/packages')}>
            {t('nav.packages')}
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

  if (state.loading || !pkg) {
    return (
      <main className="flex-1">
        <section className="pt-28">
          <LuxLoader className="py-24" label={t('common.loading')} />
        </section>
      </main>
    )
  }

  const images = [pkg.coverImage, ...(pkg.gallery || [])].filter(Boolean)
  const priceNote =
    pkg.pricingType === 'CUSTOM'
      ? t('common.customQuote')
      : pkg.pricingType === 'PER_PERSON'
        ? `${fmtMoney(pkg.startingPrice, lang)} ${t('common.perPerson')}`
        : fmtMoney(pkg.startingPrice, lang)

  return (
    <main className="flex-1">
      <section className="pt-28 md:pt-32">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <BackLink onClick={() => navigate('/packages')} label={t('nav.packages')} />
        </div>
      </section>

      {/* Asymmetric hero: gallery + sticky booking card */}
      <section className="py-10 md:py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="grid gap-10 lg:grid-cols-12">
            <Reveal className="lg:col-span-7">
              <GalleryShowcase images={images} alt={loc(pkg.name, pkg.nameBn)} ratio="aspect-[4/3]" />
            </Reveal>
            <Reveal delay={0.1} className="lg:col-span-5">
              <div className="lg:sticky lg:top-24">
                <div className="border border-border bg-card p-8 shadow-[0_20px_60px_rgba(26,21,18,0.08)]">
                  <p className="kicker text-gold-deep dark:text-gold-bright">{eventTypeLabel(lang, pkg.category)}</p>
                  <h1 className="mt-3 font-display text-3xl font-medium leading-tight text-foreground md:text-4xl">
                    {loc(pkg.name, pkg.nameBn)}
                  </h1>
                  <span className="hairline mt-5 block w-16" aria-hidden />
                  <div className="mt-6">
                    <p className="kicker text-muted-foreground">{t('common.price')}</p>
                    <p className="mt-2 font-display text-3xl text-gold-deep dark:text-gold-bright">{priceNote}</p>
                  </div>
                  <div className="mt-6 grid grid-cols-2 gap-4 border-y border-border py-5">
                    <div>
                      <p className="kicker text-muted-foreground">{t('common.capacity')}</p>
                      <p className="mt-1.5 flex items-center gap-2 text-sm text-foreground">
                        <Users className="h-4 w-4 text-gold" aria-hidden />
                        {pkg.guestCapacity} {t('common.guests')}
                      </p>
                    </div>
                    <div>
                      <p className="kicker text-muted-foreground">{t('common.duration')}</p>
                      <p className="mt-1.5 flex items-center gap-2 text-sm text-foreground">
                        <Clock className="h-4 w-4 text-gold" aria-hidden />
                        {pkg.duration || '—'}
                      </p>
                    </div>
                  </div>
                  <div className="mt-7 space-y-3">
                    <LuxButton
                      variantStyle="gold"
                      className="w-full"
                      onClick={() => navigate('/consultation', { package: pkg.slug })}
                    >
                      {t('common.bookNow')}
                    </LuxButton>
                    <LuxButton
                      variantStyle="outline"
                      className="w-full"
                      onClick={() => document.getElementById('included')?.scrollIntoView({ behavior: 'smooth' })}
                    >
                      {t('common.included')}
                    </LuxButton>
                  </div>
                  <p className="mt-5 text-center text-[0.7rem] font-light italic text-muted-foreground">{t('packages.priceNote')}</p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Included services */}
      <section id="included" className="scroll-mt-24 py-14 md:py-20">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="grid gap-12 lg:grid-cols-12">
            <Reveal className="lg:col-span-5">
              <Kicker>{t('common.included')}</Kicker>
              <h2 className="mt-4 font-display text-3xl font-medium leading-tight text-foreground md:text-4xl">
                {loc('Everything this collection carries', 'এই সংগ্রহে যা অন্তর্ভুক্ত')}
              </h2>
              <span className="hairline mt-6 block w-16" aria-hidden />
              <div className="mt-6 space-y-4 text-[0.95rem] font-light leading-[1.9] text-foreground/80">
                {(loc(pkg.description, pkg.descriptionBn) || '').split('\n').filter(Boolean).map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </Reveal>
            <Reveal delay={0.1} className="lg:col-span-7">
              <ul className="grid gap-3 sm:grid-cols-2">
                {(pkg.includedServices || []).map((s, i) => (
                  <li key={i} className="flex items-start gap-3 border border-border bg-card p-4">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border border-gold/50 bg-gold-soft text-gold-deep dark:bg-gold/15 dark:text-gold-bright">
                      <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden>
                        <path d="M1.5 5.5l2.4 2.4L8.6 2.6" fill="none" stroke="currentColor" strokeWidth="1.4" />
                      </svg>
                    </span>
                    <span className="text-[0.9rem] font-light leading-relaxed text-foreground/85">{loc(s.en, s.bn)}</span>
                  </li>
                ))}
              </ul>

              {pkg.addOns && pkg.addOns.length > 0 ? (
                <div className="mt-10">
                  <h3 className="font-display text-2xl font-medium text-foreground">{t('common.addOns')}</h3>
                  <div className="mt-5 divide-y divide-border border-y border-border">
                    {pkg.addOns.map((a, i) => (
                      <div key={i} className="flex items-center justify-between gap-4 py-3.5">
                        <span className="text-[0.9rem] font-light text-foreground/85">{loc(a.en, a.bn)}</span>
                        <span className="whitespace-nowrap font-display text-lg text-gold-deep dark:text-gold-bright">
                          {a.price != null ? fmtMoney(a.price, lang) : t('common.customQuote')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </Reveal>
          </div>
        </div>
      </section>

      <RelatedVenues />

      <section className="py-10">
        <div className="mx-auto max-w-7xl px-4 text-center md:px-6">
          <p className="mx-auto max-w-xl text-[0.72rem] font-light italic text-muted-foreground">{t('packages.priceNote')}</p>
        </div>
      </section>

      <CtaBand
        kicker={t('booking.kicker')}
        title={t('home.ctaTitle')}
        body={t('home.ctaBody')}
        ctaLabel={t('home.ctaPrimary')}
        onCta={() => navigate('/consultation', { package: pkg.slug })}
        image={images[1] || images[0] || m('floral', 1)}
      />
    </main>
  )
}

function RelatedVenues() {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const loc = (en: string | null | undefined, bn: string | null | undefined) =>
    lang === 'bn' ? (bn && bn.trim()) || en || '' : en || bn || ''
  const navigate = useStore((s) => s.navigate)
  const state = useApiData<{ venues: Venue[] }>('/api/venues')
  const venues = (state.data?.venues ?? []).slice(0, 3)

  if (state.loading || venues.length === 0) return null

  return (
    <EditorialSection tone="alt">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeading kicker={t('nav.venues')} title={lang === 'bn' ? 'যেখানে এটি আয়োজিত হয়' : 'Where it comes to life'} align="left" className="mb-0" />
        <button
          type="button"
          onClick={() => navigate('/venues')}
          className="text-[0.72rem] font-medium uppercase lux-tracking text-gold-deep transition-colors hover:text-gold dark:text-gold-bright"
        >
          {t('common.viewAll')}
        </button>
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        {venues.map((v, i) => (
          <Reveal key={v.id} delay={i * 0.07}>
            <button
              type="button"
              onClick={() => navigate(`/venue/${v.slug}`)}
              className="group block w-full overflow-hidden border border-border bg-card text-left transition-all duration-500 hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <Img src={v.coverImage} alt={loc(v.name, v.nameBn)} className="transition-transform duration-[1400ms] group-hover:scale-[1.06]" />
              </div>
              <div className="p-5">
                <h3 className="font-display text-xl font-medium text-foreground">{loc(v.name, v.nameBn)}</h3>
                <p className="mt-2 text-[0.8rem] font-light text-muted-foreground">
                  {v.capacityMin}–{v.capacityMax} {t('common.guests')}
                </p>
              </div>
            </button>
          </Reveal>
        ))}
      </div>
    </EditorialSection>
  )
}
