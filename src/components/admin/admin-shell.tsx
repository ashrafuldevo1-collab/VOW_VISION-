'use client'

// ============================================================
// VOW & VISION — Admin dashboard shell
// Ink sidebar + gold accents + top bar (bell, theme, language,
// admin identity) + mobile navigation. Full-height app chrome.
// ============================================================

import { useEffect, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { useTheme } from 'next-themes'
import { useStore, useT } from '@/lib/store'
import { api } from '@/lib/client-api'
import { fmtDate } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { BrandLockup } from '@/components/brand/logo'
import { StatusBadge } from '@/components/brand/lux'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Bell,
  BookOpen,
  Building2,
  CalendarCheck2,
  CalendarDays,
  CheckCircle2,
  ContactRound,
  FileText,
  Globe,
  Images,
  Image as ImageIcon,
  Info,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Package,
  PhoneCall,
  Quote,
  Settings2,
  Shapes,
  Sun,
  TriangleAlert,
  UserRound,
  Users,
  Wallet,
  XCircle,
  Store,
  type LucideIcon,
} from 'lucide-react'
import type { AdminNotification, LPair } from './admin-types'
import { A, useA, type AdminLabelKey } from './admin-labels'
import { resetAdminSession } from './admin-session'

// ---------- navigation config ----------

export interface NavItem {
  key: string
  labelKey: AdminLabelKey
  icon: LucideIcon
}

export const NAV_GROUPS: { labelKey: AdminLabelKey; items: NavItem[] }[] = [
  { labelKey: 'groupOverview', items: [{ key: 'overview', labelKey: 'overview', icon: LayoutDashboard }] },
  {
    labelKey: 'groupSales',
    items: [
      { key: 'bookings', labelKey: 'bookings', icon: CalendarCheck2 },
      { key: 'consultations', labelKey: 'consultations', icon: PhoneCall },
      { key: 'quotations', labelKey: 'quotations', icon: FileText },
    ],
  },
  {
    labelKey: 'groupOperations',
    items: [
      { key: 'events', labelKey: 'events', icon: CalendarDays },
      { key: 'clients', labelKey: 'clients', icon: Users },
      { key: 'vendors', labelKey: 'vendors', icon: Store },
      { key: 'venues', labelKey: 'venues', icon: Building2 },
      { key: 'guests', labelKey: 'guests', icon: UserRound },
      { key: 'budgets', labelKey: 'budgets', icon: Wallet },
    ],
  },
  {
    labelKey: 'groupContent',
    items: [
      { key: 'packages', labelKey: 'packages', icon: Package },
      { key: 'testimonials', labelKey: 'testimonials', icon: Quote },
      { key: 'journal', labelKey: 'journal', icon: BookOpen },
      { key: 'gallery', labelKey: 'gallery', icon: Images },
      { key: 'team', labelKey: 'team', icon: ContactRound },
      { key: 'media', labelKey: 'media', icon: ImageIcon },
      { key: 'categories', labelKey: 'categories', icon: Shapes },
      { key: 'settings', labelKey: 'settings', icon: Settings2 },
    ],
  },
]

export function moduleLabel(key: string, lang: 'en' | 'bn'): string {
  for (const g of NAV_GROUPS) {
    const found = g.items.find((i) => i.key === key)
    if (found) {
      const pair = A[found.labelKey]
      return lang === 'bn' ? pair.bn || pair.en : pair.en
    }
  }
  return key
}

// ---------- sidebar nav ----------

