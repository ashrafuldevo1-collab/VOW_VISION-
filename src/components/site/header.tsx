'use client'

import { useEffect, useState } from 'react'
import { useStore, useT, useLoc } from '@/lib/store'
import { BrandLockup } from '@/components/brand/logo'
import { LuxButton } from '@/components/brand/lux'
import { useTheme } from 'next-themes'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Menu, Moon, Sun, ChevronDown, Languages } from 'lucide-react'
import { cn } from '@/lib/utils'
import { EVENT_TYPE_LABELS } from '@/lib/constants'
import { EVENT_TYPES } from '@/lib/constants'

const SERVICE_PATHS: Record<string, string> = {
  WEDDING: '/services/wedding',
  DESTINATION: '/services/destination',
  CORPORATE: '/services/corporate',
  BIRTHDAY: '/services/birthday',
  ENGAGEMENT: '/services/engagement',
  PRIVATE: '/services/private',
}

function NavLink({ path, label, active, light, onNavigate }: { path: string; label: string; active: boolean; light?: boolean; onNavigate: (p: string) => void }) {
  return (
    <button
      onClick={() => onNavigate(path)}
      className={cn(
        'lux-link text-[0.72rem] font-medium uppercase lux-tracking transition-colors',
        active
          ? 'text-gold-deep dark:text-gold-bright'
          : light
            ? 'text-ivory/80 hover:text-ivory'
            : 'text-foreground/75 hover:text-foreground dark:text-ivory/75 dark:hover:text-ivory'
      )}
      data-active={active}
    >
      {label}
    </button>
  )
}

