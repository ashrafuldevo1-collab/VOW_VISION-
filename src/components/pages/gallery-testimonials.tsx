'use client'

// ============================================================
// VOW & VISION — Gallery masonry + testimonials pages
// ============================================================

import { useMemo, useState } from 'react'
import { Quote, Star } from 'lucide-react'
import { useStore, useT } from '@/lib/store'
import { GALLERY_CATEGORIES } from '@/lib/constants'
import { ImageFrame, PageHero, Reveal, SectionHeading } from '@/components/brand/lux'
import {
  Chip,
  ChipRow,
  CtaBand,
  DataState,
  EditorialSection,
  eventTypeLabel,
  Img,
  LightboxFrame,
  m,
  useApiData,
  type GalleryItem,
  type Testimonial,
} from './shared'

// ------------------------------------------------------------
// GalleryPage — masonry + lightbox
// ------------------------------------------------------------

export function GalleryPage() {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const navigate = useStore((s) => s.navigate)
  const loc = (en: string | null | undefined, bn: string | null | undefined) =>
    lang === 'bn' ? (bn && bn.trim()) || en || '' : en || bn || ''
  const [filter, setFilter] = useState<string>('ALL')
  const [lightbox, setLightbox] = useState<number | null>(null)

  const state = useApiData<{ items: GalleryItem[] }>('/api/gallery')
  const all = state.data?.items ?? []
  const filtered = useMemo(
    () => (filter === 'ALL' ? all : all.filter((it) => it.category === filter)),
    [all, filter]
  )

  const step = (d: number) => {
    setLightbox((cur) => (cur == null ? cur : (cur + d + filtered.length) % filtered.length))
  }

  return (
    <main className="flex-1">
      <PageHero image={m('lighting', 0)} kicker={t('gallery.kicker')} title={t('gallery.title')} lead={t('gallery.lead')} />

      <EditorialSection>
        <ChipRow className="mb-12 justify-center">
          <Chip active={filter === 'ALL'} onClick={() => setFilter('ALL')}>
            {t('common.all')}
          </Chip>
          {GALLERY_CATEGORIES.map((k) => (
            <Chip key={k} active={filter === k} onClick={() => setFilter(k)}>
              {eventTypeLabel(lang, k)}
            </Chip>
          ))}
        </ChipRow>

        <DataState
          state={state}
          empty={
            <div className="mx-auto max-w-md">
              <div className="flex flex-col items-center justify-center gap-3 rounded-sm border border-dashed border-border bg-card px-6 py-14 text-center">
                <h3 className="font-display text-xl text-foreground">{lang === 'bn' ? 'গ্যালারি শীঘ্রই আসছে' : 'The gallery is coming soon'}</h3>
              </div>
            </div>
          }
        >
          {filtered.length === 0 ? (
            <div className="mx-auto max-w-md">
              <div className="flex flex-col items-center justify-center gap-3 rounded-sm border border-dashed border-border bg-card px-6 py-14 text-center">
                <h3 className="font-display text-xl text-foreground">{lang === 'bn' ? 'এই বিভাগে এখনো কোনো ছবি নেই' : 'No images in this category yet'}</h3>
              </div>
            </div>
          ) : (
            <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4">
              {filtered.map((item, i) => {
                const title = loc(item.title, item.titleBn)
                return (
                  <Reveal key={item.id} delay={(i % 3) * 0.05} className="break-inside-avoid">
                    <button
                      type="button"
                      onClick={() => setLightbox(i)}
                      className="group relative block w-full overflow-hidden text-left"
                      aria-label={title}
                    >
                      <Img
                        src={item.imageUrl}
                        alt={title}
                        className="transition-transform duration-[1500ms] group-hover:scale-[1.06]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/5 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" aria-hidden />
                      <div className="absolute bottom-0 left-0 right-0 translate-y-2 p-4 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                        <p className="kicker text-gold-bright">{eventTypeLabel(lang, item.category)}</p>
                        <p className="mt-1 font-display text-lg font-medium text-ivory">{title}</p>
                      </div>
                    </button>
                  </Reveal>
                )
              })}
            </div>
          )}
        </DataState>
      </EditorialSection>

      <CtaBand
        kicker={t('gallery.kicker')}
        title={t('home.ctaTitle')}
        body={t('home.ctaBody')}
        ctaLabel={t('home.ctaPrimary')}
        onCta={() => navigate('/consultation')}
        image={m('lighting', 3)}
      />

      {lightbox != null && filtered[lightbox] ? (
        <LightboxFrame
          src={filtered[lightbox].imageUrl}
          alt={loc(filtered[lightbox].title, filtered[lightbox].titleBn)}
          caption={loc(filtered[lightbox].title, filtered[lightbox].titleBn)}
          onClose={() => setLightbox(null)}
          onPrev={() => step(-1)}
          onNext={() => step(1)}
        />
      ) : null}
    </main>
  )
}

// ------------------------------------------------------------
// TestimonialsPage
// ------------------------------------------------------------

