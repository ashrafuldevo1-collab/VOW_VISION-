'use client'

// ============================================================
// VOW & VISION — Vendor partners + team pages
// ============================================================

import { useState } from 'react'
import {
  Brush,
  Camera,
  CarFront,
  Flower2,
  Mail,
  MapPin,
  Music,
  ShieldCheck,
  Sparkles,
  Speaker,
  Star,
  UtensilsCrossed,
  Video,
  type LucideIcon,
} from 'lucide-react'
import { useStore, useT } from '@/lib/store'
import { VENDOR_CATEGORIES, VENDOR_CATEGORY_LABELS, VENDOR_STATUS_LABELS } from '@/lib/constants'
import { PageHero, Reveal, SectionHeading, StatusBadge } from '@/components/brand/lux'
import {
  Chip,
  ChipRow,
  CtaBand,
  DataState,
  EditorialSection,
  Img,
  m,
  useApiData,
  type TeamMember,
  type Vendor,
} from './shared'

const VENDOR_ICONS: Record<string, LucideIcon> = {
  Camera,
  Video,
  UtensilsCrossed,
  Flower2,
  Sparkles,
  Brush,
  Music,
  Speaker,
  CarFront,
}

// ------------------------------------------------------------
// VendorsPage
// ------------------------------------------------------------

export function VendorsPage() {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const navigate = useStore((s) => s.navigate)
  const loc = (en: string | null | undefined, bn: string | null | undefined) =>
    lang === 'bn' ? (bn && bn.trim()) || en || '' : en || bn || ''
  const [filter, setFilter] = useState<string>('ALL')

  const state = useApiData<{ vendors: Vendor[] }>('/api/vendors')
  const all = state.data?.vendors ?? []
  const filtered = filter === 'ALL' ? all : all.filter((v) => v.category === filter)

  return (
    <main className="flex-1">
      <PageHero image={m('photography', 0)} kicker={t('vendors.kicker')} title={t('vendors.title')} lead={t('vendors.lead')} />

      <EditorialSection>
        <ChipRow className="mb-12 justify-center">
          <Chip active={filter === 'ALL'} onClick={() => setFilter('ALL')}>
            {t('common.all')}
          </Chip>
          {VENDOR_CATEGORIES.map((k) => {
            const Icon = VENDOR_ICONS[VENDOR_CATEGORY_LABELS[k].icon]
            const label = lang === 'bn' ? VENDOR_CATEGORY_LABELS[k].bn : VENDOR_CATEGORY_LABELS[k].en
            return (
              <Chip key={k} active={filter === k} onClick={() => setFilter(k)}>
                <span className="inline-flex items-center gap-2">
                  {Icon ? <Icon className="h-3.5 w-3.5" aria-hidden /> : null}
                  {label}
                </span>
              </Chip>
            )
          })}
        </ChipRow>

        <DataState
          state={state}
          empty={
            <div className="mx-auto max-w-md">
              <div className="flex flex-col items-center justify-center gap-3 rounded-sm border border-dashed border-border bg-card px-6 py-14 text-center">
                <h3 className="font-display text-xl text-foreground">{lang === 'bn' ? 'এখনো কোনো পার্টনার যোগ করা হয়নি' : 'No partners listed yet'}</h3>
              </div>
            </div>
          }
        >
          {filtered.length === 0 ? (
            <div className="mx-auto max-w-md">
              <div className="flex flex-col items-center justify-center gap-3 rounded-sm border border-dashed border-border bg-card px-6 py-14 text-center">
                <h3 className="font-display text-xl text-foreground">{lang === 'bn' ? 'এই বিভাগে এখনো কোনো পার্টনার নেই' : 'No partners in this category yet'}</h3>
              </div>
            </div>
          ) : (
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((v, i) => {
                const meta = VENDOR_CATEGORY_LABELS[v.category]
                const Icon = meta ? VENDOR_ICONS[meta.icon] : undefined
                const statusMeta = VENDOR_STATUS_LABELS[v.availabilityStatus]
                const name = loc(v.businessName, v.businessNameBn)
                return (
                  <Reveal key={v.id} delay={(i % 3) * 0.07}>
                    <div className="group flex h-full flex-col overflow-hidden border border-border bg-card transition-all duration-500 hover:-translate-y-1 hover:shadow-xl">
                      <div className="relative aspect-[4/3] overflow-hidden">
                        <Img
                          src={v.coverImage}
                          alt={name}
                          className="transition-transform duration-[1500ms] group-hover:scale-[1.07]"
                        />
                        {statusMeta ? (
                          <StatusBadge
                            label={lang === 'bn' ? statusMeta.bn : statusMeta.en}
                            tone={statusMeta.tone}
                            className="absolute right-3 top-3 z-10 backdrop-blur-sm"
                          />
                        ) : null}
                      </div>
                      <div className="flex flex-1 flex-col p-6">
                        <div className="flex items-center justify-between gap-3">
                          <p className="kicker text-gold-deep dark:text-gold-bright">
                            <span className="inline-flex items-center gap-2">
                              {Icon ? <Icon className="h-3.5 w-3.5" aria-hidden /> : null}
                              {meta ? (lang === 'bn' ? meta.bn : meta.en) : v.category}
                            </span>
                          </p>
                          {typeof v.rating === 'number' && v.rating > 0 ? (
                            <span className="inline-flex items-center gap-1 text-[0.8rem] font-light text-foreground">
                              <Star className="h-3.5 w-3.5 fill-gold text-gold" aria-hidden />
                              {v.rating.toFixed(1)}
                            </span>
                          ) : null}
                        </div>
                        <h3 className="mt-2 font-display text-2xl font-medium leading-snug text-foreground">{name}</h3>
                        <span className="hairline mt-4 block w-12" aria-hidden />
                        <p className="mt-3 line-clamp-3 text-[0.86rem] font-light leading-relaxed text-muted-foreground">{v.description}</p>
                        {v.serviceAreas && v.serviceAreas.length > 0 ? (
                          <div className="mt-4 flex flex-wrap gap-1.5">
                            {v.serviceAreas.slice(0, 3).map((area) => (
                              <span key={area} className="inline-flex items-center gap-1 border border-border px-2 py-0.5 text-[0.66rem] uppercase tracking-[0.1em] text-muted-foreground">
                                <MapPin className="h-3 w-3 text-gold" aria-hidden />
                                {area}
                              </span>
                            ))}
                          </div>
                        ) : null}
                        <div className="mt-auto flex items-center gap-2 pt-5 text-[0.7rem] font-light text-muted-foreground">
                          <ShieldCheck className="h-3.5 w-3.5 text-gold" aria-hidden />
                          {lang === 'bn' ? 'ভাও অ্যান্ড ভিশন-এর মাধ্যমে বুক করা হয়' : 'Booked through VOW & VISION'}
                        </div>
                      </div>
                    </div>
                  </Reveal>
                )
              })}
            </div>
          )}
        </DataState>
      </EditorialSection>

      <CtaBand
        kicker={t('vendors.kicker')}
        title={t('home.ctaTitle')}
        body={t('home.ctaBody')}
        ctaLabel={t('home.ctaPrimary')}
        onCta={() => navigate('/consultation')}
        image={m('photography', 3)}
      />
    </main>
  )
}

