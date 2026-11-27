'use client'

// ============================================================
// VOW & VISION — Guest RSVP portal (public invitation page)
// Standalone full-screen layout, no site chrome, no auth.
// ============================================================

import { useEffect, useState } from 'react'
import { toast, Toaster } from 'sonner'
import { CalendarDays, CheckCircle2, Loader2, MapPin } from 'lucide-react'
import { useStore, useT } from '@/lib/store'
import { api, ApiError } from '@/lib/client-api'
import { fmtDate } from '@/lib/i18n'
import { EVENT_TYPE_LABELS, RSVP_STATUS_LABELS } from '@/lib/constants'
import { LogoMonogram } from '@/components/brand/logo'
import { LuxButton, Ornament, StatusBadge } from '@/components/brand/lux'
import { cn } from '@/lib/utils'
import { constLabel, constTone, LOCAL, pickLabel } from './labels'
import mediaJson from '@/lib/media-generated.json'

const MEDIA = mediaJson as unknown as Record<string, string[]>
const BACKDROP = MEDIA.champagne?.[0] || MEDIA.reception?.[0] || ''

interface RsvpView {
  guest: {
    name: string
    rsvpStatus: string
    category: string
    dietaryPreference: string | null
  }
  event: {
    title: string
    type: string
    eventDate: string
    location: string | null
  }
}

const RSVP_OPTIONS: { value: string; key: 'rsvp.willAttend' | 'rsvp.maybe' | 'rsvp.decline' }[] = [
  { value: 'ATTENDING', key: 'rsvp.willAttend' },
  { value: 'MAYBE', key: 'rsvp.maybe' },
  { value: 'DECLINED', key: 'rsvp.decline' },
]

