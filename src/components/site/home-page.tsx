'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore, useT, useLoc } from '@/lib/store'
import { api } from '@/lib/client-api'
import { LuxButton, Kicker, SectionHeading, Reveal, Ornament, StatBlock, StatusBadge, ImageFrame } from '@/components/brand/lux'
import { fmtMoney, fmtDate } from '@/lib/i18n'
import { EVENT_TYPE_LABELS, BRAND } from '@/lib/constants'
import media from '@/lib/media-generated.json'

// ============================================================
// VOW & VISION — Home page (flagship cinematic experience)
// Sections: Hero, Philosophy, Experiences, Destination, Corporate,
// Featured Celebrations, Packages, Venues, Process, Gallery,
// Testimonials, Team, Consultation CTA.
// ============================================================

interface PackageCard {
  id: string; name: string; nameBn: string | null; slug: string; category: string
  coverImage: string; startingPrice: number; pricingType: string; guestCapacity: string | null; duration: string | null; featured: boolean
  description: string; descriptionBn: string | null
}
interface VenueCard {
  id: string; name: string; nameBn: string | null; slug: string; type: string
  coverImage: string; location: string; locationBn: string | null; capacityMin: number; capacityMax: number; priceFrom: number; isFeatured: boolean
}
interface CategoryCard {
  id: string; key: string; name: string; nameBn: string | null; tagline: string | null; taglineBn: string | null
  heroImage: string | null; description: string | null; descriptionBn: string | null
}
interface GalleryCard { id: string; title: string; titleBn: string | null; category: string; imageUrl: string; caption: string | null }
interface TestimonialCard { id: string; clientName: string; clientNameBn: string | null; eventTitle: string | null; location: string | null; quote: string; quoteBn: string | null; rating: number; avatar: string | null }
interface TeamCard { id: string; name: string; nameBn: string | null; role: string; roleBn: string | null; photo: string; bio: string | null; bioBn: string | null }

const IMG = (key: keyof typeof media, idx = 0) => (media as Record<string, string[]>)[key]?.[idx] || ''
const IMGs = (key: keyof typeof media) => (media as Record<string, string[]>)[key] || []

async function get<T>(path: string, fallback: T): Promise<T> {
  try {
    return await api<T>(path)
  } catch {
    return fallback
  }
}

// ---------------- HERO ----------------

function Hero() {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const navigate = useStore((s) => s.navigate)
  const slides = IMGs('hero').length ? IMGs('hero') : [IMG('reception'), IMG('garden')]
  const [idx, setIdx] = useState(0)

  useEffect(() => {
    if (slides.length < 2) return
    const id = setInterval(() => setIdx((i) => (i + 1) % slides.length), 7000)
    return () => clearInterval(id)
  }, [slides.length])

  return (
    <section className="relative flex h-[100svh] min-h-[560px] w-full items-center justify-center overflow-hidden bg-ink">
      {/* Cinematic crossfading slides */}
      <AnimatePresence mode="sync">
        <motion.div
          key={idx}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 2.2, ease: 'easeInOut' }}
        >
          <div
            className="kenburns absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${slides[idx]})` }}
          />
        </motion.div>
      </AnimatePresence>
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/35 to-black/75" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(0,0,0,0.5)_100%)]" />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.2 }}
        >
          <Kicker tone="light">{t('home.heroBadge')}</Kicker>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 0.45 }}
          className="mt-6 font-display text-5xl font-medium leading-[1.05] text-ivory md:text-7xl lg:text-[5.5rem]"
        >
          {lang === 'bn' ? (
            <>
              {t('home.heroTitle1')}
              <br />
              <span className="italic text-gold-bright">{t('home.heroTitle2')}</span>
            </>
          ) : (
            <>
              {t('home.heroTitle1')}
              <br />
              <span className="italic text-gold-bright">{t('home.heroTitle2')}</span>
            </>
          )}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 0.75 }}
          className="mt-6 max-w-2xl text-[0.95rem] font-light leading-relaxed text-ivory/75 md:text-base"
        >
          {t('home.heroSub')}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1.05 }}
          className="mt-10 flex flex-col items-center gap-3 sm:flex-row"
        >
          <LuxButton variantStyle="gold" onClick={() => navigate('/consultation')}>
            {t('home.ctaPrimary')}
          </LuxButton>
          <LuxButton variantStyle="outlineLight" onClick={() => navigate('/packages')}>
            {t('home.ctaSecondary')}
          </LuxButton>
        </motion.div>
      </div>

      {/* Slide indicators */}
      <div className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setIdx(i)}
            aria-label={`Slide ${i + 1}`}
            className={`h-[3px] transition-all duration-700 ${i === idx ? 'w-10 bg-gold-bright' : 'w-5 bg-ivory/30 hover:bg-ivory/60'}`}
          />
        ))}
      </div>

      {/* Scroll hint */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.8, duration: 1 }}
        className="absolute bottom-8 right-8 z-10 hidden flex-col items-center gap-2 md:flex"
      >
        <span className="kicker text-ivory/50">{t('home.scroll')}</span>
        <motion.span
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
          className="text-gold-bright"
        >
          <svg width="14" height="22" viewBox="0 0 14 22" fill="none" aria-hidden>
            <rect x="1" y="1" width="12" height="20" rx="6" stroke="currentColor" strokeWidth="1" />
            <circle cx="7" cy="7" r="1.6" fill="currentColor" />
          </svg>
        </motion.span>
      </motion.div>
    </section>
  )
}

