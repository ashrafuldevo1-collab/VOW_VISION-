'use client'

// ============================================================
// VOW & VISION — About + Our Story pages
// ============================================================

import { Gem, HeartHandshake, ShieldCheck, Wine, Sparkles, Users } from 'lucide-react'
import { useStore, useT } from '@/lib/store'
import { fmtNum } from '@/lib/i18n'
import { BRAND } from '@/lib/constants'
import { ImageFrame, Kicker, LuxButton, Ornament, PageHero, Reveal, SectionHeading, StatBlock } from '@/components/brand/lux'
import {
  ArrowLink,
  CtaBand,
  DataState,
  EditorialSection,
  Img,
  m,
  QuoteBand,
  useApiData,
  type Settings,
  type TeamMember,
} from './shared'

// ------------------------------------------------------------
// AboutPage
// ------------------------------------------------------------

const VALUES = [
  {
    icon: Gem,
    title: { en: 'Craftsmanship', bn: 'শিল্পনৈপুণ্য' },
    body: {
      en: 'Every aisle, every bloom, every plate is composed by hand — we treat planning as an atelier discipline, not a checklist.',
      bn: 'প্রতিটি পথ, প্রতিটি ফুল, প্রতিটি থালা হাতে রচিত — আমরা পরিকল্পনাকে একটি তালিকা নয়, আটেলিয়ের শাস্ত্র হিসেবে বিবেচনা করি।',
    },
  },
  {
    icon: ShieldCheck,
    title: { en: 'Discretion', bn: 'বিচক্ষণতা' },
    body: {
      en: 'Your guest list, your photographs and your private moments remain yours. Privacy is engineered into every celebration we stage.',
      bn: 'আপনার অতিথি তালিকা, ছবি ও ব্যক্তিগত মুহূর্ত আপনারই থাকে। আমাদের প্রতিটি আয়োজনে গোপনীয়তা নিশ্চিত করা হয়।',
    },
  },
  {
    icon: HeartHandshake,
    title: { en: 'Care', bn: 'যত্ন' },
    body: {
      en: 'One senior planner walks beside your family from the first sketch to the last farewell — unhurried, attentive, personal.',
      bn: 'প্রথম স্কেচ থেকে শেষ বিদায় পর্যন্ত একজন সিনিয়র পরিকল্পনাকারী আপনার পরিবারের পাশে থাকেন — অন্তরঙ্গ, মনোযোগী, ব্যক্তিগত।',
    },
  },
  {
    icon: Wine,
    title: { en: 'Celebration', bn: 'উদযাপন' },
    body: {
      en: 'We believe joy deserves architecture. Our celebrations are designed so that everyone — including you — gets to feel it.',
      bn: 'আমরা বিশ্বাস করি আনন্দের জন্য রূপকল্প প্রয়োজন। আমাদের আয়োজন এমনভাবে সাজানো যেন সবাই — আপনিও — তা অনুভব করেন।',
    },
  },
] as const