function SidebarNav({
  moduleKey,
  onNavigate,
}: {
  moduleKey: string
  onNavigate: (key: string) => void
}) {
  const a = useA()
  return (
    <nav className="lux-scroll flex-1 overflow-y-auto px-3 pb-6">
      {NAV_GROUPS.map((group) => (
        <div key={group.labelKey}>
          <p className="kicker px-3 pb-1 pt-5 text-[0.58rem] text-gold-bright/60">{a(A[group.labelKey])}</p>
          <div className="mt-1 space-y-0.5">
            {group.items.map((item) => {
              const active = moduleKey === item.key
              const Icon = item.icon
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onNavigate(item.key)}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'relative flex w-full items-center gap-3 px-3 py-2 text-left text-[0.8rem] transition-colors duration-200',
                    active
                      ? 'bg-white/[0.06] text-gold-bright'
                      : 'text-ivory/55 hover:bg-white/[0.04] hover:text-ivory'
                  )}
                >
                  {active ? <span className="absolute left-0 top-1/2 h-4 w-[2px] -translate-y-1/2 bg-gold" aria-hidden /> : null}
                  <Icon className="h-4 w-4 shrink-0" aria-hidden />
                  <span className="truncate">{a(A[item.labelKey])}</span>
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </nav>
  )
}

function SidebarBrand() {
  const t = useT()
  return (
    <div className="border-b border-white/10 px-5 py-5">
      <BrandLockup tone="light" />
      <p className="kicker mt-3 text-[0.58rem] text-gold-bright/70">{t('admin.title')}</p>
    </div>
  )
}

function BackToWebsiteButton({ className }: { className?: string }) {
  const a = useA()
  const navigate = useStore((s) => s.navigate)
  return (
    <button
      type="button"
      onClick={() => navigate('/')}
      className={cn(
        'flex w-full items-center gap-3 border border-gold/30 px-3 py-2.5 text-[0.72rem] uppercase tracking-[0.18em] text-gold-bright transition-colors hover:bg-gold hover:text-primary-foreground',
        className
      )}
    >
      <Globe className="h-4 w-4 shrink-0" aria-hidden />
      <span className="truncate">{a(A.backToSite)}</span>
    </button>
  )
}

// ---------- notifications bell ----------

function kindIcon(kind: string) {
  switch (kind) {
    case 'SUCCESS':
      return CheckCircle2
    case 'WARNING':
      return TriangleAlert
    case 'ERROR':
      return XCircle
    default:
      return Info
  }
}

function NotificationsBell() {
  const a = useA()
  const lang = useStore((s) => s.lang)
  const [items, setItems] = useState<AdminNotification[]>([])
  const [loaded, setLoaded] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    let live = true
    api<{ notifications: AdminNotification[] }>('/api/admin/notifications')
      .then((res) => {
        if (live) setItems(res.notifications || [])
      })
      .catch(() => {
        /* bell stays quiet on failure */
      })
      .finally(() => {
        if (live) setLoaded(true)
      })
    return () => {
      live = false
    }
  }, [])

  const unread = items.filter((n) => !n.isRead).length

  const markAll = async () => {
    try {
      await api('/api/admin/notifications/read', { method: 'POST' })
      setItems((prev) => prev.map((n) => ({ ...n, isRead: true })))
    } catch (e) {
      toast.error(e instanceof Error ? e.message : a(A.toastError))
    }
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative rounded-none" aria-label={a(A.notifications)}>
          <Bell className="h-4.5 w-4.5" aria-hidden />
          {unread > 0 ? (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center bg-gold px-1 text-[0.6rem] font-semibold text-primary-foreground">
              {unread > 9 ? '9+' : unread}
            </span>
          ) : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-96 rounded-none p-0">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <p className="font-display text-base">{a(A.notifications)}</p>
          {unread > 0 ? (
            <button
              type="button"
              onClick={() => void markAll()}
              className="text-[0.68rem] uppercase tracking-[0.14em] text-gold-deep underline-offset-4 hover:underline dark:text-gold-bright"
            >
              {a(A.markAllRead)}
            </button>
          ) : null}
        </div>
        <div className="lux-scroll max-h-80 overflow-y-auto">
          {!loaded ? (
            <p className="px-4 py-8 text-center text-xs text-muted-foreground">{a(A.loadingShort)}…</p>
          ) : items.length === 0 ? (
            <p className="px-4 py-8 text-center text-xs text-muted-foreground">{a(A.noNotifications)}</p>
          ) : (
            items.map((n) => {
              const Icon = kindIcon(n.kind)
              return (
                <div
                  key={n.id}
                  className={cn(
                    'flex gap-3 border-b border-border/60 px-4 py-3 last:border-0',
                    !n.isRead && 'bg-gold-soft/40 dark:bg-gold/[0.07]'
                  )}
                >
                  <Icon
                    className={cn(
                      'mt-0.5 h-4 w-4 shrink-0',
                      n.kind === 'ERROR' && 'text-destructive',
                      n.kind === 'SUCCESS' && 'text-[#4a6b41] dark:text-[#a9c9a0]',
                      n.kind === 'WARNING' && 'text-[#8c6d24] dark:text-[#dfc284]',
                      (n.kind === 'INFO' || !n.kind) && 'text-gold-deep dark:text-gold-bright'
                    )}
                    aria-hidden
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-foreground">{n.title}</p>
                    <p className="mt-0.5 line-clamp-2 text-[0.72rem] font-light text-muted-foreground">{n.message}</p>
                    <p className="mt-1 text-[0.62rem] uppercase tracking-wider text-muted-foreground/70">
                      {fmtDate(n.createdAt, lang, true)}
                    </p>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}

// ---------- theme & language toggles ----------

function ThemeToggle() {
  const t = useT()
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const isDark = resolvedTheme === 'dark'
  return (
    <Button
      variant="ghost"
      size="icon"
      className="rounded-none"
      aria-label={isDark ? t('theme.light') : t('theme.dark')}
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
    >
      {mounted && isDark ? <Sun className="h-4.5 w-4.5" aria-hidden /> : <Moon className="h-4.5 w-4.5" aria-hidden />}
    </Button>
  )
}

function LangToggle() {
  const t = useT()
  const toggleLang = useStore((s) => s.toggleLang)
  return (
    <Button
      variant="outline"
      size="sm"
      className="rounded-none border-gold/50 px-3 text-[0.68rem] uppercase tracking-[0.14em] text-gold-deep hover:bg-gold hover:text-primary-foreground dark:text-gold-bright"
      onClick={toggleLang}
    >
      {t('lang.switch')}
    </Button>
  )
}

// ---------- shell ----------

export function AdminShell({
  moduleKey,
  children,
  onSignOut,
}: {
  moduleKey: string
  children: ReactNode
  onSignOut: () => void
}) {
  const a = useA()
  const lang = useStore((s) => s.lang)
  const t = useT()
  const navigate = useStore((s) => s.navigate)
  const adminSession = useStore((s) => s.adminSession)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const go = (key: string) => {
    setMobileNavOpen(false)
    navigate(`/admin/${key}`)
  }

  const title = moduleLabel(moduleKey, lang)

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      {/* Desktop sidebar — always dark ink */}
      <aside className="hidden w-[260px] shrink-0 flex-col bg-ink text-ivory md:flex">
        <SidebarBrand />
        <SidebarNav moduleKey={moduleKey} onNavigate={go} />
        <div className="border-t border-white/10 p-3">
          <BackToWebsiteButton />
        </div>
      </aside>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-border bg-background px-3 md:px-6">
          <div className="flex min-w-0 items-center gap-2 md:gap-4">
            <Button
              variant="ghost"
              size="icon"
              className="rounded-none md:hidden"
              onClick={() => setMobileNavOpen(true)}
              aria-label={t('nav.menu')}
            >
              <Menu className="h-5 w-5" aria-hidden />
            </Button>
            <div className="min-w-0">
              <p className="kicker hidden text-[0.56rem] text-muted-foreground md:block">{t('admin.title')}</p>
              <h1 className="truncate font-display text-xl font-medium leading-tight md:text-2xl">{title}</h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 md:gap-2">
            <NotificationsBell />
            <ThemeToggle />
            <LangToggle />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="ml-1 hidden max-w-[13rem] items-center gap-2.5 border-l border-border pl-3 text-left sm:flex"
                  aria-label={a(A.signedInAs)}
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-ink font-display text-sm text-gold-bright" aria-hidden>
                    {(adminSession?.name || 'A').slice(0, 1).toUpperCase()}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-medium text-foreground">{adminSession?.name || '—'}</span>
                    <StatusBadge label={adminSession?.role || ''} tone="gold" className="mt-0.5 scale-90 origin-left" />
                  </span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="rounded-none">
                <DropdownMenuLabel>
                  <span className="block text-xs font-medium">{adminSession?.name}</span>
                  <span className="block text-[0.68rem] text-muted-foreground">{adminSession?.email}</span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate('/')} className="text-xs">
                  <Globe className="mr-2 h-3.5 w-3.5" aria-hidden />
                  {a(A.backToSite)}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={onSignOut} className="text-xs text-destructive focus:text-destructive">
                  <LogOut className="mr-2 h-3.5 w-3.5" aria-hidden />
                  {t('admin.signOut')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              variant="ghost"
              size="icon"
              className="rounded-none sm:hidden"
              onClick={onSignOut}
              aria-label={t('admin.signOut')}
            >
              <LogOut className="h-4.5 w-4.5" aria-hidden />
            </Button>
          </div>
        </header>

        {/* Horizontal module nav — small screens */}
        <nav
          className="lux-scroll flex shrink-0 gap-1 overflow-x-auto border-b border-border bg-background px-3 py-2 md:hidden"
          aria-label={a(A.groupContent)}
        >
          {NAV_GROUPS.flatMap((g) => g.items).map((item) => {
            const active = moduleKey === item.key
            const Icon = item.icon
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => go(item.key)}
                className={cn(
                  'flex shrink-0 items-center gap-1.5 border px-3 py-1.5 text-[0.68rem] transition-colors',
                  active
                    ? 'border-ink bg-ink text-ivory dark:border-gold/60 dark:bg-gold dark:text-primary-foreground'
                    : 'border-border text-muted-foreground hover:border-gold/60 hover:text-foreground'
                )}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden />
                <span className="whitespace-nowrap">{a(A[item.labelKey])}</span>
              </button>
            )
          })}
        </nav>

        <main className="lux-scroll min-h-0 flex-1 overflow-y-auto px-4 py-6 md:px-8 md:py-8">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>
      </div>

      {/* Mobile sidebar sheet */}
      <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <SheetContent side="left" className="w-[280px] border-0 bg-ink p-0 text-ivory sm:max-w-[280px]">
          <SheetHeader className="sr-only">
            <SheetTitle>{t('nav.menu')}</SheetTitle>
          </SheetHeader>
          <div className="flex h-full flex-col">
            <SidebarBrand />
            <SidebarNav moduleKey={moduleKey} onNavigate={go} />
            <div className="border-t border-white/10 p-3">
              <BackToWebsiteButton />
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