function DropNav({ label, items, active, light }: { label: string; items: { path: string; label: string }[]; active: boolean; light?: boolean }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          'lux-link inline-flex items-center gap-1 text-[0.72rem] font-medium uppercase lux-tracking transition-colors outline-none',
          active
            ? 'text-gold-deep dark:text-gold-bright'
            : light
              ? 'text-ivory/80 hover:text-ivory'
              : 'text-foreground/75 hover:text-foreground dark:text-ivory/75 dark:hover:text-ivory'
        )}
        data-active={active}
      >
        {label}
        <ChevronDown className="h-3 w-3 opacity-60" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="center" className="rounded-none border-border/70 bg-popover/95 backdrop-blur min-w-52">
        {items.map((it) => (
          <DropdownMenuItem
            key={it.path}
            onClick={() => useStore.getState().navigate(it.path)}
            className="cursor-pointer rounded-none px-4 py-2.5 text-[0.72rem] uppercase lux-tracking font-light hover:bg-secondary focus:bg-secondary"
          >
            {it.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function SiteHeader() {
  const t = useT()
  const loc = useLoc()
  const lang = useStore((s) => s.lang)
  const toggleLang = useStore((s) => s.toggleLang)
  const navigate = useStore((s) => s.navigate)
  const route = useStore((s) => s.route)
  const { theme, setTheme } = useTheme()
  const [scrolled, setScrolled] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const overHero = route.path === '/' && !scrolled

  useEffect(() => {
    setMounted(true)
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const go = (p: string) => {
    setMobileOpen(false)
    navigate(p)
  }

  const activePath = route.path

  const experienceItems = EVENT_TYPES.map((k) => ({
    path: SERVICE_PATHS[k],
    label: loc(EVENT_TYPE_LABELS[k].en, EVENT_TYPE_LABELS[k].bn),
  }))

  const aboutItems = [
    { path: '/about', label: t('nav.about') },
    { path: '/story', label: t('nav.story') },
    { path: '/team', label: t('nav.team') },
    { path: '/testimonials', label: t('nav.testimonials') },
    { path: '/faq', label: t('nav.faq') },
  ]

  const moreItems = [
    { path: '/vendors', label: t('nav.vendors') },
    { path: '/gallery', label: t('nav.gallery') },
    { path: '/journal', label: t('nav.journal') },
    { path: '/contact', label: t('nav.contact') },
  ]

  return (
    <header
      className={cn(
        'fixed top-0 z-50 w-full transition-all duration-700',
        overHero
          ? 'bg-transparent py-4'
          : 'bg-background/92 py-2 shadow-[0_1px_0_0_var(--border)] backdrop-blur-md'
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 md:px-6">
        {/* Brand */}
        <button onClick={() => go('/')} className="flex items-center gap-3" aria-label="VOW & VISION home">
          <BrandLockup tone={overHero ? 'light' : 'dark'} />
        </button>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary">
          <NavLink path="/" label={t('nav.home')} active={activePath === '/'} light={overHero} onNavigate={go} />
          <DropNav label={t('nav.about')} items={aboutItems} active={['/about', '/story', '/team', '/testimonials', '/faq'].includes(activePath)} light={overHero} />
          <DropNav label={t('nav.services')} items={experienceItems} active={activePath.startsWith('/services')} light={overHero} />
          <NavLink path="/packages" label={t('nav.packages')} active={activePath.startsWith('/packages') || activePath.startsWith('/package')} light={overHero} onNavigate={go} />
          <NavLink path="/portfolio" label={t('nav.portfolio')} active={activePath.startsWith('/portfolio') || activePath.startsWith('/event')} light={overHero} onNavigate={go} />
          <NavLink path="/venues" label={t('nav.venues')} active={activePath.startsWith('/venues') || activePath.startsWith('/venue')} light={overHero} onNavigate={go} />
          <DropNav label={t('nav.gallery')} items={moreItems} active={['/vendors', '/gallery', '/journal', '/contact'].includes(activePath)} light={overHero} />
        </nav>

        {/* Controls */}
        <div className="flex items-center gap-2 md:gap-3">
          <button
            onClick={toggleLang}
            className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 px-3 py-1.5 text-[0.68rem] font-medium uppercase lux-tracking text-gold-deep transition-colors hover:bg-gold hover:text-primary-foreground dark:text-gold-bright dark:hover:text-primary-foreground"
            aria-label="Switch language"
          >
            <Languages className="h-3.5 w-3.5" />
            <span className={overHero ? 'text-ivory' : ''}>{lang === 'en' ? 'বাংলা' : 'EN'}</span>
          </button>

          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className={cn(
              'inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors',
              overHero
                ? 'border-ivory/40 text-ivory hover:bg-ivory/10'
                : 'border-border text-foreground/70 hover:bg-secondary'
            )}
            aria-label="Toggle dark mode"
          >
            {mounted && theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <LuxButton
            variantStyle={overHero ? 'outlineLight' : 'gold'}
            className="hidden md:inline-flex"
            onClick={() => go('/consultation')}
          >
            {t('home.ctaPrimary')}
          </LuxButton>

          {/* Mobile menu */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <button
                className={cn(
                  'inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors lg:hidden',
                  overHero ? 'border-ivory/40 text-ivory' : 'border-border text-foreground'
                )}
                aria-label={t('nav.menu')}
              >
                <Menu className="h-4.5 w-4.5" />
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[86vw] max-w-sm overflow-y-auto rounded-none border-border bg-background p-0 lux-scroll">
              <SheetHeader className="border-b border-border px-6 py-5">
                <SheetTitle className="text-left">
                  <BrandLockup tone="dark" />
                </SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-1 px-6 py-6">
                {[
                  { path: '/', label: t('nav.home') },
                  { path: '/about', label: t('nav.about') },
                  { path: '/story', label: t('nav.story') },
                ].map((l) => (
                  <button key={l.path} onClick={() => go(l.path)} className="py-2.5 text-left font-display text-lg text-foreground/90 hover:text-gold-deep">
                    {l.label}
                  </button>
                ))}
                <p className="kicker mt-4 mb-1 text-gold-deep dark:text-gold-bright">{t('nav.services')}</p>
                {experienceItems.map((l) => (
                  <button key={l.path} onClick={() => go(l.path)} className="py-2 text-left text-sm font-light text-foreground/80 hover:text-gold-deep">
                    {l.label}
                  </button>
                ))}
                <p className="kicker mt-4 mb-1 text-gold-deep dark:text-gold-bright">{t('nav.company')}</p>
                {[
                  { path: '/packages', label: t('nav.packages') },
                  { path: '/portfolio', label: t('nav.portfolio') },
                  { path: '/venues', label: t('nav.venues') },
                  { path: '/vendors', label: t('nav.vendors') },
                  { path: '/team', label: t('nav.team') },
                  { path: '/gallery', label: t('nav.gallery') },
                  { path: '/testimonials', label: t('nav.testimonials') },
                  { path: '/journal', label: t('nav.journal') },
                  { path: '/faq', label: t('nav.faq') },
                  { path: '/contact', label: t('nav.contact') },
                  { path: '/privacy', label: t('nav.privacy') },
                  { path: '/terms', label: t('nav.terms') },
                ].map((l) => (
                  <button key={l.path} onClick={() => go(l.path)} className="py-2 text-left text-sm font-light text-foreground/80 hover:text-gold-deep">
                    {l.label}
                  </button>
                ))}
                <div className="mt-6 flex flex-col gap-3">
                  <LuxButton onClick={() => go('/consultation')}>{t('home.ctaPrimary')}</LuxButton>
                  <LuxButton variantStyle="outline" onClick={() => go('/workspace')}>{t('nav.workspace')}</LuxButton>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