export function AboutPage() {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const loc = (en: string | null | undefined, bn: string | null | undefined) =>
    lang === 'bn' ? (bn && bn.trim()) || en || '' : en || bn || ''
  const navigate = useStore((s) => s.navigate)

  const settings = useApiData<Settings>('/api/settings')
  const team = useApiData<{ team: TeamMember[] }>('/api/team')
  const about = settings.data?.about ?? null
  const lead = about ? loc(about.leadEn, about.leadBn) : t('about.lead')
  const stats = about?.stats ?? { events: 850, destinations: 14, years: 13 }
  const collage = (about?.images && about.images.length ? about.images : [m('planningwork', 1), m('bride', 0), m('tablesetting', 0)]).slice(0, 3)
  const teamPreview = (team.data?.team ?? []).slice(0, 4)

  return (
    <main className="flex-1">
      <PageHero
        image={m('planningwork', 0)}
        kicker={t('about.kicker')}
        title={t('about.title')}
        lead={t('about.lead')}
      />

      {/* Story lead + stats */}
      <EditorialSection>
        <div className="mx-auto max-w-3xl text-center">
          <Reveal>
            <Ornament className="mb-8" />
            <p className="font-display text-2xl font-light leading-relaxed text-foreground md:text-[1.9rem]">{lead}</p>
            <p className="mx-auto mt-8 max-w-2xl text-[0.95rem] font-light leading-relaxed text-muted-foreground">
              {loc(
                `Today the ${BRAND.name} atelier unites planners, floral artists, chefs and producers under one roof in Dhaka — staging everything from two-hundred-guest weddings to eighteen-seat anniversary dinners.`,
                `আজ ${BRAND.nameBn} আটেলিয়ে ঢাকার একই ছাদের নিচে পরিকল্পনাকারী, ফুলবিশারদ, শেফ ও প্রোডিউসারদের একত্র করে — দুইশত অতিথির বিবাহ থেকে আঠারো আসনের বার্ষিকী রাত্রি পর্যন্ত সব ধরনের আয়োজন পরিচালনা করে।`
              )}
            </p>
          </Reveal>
        </div>
        <Reveal className="mt-16 grid grid-cols-1 gap-10 border-y border-gold/25 py-12 sm:grid-cols-3 md:mt-20">
          <StatBlock value={fmtNum(stats.events, lang)} label={t('home.philoStat1')} />
          <StatBlock value={fmtNum(stats.destinations, lang)} label={t('home.philoStat2')} />
          <StatBlock value={fmtNum(stats.years, lang)} label={t('home.philoStat3')} />
        </Reveal>
      </EditorialSection>

      {/* What we stand for */}
      <EditorialSection tone="alt">
        <SectionHeading kicker={t('about.kicker')} title={t('about.valuesTitle')} align="center" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((val, i) => {
            const Icon = val.icon
            return (
              <Reveal key={val.title.en} delay={i * 0.08}>
                <div className="group h-full border border-border bg-card p-8 transition-all duration-500 hover:shadow-xl">
                  <div className="flex h-12 w-12 items-center justify-center border border-gold/40 bg-gold-soft text-gold-deep transition-colors duration-500 group-hover:bg-gold group-hover:text-primary-foreground dark:bg-gold/15 dark:text-gold-bright">
                    <Icon className="h-5 w-5" aria-hidden />
                  </div>
                  <h3 className="mt-6 font-display text-2xl font-medium text-foreground">{val.title[lang]}</h3>
                  <span className="hairline mt-4 block w-10" aria-hidden />
                  <p className="mt-4 text-[0.9rem] font-light leading-relaxed text-muted-foreground">{val.body[lang]}</p>
                </div>
              </Reveal>
            )
          })}
        </div>
      </EditorialSection>

      {/* Image collage */}
      <EditorialSection>
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-6">
          <Reveal className="lg:col-span-5">
            <div className="relative">
              <ImageFrame src={collage[0]} alt={lang === 'bn' ? 'পরিকল্পনা স্টুডিওর কাজ' : 'Inside the planning studio'} ratio="aspect-[4/5]" />
              <div className="absolute -bottom-10 -right-4 hidden w-52 md:block lg:-right-10">
                <ImageFrame src={collage[1]} alt={lang === 'bn' ? 'উদযাপনের মুহূর্ত' : 'A celebration moment'} ratio="aspect-[3/4]" frame={false} className="border-8 border-background" />
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.12} className="lg:col-span-6 lg:col-start-7">
            <Kicker>{t('about.kicker')}</Kicker>
            <h2 className="mt-4 font-display text-3xl font-medium leading-tight text-foreground md:text-4xl">
              {loc('Behind every quiet entrance, a hundred hours of rehearsal', 'প্রতিটি শান্ত প্রবেশের আড়ালে শত ঘণ্টার প্রস্তুতি')}
            </h2>
            <span className="hairline mt-6 block w-16" aria-hidden />
            <p className="mt-6 text-[0.95rem] font-light leading-relaxed text-muted-foreground">
              {loc(
                'Our studio floors hum weeks before any celebration: florists conditioning stems at dawn, chefs running tasting number nine, lighting designers programming cues to the second. Nothing you will see on the day is improvised — and everything feels effortless.',
                'যেকোনো আয়োজনের কয়েক সপ্তাহ আগেই আমাদের স্টুডিও প্রাণবন্ত হয়ে ওঠে: ভোরে ফুলবিশারদদের প্রস্তুতি, শেফদের নবম টেস্টিং, আলোকশিল্পীদের সেকেন্ড ধরে সেটআপ। দিনটিতে আপনি যা দেখবেন তার কিছুই মুখস্থ নয় — সবই সহজাত মনে হবে।'
              )}
            </p>
            <div className="mt-8">
              <Img src={collage[2]} alt={lang === 'bn' ? 'টেবিল সাজসজ্জা' : 'Editorial table setting'} className="aspect-[16/9]" />
            </div>
          </Reveal>
        </div>
      </EditorialSection>

      {/* Team preview */}
      <EditorialSection tone="alt">
        <SectionHeading kicker={t('home.teamKicker')} title={t('home.teamTitle')} align="center" />
        <DataState state={team} compact empty={null}>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {teamPreview.map((member, i) => (
              <Reveal key={member.id} delay={i * 0.06}>
                <div className="group overflow-hidden border border-border bg-card">
                  <div className="relative aspect-[4/5] overflow-hidden">
                    <Img
                      src={member.photo}
                      fallback={m('team1', i)}
                      alt={loc(member.name, member.nameBn)}
                      className="grayscale-[30%] transition-all duration-[1200ms] group-hover:scale-[1.04] group-hover:grayscale-0"
                    />
                  </div>
                  <div className="p-5">
                    <h3 className="font-display text-xl font-medium text-foreground">{loc(member.name, member.nameBn)}</h3>
                    <p className="mt-1 kicker text-gold-deep dark:text-gold-bright">{loc(member.role, member.roleBn)}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </DataState>
        <div className="mt-10 text-center">
          <ArrowLink onClick={() => navigate('/team')}>{t('nav.team')}</ArrowLink>
        </div>
      </EditorialSection>

      <CtaBand
        kicker={t('booking.kicker')}
        title={t('home.ctaTitle')}
        body={t('home.ctaBody')}
        ctaLabel={t('home.ctaPrimary')}
        onCta={() => navigate('/consultation')}
        image={m('reception', 0)}
      />
    </main>
  )
}

// ------------------------------------------------------------
// StoryPage — long-form editorial with milestones timeline
// ------------------------------------------------------------

const MILESTONES = [
  {
    year: '2012',
    title: { en: 'A Two-Desk Studio in Dhaka', bn: 'ঢাকায় দুই টেবিলের স্টুডিও' },
    body: {
      en: 'VOW & VISION opens above a florist on Road 9, Banani — two desks, one telephone and a promise: celebrations should feel as beautiful as they look.',
      bn: 'বনানীর রোড ৯-এ এক ফুলবিক্রেতার উপরে ভাও অ্যান্ড ভিশন যাত্রা শুরু করে — দুটি টেবিল, একটি টেলিফোন আর একটি প্রতিশ্রুতি: আয়োজন যেমন দেখতে সুন্দর, অনুভবেও তেমন হওয়া উচিত।',
    },
  },
  {
    year: '2015',
    title: { en: 'The First Destination Wedding', bn: 'প্রথম ডেস্টিনেশন বিবাহ' },
    body: {
      en: 'A hundred guests, three days and one private beach — our first destination celebration teaches us that logistics can be choreography.',
      bn: 'শত অতিথি, তিন দিন ও এক ব্যক্তিগত সৈকত — আমাদের প্রথম ডেস্টিনেশন আয়োজন শেখায় যে লজিস্টিকসও এক ধরনের নৃত্যপরিকল্পনা।',
    },
  },
  {
    year: '2018',
    title: { en: 'One Hundred Celebrations', bn: 'শততম আয়োজন' },
    body: {
      en: 'Our one hundredth celebration is staged in a Jaipur palace. The atelier grows to twenty artisans and a dedicated production workshop.',
      bn: 'আমাদের শততম আয়োজন আয়োজিত হয় জয়পুরের এক প্রাসাদে। আটেলিয়ে বেড়ে হয় বিশ জন শিল্পী ও একটি নিবেদিত প্রোডাকশন কর্মশালা।',
    },
  },
  {
    year: '2021',
    title: { en: 'The Corporate Division', bn: 'কর্পোরেট বিভাগ' },
    body: {
      en: 'Brands begin to trust us with their grandest nights — award galas, launches and summits produced with the same cinematic precision.',
      bn: 'প্রতিষ্ঠানগুলি তাদের সবচেয়ে বড় রাত্রি আমাদের হাতে তুলে দিতে শুরু করে — একই চলচ্চিত্র-মানের নির্মাণে অ্যাওয়ার্ড গালা, লঞ্চ ও সামিট।',
    },
  },
  {
    year: '2024',
    title: { en: 'Fourteen Countries', bn: 'চৌদ্দটি দেশ' },
    body: {
      en: 'From the Maldives to the Scottish Highlands, our planners now stage celebrations across fourteen countries — with the same Dhaka warmth.',
      bn: 'মালদ্বীপ থেকে স্কটিশ হাইল্যান্ডস পর্যন্ত, আমাদের পরিকল্পনাকারীরা এখন চৌদ্দটি দেশে আয়োজন পরিচালনা করেন — একই ঢাকাই উষ্ণতায়।',
    },
  },
  {
    year: '—',
    title: { en: 'Today', bn: 'আজ' },
    body: {
      en: 'One house, one standard: every moment, beautifully planned. The story continues with yours.',
      bn: 'এক প্রতিষ্ঠান, এক মানদণ্ড: প্রতিটি মুহূর্ত, সুন্দরভাবে পরিকল্পিত। গল্পটি এগিয়ে যায় আপনার দিয়ে।',
    },
  },
] as const

export function StoryPage() {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const navigate = useStore((s) => s.navigate)

  const paras = {
    p1: {
      en: 'In the winter of 2012, two planners sat at a borrowed table in Banani with a single brief: a wedding for a family of modest means who wanted the day to feel abundant anyway. They borrowed chairs from three neighbours, negotiated tuberose by the crate and rehearsed the couple\u2019s entrance eleven times in an empty hall.',
      bn: '২০১২ সালের শীতে, বনানীতে ধার করা একটি টেবিলে দুইজন পরিকল্পনাকারী বসে ছিলেন একটি একমাত্র ব্রিফ নিয়ে: সামান্য সামর্থ্যের এক পরিবারের বিবাহ, যারা চেয়েছিলেন দিনটি যেন তবু প্রাচুর্যময় অনুভূত হয়। তিন প্রতিবেশীর কাছ থেকে চেয়ার ধার করা হলো, ক্রেট ধরে বেলির দাম কমানো হলো আর খালি হলে দম্পতির প্রবেশ এগারোবার রিহার্স করা হলো।',
    },
    p2: {
      en: 'When the grandmother of the bride wept at the sight of the entrance corridor — she had never seen a wedding look like that — the studio found its philosophy. Luxury, we decided, is not gold on everything; it is the feeling that nothing was left to chance.',
      bn: 'যখন কনের দাদী প্রবেশপথ দেখে কেঁদে ফেলেন — তিনি কখনো এমন বিবাহ দেখেননি — স্টুডিও তার দর্শন খুঁজে পায়। আমরা স্থির করলাম, বিলাসিতা সবকিছুতে সোনা নয়; এটি সেই অনুভূতি যে কোনো কিছু সুযোগের ভরসায় ছেড়ে দেওয়া হয়নি।',
    },
    p3: {
      en: 'A decade on, the studio has grown into a house of celebration — planners, floral ateliers, chefs, lighting designers and storytellers working as one. Yet every project still begins the way that first wedding did: listening.',
      bn: 'এক দশক পর, স্টুডিও বেড়ে উদযাপনের এক প্রতিষ্ঠান হয়েছে — পরিকল্পনাকারী, ফুল আটেলিয়ে, শেফ, আলোকশিল্পী ও গল্পকার একসাথে কাজ করেন। তবু প্রতিটি প্রকল্প শুরু হয় সেই প্রথম বিবাহের মতোই: শোনার মাধ্যমে।',
    },
  } as const

  return (
    <main className="flex-1">
      <PageHero
        image={m('champagne', 0)}
        kicker={t('about.storyKicker')}
        title={t('about.storyTitle')}
        lead={t('about.lead')}
      />

      {/* Founding narrative */}
      <EditorialSection>
        <div className="grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <Kicker>{t('about.storyKicker')}</Kicker>
            <h2 className="mt-4 font-display text-3xl font-medium leading-tight text-foreground md:text-4xl">
              {loc2(lang)('It began with borrowed chairs and a grandmother\u2019s tears', 'শুরু হয়েছিল ধার করা চেয়ার আর এক দাদীর অশ্রু দিয়ে')}
            </h2>
            <span className="hairline mt-6 block w-16" aria-hidden />
            <div className="mt-6 space-y-6 text-[0.98rem] font-light leading-[1.9] text-foreground/80">
              <p>
                <span className="float-left mr-3 mt-1 font-display text-6xl leading-[0.8] text-gold-deep dark:text-gold-bright" aria-hidden>
                  {paras.p1[lang].charAt(0)}
                </span>
                {paras.p1[lang].slice(1)}
              </p>
              <p>{paras.p2[lang]}</p>
              <p>{paras.p3[lang]}</p>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-5">
            <div className="relative">
              <ImageFrame src={m('bride', 1)} alt={lang === 'bn' ? 'স্টুডিওর প্রথম দিনগুলি' : 'The studio\u2019s early days'} ratio="aspect-[4/5]" />
              <div className="mt-8 border border-gold/30 bg-gold-soft/60 p-6 dark:bg-gold/10">
                <p className="font-display text-xl italic leading-relaxed text-gold-deep dark:text-gold-bright">
                  &ldquo;{loc2(lang)('Luxury is the feeling that nothing was left to chance.', 'বিলাসিতা হলো সেই অনুভূতি যে কিছুই সুযোগের ভরসায় ছাড়া হয়নি।')}&rdquo;
                </p>
                <p className="mt-3 kicker text-muted-foreground">{BRAND.name}</p>
              </div>
            </div>
          </Reveal>
        </div>
      </EditorialSection>

      {/* Milestones timeline */}
      <EditorialSection tone="alt">
        <SectionHeading kicker={t('about.storyKicker')} title={t('about.milestones')} align="center" />
        <div className="relative mx-auto max-w-3xl">
          <span className="absolute left-4 top-0 h-full w-px bg-gradient-to-b from-transparent via-gold/50 to-transparent md:left-1/2" aria-hidden />
          <ol className="space-y-12">
            {MILESTONES.map((milestone, i) => (
              <li key={milestone.year + String(i)} className="relative">
                <Reveal delay={0.05}>
                  <div className={i % 2 === 0 ? 'md:flex md:justify-start' : 'md:flex md:justify-end'}>
                    <div className={cnTimeline(i)}>
                      <span className="font-display text-3xl font-medium text-gold-deep dark:text-gold-bright">{milestone.year}</span>
                      <h3 className="mt-2 font-display text-xl font-medium text-foreground">{milestone.title[lang]}</h3>
                      <p className="mt-3 text-[0.9rem] font-light leading-relaxed text-muted-foreground">{milestone.body[lang]}</p>
                    </div>
                  </div>
                  <span
                    className="absolute left-4 top-3 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border border-gold bg-background md:left-1/2"
                    aria-hidden
                  />
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </EditorialSection>

      {/* Pull quote parallax band */}
      <QuoteBand
        image={m('reception', 2)}
        quote={loc2(lang)(
          'We do not decorate venues. We compose the hours your family will retell for generations.',
          'আমরা ভেন্যু সাজাই না। আমরা সেই ঘণ্টাগুলি রচনা করি যা আপনার পরিবার প্রজন্ম থেকে প্রজন্মে বলবে।'
        )}
        attribution={BRAND.name}
      />

      {/* Craft numbers strip */}
      <EditorialSection>
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <Reveal>
            <div className="relative aspect-[4/3] overflow-hidden">
              <Img src={m('planningwork', 3)} alt={lang === 'bn' ? 'আটেলিয়ের কর্মশালা' : 'Inside the atelier workshop'} className="lux-img" />
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <Kicker>{t('home.philoKicker')}</Kicker>
            <h2 className="mt-4 font-display text-3xl font-medium text-foreground md:text-4xl">{t('home.philoTitle')}</h2>
            <p className="mt-6 text-[0.95rem] font-light leading-relaxed text-muted-foreground">{t('home.philoBody')}</p>
            <div className="mt-8 flex items-center gap-4">
              <Sparkles className="h-4 w-4 text-gold" aria-hidden />
              <span className="text-[0.8rem] font-light text-muted-foreground">
                {loc2(lang)(
                  'Thirteen years, eight hundred and fifty celebrations, one standard of care.',
                  'তেরো বছর, আটশত পঞ্চাশটি আয়োজন, যত্নের এক মানদণ্ড।'
                )}
              </span>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <LuxButton variantStyle="outline" onClick={() => navigate('/team')}>
                <span className="inline-flex items-center gap-2">
                  <Users className="h-3.5 w-3.5" aria-hidden />
                  {t('home.teamTitle')}
                </span>
              </LuxButton>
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
        image={m('dancefloor', 1)}
      />
    </main>
  )
}

function cnTimeline(i: number) {
  return `relative ml-12 border border-border bg-card p-7 transition-shadow duration-500 hover:shadow-lg md:ml-0 md:w-[calc(50%-2.5rem)] ${i % 2 === 0 ? 'md:mr-auto' : 'md:ml-auto'}`
}

/** Tiny selector helper for inline bilingual pairs. */
function loc2(lang: 'en' | 'bn') {
  return (en: string, bn: string) => (lang === 'bn' ? bn || en : en)
}