function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span className={className} aria-label={`${rating} / 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`inline h-3.5 w-3.5 ${n <= rating ? 'fill-gold text-gold' : 'text-gold/30'}`}
          aria-hidden
        />
      ))}
    </span>
  )
}

export function TestimonialsPage() {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const loc = (en: string | null | undefined, bn: string | null | undefined) =>
    lang === 'bn' ? (bn && bn.trim()) || en || '' : en || bn || ''
  const navigate = useStore((s) => s.navigate)

  const state = useApiData<{ testimonials: Testimonial[] }>('/api/testimonials')
  const all = state.data?.testimonials ?? []
  const [first, ...rest] = all

  return (
    <main className="flex-1">
      <PageHero image={m('champagne', 2)} kicker={t('testimonials.kicker')} title={t('testimonials.title')} lead={t('testimonials.lead')} />

      {/* Featured quote */}
      <EditorialSection>
        <DataState
          state={state}
          empty={
            <div className="mx-auto max-w-md">
              <div className="flex flex-col items-center justify-center gap-3 rounded-sm border border-dashed border-border bg-card px-6 py-14 text-center">
                <h3 className="font-display text-xl text-foreground">{lang === 'bn' ? 'এখনো কোনো প্রশংসাপত্র নেই' : 'No testimonials yet'}</h3>
              </div>
            </div>
          }
        >
          {first ? (
            <Reveal className="mx-auto max-w-4xl text-center">
              <Quote className="mx-auto h-8 w-8 text-gold/60" aria-hidden />
              <blockquote className="mt-6 font-display text-2xl font-light italic leading-relaxed text-foreground md:text-[2rem]">
                &ldquo;{loc(first.quote, first.quoteBn)}&rdquo;
              </blockquote>
              <div className="mt-8 flex flex-col items-center gap-3">
                <div className="h-14 w-14 overflow-hidden rounded-full border border-gold/40">
                  <Img src={first.avatar} fallback={m('team2', 0)} alt={loc(first.clientName, first.clientNameBn)} className="h-full w-full object-cover" />
                </div>
                <Stars rating={first.rating} />
                <p className="font-display text-xl text-foreground">{loc(first.clientName, first.clientNameBn)}</p>
                <p className="kicker text-muted-foreground">
                  {first.eventTitle}
                  {first.location ? ` · ${first.location}` : ''}
                </p>
              </div>
            </Reveal>
          ) : null}

          {/* Grid of the rest */}
          {rest.length > 0 ? (
            <div className="mt-20">
              <SectionHeading
                kicker={t('testimonials.kicker')}
                title={lang === 'bn' ? 'আরও কিছু কথা' : 'More kind words'}
                align="center"
              />
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {rest.map((r, i) => {
                  const name = loc(r.clientName, r.clientNameBn)
                  return (
                    <Reveal key={r.id} delay={(i % 3) * 0.07}>
                      <figure className="flex h-full flex-col border border-border bg-card p-7 transition-all duration-500 hover:shadow-xl">
                        <Stars rating={r.rating} />
                        <blockquote className="mt-5 flex-1 font-display text-lg font-light italic leading-relaxed text-foreground/90">
                          &ldquo;{loc(r.quote, r.quoteBn)}&rdquo;
                        </blockquote>
                        <figcaption className="mt-6 flex items-center gap-3 border-t border-border pt-5">
                          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-gold/40">
                            <Img src={r.avatar} fallback={m('team3', i % 6)} alt={name} className="h-full w-full object-cover" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-foreground">{name}</p>
                            <p className="mt-0.5 text-[0.72rem] font-light text-muted-foreground">
                              {r.eventTitle}
                              {r.location ? ` · ${r.location}` : ''}
                            </p>
                          </div>
                        </figcaption>
                      </figure>
                    </Reveal>
                  )
                })}
              </div>
            </div>
          ) : null}
        </DataState>
      </EditorialSection>

      {/* Editorial band with ImageFrame pair */}
      <EditorialSection tone="alt">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <Reveal>
            <ImageFrame src={m('groom', 1)} alt={lang === 'bn' ? 'উদযাপনের মুহূর্ত' : 'A quiet celebration moment'} ratio="aspect-[4/5]" />
          </Reveal>
          <Reveal delay={0.1}>
            <SectionHeading
              kicker={t('testimonials.kicker')}
              title={lang === 'bn' ? 'বিশ্বাসই আমাদের একমাত্র বিজ্ঞাপন' : 'Trust is our only advertisement'}
              align="left"
            />
            <p className="text-[0.95rem] font-light leading-[1.9] text-muted-foreground">
              {lang === 'bn'
                ? 'আমাদের অর্ধেকেরও বেশি আয়োজন আসে পূর্ববর্তী ক্লায়েন্টদের সুপারিশ থেকে। প্রতিটি প্রশংসাপত্র অসম্পাদিত — যেমনটা তারা পাঠিয়েছেন, তেমনই।'
                : 'More than half of our celebrations arrive through recommendations from past clients. Every testimonial is unedited — exactly as they sent it.'}
            </p>
            <div className="mt-8">
              <button
                type="button"
                onClick={() => navigate('/portfolio')}
                className="text-[0.72rem] font-medium uppercase lux-tracking text-gold-deep transition-colors hover:text-gold dark:text-gold-bright"
              >
                {t('nav.portfolio')} →
              </button>
            </div>
          </Reveal>
        </div>
      </EditorialSection>

      <CtaBand
        kicker={t('booking.kicker')}
        title={t('home.ctaTitle')}
        body={t('home.ctaBody')}
        ctaLabel={t('home.ctaPrimary')}
        onCta={() => navigate('/consultation')}
        image={m('champagne', 4)}
      />
    </main>
  )
}