// ---------------- PHILOSOPHY ----------------

function Philosophy() {
  const t = useT()
  const lang = useStore((s) => s.lang)
  return (
    <section className="bg-cream py-20 md:py-28 dark:bg-background">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 md:px-6 lg:grid-cols-2 lg:gap-20">
        <Reveal>
          <div className="relative">
            <ImageFrame src={IMG('planningwork')} alt={t('home.philoTitle')} ratio="aspect-[4/5]" />
            <div className="absolute -bottom-8 -left-4 hidden w-44 overflow-hidden border-4 border-cream shadow-xl md:block dark:border-background">
              <div className="aspect-square">
                { }
                <img src={IMG('champagne')} alt="Celebration detail" className="lux-img" loading="lazy" />
              </div>
            </div>
          </div>
        </Reveal>
        <Reveal delay={0.15}>
          <Kicker className="mb-4">{t('home.philoKicker')}</Kicker>
          <h2 className="font-display text-3xl font-medium leading-tight text-foreground md:text-[2.6rem]">
            {t('home.philoTitle')}
          </h2>
          <p className="mt-6 text-[0.95rem] font-light leading-relaxed text-muted-foreground">
            {t('home.philoBody')}
          </p>
          <div className="mt-10 grid grid-cols-3 gap-6 border-t border-gold/25 pt-8">
            <StatBlock value="480+" label={t('home.philoStat1')} />
            <StatBlock value="14" label={t('home.philoStat2')} />
            <StatBlock value={lang === 'bn' ? '১৩' : '13'} label={t('home.philoStat3')} />
          </div>
        </Reveal>
      </div>
    </section>
  )
}

// ---------------- EXPERIENCES (categories) ----------------

