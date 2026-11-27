'use client'

// ============================================================
// VOW & VISION — Journal index + article pages
// ============================================================

import { useState, type ReactNode } from 'react'
import { Check, Clock, Link2 } from 'lucide-react'
import { toast } from 'sonner'
import { useStore, useT } from '@/lib/store'
import { fmtDate } from '@/lib/i18n'
import { ImageFrame, Kicker, LuxButton, LuxLoader, Ornament, PageHero, Reveal, StatusBadge } from '@/components/brand/lux'
import {
  BackLink,
  CtaBand,
  DataState,
  EditorialSection,
  Img,
  m,
  useApiData,
  blogCategoryLabel,
  type FullPost,
  type Post,
} from './shared'

// ------------------------------------------------------------
// JournalPage
// ------------------------------------------------------------

export function JournalPage() {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const loc = (en: string | null | undefined, bn: string | null | undefined) =>
    lang === 'bn' ? (bn && bn.trim()) || en || '' : en || bn || ''
  const navigate = useStore((s) => s.navigate)

  const state = useApiData<{ posts: Post[] }>('/api/journal')
  const posts = state.data?.posts ?? []
  const [first, ...rest] = posts

  return (
    <main className="flex-1">
      <PageHero image={m('floral', 1)} kicker={t('journal.kicker')} title={t('journal.title')} lead={t('journal.lead')} />

      <EditorialSection>
        <DataState
          state={state}
          empty={
            <div className="mx-auto max-w-md">
              <div className="flex flex-col items-center justify-center gap-3 rounded-sm border border-dashed border-border bg-card px-6 py-14 text-center">
                <h3 className="font-display text-xl text-foreground">{lang === 'bn' ? 'জার্নাল শীঘ্রই আসছে' : 'The journal is coming soon'}</h3>
              </div>
            </div>
          }
        >
          {/* Featured post */}
          {first ? (
            <Reveal>
              <button
                type="button"
                onClick={() => navigate(`/journal/${first.slug}`)}
                className="group grid w-full items-center gap-8 text-left lg:grid-cols-12"
              >
                <div className="relative lg:col-span-6">
                  <ImageFrame
                    src={first.coverImage}
                    alt={loc(first.title, first.titleBn)}
                    ratio="aspect-[16/10]"
                    className="group-hover:shadow-2xl transition-shadow duration-700"
                    imgClassName="transition-transform duration-[1600ms] group-hover:scale-[1.05]"
                  />
                </div>
                <div className="lg:col-span-6 lg:pl-4">
                  <StatusBadge label={blogCategoryLabel(lang, first.category)} tone="gold" />
                  <h2 className="mt-4 font-display text-3xl font-medium leading-tight text-foreground transition-colors group-hover:text-gold-deep md:text-4xl dark:group-hover:text-gold-bright">
                    {loc(first.title, first.titleBn)}
                  </h2>
                  <p className="mt-4 line-clamp-3 text-[0.95rem] font-light leading-relaxed text-muted-foreground">
                    {loc(first.excerpt, first.excerptBn)}
                  </p>
                  <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-1 text-[0.72rem] font-light uppercase tracking-[0.14em] text-muted-foreground">
                    <span>
                      {t('journal.by')} {first.author}
                    </span>
                    <span>{fmtDate(first.publishedAt, lang)}</span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3 w-3 text-gold" aria-hidden />
                      {first.readTime} {t('common.readTime')}
                    </span>
                  </div>
                  <Ornament className="mt-8 justify-start" />
                </div>
              </button>
            </Reveal>
          ) : null}

          {/* Remaining posts */}
          {rest.length > 0 ? (
            <div className="mt-16 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {rest.map((p, i) => {
                const title = loc(p.title, p.titleBn)
                return (
                  <Reveal key={p.id} delay={(i % 3) * 0.07}>
                    <button
                      type="button"
                      onClick={() => navigate(`/journal/${p.slug}`)}
                      className="group block h-full w-full overflow-hidden border border-border bg-card text-left transition-all duration-500 hover:-translate-y-1 hover:shadow-xl"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden">
                        <Img
                          src={p.coverImage}
                          alt={title}
                          className="transition-transform duration-[1400ms] group-hover:scale-[1.06]"
                        />
                        <StatusBadge
                          label={blogCategoryLabel(lang, p.category)}
                          tone="gold"
                          className="absolute left-3 top-3 z-10 border-gold/60 bg-ink/60 text-gold-bright backdrop-blur-sm"
                        />
                      </div>
                      <div className="p-6">
                        <h3 className="font-display text-xl font-medium leading-snug text-foreground transition-colors group-hover:text-gold-deep dark:group-hover:text-gold-bright">
                          {title}
                        </h3>
                        <p className="mt-3 line-clamp-2 text-[0.86rem] font-light leading-relaxed text-muted-foreground">
                          {loc(p.excerpt, p.excerptBn)}
                        </p>
                        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.68rem] font-light uppercase tracking-[0.12em] text-muted-foreground">
                          <span>{p.author}</span>
                          <span>{fmtDate(p.publishedAt, lang)}</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3 text-gold" aria-hidden />
                            {p.readTime} {t('common.readTime')}
                          </span>
                        </div>
                      </div>
                    </button>
                  </Reveal>
                )
              })}
            </div>
          ) : null}
        </DataState>
      </EditorialSection>

      <CtaBand
        kicker={t('journal.kicker')}
        title={t('home.ctaTitle')}
        body={t('home.ctaBody')}
        ctaLabel={t('home.ctaPrimary')}
        onCta={() => navigate('/consultation')}
        image={m('floral', 4)}
      />
    </main>
  )
}

