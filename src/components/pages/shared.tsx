'use client'

// ============================================================
// VOW & VISION — Public pages shared kit
// Types, data hooks and editorial primitives used across the
// public site pages (owned by task 2-d).
// ============================================================

import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertCircle, Check, ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useStore, useT } from '@/lib/store'
import { api, ApiError } from '@/lib/client-api'
import { BLOG_CATEGORY_LABELS, EVENT_TYPE_LABELS, VENUE_TYPE_LABELS } from '@/lib/constants'
import { fmtMoney } from '@/lib/i18n'
import {
  EmptyState,
  Kicker,
  LuxButton,
  LuxLoader,
  Ornament,
  Reveal,
} from '@/components/brand/lux'
import media from '@/lib/media-generated.json'

// ------------------------------------------------------------
// Media helpers (curated imagery with graceful fallback)
// ------------------------------------------------------------

const MEDIA = media as unknown as Record<string, string[]>

/** Curated image by media key + index. Always guard with a fallback at call sites. */
export function m(key: string, i = 0): string {
  const arr = MEDIA[key]
  return (arr && arr[i]) || ''
}

// ------------------------------------------------------------
// API contract types (public site slice)
// ------------------------------------------------------------

export interface CategoryHighlight {
  title: string
  titleBn: string
  en: string
  bn: string
}

export interface Category {
  id: string
  key: string
  name: string
  nameBn: string
  tagline: string
  taglineBn: string
  description: string
  descriptionBn: string
  longDescription: string
  longDescriptionBn: string
  heroImage: string
  gallery: string[]
  highlights: CategoryHighlight[]
  order: number
}

export interface Bilingual {
  en: string
  bn: string
}

export interface AddOn extends Bilingual {
  price: number
}

export interface Package {
  id: string
  name: string
  nameBn: string
  slug: string
  category: string
  description: string
  descriptionBn: string
  coverImage: string
  gallery: string[]
  startingPrice: number
  currency: string
  pricingType: 'FIXED' | 'PER_PERSON' | 'CUSTOM'
  includedServices: Bilingual[]
  addOns: AddOn[]
  guestCapacity: number
  duration: string
  featured: boolean
  isAvailable: boolean
  order: number
}

export interface Venue {
  id: string
  name: string
  nameBn: string
  slug: string
  type: string
  description: string
  descriptionBn: string
  location: string
  locationBn: string
  capacityMin: number
  capacityMax: number
  priceFrom: number
  coverImage: string
  images: string[]
  amenities: Bilingual[]
  isFeatured: boolean
}

export interface Vendor {
  id: string
  businessName: string
  businessNameBn: string
  category: string
  contactPerson: string
  phone: string
  email: string
  description: string
  coverImage: string
  portfolioImages: string[]
  serviceAreas: string[]
  availabilityStatus: 'AVAILABLE' | 'BUSY' | 'UNAVAILABLE'
  rating: number
}

export interface Testimonial {
  id: string
  clientName: string
  clientNameBn: string
  eventTitle: string
  eventType: string
  location: string
  quote: string
  quoteBn: string
  rating: number
  avatar: string
}

export interface TeamMember {
  id: string
  name: string
  nameBn: string
  role: string
  roleBn: string
  bio: string
  bioBn: string
  photo: string
  email: string
}

export interface Post {
  id: string
  title: string
  titleBn: string
  slug: string
  excerpt: string
  excerptBn: string
  coverImage: string
  category: string
  author: string
  readTime: number
  publishedAt: string
}

export interface FullPost extends Post {
  content: string
  contentBn: string
}

export interface GalleryItem {
  id: string
  title: string
  titleBn: string
  category: string
  imageUrl: string
  caption: string
}

export interface EventDetail {
  id: string
  title: string
  type: string
  status: string
  eventDate: string
  location: string
  description: string
  venue: { name: string; slug: string; coverImage: string; location: string } | null
  package: { name: string; slug: string; coverImage: string } | null
}

export interface Settings {
  about: {
    leadEn: string
    leadBn: string
    stats: { events: number; destinations: number; years: number }
    images: string[]
  }
  social: { instagram: string; facebook: string; youtube: string; linkedin: string }
}

// ------------------------------------------------------------
// Local-bilingual hook — for page-specific copy outside the dict
// ------------------------------------------------------------

