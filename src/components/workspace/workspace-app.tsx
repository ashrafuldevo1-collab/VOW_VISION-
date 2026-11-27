'use client'

// ============================================================
// VOW & VISION — Client Planning Workspace (full-screen app)
// Login gate + shell chrome + per-event cached payload + tabs.
// ============================================================

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { useTheme } from 'next-themes'
import { toast, Toaster } from 'sonner'
import {
  ArrowLeft,
  Bell,
  CalendarDays,
  ClipboardList,
  FileText,
  Landmark,
  LogOut,
  Moon,
  RefreshCw,
  Sun,
  Users,
  Wallet,
} from 'lucide-react'
import { useStore, useT } from '@/lib/store'
import { api, ApiError } from '@/lib/client-api'
import { fmtDate, type DictKey } from '@/lib/i18n'
import { BrandLockup } from '@/components/brand/logo'
import { EmptyState, LuxButton, LuxLoader, Ornament } from '@/components/brand/lux'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { TabProps, WorkspacePayload, WorkspaceSession } from './types'
import { LOCAL, pickLabel } from './labels'
import { OverviewTab } from './tabs/overview-tab'
import { ChecklistTab } from './tabs/checklist-tab'
import { TimelineTab } from './tabs/timeline-tab'
import { BudgetTab } from './tabs/budget-tab'
import { GuestsTab } from './tabs/guests-tab'
import { VendorsTab } from './tabs/vendors-tab'
import { DocumentsTab } from './tabs/documents-tab'
import { MeetingsTab } from './tabs/meetings-tab'
import { NotificationsTab } from './tabs/notifications-tab'

type TabId =
  | 'overview'
  | 'checklist'
  | 'timeline'
  | 'budget'
  | 'guests'
  | 'vendors'
  | 'documents'
  | 'meetings'
  | 'notifications'

const TAB_DEFS: { id: TabId; key: DictKey; icon: typeof Users }[] = [
  { id: 'overview', key: 'ws.overview', icon: Landmark },
  { id: 'checklist', key: 'ws.checklist', icon: ClipboardList },
  { id: 'timeline', key: 'ws.timeline', icon: CalendarDays },
  { id: 'budget', key: 'ws.budget', icon: Wallet },
  { id: 'guests', key: 'ws.guests', icon: Users },
  { id: 'vendors', key: 'ws.vendorsTab', icon: Users },
  { id: 'documents', key: 'ws.documents', icon: FileText },
  { id: 'meetings', key: 'ws.meetings', icon: CalendarDays },
  { id: 'notifications', key: 'ws.notifications', icon: Bell },
]