export function RsvpPage({ token }: { token: string }) {
  const t = useT()
  const navigate = useStore((s) => s.navigate)

  const [phase, setPhase] = useState<'loading' | 'invalid' | 'ready'>('loading')
  const [view, setView] = useState<RsvpView | null>(null)

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const res = await api<RsvpView>(`/api/rsvp/${encodeURIComponent(token)}`)
        if (!alive) return
        setView(res)
        setPhase('ready')
      } catch (err) {
        if (!alive) return
        if (!(err instanceof ApiError && (err.status === 404 || err.status === 400))) {
          toast.error(useStore.getState().t('common.error'))
        }
        setPhase('invalid')
      }
    })()
    return () => {
      alive = false
    }
  }, [token])

  return (
    // Forced-dark container: the invitation always sits on the ink/gold palette
    // regardless of the visitor's theme preference.
    <div className="dark relative min-h-screen w-full overflow-hidden bg-ink text-ivory">
      {/* Dimmed wedding backdrop */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${BACKDROP})` }}
        aria-hidden
      />
      <div className="absolute inset-0 bg-ink/85" aria-hidden />
      <div
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(26,21,18,0.55)_100%)]"
        aria-hidden
      />

      <Toaster position="bottom-center" />

      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4 py-12 md:py-16">
        {phase === 'loading' ? (
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="h-7 w-7 animate-spin text-gold-bright" />
            <p className="kicker text-ivory/60">{t('common.loading')}</p>
          </div>
        ) : phase === 'invalid' ? (
          <InvalidCard onBackHome={() => navigate('/')} />
        ) : view ? (
          <InvitationCard view={view} token={token} />
        ) : null}
      </div>
    </div>
  )
}

// ============================================================
// Invalid / expired invitation
// ============================================================

function InvalidCard({ onBackHome }: { onBackHome: () => void }) {
  const t = useT()
  return (
    <div className="w-full max-w-md border border-gold/40 p-1.5">
      <div className="border border-gold/25 bg-ink/80 px-8 py-12 text-center backdrop-blur-sm md:px-10">
        <LogoMonogram size={44} className="text-gold-bright" />
        <Ornament className="my-6" tone="light" />
        <p className="kicker text-gold-bright">{t('rsvp.kicker')}</p>
        <p className="mt-5 text-sm font-light leading-relaxed text-ivory/75">{t('rsvp.invalid')}</p>
        <LuxButton variantStyle="outlineLight" className="mt-8" onClick={onBackHome}>
          {t('common.backHome')}
        </LuxButton>
      </div>
    </div>
  )
}

// ============================================================
// Invitation card + response flow
// ============================================================

function InvitationCard({ view, token }: { view: RsvpView; token: string }) {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const initial = view.guest.rsvpStatus
  const initialStatus = (RSVP_OPTIONS.map((o) => o.value) as string[]).includes(initial) ? initial : ''

  const [selected, setSelected] = useState<string>(initialStatus)
  const [dietary, setDietary] = useState(view.guest.dietaryPreference ?? '')
  const [submitting, setSubmitting] = useState(false)
  const [recorded, setRecorded] = useState<string | null>(initialStatus || null)

  const submit = async (status: string) => {
    if (!status || submitting) return
    setSubmitting(true)
    try {
      await api<{ guest: { rsvpStatus: string } }>(`/api/rsvp/${encodeURIComponent(token)}`, {
        method: 'POST',
        body: { rsvpStatus: status, dietaryPreference: dietary.trim() || undefined },
      })
      setRecorded(status)
      toast.success(t('rsvp.thanks'))
    } catch {
      toast.error(t('common.error'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="w-full max-w-2xl border border-gold/50 p-1.5 shadow-[0_40px_120px_rgba(0,0,0,0.55)]">
      <div className="border border-gold/25 bg-ink/85 px-6 py-10 backdrop-blur-sm md:px-12 md:py-14">
        {/* ---------- Header ---------- */}
        <div className="flex flex-col items-center text-center">
          <LogoMonogram size={44} className="text-gold-bright" />
          <p className="kicker mt-6 text-gold-bright">{t('rsvp.kicker')}</p>
          <h1 className="mt-4 font-display text-4xl font-medium leading-tight text-ivory md:text-5xl">
            {view.event.title}
          </h1>
          <p className="mt-3 text-[0.72rem] font-medium uppercase lux-tracking text-ivory/60">
            {constLabel(EVENT_TYPE_LABELS, view.event.type, lang)}
          </p>
          <Ornament className="my-6" tone="light" />
          <div className="flex flex-col items-center gap-2 text-sm font-light text-ivory/80">
            <span className="inline-flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-gold-bright" />
              {fmtDate(view.event.eventDate, lang)}
            </span>
            {view.event.location ? (
              <span className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4 text-gold-bright" />
                {view.event.location}
              </span>
            ) : null}
          </div>
        </div>

        {/* ---------- Guest salutation ---------- */}
        <div className="mt-10 text-center">
          <p className="font-display text-2xl italic text-ivory">
            {pickLabel(LOCAL.dear, lang)} {view.guest.name},
          </p>
          <p className="mt-3 text-sm font-light leading-relaxed text-ivory/70">{t('footer.tagline')}</p>
        </div>

        {/* ---------- Recorded response banner ---------- */}
        {recorded ? (
          <div className="mt-8 flex flex-col items-center gap-3 border border-gold/40 bg-gold/10 px-5 py-5 text-center">
            <CheckCircle2 className="h-8 w-8 text-gold-bright" />
            <p className="text-sm font-light text-ivory/85">{t('rsvp.thanks')}</p>
            <StatusBadge
              label={constLabel(RSVP_STATUS_LABELS, recorded, lang)}
              tone={constTone(RSVP_STATUS_LABELS, recorded)}
            />
            <p className="text-[0.68rem] font-light italic text-ivory/50">
              {pickLabel(LOCAL.changeResponse, lang)}
            </p>
          </div>
        ) : null}

        {/* ---------- Response buttons ---------- */}
        <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row">
          {RSVP_OPTIONS.map((opt) => {
            const active = selected === opt.value
            if (opt.value === 'ATTENDING') {
              return (
                <LuxButton
                  key={opt.value}
                  variantStyle={active ? 'gold' : 'outline'}
                  className={cn('flex-1 sm:flex-none', active && 'shadow-[0_0_0_1px_var(--gold-bright)]')}
                  aria-pressed={active}
                  disabled={submitting}
                  onClick={() => setSelected('ATTENDING')}
                >
                  {t(opt.key)}
                </LuxButton>
              )
            }
            if (opt.value === 'MAYBE') {
              return (
                <LuxButton
                  key={opt.value}
                  variantStyle="outline"
                  className={cn('flex-1 sm:flex-none', active && 'bg-gold/20 shadow-[0_0_0_1px_var(--gold-bright)]')}
                  aria-pressed={active}
                  disabled={submitting}
                  onClick={() => setSelected('MAYBE')}
                >
                  {t(opt.key)}
                </LuxButton>
              )
            }
            return (
              <LuxButton
                key={opt.value}
                variantStyle="ghost"
                className={cn(
                  'flex-1 border border-[#e0a394]/40 text-[#e0a394] hover:bg-[#33231f] hover:text-[#e0a394] sm:flex-none',
                  active && 'bg-[#33231f] shadow-[0_0_0_1px_rgba(224,163,148,0.7)]'
                )}
                aria-pressed={active}
                disabled={submitting}
                onClick={() => setSelected('DECLINED')}
              >
                {t(opt.key)}
              </LuxButton>
            )
          })}
        </div>

        {/* ---------- Dietary preference ---------- */}
        <div className="mt-8">
          <label
            htmlFor="rsvp-dietary"
            className="mb-1.5 block text-center text-[0.7rem] font-medium uppercase lux-tracking text-ivory/60"
          >
            {t('rsvp.dietary')}
          </label>
          <input
            id="rsvp-dietary"
            value={dietary}
            onChange={(e) => setDietary(e.target.value)}
            placeholder={lang === 'bn' ? 'উদাহরণ: নিরামিষাশী' : 'e.g. vegetarian'}
            className="mx-auto block w-full max-w-sm rounded-none border border-ivory/30 bg-transparent px-4 py-2.5 text-sm text-ivory placeholder:text-ivory/35 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
          />
        </div>

        {/* ---------- Submit ---------- */}
        <div className="mt-8 flex justify-center">
          <LuxButton
            variantStyle="gold"
            disabled={!selected || submitting}
            onClick={() => void submit(selected)}
            aria-label={t('common.confirm')}
          >
            {submitting ? pickLabel(LOCAL.responding, lang) : t('common.confirm')}
          </LuxButton>
        </div>
      </div>
    </div>
  )
}