export function useL<T extends Record<string, { en: string; bn: string }>>(L: T) {
  const lang = useStore((s) => s.lang)
  return (key: keyof T): string => {
    const entry = L[key]
    if (!entry) return String(key)
    return (lang === 'bn' && entry.bn && entry.bn.trim()) || entry.en
  }
}

// ------------------------------------------------------------
// Label helpers (constants -> localized strings)
// ------------------------------------------------------------

export function eventTypeLabel(lang: 'en' | 'bn', type: string): string {
  const l = EVENT_TYPE_LABELS[type]
  if (!l) return type
  return lang === 'bn' ? l.bn : l.en
}

export function venueTypeLabel(lang: 'en' | 'bn', type: string): string {
  const l = VENUE_TYPE_LABELS[type]
  if (!l) return type
  return lang === 'bn' ? l.bn : l.en
}

export function blogCategoryLabel(lang: 'en' | 'bn', cat: string): string {
  const l = BLOG_CATEGORY_LABELS[cat]
  if (!l) return cat
  return lang === 'bn' ? l.bn : l.en
}

// ------------------------------------------------------------
// Data fetching — graceful loading / error / empty composition
// ------------------------------------------------------------

export interface ApiState<T> {
  data: T | null
  loading: boolean
  error: boolean
  status: number | null
  reload: () => void
}

export function useApiData<T>(path: string | null): ApiState<T> {
  // Per-path results map; state is derived at render time so that
  // no setState is called synchronously inside the effect.
  const [results, setResults] = useState<Record<string, { data: T | null; error: boolean; status: number | null; tick: number }>>({})
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (!path) return
    let alive = true
    api<T>(path)
      .then((d) => {
        if (!alive) return
        setResults((r) => ({ ...r, [path]: { data: d, error: false, status: null, tick } }))
      })
      .catch((e: unknown) => {
        if (!alive) return
        setResults((r) => ({
          ...r,
          [path]: { data: null, error: true, status: e instanceof ApiError ? e.status : null, tick },
        }))
      })
    return () => {
      alive = false
    }
  }, [path, tick])

  const reload = useCallback(() => setTick((v) => v + 1), [])

  if (!path) {
    return { data: null, loading: false, error: false, status: null, reload }
  }
  const cached = results[path]
  const fresh = !!cached && cached.tick === tick
  return {
    data: cached?.data ?? null,
    loading: !fresh,
    error: fresh && cached.error,
    status: fresh && cached.error ? cached.status : null,
    reload,
  }
}

/** Renders children only when data is ready; handles loading / error / empty states. */
export function DataState<T>({
  state,
  children,
  empty,
  compact = false,
}: {
  state: ApiState<T>
  children: ReactNode
  empty?: ReactNode
  compact?: boolean
}) {
  const t = useT()
  if (state.loading) return <LuxLoader className={compact ? 'py-10' : 'py-24'} label={t('common.loading')} />
  if (state.error) {
    return (
      <EmptyState
        icon={<AlertCircle className="h-7 w-7" />}
        title={t('common.error')}
        action={
          <LuxButton variantStyle="outline" onClick={state.reload}>
            {t('common.confirm')}
          </LuxButton>
        }
      />
    )
  }
  if (!state.data) return empty ?? null
  return <>{children}</>
}

// ------------------------------------------------------------
// Filter chips
// ------------------------------------------------------------

export function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'rounded-none border px-4 py-2 text-[0.66rem] font-medium uppercase lux-tracking transition-all duration-300',
        active
          ? 'border-gold bg-gold text-primary-foreground shadow-[0_6px_22px_rgba(161,126,53,0.28)]'
          : 'border-border bg-transparent text-muted-foreground hover:border-gold/60 hover:text-gold-deep dark:hover:text-gold-bright'
      )}
    >
      {children}
    </button>
  )
}

export function ChipRow({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('flex flex-wrap items-center gap-2 md:gap-3', className)}>{children}</div>
}

// ------------------------------------------------------------
// Pricing / meta display
// ------------------------------------------------------------

export function PriceLine({ pkg, className }: { pkg: Package; className?: string }) {
  const t = useT()
  const lang = useStore((s) => s.lang)
  let label: string
  if (pkg.pricingType === 'CUSTOM') {
    label = t('common.customQuote')
  } else if (pkg.pricingType === 'PER_PERSON') {
    label = `${t('common.from')} ${fmtMoney(pkg.startingPrice, lang)} ${t('common.perPerson')}`
  } else {
    label = `${t('common.from')} ${fmtMoney(pkg.startingPrice, lang)}`
  }
  return <span className={cn('font-display text-xl text-gold-deep dark:text-gold-bright', className)}>{label}</span>
}

