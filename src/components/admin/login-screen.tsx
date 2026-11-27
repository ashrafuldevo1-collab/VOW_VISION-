'use client'

// ============================================================
// VOW & VISION — Admin login screen (luxury, ink background)
// ============================================================

import { useState } from 'react'
import { toast } from 'sonner'
import { api } from '@/lib/client-api'
import { useT } from '@/lib/store'
import { BrandLockup } from '@/components/brand/logo'
import { Kicker, LuxButton } from '@/components/brand/lux'
import { Input } from '@/components/ui/input'
import { FieldLabel } from '@/components/brand/lux'
import { Loader2 } from 'lucide-react'
import { errMessage } from './admin-shared'
import type { AdminInfo } from './admin-types'

export function LoginScreen({ onSignedIn }: { onSignedIn: (admin: AdminInfo) => void }) {
  const t = useT()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    try {
      const res = await api<{ admin: AdminInfo }>('/api/admin/login', {
        method: 'POST',
        body: { email: email.trim(), password },
      })
      toast.success(`${t('admin.signIn')} — ${res.admin.name}`)
      onSignedIn(res.admin)
    } catch (err) {
      const msg = errMessage(err)
      setError(msg)
      toast.error(msg || t('admin.invalid'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink px-4 py-10 text-ivory">
      {/* Ambient gold glow */}
      <div
        className="pointer-events-none absolute -top-40 left-1/2 h-96 w-[42rem] -translate-x-1/2 rounded-full opacity-20"
        style={{ background: 'radial-gradient(closest-side, #c6a15b, transparent)' }}
        aria-hidden
      />
      <div className="hairline absolute inset-x-6 top-6" aria-hidden />
      <div className="hairline absolute inset-x-6 bottom-6" aria-hidden />

      <div className="relative z-10 w-full max-w-md">
        <div className="mb-8 flex flex-col items-center gap-4 text-center">
          <BrandLockup tone="light" />
          <Kicker tone="light" className="justify-center">
            Command Center
          </Kicker>
        </div>

        <form
          onSubmit={submit}
          className="border border-gold/25 bg-charcoal/60 px-6 py-8 shadow-[0_30px_80px_rgba(0,0,0,0.45)] backdrop-blur md:px-8"
        >
          <h1 className="font-display text-2xl font-medium text-ivory">{t('admin.login')}</h1>
          <p className="mt-1 text-xs font-light text-ivory/60">
            {t('admin.title')} — VOW &amp; VISION
          </p>

          <div className="mt-7 space-y-5">
            <div>
              <FieldLabel>
                <span className="text-ivory/80">{t('admin.email')}</span>
              </FieldLabel>
              <Input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@vowandvision.com"
                className="h-11 rounded-none border-ivory/25 bg-ink/60 text-ivory placeholder:text-ivory/35 focus-visible:border-gold focus-visible:ring-gold/30"
              />
            </div>
            <div>
              <FieldLabel>
                <span className="text-ivory/80">{t('admin.password')}</span>
              </FieldLabel>
              <Input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="h-11 rounded-none border-ivory/25 bg-ink/60 text-ivory placeholder:text-ivory/35 focus-visible:border-gold focus-visible:ring-gold/30"
              />
            </div>
          </div>

          {error ? (
            <p className="mt-4 border border-destructive/50 bg-destructive/10 px-3 py-2 text-xs text-[#e0a394]">
              {error}
            </p>
          ) : null}

          <LuxButton type="submit" variantStyle="gold" className="mt-7 w-full justify-center" disabled={busy}>
            {busy ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t('common.loading')}
              </>
            ) : (
              t('admin.signIn')
            )}
          </LuxButton>
        </form>

        <p className="mt-6 text-center text-[0.68rem] font-light uppercase tracking-[0.2em] text-ivory/40">
          Every Moment, Beautifully Planned.
        </p>
      </div>
    </div>
  )
}