function Experiences() {
  const t = useT()
  const loc = useLoc()
  const navigate = useStore((s) => s.navigate)
  const [cats, setCats] = useState<CategoryCard[]>([])

  useEffect(() => {
    get<{ categories: CategoryCard[] }>('/api/categories', { categories: [] }).then((d) => setCats(d.categories))
  }, [])

  return (
    <section className="py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <Reveal>
          <SectionHeading kicker={t('home.expKicker')} title={t('home.expTitle')} />
        </Reveal>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {(cats.length ? cats : []).map((c, i) => (
            <Reveal key={c.id} delay={i * 0.06}>
              <button
                onClick={() => navigate(`/services/${c.key.toLowerCase()}`)}
                className="group relative block w-full overflow-hidden border border-border bg-card text-left transition-all duration-700 hover:shadow-2xl"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  { }
                  <img
                    src={c.heroImage || IMG('reception')}
                    alt={c.name}
                    loading="lazy"
                    className="lux-img transition-transform duration-[1600ms] group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <h3 className="font-display text-2xl font-medium text-ivory">{loc(c.name, c.nameBn)}</h3>
                    {c.tagline ? (
                      <p className="mt-1 line-clamp-1 text-xs font-light italic text-gold-bright">
                        {loc(c.tagline, c.taglineBn)}
                      </p>
                    ) : null}
                  </div>
                </div>
                <div className="flex items-center justify-between px-5 py-4">
                  <span className="line-clamp-1 text-[0.8rem] font-light text-muted-foreground">
                    {loc(c.description, c.descriptionBn)}
                  </span>
                  <span className="kicker shrink-0 pl-3 text-gold-deep transition-transform duration-500 group-hover:translate-x-1 dark:text-gold-bright">
                    {t('common.explore')} →
                  </span>
                </div>
              </button>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

// ---------------- EDITORIAL SPLIT (destination / corporate) ----------------

function EditorialSplit({
  image,
  kicker,
  title,
  body,
  ctaLabel,
  onCta,
  reverse = false,
  sideImage,
}: {
  image: string
  kicker: string
  title: string
  body: string
  ctaLabel: string
  onCta: () => void
  reverse?: boolean
  sideImage: string
}) {
  return (
    <section className="py-16 md:py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 md:px-6 lg:grid-cols-12 lg:gap-0">
        <Reveal className={`lg:col-span-6 ${reverse ? 'lg:order-2' : ''}`}>
          <div className="relative pr-0 lg:pr-10">
            <div className="aspect-[16/10] overflow-hidden">
              { }
              <img src={image} alt={title} loading="lazy" className="lux-img" />
            </div>
            <div className={`absolute -bottom-6 ${reverse ? '-left-2 lg:left-8' : '-right-2 lg:right-8'} hidden w-36 overflow-hidden border-4 border-background shadow-2xl sm:block`}>
              <div className="aspect-[4/5]">
                { }
                <img src={sideImage} alt="" className="lux-img" loading="lazy" />
              </div>
            </div>
          </div>
        </Reveal>
        <Reveal delay={0.12} className={`lg:col-span-6 ${reverse ? 'lg:order-1 lg:pr-10' : 'lg:pl-10'}`}>
          <Kicker className="mb-4 justify-start">{kicker}</Kicker>
          <h3 className="font-display text-3xl font-medium leading-tight text-foreground md:text-4xl">{title}</h3>
          <p className="mt-5 max-w-xl text-[0.95rem] font-light leading-relaxed text-muted-foreground">{body}</p>
          <div className="mt-8">
            <LuxButton variantStyle="outline" onClick={onCta}>
              {ctaLabel}
            </LuxButton>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

// ---------------- FEATURED CELEBRATIONS ----------------

function FeaturedCelebrations() {
  const t = useT()
  const [items, setItems] = useState<GalleryCard[]>([])

  useEffect(() => {
    get<{ items: GalleryCard[] }>('/api/gallery', { items: [] }).then((d) =>
      setItems(d.items.slice(0, 5))
    )
  }, [])

  if (items.length === 0) return null

  return (
    <section className="bg-sand py-20 md:py-28 dark:bg-card/50">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <Reveal>
          <SectionHeading kicker={t('home.featKicker')} title={t('home.featTitle')} lead={t('home.featBody')} />
        </Reveal>
        <div className="grid gap-5 lg:grid-cols-12">
          {items.slice(0, 1).map((it) => (
            <Reveal key={it.id} className="lg:col-span-7">
              <div className="group relative aspect-[16/11] overflow-hidden">
                { }
                <img src={it.imageUrl} alt={it.title} loading="lazy" className="lux-img transition-transform duration-[1600ms] group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-5 left-5">
                  <StatusBadge label={EVENT_TYPE_LABELS[it.category]?.en || it.category} tone="gold" />
                  <h3 className="mt-2 font-display text-2xl font-medium text-ivory">{it.title}</h3>
                  {it.caption ? <p className="text-xs font-light text-ivory/70">{it.caption}</p> : null}
                </div>
              </div>
            </Reveal>
          ))}
          <div className="grid grid-cols-2 gap-5 lg:col-span-5">
            {items.slice(1, 5).map((it, i) => (
              <Reveal key={it.id} delay={i * 0.05}>
                <div className="group relative aspect-[4/5] overflow-hidden">
                  { }
                  <img src={it.imageUrl} alt={it.title} loading="lazy" className="lux-img transition-transform duration-[1600ms] group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent opacity-80 transition-opacity group-hover:opacity-95" />
                  <div className="absolute bottom-3 left-3 right-3">
                    <p className="line-clamp-1 font-display text-sm font-medium text-ivory">{it.title}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
        <Reveal className="mt-10 text-center">
          <LuxButton variantStyle="outline" onClick={() => useStore.getState().navigate('/portfolio')}>
            {t('common.viewAll')}
          </LuxButton>
        </Reveal>
      </div>
    </section>
  )
}

// ---------------- PACKAGES ----------------

function Packages() {
  const t = useT()
  const loc = useLoc()
  const lang = useStore((s) => s.lang)
  const navigate = useStore((s) => s.navigate)
  const [pkgs, setPkgs] = useState<PackageCard[]>([])

  useEffect(() => {
    get<{ packages: PackageCard[] }>('/api/packages', { packages: [] }).then((d) =>
      setPkgs(d.packages.filter((p) => p.featured).slice(0, 3))
    )
    if (pkgs.length === 0) {
      get<{ packages: PackageCard[] }>('/api/packages', { packages: [] }).then((d) => {
        if (d.packages.filter((p) => p.featured).length === 0) setPkgs(d.packages.slice(0, 3))
      })
    }
     
  }, [])

  return (
    <section className="py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <Reveal>
          <SectionHeading kicker={t('home.pkgKicker')} title={t('home.pkgTitle')} />
        </Reveal>
        <div className="grid gap-6 md:grid-cols-3">
          {pkgs.map((p, i) => (
            <Reveal key={p.id} delay={i * 0.08}>
              <button
                onClick={() => navigate(`/package/${p.slug}`)}
                className="group flex h-full w-full flex-col overflow-hidden border border-border bg-card text-left transition-all duration-700 hover:shadow-2xl"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  { }
                  <img src={p.coverImage} alt={p.name} loading="lazy" className="lux-img transition-transform duration-[1600ms] group-hover:scale-108" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/45 to-transparent" />
                  <div className="absolute right-3 top-3">
                    <StatusBadge label={EVENT_TYPE_LABELS[p.category]?.en || p.category} tone="gold" />
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-display text-2xl font-medium text-foreground">{loc(p.name, p.nameBn)}</h3>
                  <p className="mt-2 line-clamp-2 flex-1 text-[0.83rem] font-light text-muted-foreground">
                    {loc(p.description, p.descriptionBn)}
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                    <div>
                      <span className="kicker text-muted-foreground">{t('common.startingAt')}</span>
                      <p className="font-display text-xl text-gold-deep dark:text-gold-bright">
                        {p.pricingType === 'CUSTOM'
                          ? t('common.customQuote')
                          : p.pricingType === 'PER_PERSON'
                            ? `${fmtMoney(p.startingPrice, lang)} ${t('common.perPerson')}`
                            : fmtMoney(p.startingPrice, lang)}
                      </p>
                    </div>
                    <span className="kicker text-foreground/60 transition-transform duration-500 group-hover:translate-x-1">
                      {t('common.viewDetails')} →
                    </span>
                  </div>
                </div>
              </button>
            </Reveal>
          ))}
        </div>
        <p className="mt-5 text-center text-[0.7rem] font-light italic text-muted-foreground">{t('home.pkgNote')}</p>
        <Reveal className="mt-8 text-center">
          <LuxButton variantStyle="outline" onClick={() => navigate('/packages')}>
            {t('common.viewAll')}
          </LuxButton>
        </Reveal>
      </div>
    </section>
  )
}

// ---------------- VENUES ----------------

function Venues() {
  const t = useT()
  const loc = useLoc()
  const lang = useStore((s) => s.lang)
  const navigate = useStore((s) => s.navigate)
  const [venues, setVenues] = useState<VenueCard[]>([])

  useEffect(() => {
    get<{ venues: VenueCard[] }>('/api/venues', { venues: [] }).then((d) => setVenues(d.venues.slice(0, 3)))
  }, [])

  return (
    <section className="bg-cream py-20 md:py-28 dark:bg-card/50">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <Reveal>
          <SectionHeading kicker={t('home.venueKicker')} title={t('home.venueTitle')} />
        </Reveal>
        <div className="grid gap-6 md:grid-cols-3">
          {venues.map((v, i) => (
            <Reveal key={v.id} delay={i * 0.08}>
              <button
                onClick={() => navigate(`/venue/${v.slug}`)}
                className="group relative block w-full overflow-hidden text-left"
              >
                <div className="relative aspect-[3/4] overflow-hidden">
                  { }
                  <img src={v.coverImage} alt={v.name} loading="lazy" className="lux-img transition-transform duration-[1800ms] group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                  {v.isFeatured ? (
                    <div className="absolute left-3 top-3">
                      <StatusBadge label={t('common.featured')} tone="gold" />
                    </div>
                  ) : null}
                  <div className="absolute bottom-4 left-4 right-4">
                    <h3 className="font-display text-2xl font-medium text-ivory">{loc(v.name, v.nameBn)}</h3>
                    <p className="mt-1 text-xs font-light text-ivory/70">{loc(v.location, v.locationBn)}</p>
                    <div className="mt-3 flex items-center justify-between border-t border-ivory/20 pt-3">
                      <span className="text-[0.7rem] font-light text-ivory/80">
                        {v.capacityMin}–{v.capacityMax} {t('common.guests')}
                      </span>
                      <span className="text-[0.7rem] font-light text-gold-bright">
                        {t('common.from')} {fmtMoney(v.priceFrom, lang)}
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-10 text-center">
          <LuxButton variantStyle="outline" onClick={() => navigate('/venues')}>
            {t('common.viewAll')}
          </LuxButton>
        </Reveal>
      </div>
    </section>
  )
}

// ---------------- PROCESS ----------------

function Process() {
  const t = useT()
  const steps = [
    { n: 'I', title: t('home.process1Title'), body: t('home.process1Body'), img: IMG('planningwork') },
    { n: 'II', title: t('home.process2Title'), body: t('home.process2Body'), img: IMG('floral') },
    { n: 'III', title: t('home.process3Title'), body: t('home.process3Body'), img: IMG('tablesetting') },
    { n: 'IV', title: t('home.process4Title'), body: t('home.process4Body'), img: IMG('dancefloor') },
  ]
  return (
    <section className="py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <Reveal>
          <SectionHeading kicker={t('home.processKicker')} title={t('home.processTitle')} lead={t('home.processNote')} />
        </Reveal>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <Reveal key={s.n} delay={i * 0.1}>
              <div className="group relative">
                <div className="relative aspect-[4/5] overflow-hidden">
                  { }
                  <img src={s.img} alt={s.title} loading="lazy" className="lux-img transition-transform duration-[1600ms] group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  <span className="absolute right-4 top-4 font-display text-4xl italic text-gold-bright/90">{s.n}</span>
                  <div className="absolute bottom-4 left-4 right-4">
                    <h3 className="font-display text-xl font-medium text-ivory">{s.title}</h3>
                  </div>
                </div>
                <p className="mt-3 text-[0.82rem] font-light leading-relaxed text-muted-foreground">{s.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

// ---------------- GALLERY STRIP ----------------

function GalleryStrip() {
  const t = useT()
  const navigate = useStore((s) => s.navigate)
  const [items, setItems] = useState<GalleryCard[]>([])
  const [lightbox, setLightbox] = useState<number | null>(null)

  useEffect(() => {
    get<{ items: GalleryCard[] }>('/api/gallery', { items: [] }).then((d) => setItems(d.items.slice(0, 8)))
  }, [])

  return (
    <section className="py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <Reveal>
          <SectionHeading kicker={t('home.galKicker')} title={t('home.galTitle')} />
        </Reveal>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {items.map((it, i) => (
            <Reveal key={it.id} delay={(i % 4) * 0.05}>
              <button
                onClick={() => setLightbox(i)}
                className="group relative block w-full overflow-hidden"
                aria-label={it.title}
              >
                <div className={`aspect-square overflow-hidden ${i % 3 === 0 ? 'sm:aspect-[4/5]' : ''}`}>
                  { }
                  <img src={it.imageUrl} alt={it.title} loading="lazy" className="lux-img transition-transform duration-[1400ms] group-hover:scale-110" />
                </div>
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                <p className="pointer-events-none absolute bottom-2 left-2 right-2 line-clamp-1 text-left text-[0.7rem] font-light text-ivory opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                  {it.title}
                </p>
              </button>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-10 text-center">
          <LuxButton variantStyle="outline" onClick={() => navigate('/gallery')}>
            {t('common.viewAll')}
          </LuxButton>
        </Reveal>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox !== null && items[lightbox] ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/90 p-4"
            onClick={() => setLightbox(null)}
          >
            <motion.figure
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="max-h-[86vh] max-w-5xl"
              onClick={(e) => e.stopPropagation()}
            >
              { }
              <img src={items[lightbox].imageUrl} alt={items[lightbox].title} className="max-h-[76vh] w-auto object-contain" />
              <figcaption className="mt-4 text-center">
                <p className="font-display text-xl text-ivory">{items[lightbox].title}</p>
                {items[lightbox].caption ? (
                  <p className="mt-1 text-xs font-light text-ivory/60">{items[lightbox].caption}</p>
                ) : null}
              </figcaption>
            </motion.figure>
            <button
              className="absolute right-6 top-6 text-ivory/70 hover:text-ivory"
              onClick={() => setLightbox(null)}
              aria-label={t('common.close')}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  )
}

// ---------------- TESTIMONIALS ----------------

function Testimonials() {
  const t = useT()
  const loc = useLoc()
  const lang = useStore((s) => s.lang)
  const [items, setItems] = useState<TestimonialCard[]>([])
  const [idx, setIdx] = useState(0)

  useEffect(() => {
    get<{ testimonials: TestimonialCard[] }>('/api/testimonials', { testimonials: [] }).then((d) =>
      setItems(d.testimonials.slice(0, 5))
    )
  }, [])

  useEffect(() => {
    if (items.length < 2) return
    const id = setInterval(() => setIdx((i) => (i + 1) % items.length), 6500)
    return () => clearInterval(id)
  }, [items.length])

  if (items.length === 0) return null
  const cur = items[idx]

  return (
    <section className="bg-ink py-20 text-ivory md:py-28 dark:bg-[#0d0a08]">
      <div className="mx-auto max-w-4xl px-4 text-center md:px-6">
        <Reveal>
          <Kicker tone="light" className="justify-center">{t('home.testiKicker')}</Kicker>
          <h2 className="mt-4 font-display text-3xl font-medium md:text-4xl">{t('home.testiTitle')}</h2>
        </Reveal>
        <div className="relative mt-12 min-h-[240px]">
          <AnimatePresence mode="wait">
            <motion.blockquote
              key={cur.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="mb-5 flex items-center justify-center gap-1">
                {Array.from({ length: cur.rating }).map((_, i) => (
                  <svg key={i} width="16" height="16" viewBox="0 0 24 24" className="fill-gold text-gold" aria-hidden>
                    <path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8-6.1-3.4-6.1 3.4 1.4-6.8L2.2 9.1l6.9-.8z" />
                  </svg>
                ))}
              </div>
              <p className="font-display text-2xl font-light italic leading-relaxed text-ivory md:text-[1.7rem]">
                “{loc(cur.quote, cur.quoteBn)}”
              </p>
              <footer className="mt-6">
                <p className="text-sm font-medium text-gold-bright">{loc(cur.clientName, cur.clientNameBn)}</p>
                <p className="mt-1 text-xs font-light text-ivory/50">
                  {cur.eventTitle || ''}{cur.eventTitle && cur.location ? ' · ' : ''}{cur.location || ''}
                </p>
              </footer>
            </motion.blockquote>
          </AnimatePresence>
        </div>
        <div className="mt-10 flex items-center justify-center gap-2">
          {items.map((_, i) => (
            <button
              key={i}
              onClick={() => setIdx(i)}
              aria-label={`Testimonial ${i + 1}`}
              className={`h-1.5 rounded-full transition-all duration-500 ${i === idx ? 'w-8 bg-gold-bright' : 'w-1.5 bg-ivory/30 hover:bg-ivory/60'}`}
            />
          ))}
        </div>
      </div>
      {lang === 'en' ? null : null}
    </section>
  )
}

// ---------------- TEAM ----------------

function Team() {
  const t = useT()
  const loc = useLoc()
  const navigate = useStore((s) => s.navigate)
  const [team, setTeam] = useState<TeamCard[]>([])

  useEffect(() => {
    get<{ team: TeamCard[] }>('/api/team', { team: [] }).then((d) => setTeam(d.team.slice(0, 4)))
  }, [])

  if (team.length === 0) return null

  return (
    <section className="py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <Reveal>
          <SectionHeading kicker={t('home.teamKicker')} title={t('home.teamTitle')} />
        </Reveal>
        <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
          {team.map((m, i) => (
            <Reveal key={m.id} delay={i * 0.07}>
              <div className="group text-center">
                <div className="relative mx-auto aspect-[4/5] max-w-[240px] overflow-hidden">
                  { }
                  <img
                    src={m.photo}
                    alt={m.name}
                    loading="lazy"
                    className="lux-img grayscale-[35%] transition-all duration-[1400ms] group-hover:scale-105 group-hover:grayscale-0"
                  />
                </div>
                <h3 className="mt-4 font-display text-lg font-medium text-foreground">{loc(m.name, m.nameBn)}</h3>
                <p className="kicker mt-1 text-gold-deep dark:text-gold-bright">{loc(m.role, m.roleBn)}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-10 text-center">
          <LuxButton variantStyle="outline" onClick={() => navigate('/team')}>
            {t('common.viewAll')}
          </LuxButton>
        </Reveal>
      </div>
    </section>
  )
}

// ---------------- CTA BAND ----------------

function ConsultationCta() {
  const t = useT()
  const navigate = useStore((s) => s.navigate)
  return (
    <section className="relative overflow-hidden py-24 md:py-32">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${IMG('lighting')})` }}
      />
      <div className="absolute inset-0 bg-black/70" />
      <div className="relative z-10 mx-auto max-w-3xl px-4 text-center md:px-6">
        <Reveal>
          <Ornament tone="light" />
          <h2 className="mt-6 font-display text-3xl font-medium text-ivory md:text-5xl">{t('home.ctaTitle')}</h2>
          <p className="mx-auto mt-5 max-w-xl text-[0.95rem] font-light leading-relaxed text-ivory/75">
            {t('home.ctaBody')}
          </p>
          <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <LuxButton onClick={() => navigate('/consultation')}>{t('home.ctaPrimary')}</LuxButton>
            <LuxButton variantStyle="outlineLight" onClick={() => navigate('/contact')}>
              {t('nav.contact')}
            </LuxButton>
          </div>
          <p className="mt-8 text-[0.7rem] font-light italic text-ivory/50">
            {BRAND.email} · {BRAND.phone}
          </p>
        </Reveal>
      </div>
    </section>
  )
}

// ---------------- PAGE ----------------

export function HomePage() {
  const t = useT()
  const loc = useLoc()
  const navigate = useStore((s) => s.navigate)

  return (
    <div>
      <Hero />
      <Philosophy />

      <EditorialSplit
        image={IMG('beach')}
        sideImage={IMG('bride')}
        kicker={t('home.destKicker')}
        title={t('home.destTitle')}
        body={t('home.destBody')}
        ctaLabel={t('services.cta')}
        onCta={() => navigate('/services/destination')}
      />

      <div className="hairline mx-auto max-w-5xl" />

      <EditorialSplit
        image={IMG('corporategala')}
        sideImage={IMG('conference')}
        kicker={t('home.corpKicker')}
        title={t('home.corpTitle')}
        body={t('home.corpBody')}
        ctaLabel={t('services.cta')}
        onCta={() => navigate('/services/corporate')}
        reverse
      />

      <Experiences />
      <FeaturedCelebrations />
      <Packages />
      <Venues />
      <Process />
      <GalleryStrip />
      <Testimonials />
      <Team />
      <ConsultationCta />
    </div>
  )
}
