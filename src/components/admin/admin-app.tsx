'use client'

// ============================================================
// VOW & VISION — Admin dashboard application (root)
// Auth gate -> luxury login OR dashboard shell with hash-based
// module routing under /admin/<module>.
// ============================================================

import { useEffect, useState } from 'react'
import { useStore } from '@/lib/store'
import { toast } from 'sonner'
import { api } from '@/lib/client-api'
import { LuxLoader } from '@/components/brand/lux'
import { Toaster } from '@/components/ui/sonner'
import { LoginScreen } from './login-screen'
import { AdminShell, moduleLabel } from './admin-shell'
import { ensureAdminSession, markAdminSessionOk, resetAdminSession } from './admin-session'
import { A, useA } from './admin-labels'
import type { AdminInfo } from './admin-types'

import { OverviewModule } from './overview'
import { BookingsModule } from './bookings'
import { ConsultationsModule } from './consultations'
import { QuotationsModule } from './quotations'
import { EventsModule } from './events'
import { ClientsModule } from './clients'
import { VendorsModule } from './vendors'
import { VenuesModule } from './venues'
import { GuestsModule } from './guests'
import { BudgetsModule } from './budgets'
import { PackagesModule } from './packages'
import { TestimonialsModule, JournalModule, GalleryModule, TeamModule } from './content-modules'
import { CategoriesModule } from './categories'
import { MediaLibraryModule } from './media-library'
import { SettingsModule } from './settings'

type Phase = 'checking' | 'guest' | 'authed'

function renderModule(moduleKey: string) {
  switch (moduleKey) {
    case 'overview':
      return <OverviewModule />
    case 'bookings':
      return <BookingsModule />
    case 'consultations':
      return <ConsultationsModule />
    case 'quotations':
      return <QuotationsModule />
    case 'events':
      return <EventsModule />
    case 'clients':
      return <ClientsModule />
    case 'vendors':
      return <VendorsModule />
    case 'venues':
      return <VenuesModule />
    case 'guests':
      return <GuestsModule />
    case 'budgets':
      return <BudgetsModule />
    case 'packages':
      return <PackagesModule />
    case 'testimonials':
      return <TestimonialsModule />
    case 'journal':
      return <JournalModule />
    case 'gallery':
      return <GalleryModule />
    case 'team':
      return <TeamModule />
    case 'categories':
      return <CategoriesModule />
    case 'media':
      return <MediaLibraryModule />
    case 'settings':
      return <SettingsModule />
    default:
      return <OverviewModule />
  }
}

export function AdminApp() {
  const route = useStore((s) => s.route)
  const adminSession = useStore((s) => s.adminSession)
  const setAdminSession = useStore((s) => s.setAdminSession)
  const [phase, setPhase] = useState<Phase>(() =>
    adminSession ? 'authed' : 'checking'
  )

  useEffect(() => {
    let live = true
    ensureAdminSession(setAdminSession).then((ok) => {
      if (live) setPhase(ok ? 'authed' : 'guest')
    })
    return () => {
      live = false
    }
  }, [setAdminSession])

  const a = useA()
  const lang = useStore((s) => s.lang)

  const handleSignedIn = (admin: AdminInfo) => {
    markAdminSessionOk()
    setAdminSession(admin)
    setPhase('authed')
  }

  const handleSignOut = async () => {
    try {
      await api('/api/admin/logout', { method: 'POST' })
    } catch {
      /* clearing local session regardless */
    }
    resetAdminSession()
    setAdminSession(null)
    setPhase('guest')
    toast.success(a(A.toastSessionEnded))
  }

  // ---- phases ----
  if (phase === 'checking') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink">
        <LuxLoader label={a(A.loadingShort)} />
      </div>
    )
  }

  if (phase === 'guest' || !adminSession) {
    return (
      <>
        <LoginScreen onSignedIn={handleSignedIn} />
        <Toaster position="top-center" />
      </>
    )
  }

  const moduleKey = route.segments[1] || 'overview'

  return (
    <>
      <AdminShell moduleKey={moduleKey} onSignOut={handleSignOut}>
        {/* Keyed by module so each module remounts (fresh data) on switch */}
        <div key={moduleKey} aria-label={moduleLabel(moduleKey, lang)}>
          {renderModule(moduleKey)}
        </div>
      </AdminShell>
      <Toaster position="top-center" />
    </>
  )
}
