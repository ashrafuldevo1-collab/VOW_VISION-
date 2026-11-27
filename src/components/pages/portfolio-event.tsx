'use client'

// ============================================================
// VOW & VISION — Portfolio grid + event case-study pages
// ============================================================

import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, CalendarDays, MapPin } from 'lucide-react'
import { useStore, useT } from '@/lib/store'
import { fmtDate } from '@/lib/i18n'
import { EVENT_TYPES, EVENT_STATUS_LABELS } from '@/lib/constants'
import { Kicker, LuxButton, LuxLoader, PageHero, Reveal, SectionHeading, StatusBadge } from '@/components/brand/lux'
import {
  ArrowLink,
  ChipRow,
  CtaBand,
  DataState,
  EditorialSection,
  eventTypeLabel,
  Img,
  LightboxFrame,
  m,
  useApiData,
  type EventDetail,
  type GalleryItem,
  type Package,
} from './shared'

// ------------------------------------------------------------
// PortfolioPage — editorial case-study grid with lightbox
// ------------------------------------------------------------

export function PortfolioPage() {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const loc = (en: string | null | undefined, bn: string | null | undefined) =>
    lang === 'bn' ? (bn && bn.trim()) || en || '' : en || bn || ''
  const navigate = useStore((s) => s.navigate)
  const [filter, setFilter] = useState<string>('ALL')
  const [lightbox, setLightbox] = useState<number | null>(null)

  const gallery = useApiData<{ items: GalleryItem[] }>('/api/gallery')
  const packages = useApiData<{ packages: Package[] }>('/api/packages')

  const allItems = gallery.data?.items ?? []
  const filtered = useMemo(
    () => (filter === 'ALL' ? allItems : allItems.filter((it) => it.category === filter)),
    [allItems, filter]
  )
  const featuredPackages = (packages.data?.packages ?? []).filter((p) => p.featured).slice(0, 3)

  const openLightbox = (i: number) => setLightbox(i)
  const step = (d: number) => {
    setLightbox((cur) => (cur == null ? cur : (cur + d + filtered.length) % filtered.length))
  }

  return (
    <main className="flex-1">
      <PageHero image={m('dancefloor', 0)} kicker={t('portfolio.kicker')} title={t('portfolio.title')} lead={t('portfolio.lead')} />

      <EditorialSection>
        <ChipRow className="mb-12 justify-center">
          <button type="button" aria-pressed={filter === 'ALL'} onClick={() => setFilter('ALL')} className={chipCls(filter === 'ALL')}>
            {t('common.all')}
          </button>
          {EVENT_TYPES.map((k) => (
            <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)} className={chipCls(filter === k)}>
              {eventTypeLabel(lang, k)}
            </button>
          ))}
        </ChipRow>

        <DataState state={gallery} empty={
          <div className="mx-auto max-w-md">
            <div className="flex flex-col items-center justify-center gap-3 rounded-sm border border-dashed border-border bg-card px-6 py-14 text-center">
              <h3 className="font-display text-xl text-foreground">{lang === 'bn' ? 'এই বিভাগে এখনো কোনো গল্প নেই' : 'No stories in this category yet'}</h3>
            </div>
          </div>
        }>
          {filtered.length === 0 ? (
            <div className="mx-auto max-w-md">
              <div className="flex flex-col items-center justify-center gap-3 rounded-sm border border-dashed border-border bg-card px-6 py-14 text-center">
                <h3 className="font-display text-xl text-foreground">{lang === 'bn' ? 'এই বিভাগে এখনো কোনো গল্প নেই' : 'No stories in this category yet'}</h3>
              </div>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((item, i) => {
                const title = loc(item.title, item.titleBn)
                const big = i === 0
                return (
                  <Reveal key={item.id} delay={Math.min(i, 5) * 0.05} className={big ? 'md:col-span-2' : ''}>
                    <button
                      type="button"
                      onClick={() => openLightbox(i)}
                      className={`group relative block w-full overflow-hidden ${big ? 'aspect-[16/9]' : 'aspect-[4/3]'}`}
                    >
                      <Img
                        src={item.imageUrl}
                        alt={title}
                        className="transition-transform duration-[1600ms] group-hover:scale-[1.07]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-transparent opacity-80 transition-opacity duration-700 group-hover:opacity-100" aria-hidden />
                      <div className="absolute bottom-0 left-0 right-0 p-5 text-left">
                        <StatusBadge label={eventTypeLabel(lang, item.category)} tone="gold" className="border-gold/60 bg-ink/50 text-gold-bright backdrop-blur-sm" />
                        <h3 className={`mt-3 font-display font-medium text-ivory ${big ? 'text-3xl md:text-4xl' : 'text-xl'}`}>{title}</h3>
                        {item.caption ? (
                          <p className="mt-1.5 line-clamp-2 text-[0.82rem] font-light text-ivory/75">{item.caption}</p>
                        ) : null}
                      </div>
                    </button>
                  </Reveal>
                )
              })}
            </div>
          )}
        </DataState>
      </EditorialSection>

      {/* Featured experiences */}
      {featuredPackages.length > 0 ? (
        <EditorialSection tone="alt">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading kicker={t('packages.kicker')} title={lang === 'bn' ? 'বিশেষভাবে উপস্থাপিত অভিজ্ঞতা' : 'Featured Experiences'} align="left" className="mb-0" />
            <ArrowLink onClick={() => navigate('/packages')}>{t('common.viewAll')}</ArrowLink>
          </div>
          <div className="grid gap-6 lg:grid-cols-3">
            {featuredPackages.map((p, i) => (
              <Reveal key={p.id} delay={i * 0.07}>
                <button
                  type="button"
                  onClick={() => navigate(`/package/${p.slug}`)}
                  className="group flex h-full w-full flex-col overflow-hidden border border-border bg-card text-left transition-all duration-500 hover:-translate-y-1 hover:shadow-xl sm:flex-row lg:flex-col"
                >
                  <div className="relative w-full shrink-0 overflow-hidden sm:w-40 lg:w-full">
                    <Img src={p.coverImage} alt={loc(p.name, p.nameBn)} className="aspect-[4/3] sm:h-full lg:aspect-[16/10] lg:h-auto transition-transform duration-[1400ms] group-hover:scale-[1.06]" />
                  </div>
                  <div className="flex flex-1 items-center justify-between gap-4 p-5">
                    <div>
                      <h3 className="font-display text-xl font-medium text-foreground">{loc(p.name, p.nameBn)}</h3>
                      <p className="mt-1 kicker text-muted-foreground">{eventTypeLabel(lang, p.category)}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-gold transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
                  </div>
                </button>
              </Reveal>
            ))}
          </div>
        </EditorialSection>
      ) : null}

      <CtaBand
        kicker={t('portfolio.kicker')}
        title={lang === 'bn' ? 'আপনার গল্পটি পরবর্তী হোক' : 'Let your story be next'}
        body={t('home.ctaBody')}
        ctaLabel={t('home.ctaPrimary')}
        onCta={() => navigate('/consultation')}
        image={m('dancefloor', 3)}
      />

      {lightbox != null && filtered[lightbox] ? (
        <LightboxFrame
          src={filtered[lightbox].imageUrl}
          alt={loc(filtered[lightbox].title, filtered[lightbox].titleBn)}
          caption={eventTypeLabel(lang, filtered[lightbox].category)}
          onClose={() => setLightbox(null)}
          onPrev={() => step(-1)}
          onNext={() => step(1)}
        />
      ) : null}
    </main>
  )
}