// ------------------------------------------------------------
// JournalArticlePage
// ------------------------------------------------------------

/** Minimal rich-text renderer: paragraphs, "- " bullets, **bold**, **Heading lines**. */
function renderRich(text: string): ReactNode[] {
  const blocks: ReactNode[] = []
  let list: string[] = []
  let key = 0

  const flushList = () => {
    if (list.length > 0) {
      const items = list
      blocks.push(
        <ul key={`ul-${key++}`} className="my-6 space-y-2.5">
          {items.map((item, i) => (
            <li key={i} className="flex items-start gap-3 text-[0.95rem] font-light leading-relaxed text-foreground/85">
              <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rotate-45 bg-gold" aria-hidden />
              <span>{inline(item)}</span>
            </li>
          ))}
        </ul>
      )
      list = []
    }
  }

  for (const raw of (text || '').split('\n')) {
    const line = raw.trim()
    if (!line) {
      flushList()
      continue
    }
    if (line.startsWith('- ')) {
      list.push(line.slice(2))
      continue
    }
    flushList()
    if (/^\*\*.+\*\*$/.test(line)) {
      blocks.push(
        <h3 key={`h-${key++}`} className="mb-3 mt-10 font-display text-2xl font-medium text-foreground">
          {inline(line.slice(2, -2))}
        </h3>
      )
    } else {
      blocks.push(
        <p key={`p-${key++}`} className="my-5 text-[1.02rem] font-light leading-[1.9] text-foreground/85">
          {inline(line)}
        </p>
      )
    }
  }
  flushList()
  return blocks
}

/** Split on **pairs** and wrap odd segments in <strong>. */
function inline(text: string): ReactNode[] {
  const parts = text.split(/\*\*(.+?)\*\*/g)
  return parts.map((p, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-medium text-foreground">
        {p}
      </strong>
    ) : (
      <span key={i}>{p}</span>
    )
  )
}

