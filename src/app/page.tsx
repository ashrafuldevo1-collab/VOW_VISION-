'use client'

import { useEffect } from 'react'
import { useStore, useT } from '@/lib/store'
import { SiteHeader } from '@/components/site/header'
import { SiteFooter } from '@/components/site/footer'
import { HomePage } from '@/components/site/home-page'
import {
  AboutPage,
  StoryPage,
  ServicePage,
  PackagesPage,
  PackageDetailPage,
  PortfolioPage,
  EventDetailPage,
  VenuesPage,
  VenueDetailPage,
  VendorsPage,
  TeamPage,
  GalleryPage,
  TestimonialsPage,
  JournalPage,
  JournalArticlePage,
  ConsultationPage,
  ContactPage,
  FaqPage,
  LegalPage,
} from '@/components/pages/public-pages'
import { AdminApp } from '@/components/admin/admin-app'
import { WorkspaceApp } from '@/components/workspace/workspace-app'
import { RsvpPage } from '@/components/workspace/rsvp-page'
import { AnimatePresence, motion } from 'framer-motion'
import { cn } from '@/lib/utils'

// ============================================================
// VOW & VISION — Client-side view router
// The platform serves a single Next.js route; navigation between
// views happens through location.hash for shareable deep links.
// ============================================================

export default function App() {
  const route = useStore((s) => s.route)
  const lang = useStore((s) => s.lang)
  const initRouter = useStore((s) => s.initRouter)
  const hydrated = useStore((s) => s.hydrated)
  const t = useT()

  useEffect(() => {
    const unsub = initRouter()
    return unsub
  }, [initRouter])

  // Full-screen app views (own chrome, no site header/footer)
  const seg = route.segments
  const isFullApp =
    (seg[0] === 'admin') ||
    (seg[0] === 'workspace') ||
    (seg[0] === 'rsvp')

  const viewKey = route.path

  const renderView = () => {
    // ---- Full application views ----
    if (seg[0] === 'admin') return <AdminApp />
    if (seg[0] === 'workspace') return <WorkspaceApp />
    if (seg[0] === 'rsvp') return <RsvpPage token={seg[1] || ''} />

    // ---- Public site views ----
    switch (seg[0]) {
      case undefined:
        return <HomePage />
      case 'about':
        return <AboutPage />
      case 'story':
        return <StoryPage />
      case 'services':
        return <ServicePage type={(seg[1] || 'wedding').toUpperCase()} />
      case 'packages':
        return <PackagesPage />
      case 'package':
        return <PackageDetailPage slug={seg[1] || ''} />
      case 'portfolio':
        return <PortfolioPage />
      case 'event':
        return <EventDetailPage id={seg[1] || ''} />
      case 'venues':
        return <VenuesPage />
      case 'venue':
        return <VenueDetailPage slug={seg[1] || ''} />
      case 'vendors':
        return <VendorsPage />
      case 'team':
        return <TeamPage />
      case 'gallery':
        return <GalleryPage />
      case 'testimonials':
        return <TestimonialsPage />
      case 'journal':
        return seg[1] ? <JournalArticlePage slug={seg[1]} /> : <JournalPage />
      case 'consultation':
      case 'booking':
        return <ConsultationPage />
      case 'contact':
        return <ContactPage />
      case 'faq':
        return <FaqPage />
      case 'privacy':
        return <LegalPage kind="privacy" />
      case 'terms':
        return <LegalPage kind="terms" />
      default:
        return <NotFound />
    }
  }

  return (
    <div className={cn('flex min-h-screen flex-col', lang === 'bn' && 'lang-bn')} suppressHydrationWarning>
      {!isFullApp && <SiteHeader />}
      <main className="flex-1">
        <AnimatePresence mode="wait" initial={hydrated}>
          <motion.div
            key={viewKey}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
          >
            {renderView()}
            {!isFullApp && <SiteFooter />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  )
}

function NotFound() {
  const t = useT()
  const navigate = useStore((s) => s.navigate)
  return (
    <section className="flex min-h-[70vh] flex-col items-center justify-center gap-6 px-4 text-center">
      <p className="font-display text-8xl text-gold/40">404</p>
      <h1 className="font-display text-3xl text-foreground">{t('common.error')}</h1>
      <button
        onClick={() => navigate('/')}
        className="mt-2 rounded-none border border-gold/60 bg-transparent px-7 py-3 text-[0.72rem] font-medium uppercase lux-tracking text-gold-deep transition-colors hover:bg-gold hover:text-primary-foreground dark:text-gold-bright"
      >
        {t('common.backHome')}
      </button>
    </section>
  )
}