function chipCls(active: boolean) {
  return [
    'rounded-none border px-4 py-2 text-[0.66rem] font-medium uppercase lux-tracking transition-all duration-300',
    active
      ? 'border-gold bg-gold text-primary-foreground shadow-[0_6px_22px_rgba(161,126,53,0.28)]'
      : 'border-border bg-transparent text-muted-foreground hover:border-gold/60 hover:text-gold-deep dark:hover:text-gold-bright',
  ].join(' ')
}

// ------------------------------------------------------------
// EventDetailPage — case study for a specific celebration
// ------------------------------------------------------------

export function EventDetailPage({ id }: { id: string }) {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const loc = (en: string | null | undefined, bn: string | null | undefined) =>
    lang === 'bn' ? (bn && bn.trim()) || en || '' : en || bn || ''
  const navigate = useStore((s) => s.navigate)

  const state = useApiData<{ event: EventDetail }>(`/api/events/${id}`)
  const ev = state.data?.event ?? null

  if (!state.loading && state.status === 404) {
    return (
      <main className="flex-1">
        <section className="flex min-h-[70vh] flex-col items-center justify-center gap-6 px-4 pt-28 text-center">
          <p className="font-display text-7xl text-gold/40">404</p>
          <h1 className="font-display text-3xl text-foreground">
            {lang === 'bn' ? 'আয়োজনটি খুঁজে পাওয়া যায়নি' : 'This celebration could not be found'}
          </h1>
          <LuxButton variantStyle="outline" onClick={() => navigate('/portfolio')}>
            {t('nav.portfolio')}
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

  if (state.loading || !ev) {
    return (
      <main className="flex-1">
        <section className="pt-28">
          <LuxLoader className="py-24" label={t('common.loading')} />
        </section>
      </main>
    )
  }

  const heroImage = ev.venue?.coverImage || ev.package?.coverImage || m('reception', 0)
  const statusLabel = EVENT_STATUS_LABELS[ev.status]
  const paragraphs = (ev.description || '').split('\n').filter(Boolean)

  return (
    <main className="flex-1">
      {/* Cinematic full-width image */}
      <section className="relative h-[64vh] min-h-[420px] w-full overflow-hidden">
        <motion.div
          initial={{ scale: 1.08, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          <Img src={heroImage} alt={ev.title} loading="eager" className="lux-img" />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/30 to-ink/40" aria-hidden />
        <div className="absolute inset-x-0 bottom-0 z-10 pb-12">
          <div className="mx-auto max-w-7xl px-4 md:px-6">
            <Reveal>
              <Kicker tone="light">{eventTypeLabel(lang, ev.type)}</Kicker>
              <h1 className="mt-4 max-w-3xl font-display text-4xl font-medium leading-[1.1] text-ivory md:text-6xl">{ev.title}</h1>
              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-[0.85rem] font-light text-ivory/80">
                <span className="inline-flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-gold-bright" aria-hidden />
                  {fmtDate(ev.eventDate, lang)}
                </span>
                {ev.location ? (
                  <span className="inline-flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-gold-bright" aria-hidden />
                    {ev.location}
                  </span>
                ) : null}
                {statusLabel ? <StatusBadge label={lang === 'bn' ? statusLabel.bn : statusLabel.en} tone={statusLabel.tone} /> : null}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Description + link cards */}
      <EditorialSection>
        <div className="grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <Kicker>{t('portfolio.kicker')}</Kicker>
            <h2 className="mt-4 font-display text-3xl font-medium leading-tight text-foreground md:text-4xl">
              {lang === 'bn' ? 'আয়োজনটি সম্পর্কে' : 'About this celebration'}
            </h2>
            <span className="hairline mt-6 block w-16" aria-hidden />
            <div className="mt-6 space-y-5 text-[0.98rem] font-light leading-[1.9] text-foreground/80">
              {paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </Reveal>
          <Reveal delay={0.12} className="lg:col-span-5">
            <div className="space-y-6">
              {ev.venue ? (
                <button
                  type="button"
                  onClick={() => navigate(`/venue/${ev.venue!.slug}`)}
                  className="group block w-full overflow-hidden border border-border bg-card text-left transition-all duration-500 hover:shadow-xl"
                >
                  <div className="relative aspect-[16/9] overflow-hidden">
                    <Img src={ev.venue.coverImage} alt={ev.venue.name} className="transition-transform duration-[1400ms] group-hover:scale-[1.06]" />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent" aria-hidden />
                    <p className="absolute bottom-3 left-4 kicker text-gold-bright">{t('nav.venues')}</p>
                  </div>
                  <div className="flex items-center justify-between gap-4 p-5">
                    <div>
                      <h3 className="font-display text-xl font-medium text-foreground">{ev.venue.name}</h3>
                      <p className="mt-1 flex items-center gap-1.5 text-[0.8rem] font-light text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5 text-gold" aria-hidden />
                        {ev.venue.location}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-gold transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
                  </div>
                </button>
              ) : null}
              {ev.package ? (
                <button
                  type="button"
                  onClick={() => navigate(`/package/${ev.package!.slug}`)}
                  className="group block w-full overflow-hidden border border-border bg-card text-left transition-all duration-500 hover:shadow-xl"
                >
                  <div className="relative aspect-[16/9] overflow-hidden">
                    <Img src={ev.package.coverImage} alt={ev.package.name} className="transition-transform duration-[1400ms] group-hover:scale-[1.06]" />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent" aria-hidden />
                    <p className="absolute bottom-3 left-4 kicker text-gold-bright">{t('nav.packages')}</p>
                  </div>
                  <div className="flex items-center justify-between gap-4 p-5">
                    <h3 className="font-display text-xl font-medium text-foreground">{ev.package.name}</h3>
                    <ArrowRight className="h-4 w-4 shrink-0 text-gold transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
                  </div>
                </button>
              ) : null}
            </div>
          </Reveal>
        </div>
      </EditorialSection>

      <CtaBand
        kicker={t('portfolio.kicker')}
        title={lang === 'bn' ? 'এমন কিছু পরিকল্পনা করুন' : 'Plan something like this'}
        body={t('home.ctaBody')}
        ctaLabel={t('home.ctaPrimary')}
        onCta={() => navigate('/consultation', { type: ev.type })}
        image={m('dancefloor', 2)}
      />
    </main>
  )
}