export function JournalArticlePage({ slug }: { slug: string }) {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const loc = (en: string | null | undefined, bn: string | null | undefined) =>
    lang === 'bn' ? (bn && bn.trim()) || en || '' : en || bn || ''
  const navigate = useStore((s) => s.navigate)
  const [copied, setCopied] = useState(false)

  const state = useApiData<{ post: FullPost }>(`/api/journal/${slug}`)
  const post = state.data?.post ?? null

  if (!state.loading && state.status === 404) {
    return (
      <main className="flex-1">
        <section className="flex min-h-[70vh] flex-col items-center justify-center gap-6 px-4 pt-28 text-center">
          <p className="font-display text-7xl text-gold/40">404</p>
          <h1 className="font-display text-3xl text-foreground">
            {lang === 'bn' ? 'নিবন্ধটি খুঁজে পাওয়া যায়নি' : 'This article could not be found'}
          </h1>
          <LuxButton variantStyle="outline" onClick={() => navigate('/journal')}>
            {t('nav.journal')}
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

  if (state.loading || !post) {
    return (
      <main className="flex-1">
        <section className="pt-28">
          <LuxLoader className="py-24" label={t('common.loading')} />
        </section>
      </main>
    )
  }

  const title = loc(post.title, post.titleBn)
  const content = loc(post.content, post.contentBn) || post.content || ''

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2400)
    } catch {
      toast(t('common.error'))
    }
  }

  return (
    <main className="flex-1">
      <article className="pt-28 md:pt-32">
        <div className="mx-auto max-w-3xl px-4 md:px-6">
          <BackLink onClick={() => navigate('/journal')} label={t('nav.journal')} />

          <Reveal className="mt-8">
            <StatusBadge label={blogCategoryLabel(lang, post.category)} tone="gold" />
            <h1 className="mt-5 font-display text-4xl font-medium leading-[1.15] text-foreground md:text-5xl">{title}</h1>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-1 text-[0.72rem] font-light uppercase tracking-[0.14em] text-muted-foreground">
              <span>
                {t('journal.by')} {post.author}
              </span>
              <span>{fmtDate(post.publishedAt, lang)}</span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3 w-3 text-gold" aria-hidden />
                {post.readTime} {t('common.readTime')}
              </span>
            </div>
            <Ornament className="mt-8 justify-start" />
          </Reveal>

          <Reveal delay={0.08} className="mt-10">
            <div className="relative aspect-[16/9] overflow-hidden">
              <Img src={post.coverImage} alt={title} loading="eager" className="lux-img" />
            </div>
            {loc(post.excerpt, post.excerptBn) ? (
              <p className="mt-8 font-display text-xl font-light italic leading-relaxed text-gold-deep dark:text-gold-bright">
                {loc(post.excerpt, post.excerptBn)}
              </p>
            ) : null}
          </Reveal>

          <Reveal delay={0.12} className="mt-4">
            <div className="border-t border-border pt-4">{renderRich(content)}</div>
          </Reveal>

          {/* Share */}
          <Reveal className="mt-16 border-t border-border pt-10">
            <Kicker>{t('common.share')}</Kicker>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={share}
                className="inline-flex items-center gap-2 rounded-none border border-gold/60 bg-transparent px-5 py-2.5 text-[0.7rem] font-medium uppercase lux-tracking text-gold-deep transition-colors hover:bg-gold hover:text-primary-foreground dark:text-gold-bright"
              >
                {copied ? <Check className="h-3.5 w-3.5" aria-hidden /> : <Link2 className="h-3.5 w-3.5" aria-hidden />}
                {copied ? (lang === 'bn' ? 'লিঙ্ক কপি হয়েছে' : 'Link copied') : t('common.share')}
              </button>
              <button
                type="button"
                onClick={() => navigate('/journal')}
                className="text-[0.72rem] font-medium uppercase lux-tracking text-muted-foreground transition-colors hover:text-gold-deep dark:hover:text-gold-bright"
              >
                ← {t('nav.journal')}
              </button>
            </div>
          </Reveal>
        </div>
      </article>

      <CtaBand
        kicker={t('booking.kicker')}
        title={t('home.ctaTitle')}
        body={t('home.ctaBody')}
        ctaLabel={t('home.ctaPrimary')}
        onCta={() => navigate('/consultation')}
        image={m('floral', 2)}
      />
    </main>
  )
}