// ------------------------------------------------------------
// TeamPage
// ------------------------------------------------------------

export function TeamPage() {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const loc = (en: string | null | undefined, bn: string | null | undefined) =>
    lang === 'bn' ? (bn && bn.trim()) || en || '' : en || bn || ''
  const navigate = useStore((s) => s.navigate)

  const state = useApiData<{ team: TeamMember[] }>('/api/team')
  const team = state.data?.team ?? []

  return (
    <main className="flex-1">
      <PageHero image={m('planningwork', 4)} kicker={t('team.kicker')} title={t('team.title')} lead={t('team.lead')} />

      <EditorialSection>
        <DataState
          state={state}
          empty={
            <div className="mx-auto max-w-md">
              <div className="flex flex-col items-center justify-center gap-3 rounded-sm border border-dashed border-border bg-card px-6 py-14 text-center">
                <h3 className="font-display text-xl text-foreground">{lang === 'bn' ? 'টিম প্রোফাইল শীঘ্রই আসছে' : 'Team profiles coming soon'}</h3>
              </div>
            </div>
          }
        >
          {team.length === 0 ? (
            <div className="mx-auto max-w-md">
              <div className="flex flex-col items-center justify-center gap-3 rounded-sm border border-dashed border-border bg-card px-6 py-14 text-center">
                <h3 className="font-display text-xl text-foreground">{lang === 'bn' ? 'টিম প্রোফাইল শীঘ্রই আসছে' : 'Team profiles coming soon'}</h3>
              </div>
            </div>
          ) : (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {team.map((member, i) => {
                const name = loc(member.name, member.nameBn)
                return (
                  <Reveal key={member.id} delay={(i % 3) * 0.07}>
                    <div className="group h-full overflow-hidden border border-border bg-card transition-all duration-500 hover:shadow-xl">
                      <div className="relative aspect-[4/5] overflow-hidden">
                        <Img
                          src={member.photo}
                          fallback={m('team1', i % 6)}
                          alt={name}
                          className="grayscale-[35%] transition-all duration-[1400ms] group-hover:scale-[1.04] group-hover:grayscale-0"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-ink/45 to-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100" aria-hidden />
                      </div>
                      <div className="p-6">
                        <h3 className="font-display text-2xl font-medium text-foreground">{name}</h3>
                        <p className="mt-1.5 text-[0.7rem] font-medium uppercase lux-tracking text-gold-deep dark:text-gold-bright">
                          {loc(member.role, member.roleBn)}
                        </p>
                        <p className="mt-4 line-clamp-3 text-[0.86rem] font-light leading-relaxed text-muted-foreground">
                          {loc(member.bio, member.bioBn)}
                        </p>
                        {member.email ? (
                          <a
                            href={`mailto:${member.email}`}
                            aria-label={`${t('common.email')} — ${name}`}
                            className="mt-4 inline-flex items-center gap-2 text-[0.72rem] font-medium uppercase lux-tracking text-gold-deep transition-colors hover:text-gold dark:text-gold-bright"
                          >
                            <Mail className="h-3.5 w-3.5" aria-hidden />
                            {t('common.email')}
                          </a>
                        ) : null}
                      </div>
                    </div>
                  </Reveal>
                )
              })}
            </div>
          )}
        </DataState>
      </EditorialSection>

      <EditorialSection tone="alt">
        <SectionHeading kicker={t('home.teamKicker')} title={lang === 'bn' ? 'আটেলিয়ের সাথে যুক্ত হোন' : 'Work with the atelier'} align="center" />
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-[0.95rem] font-light leading-relaxed text-muted-foreground">{t('home.philoBody')}</p>
          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={() => navigate('/consultation')}
              className="rounded-none border border-gold/60 bg-transparent px-7 py-3 text-[0.72rem] font-medium uppercase lux-tracking text-gold-deep transition-colors hover:bg-gold hover:text-primary-foreground dark:text-gold-bright"
            >
              {t('common.enquireNow')}
            </button>
          </div>
        </Reveal>
      </EditorialSection>
    </main>
  )
}
