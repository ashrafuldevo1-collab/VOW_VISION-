'use client'

// ============================================================
// VOW & VISION — Experience (service) pages: /services/[type]
// ============================================================

import { useState } from 'react'
import { useStore, useT } from '@/lib/store'
import { EVENT_TYPES, EVENT_TYPE_LABELS } from '@/lib/constants'
import { Check, MapPin, Sparkles } from 'lucide-react'
import { EmptyState, Kicker, PageHero, Reveal, SectionHeading } from '@/components/brand/lux'
import {
  ArrowLink,
  CtaBand,
  DataState,
  EditorialSection,
  eventTypeLabel,
  Img,
  m,
  PriceLine,
  useApiData,
  type Category,
  type Package,
  type Venue,
} from './shared'

const TYPE_TO_MEDIA: Record<string, string> = {
  WEDDING: 'reception',
  DESTINATION: 'beach',
  CORPORATE: 'corporategala',
  BIRTHDAY: 'birthday',
  ENGAGEMENT: 'engagement',
  PRIVATE: 'private',
}

const TYPE_FALLBACK_HIGHLIGHTS: Record<string, { title: { en: string; bn: string }; body: { en: string; bn: string } }[]> = {
  WEDDING: [
    { title: { en: 'Full Planning', bn: 'সম্পূর্ণ পরিকল্পনা' }, body: { en: 'From save-the-date to farewell brunch, one senior planner owns every detail.', bn: 'সেভ-দ্য-ডেট থেকে বিদায় ব্রাঞ্চ পর্যন্ত একজন সিনিয়র পরিকল্পনাকারী প্রতিটি বিবরণের দায়িত্ব নেন।' } },
    { title: { en: 'Design & Decor', bn: 'ডিজাইন ও সাজসজ্জা' }, body: { en: 'Bespoke moodboards, floral ateliers and staging composed for your story.', bn: 'ব্যক্তিগত মুডবোর্ড, ফুল আটেলিয়ে ও আপনার গল্পের জন্য রচিত মঞ্চ।' } },
    { title: { en: 'Guest Experience', bn: 'অতিথি অভিজ্ঞতা' }, body: { en: 'Hospitality desks, transport choreography and multilingual guest care.', bn: 'আতিথেয়তা ডেস্ক, পরিবহন পরিকল্পনা ও বহুভাষিক অতিথি সেবা।' } },
    { title: { en: 'Production', bn: 'প্রোডাকশন' }, body: { en: 'Lighting, sound and cinematic photography crews directed to the second.', bn: 'আলো, শব্দ ও চলচ্চিত্র-মানের ফটোগ্রাফি ক্রু — সেকেন্ড ধরে পরিচালিত।' } },
  ],
  DESTINATION: [
    { title: { en: 'Multi-Day Journeys', bn: 'বহুদিনের যাত্রা' }, body: { en: 'Three to seven day wedding weekends choreographed end to end.', bn: 'তিন থেকে সাত দিনের বিবাহ উইকেন্ড — শুরু থেকে শেষ পর্যন্ত পরিকল্পিত।' } },
    { title: { en: 'Guest Travel', bn: 'অতিথি ভ্রমণ' }, body: { en: 'Visas, flights, transfers and welcome rituals handled quietly.', bn: 'ভিসা, ফ্লাইট, ট্রান্সফার ও স্বাগত আচার — নিঃশব্দে ব্যবস্থাপনা।' } },
    { title: { en: 'Local Sourcing', bn: 'স্থানীয় সরবরাহ' }, body: { en: 'Vetted local vendors fused with our travelling atelier standards.', bn: 'যাচাইকৃত স্থানীয় ভেন্ডর ও আমাদের আটেলিয়ের মানের মিশ্রণ।' } },
    { title: { en: 'Legal & Rituals', bn: 'আইনি ও আচার' }, body: { en: 'Marriage formalities and cross-cultural ceremonies coordinated discreetly.', bn: 'বিবাহের আনুষ্ঠানিকতা ও সাংস্কৃতিক অনুষ্ঠান — বিচক্ষণভাবে সমন্বিত।' } },
  ],
  CORPORATE: [
    { title: { en: 'Summits & Conferences', bn: 'সামিট ও সম্মেলন' }, body: { en: 'Staging, registration flows and speaker logistics with broadcast polish.', bn: 'মঞ্চ, রেজিস্ট্রেশন ও স্পিকার লজিস্টিকস — সম্প্রচার-মানের নির্মাণ।' } },
    { title: { en: 'Galas & Awards', bn: 'গালা ও পুরস্কার' }, body: { en: 'Evenings of ceremony designed with cinematic lighting and show-calling.', bn: 'চলচ্চিত্র-মানের আলো ও শো-কলিং সহ নির্মিত পুরস্কার রাত্রি।' } },
    { title: { en: 'Brand Launches', bn: 'ব্র্যান্ড লঞ্চ' }, body: { en: 'Product moments staged for press, creators and executives alike.', bn: 'প্রেস, স্রষ্টা ও নির্বাহীদের জন্য মঞ্চস্থ পণ্য-মুহূর্ত।' } },
    { title: { en: 'Retreats', bn: 'রিট্রিট' }, body: { en: 'Leadership off-sites with programming, privacy and five-star care.', bn: 'নেতৃত্ব রিট্রিট — প্রোগ্রামিং, গোপনীয়তা ও পাঁচতারা যত্নসহ।' } },
  ],
  BIRTHDAY: [
    { title: { en: 'Themed Worlds', bn: 'থিমযুক্ত জগৎ' }, body: { en: 'Children\u2019s wonderlands or black-tie soixante-dixième — designed to theme.', bn: 'শিশুদের বিস্ময়-জগৎ বা কালো টাইয়ের সত্তর বছর — থিম অনুযায়ী রূপকল্প।' } },
    { title: { en: 'Cake & Confection', bn: 'কেক ও মিষ্টি' }, body: { en: 'Artisan cakes, dessert tables and patisserie bars by partner chefs.', bn: 'শিল্পসম্মত কেক, ডেজার্ট টেবিল ও প্যাটিসারি বার।' } },
    { title: { en: 'Entertainment', bn: 'বিনোদন' }, body: { en: 'Live bands, magicians, caricaturists and surprise performances.', bn: 'লাইভ ব্যান্ড, ম্যাজিশিয়ান, ক্যারিকেচারিস্ট ও বিস্ময়কর পরিবেশনা।' } },
    { title: { en: 'Photography', bn: 'ফটোগ্রাফি' }, body: { en: 'Candid crews who capture the laughter without interrupting it.', bn: 'হাসি ধরার ক্যান্ডিড ক্রু — বিঘ্ন না করেই।' } },
  ],
  ENGAGEMENT: [
    { title: { en: 'Proposal Staging', bn: 'প্রস্তাব-মঞ্চায়ন' }, body: { en: 'Hidden crews, secret cues and the perfect reveal — she will never suspect.', bn: 'লুকানো ক্রু, গোপন সংকেত ও নিখুঁত প্রকাশ — কেউ সন্দেহ করবে না।' } },
    { title: { en: 'Ring Ceremonies', bn: 'আংটি অনুষ্ঠান' }, body: { en: 'Holud, akd and ring evenings staged with family ritual at the heart.', bn: 'হলুদ, আকদ ও আংটির রাত্রি — পারিবারিক আচারকে কেন্দ্র করে।' } },
    { title: { en: 'Intimate Dinners', bn: 'অন্তরঙ্গ ডিনার' }, body: { en: 'Private chef\u2019s tables and rooftop toasts for twelve to forty guests.', bn: 'ব্যক্তিগত শেফের টেবিল ও রুফটপ টোস্ট — বারো থেকে চল্লিশ অতিথি।' } },
    { title: { en: 'Announcement Films', bn: 'ঘোষণা চলচ্চিত্র' }, body: { en: 'Discreet cinematographers who edit within forty-eight hours.', bn: 'বিচক্ষণ সিনেমাটোগ্রাফার — আটচল্লিশ ঘণ্টায় সম্পাদনা।' } },
  ],
  PRIVATE: [
    { title: { en: 'Private Soirées', bn: 'ব্যক্তিগত সোয়ারে' }, body: { en: 'Dinners, receptions and home celebrations under strict discretion.', bn: 'ডিনার, রিসেপশন ও গৃহ আয়োজন — কঠোর গোপনীয়তায়।' } },
    { title: { en: 'At-Home Production', bn: 'গৃহ প্রোডাকশন' }, body: { en: 'We transform private residences and terraces into venue-grade spaces.', bn: 'ব্যক্তিগত বাসভবন ও টেরেসকে ভেন্যু-মানের পরিবেশে রূপান্তর।' } },
    { title: { en: 'Anniversaries', bn: 'বার্ষিকী' }, body: { en: 'Milestone years staged with the story of the couple at the centre.', bn: 'দম্পতির গল্পকে কেন্দ্র করে মাইলফলক বছরের আয়োজন।' } },
    { title: { en: 'Protocol Care', bn: 'প্রোটোকল যত্ন' }, body: { en: 'Guest lists of distinction handled with absolute confidentiality.', bn: 'বিশিষ্ট অতিথি তালিকা — সম্পূর্ণ গোপনীয়তার সাথে ব্যবস্থাপনা।' } },
  ],
}