// ------------------------------------------------------------
// Buttons / links / bands
// ------------------------------------------------------------

export function ArrowLink({
  onClick,
  children,
  className,
  light = false,
}: {
  onClick: () => void
  children: ReactNode
  className?: string
  light?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'group inline-flex items-center gap-2 text-[0.72rem] font-medium uppercase lux-tracking transition-colors',
        light ? 'text-gold-bright' : 'text-gold-deep dark:text-gold-bright',
        className
      )}
    >
      <span className="lux-link">{children}</span>
      <ChevronRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
    </button>
  )
}

export function BackLink({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group inline-flex items-center gap-2 text-[0.72rem] font-medium uppercase lux-tracking text-muted-foreground transition-colors hover:text-gold-deep dark:hover:text-gold-bright"
    >
      <ChevronLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" aria-hidden />
      {label}
    </button>
  )
}

export function CtaBand({
  kicker,
  title,
  body,
  ctaLabel,
  onCta,
  image,
}: {
  kicker: string
  title: string
  body?: string
  ctaLabel?: string
  onCta: () => void
  image?: string
}) {
  const t = useT()
  const bg = image || m('hero', 2)
  return (
    <section className="relative overflow-hidden bg-ink py-20 md:py-28">
      <div
        className="absolute inset-0 bg-cover bg-center opacity-25"
        style={{ backgroundImage: `url(${bg})` }}
        aria-hidden
      />
      <div className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/60 to-ink/80" aria-hidden />
      <div className="pointer-events-none absolute inset-4 border border-gold/20 md:inset-6" aria-hidden />
      <Reveal className="relative z-10 mx-auto max-w-3xl px-4 text-center md:px-6">
        <Kicker tone="light" className="justify-center">
          {kicker}
        </Kicker>
        <h2 className="mt-5 font-display text-3xl font-medium leading-[1.15] text-ivory md:text-[2.6rem]">{title}</h2>
        {body ? <p className="mx-auto mt-4 max-w-xl text-[0.95rem] font-light leading-relaxed text-ivory/70">{body}</p> : null}
        <div className="mt-8">
          <LuxButton variantStyle="gold" onClick={onCta}>
            {ctaLabel ?? t('common.bookNow')}
          </LuxButton>
        </div>
        <Ornament tone="light" className="mt-10" />
      </Reveal>
    </section>
  )
}

// ------------------------------------------------------------
// Image primitives
// ------------------------------------------------------------

export function Img({
  src,
  alt,
  fallback,
  className,
  loading = 'lazy',
}: {
  src?: string | null
  alt: string
  fallback?: string
  className?: string
  loading?: 'lazy' | 'eager'
}) {
  const finalSrc = src || fallback || m('hero', 0)
  return <img src={finalSrc} alt={alt} loading={loading} className={cn('lux-img', className)} />
}