export function WorkspaceApp() {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const setClientSession = useStore((s) => s.setClientSession)

  const [phase, setPhase] = useState<'checking' | 'gate' | 'ready'>('checking')
  const [session, setSession] = useState<WorkspaceSession | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [tab, setTab] = useState<TabId>('overview')
  const [cache, setCache] = useState<Record<string, WorkspacePayload>>({})
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState(false)

  const cacheRef = useRef<Record<string, WorkspacePayload>>({})
  const inflightRef = useRef<string | null>(null)

  // ---- Session bootstrap ------------------------------------
  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const me = await api<WorkspaceSession>('/api/workspace/me')
        if (!alive) return
        setSession(me)
        setClientSession(me.client)
        setPhase('ready')
        setSelectedId(me.events.length > 0 ? me.events[0].id : null)
      } catch (err) {
        if (!alive) return
        if (!(err instanceof ApiError && err.status === 401)) {
          toast.error(useStore.getState().t('common.error'))
        }
        setPhase('gate')
      }
    })()
    return () => {
      alive = false
    }
  }, [])

  // ---- Per-event payload fetch (cached) ----------------------
  const loadEvent = useCallback(async (eventId: string, force = false) => {
    if (!force && cacheRef.current[eventId]) return
    if (inflightRef.current === eventId) return
    inflightRef.current = eventId
    setLoading(true)
    setLoadError(false)
    try {
      const payload = await api<WorkspacePayload>(`/api/workspace/events/${eventId}`)
      cacheRef.current = { ...cacheRef.current, [eventId]: payload }
      setCache(cacheRef.current)
    } catch {
      setLoadError(true)
    } finally {
      if (inflightRef.current === eventId) inflightRef.current = null
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (phase === 'ready' && selectedId) void loadEvent(selectedId)
  }, [phase, selectedId, loadEvent])

  const updateCache = useCallback(
    (updater: (payload: WorkspacePayload) => WorkspacePayload) => {
      const id = selectedId
      if (!id || !cacheRef.current[id]) return
      const next = { ...cacheRef.current, [id]: updater(cacheRef.current[id]) }
      cacheRef.current = next
      setCache(next)
    },
    [selectedId]
  )

  const refresh = useCallback(() => {
    if (selectedId) void loadEvent(selectedId, true)
  }, [selectedId, loadEvent])

  const handleLogin = useCallback(
    async (code: string): Promise<'ok' | 'invalid' | 'error'> => {
      try {
        const sess = await api<WorkspaceSession>('/api/workspace/login', {
          method: 'POST',
          body: { accessCode: code },
        })
        setSession(sess)
        setClientSession(sess.client)
        setPhase('ready')
        setSelectedId(sess.events.length > 0 ? sess.events[0].id : null)
        return 'ok'
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          toast.error(useStore.getState().t('ws.loginError'))
          return 'invalid'
        }
        toast.error(useStore.getState().t('common.error'))
        return 'error'
      }
    },
    [setClientSession]
  )

  const handleLogout = useCallback(async () => {
    try {
      await api('/api/workspace/logout', { method: 'POST' })
    } catch {
      // best effort — clear local state regardless
    }
    cacheRef.current = {}
    setCache({})
    setSession(null)
    setSelectedId(null)
    setTab('overview')
    setLoadError(false)
    setClientSession(null)
    setPhase('gate')
  }, [setClientSession])

  const data = selectedId ? cache[selectedId] : undefined
  const unreadCount = data?.notifications.filter((n) => !n.isRead).length ?? 0

  const tabProps = useMemo<TabProps>(
    () => ({ data: data as WorkspacePayload, eventId: selectedId ?? '', updateCache, refresh }),
    [data, selectedId, updateCache, refresh]
  )

  // ---- Phases ------------------------------------------------
  if (phase === 'checking') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <LuxLoader label={t('common.loading')} />
      </div>
    )
  }

  if (phase === 'gate') {
    return (
      <>
        <Toaster position="bottom-right" />
        <LoginGate onLogin={handleLogin} />
      </>
    )
  }

  const events = session?.events ?? []

  return (
    <>
      <Toaster position="bottom-right" />
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        {/* ---------- Top bar ---------- */}
        <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur">
          <div className="mx-auto flex h-16 w-full max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 md:px-6">
            <div className="flex items-center gap-4">
              <BrandLockup className="scale-90 origin-left" />
              {session ? (
                <span className="hidden border-l border-border pl-4 text-sm font-light text-muted-foreground md:block">
                  {session.client.name}
                </span>
              ) : null}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {events.length > 0 ? (
                <Select
                  value={selectedId ?? ''}
                  onValueChange={(v) => {
                    setSelectedId(v)
                    setTab('overview')
                  }}
                >
                  <SelectTrigger
                    size="sm"
                    aria-label={t('ws.selectEvent')}
                    className="w-[210px] rounded-none text-xs md:w-[280px]"
                  >
                    <SelectValue placeholder={t('ws.selectEvent')} />
                  </SelectTrigger>
                  <SelectContent className="rounded-none">
                    {events.map((ev) => (
                      <SelectItem key={ev.id} value={ev.id} className="rounded-none text-xs">
                        {ev.title} — {fmtDate(ev.eventDate, lang)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : null}
              <LangToggle />
              <ThemeToggle />
              <BackToSite />
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="flex h-9 items-center gap-2 border border-border px-3 text-[0.7rem] font-medium uppercase lux-tracking text-muted-foreground transition-colors hover:border-gold/50 hover:text-foreground"
                aria-label={t('ws.logout')}
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden md:inline">{t('ws.logout')}</span>
              </button>
            </div>
          </div>
          {/* ---------- Tab bar ---------- */}
          <nav
            role="tablist"
            aria-label={t('ws.kicker')}
            className="mx-auto w-full max-w-7xl overflow-x-auto lux-scroll px-2 md:px-4"
          >
            <div className="flex min-w-max items-stretch">
              {TAB_DEFS.map((def) => {
                const Icon = def.icon
                const active = tab === def.id
                return (
                  <button
                    key={def.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTab(def.id)}
                    className={`flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-3 text-[0.68rem] font-medium uppercase lux-tracking transition-colors ${
                      active
                        ? 'border-gold text-gold-deep dark:text-gold-bright'
                        : 'border-transparent text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {t(def.key)}
                    {def.id === 'notifications' && unreadCount > 0 ? (
                      <span className="ml-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[0.6rem] font-semibold leading-none text-primary-foreground">
                        {unreadCount}
                      </span>
                    ) : null}
                  </button>
                )
              })}
            </div>
          </nav>
        </header>

        {/* ---------- Body ---------- */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 md:px-6 md:py-10">
          {events.length === 0 ? (
            <EmptyState
              icon={<Users className="h-8 w-8" />}
              title={t('ws.kicker')}
              body={t('ws.noEvents')}
            />
          ) : !data && loading ? (
            <LuxLoader label={t('common.loading')} className="py-24" />
          ) : !data && loadError ? (
            <EmptyState
              icon={<RefreshCw className="h-8 w-8" />}
              title={t('common.error')}
              body={t('ws.kicker')}
              action={
                <LuxButton
                  variantStyle="outline"
                  className="mt-3"
                  onClick={() => selectedId && void loadEvent(selectedId, true)}
                >
                  <RefreshCw className="mr-2 h-3.5 w-3.5" />
                  {pickLabel(LOCAL.retry, lang)}
                </LuxButton>
              }
            />
          ) : data ? (
            <div role="tabpanel" className="vv-fade-in">
              {tab === 'overview' ? <OverviewTab {...tabProps} /> : null}
              {tab === 'checklist' ? <ChecklistTab {...tabProps} /> : null}
              {tab === 'timeline' ? <TimelineTab {...tabProps} /> : null}
              {tab === 'budget' ? <BudgetTab {...tabProps} /> : null}
              {tab === 'guests' ? <GuestsTab {...tabProps} /> : null}
              {tab === 'vendors' ? <VendorsTab {...tabProps} /> : null}
              {tab === 'documents' ? <DocumentsTab {...tabProps} /> : null}
              {tab === 'meetings' ? <MeetingsTab {...tabProps} /> : null}
              {tab === 'notifications' ? <NotificationsTab {...tabProps} /> : null}
            </div>
          ) : null}
        </main>
      </div>
    </>
  )
}

// ============================================================
// Login gate
// ============================================================

function LoginGate({ onLogin }: { onLogin: (code: string) => Promise<'ok' | 'invalid' | 'error'> }) {
  const t = useT()
  const [code, setCode] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = code.trim()
    if (!trimmed) {
      setError(true)
      return
    }
    setSubmitting(true)
    const result = await onLogin(trimmed.toUpperCase())
    setSubmitting(false)
    if (result !== 'ok') setError(true)
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-background px-4 py-16">
      <div className="pointer-events-none absolute inset-0 opacity-[0.05]" aria-hidden>
        <div className="absolute left-1/2 top-1/2 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rotate-45 border border-gold" />
        <div className="absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rotate-45 border border-gold" />
      </div>
      <div className="relative w-full max-w-md border border-border bg-card px-7 py-10 shadow-[0_30px_80px_rgba(26,21,18,0.08)] md:px-10">
        <div className="flex flex-col items-center text-center">
          <BrandLockup />
          <Ornament className="my-6" />
          <p className="kicker text-gold-deep dark:text-gold-bright">{t('ws.kicker')}</p>
          <h1 className="mt-3 font-display text-4xl font-medium text-foreground">{t('ws.title')}</h1>
          <p className="mt-3 max-w-sm text-sm font-light leading-relaxed text-muted-foreground">
            {t('ws.loginLead')}
          </p>
        </div>
        <form onSubmit={submit} className="mt-8 flex flex-col gap-4">
          <div>
            <label
              htmlFor="ws-access-code"
              className="mb-1.5 block text-[0.7rem] font-medium uppercase lux-tracking text-foreground/70"
            >
              {t('ws.accessCode')}
            </label>
            <Input
              id="ws-access-code"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="VV-XXXX"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              aria-invalid={error}
              disabled={submitting}
              className="rounded-none border-input bg-transparent text-center font-mono uppercase tracking-[0.3em] placeholder:text-muted-foreground/50"
            />
          </div>
          {error ? (
            <p className="text-xs font-medium text-destructive" role="alert">
              {t('ws.loginError')}
            </p>
          ) : null}
          <LuxButton type="submit" className="mt-2 w-full" disabled={submitting}>
            {t('ws.login')}
          </LuxButton>
        </form>
      </div>
    </div>
  )
}

// ============================================================
// Small header controls
// ============================================================

function LangToggle() {
  const t = useT()
  const toggleLang = useStore((s) => s.toggleLang)
  return (
    <button
      type="button"
      onClick={() => toggleLang()}
      aria-label="Switch language"
      className="flex h-9 items-center border border-border px-3 text-[0.7rem] font-medium uppercase lux-tracking text-muted-foreground transition-colors hover:border-gold/50 hover:text-foreground"
    >
      {t('lang.switch')}
    </button>
  )
}

const noopSubscribe = () => () => {}

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  // Detect client mount without setState-in-effect (react-hooks v6 rule).
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false)
  const dark = resolvedTheme === 'dark'
  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? 'light' : 'dark')}
      aria-label="Toggle color theme"
      className="flex h-9 w-9 items-center justify-center border border-border text-muted-foreground transition-colors hover:border-gold/50 hover:text-gold-deep dark:hover:text-gold-bright"
    >
      {mounted && dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  )
}

function BackToSite() {
  const t = useT()
  const navigate = useStore((s) => s.navigate)
  return (
    <button
      type="button"
      onClick={() => navigate('/')}
      className="flex h-9 items-center gap-2 border border-border px-3 text-[0.7rem] font-medium uppercase lux-tracking text-muted-foreground transition-colors hover:border-gold/50 hover:text-foreground"
      aria-label={t('common.backHome')}
    >
      <ArrowLeft className="h-3.5 w-3.5" />
      <span className="hidden lg:inline">{t('common.backHome')}</span>
    </button>
  )
}