export function ServicePage({ type }: { type: string }) {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const loc = (en: string | null | undefined, bn: string | null | undefined) =>
    lang === 'bn' ? (bn && bn.trim()) || en || '' : en || bn || ''
  const navigate = useStore((s) => s.navigate)

  const valid = EVENT_TYPES.includes(type as (typeof EVENT_TYPES)[number])
  const categories = useApiData<{ categories: Category[] }>('/api/categories')
  const packages = useApiData<{ packages: Package[] }>('/api/packages')
  const venues = useApiData<{ venues: Venue[] }>('/api/venues')

  if (!valid) {
    return (
      <main className="flex-1">
        <section className="flex min-h-[70vh] flex-col items-center justify-center px-4 pt-28 text-center">
          <EmptyState
            icon={<Sparkles className="h-7 w-7" />}
            title={lang === 'bn' ? 'এই অভিজ্ঞতা খুঁজে পাওয়া যায়নি' : 'This experience could not be found'}
            body={lang === 'bn' ? 'অনুগ্রহ করে নিচের অভিজ্ঞতাগুলির একটি নির্বাচন করুন।' : 'Please choose one of our experiences below.'}
          />
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            {EVENT_TYPES.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => navigate(`/services/${k.toLowerCase()}`)}
                className="rounded-none border border-border px-4 py-2 text-[0.66rem] font-medium uppercase lux-tracking text-muted-foreground transition-colors hover:border-gold/60 hover:text-gold-deep dark:hover:text-gold-bright"
              >
                {eventTypeLabel(lang, k)}
              </button>
            ))}
          </div>
        </section>
      </main>
    )
  }

  const category = (categories.data?.categories ?? []).find((c) => c.key === type) || null
  const fallbackMedia = TYPE_TO_MEDIA[type] || 'reception'
  const heroImage = category?.heroImage || m(fallbackMedia, 0)
  const name = category ? loc(category.name, category.nameBn) : eventTypeLabel(lang, type)
  const tagline = category ? loc(category.tagline, category.taglineBn) : ''
  const longDesc = category ? loc(category.longDescription, category.longDescriptionBn) || loc(category.description, category.descriptionBn) : ''
  const gallery = (category?.gallery?.length ? category.gallery : [m(fallbackMedia, 0), m(fallbackMedia, 1), m(fallbackMedia, 2), m(fallbackMedia, 3)]).filter(Boolean)
  const highlights = (category?.highlights?.length
    ? category.highlights.map((h) => ({ title: loc(h.title, h.titleBn), body: loc(h.en, h.bn) }))
    : (TYPE_FALLBACK_HIGHLIGHTS[type] || []).map((h) => ({ title: h.title[lang], body: h.body[lang] }))
  ).slice(0, 4)

  const relatedPackages = (packages.data?.packages ?? []).filter((p) => p.category === type).slice(0, 3)
  const venueStrip = (venues.data?.venues ?? []).slice(0, 3)

  return (
    <main className="flex-1">
      <PageHero image={heroImage} kicker={t('services.kicker')} title={name} lead={tagline || undefined} height="h-[56vh] min-h-[420px]" />

      {/* Long description editorial */}
      <EditorialSection>
        <div className="grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            {gallery[0] ? (
              <div className="relative">
                <div className="relative aspect-[4/5] overflow-hidden">
                  <Img src={gallery[0]} alt={name} className="lux-img" />
                </div>
                <div className="pointer-events-none absolute inset-0 border-r-2 border-b-2 border-gold/40" aria-hidden />
              </div>
            ) : null}
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-7">
            <Kicker>{t('services.kicker')}</Kicker>
            <h2 className="mt-4 font-display text-3xl font-medium leading-tight text-foreground md:text-4xl">
              {loc('Composed for you, in every detail', 'প্রতিটি বিবরণে, শুধুই আপনার জন্য রচিত')}
            </h2>
            <span className="hairline mt-6 block w-16" aria-hidden />
            <div className="mt-6 space-y-5 text-[0.97rem] font-light leading-[1.9] text-foreground/80">
              {(longDesc || '').split('\n').filter(Boolean).map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </Reveal>
        </div>
      </EditorialSection>

      {/* Highlights */}
      <EditorialSection tone="alt">
        <SectionHeading kicker={name} title={t('services.highlights')} align="center" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {highlights.map((h, i) => (
            <Reveal key={h.title + String(i)} delay={i * 0.07}>
              <div className="h-full border border-border bg-card p-7 transition-all duration-500 hover:shadow-xl">
                <span className="flex h-10 w-10 items-center justify-center border border-gold/40 bg-gold-soft text-gold-deep dark:bg-gold/15 dark:text-gold-bright">
                  <Check className="h-4 w-4" aria-hidden />
                </span>
                <h3 className="mt-5 font-display text-xl font-medium text-foreground">{h.title}</h3>
                <p className="mt-3 text-[0.88rem] font-light leading-relaxed text-muted-foreground">{h.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </EditorialSection>

      {/* Gallery masonry */}
      {gallery.length > 0 ? (
        <EditorialSection>
          <SectionHeading kicker={t('nav.gallery')} title={lang === 'bn' ? 'অভিজ্ঞতার দৃশ্যপট' : 'Scenes from this experience'} align="center" />
          <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4">
            {gallery.slice(0, 9).map((src, i) => (
              <Reveal key={src + String(i)} delay={(i % 3) * 0.06} className="break-inside-avoid">
                <div className="group relative overflow-hidden">
                  <Img
                    src={src}
                    alt={`${name} — ${i + 1}`}
                    className={i % 3 === 1 ? 'aspect-[3/4] transition-transform duration-[1400ms] group-hover:scale-[1.06]' : 'aspect-[4/3] transition-transform duration-[1400ms] group-hover:scale-[1.06]'}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
                </div>
              </Reveal>
            ))}
          </div>
        </EditorialSection>
      ) : null}

      {/* Related packages */}
      {(packages.data?.packages ?? []).length > 0 ? (
        <EditorialSection tone="alt">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading kicker={t('nav.packages')} title={lang === 'bn' ? 'সংশ্লিষ্ট সংগ্রহ' : 'Related Collections'} align="left" className="mb-0" />
            <ArrowLink onClick={() => navigate('/packages')}>{t('common.viewAll')}</ArrowLink>
          </div>
          <DataState state={packages} compact empty={null}>
            <div className="mt-4 grid gap-6 lg:grid-cols-3">
              {relatedPackages.map((p, i) => (
                <Reveal key={p.id} delay={i * 0.07}>
                  <button
                    type="button"
                    onClick={() => navigate(`/package/${p.slug}`)}
                    className="group block w-full overflow-hidden border border-border bg-card text-left transition-all duration-500 hover:shadow-xl"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden">
                      <Img src={p.coverImage} alt={loc(p.name, p.nameBn)} className="transition-transform duration-[1400ms] group-hover:scale-[1.06]" />
                    </div>
                    <div className="flex items-center justify-between gap-4 p-5">
                      <div>
                        <h3 className="font-display text-xl font-medium text-foreground">{loc(p.name, p.nameBn)}</h3>
                        <p className="mt-1 kicker text-muted-foreground">{eventTypeLabel(lang, p.category)}</p>
                      </div>
                      <PriceLine pkg={p} className="whitespace-nowrap text-lg" />
                    </div>
                  </button>
                </Reveal>
              ))}
            </div>
          </DataState>
        </EditorialSection>
      ) : null}

      {/* Venues strip */}
      {venueStrip.length > 0 ? (
        <EditorialSection>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading kicker={t('nav.venues')} title={lang === 'bn' ? 'এই অভিজ্ঞতার জন্য ভেন্যু' : 'Venues for this experience'} align="left" className="mb-0" />
            <ArrowLink onClick={() => navigate('/venues')}>{t('common.viewAll')}</ArrowLink>
          </div>
          <DataState state={venues} compact empty={null}>
            <div className="grid gap-6 md:grid-cols-3">
              {venueStrip.map((v, i) => (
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
                      <p className="mt-2 flex items-center gap-1.5 text-[0.8rem] font-light text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5 text-gold" aria-hidden />
                        {loc(v.location, v.locationBn)}
                      </p>
                    </div>
                  </button>
                </Reveal>
              ))}
            </div>
          </DataState>
        </EditorialSection>
      ) : null}

      <CtaBand
        kicker={t('services.kicker')}
        title={t('services.cta')}
        body={t('home.ctaBody')}
        ctaLabel={t('common.enquireNow')}
        onCta={() => navigate('/consultation', { type })}
        image={m(fallbackMedia, 2)}
      />
    </main>
  )
}