/** Big featured image with thumbnail rail — used by package & venue detail pages. */
export function GalleryShowcase({
  images,
  alt,
  ratio = 'aspect-[4/3]',
}: {
  images: string[]
  alt: string
  ratio?: string
}) {
  const [index, setIndex] = useState(0)
  const list = images.filter(Boolean)
  if (list.length === 0) return null
  const current = list[Math.min(index, list.length - 1)]
  const prev = () => setIndex((i) => (i - 1 + list.length) % list.length)
  const next = () => setIndex((i) => (i + 1) % list.length)
  return (
    <div>
      <div className={cn('relative overflow-hidden bg-secondary', ratio)}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.img
            key={current}
            src={current}
            alt={alt}
            loading="lazy"
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        </AnimatePresence>
        {list.length > 1 ? (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center border border-ivory/40 bg-ink/35 text-ivory backdrop-blur-sm transition-colors hover:bg-ink/60"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next image"
              className="absolute right-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center border border-ivory/40 bg-ink/35 text-ivory backdrop-blur-sm transition-colors hover:bg-ink/60"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <div className="absolute bottom-3 right-4 z-10 font-display text-sm text-ivory/90">
              {index + 1} / {list.length}
            </div>
          </>
        ) : null}
      </div>
      {list.length > 1 ? (
        <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-6">
          {list.slice(0, 6).map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`${alt} — image ${i + 1}`}
              className={cn(
                'relative aspect-[4/3] overflow-hidden border transition-all duration-300',
                i === Math.min(index, 5) ? 'border-gold' : 'border-transparent opacity-60 hover:opacity-100'
              )}
            >
              <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}

// ------------------------------------------------------------
// Form primitives
// ------------------------------------------------------------

export function Field({
  label,
  required,
  error,
  hint,
  children,
  className,
}: {
  label: string
  required?: boolean
  error?: string
  hint?: string
  children: ReactNode
  className?: string
}) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <div>
        <label className="mb-1.5 block text-[0.7rem] font-medium uppercase lux-tracking text-foreground/70">
          {label}
          {required ? <span className="ml-1 text-gold-deep dark:text-gold-bright">*</span> : null}
        </label>
        {children}
      </div>
      {error ? (
        <p className="text-[0.72rem] text-[#8c3a2b] dark:text-[#e0a394]">{error}</p>
      ) : hint ? (
        <p className="text-[0.72rem] font-light text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  )
}

export function CheckLine({ children }: { children: ReactNode }) {
  return (
    <li className="flex items-start gap-3">
      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border border-gold/50 bg-gold-soft text-gold-deep dark:bg-gold/15 dark:text-gold-bright">
        <Check className="h-3 w-3" aria-hidden />
      </span>
      <span className="text-[0.92rem] font-light leading-relaxed text-foreground/85">{children}</span>
    </li>
  )
}

// ------------------------------------------------------------
// Small editorial building blocks
// ------------------------------------------------------------

export function EditorialSection({
  children,
  className,
  tone = 'plain',
  id,
}: {
  children: ReactNode
  className?: string
  tone?: 'plain' | 'alt' | 'ink'
  id?: string
}) {
  return (
    <section
      id={id}
      className={cn(
        'py-20 md:py-28',
        tone === 'plain' && '',
        tone === 'alt' && 'bg-sand dark:bg-charcoal',
        tone === 'ink' && 'bg-ink',
        className
      )}
    >
      <div className="mx-auto max-w-7xl px-4 md:px-6">{children}</div>
    </section>
  )
}

export function LightboxFrame({
  src,
  alt,
  caption,
  onClose,
  onPrev,
  onNext,
}: {
  src: string
  alt: string
  caption?: string
  onClose: () => void
  onPrev: () => void
  onNext: () => void
}) {
  return (
    <div className="fixed inset-0 z-[90] flex flex-col bg-ink/95 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={alt}>
      <div className="flex items-center justify-between px-4 py-3 md:px-8">
        <span className="kicker text-ivory/60">{caption}</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close gallery"
          className="flex h-10 w-10 items-center justify-center border border-ivory/30 text-ivory transition-colors hover:bg-ivory/10"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
            <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.4" fill="none" />
          </svg>
        </button>
      </div>
      <div className="relative flex flex-1 items-center justify-center px-4 pb-6 md:px-16">
        <button
          type="button"
          onClick={onPrev}
          aria-label="Previous image"
          className="absolute left-2 z-10 flex h-11 w-11 items-center justify-center border border-ivory/30 text-ivory transition-colors hover:bg-ivory/10 md:left-6"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <img src={src} alt={alt} loading="lazy" className="vv-fade-in max-h-[78vh] max-w-full object-contain" />
        <button
          type="button"
          onClick={onNext}
          aria-label="Next image"
          className="absolute right-2 z-10 flex h-11 w-11 items-center justify-center border border-ivory/30 text-ivory transition-colors hover:bg-ivory/10 md:right-6"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  )
}

/** Full-width parallax-style quote band over an image. */
export function QuoteBand({ image, quote, attribution }: { image: string; quote: string; attribution?: string }) {
  return (
    <section className="relative flex min-h-[52vh] items-center justify-center overflow-hidden py-24">
      <div
        className="absolute inset-0 -top-24 -bottom-24 bg-cover bg-center"
        style={{ backgroundImage: `url(${image})` }}
        aria-hidden
      />
      <div className="absolute inset-0 bg-ink/70" aria-hidden />
      <Reveal className="relative z-10 mx-auto max-w-3xl px-4 text-center md:px-6">
        <span className="font-display text-7xl leading-none text-gold/60" aria-hidden>
          &ldquo;
        </span>
        <p className="-mt-6 font-display text-2xl font-light italic leading-relaxed text-ivory md:text-[2.1rem]">{quote}</p>
        {attribution ? <p className="mt-6 kicker text-gold-bright">{attribution}</p> : null}
        <Ornament tone="light" className="mt-8" />
      </Reveal>
    </section>
  )
}
