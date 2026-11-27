'use client'

import { useStore, useT, useLoc } from '@/lib/store'
import { BrandLockup } from '@/components/brand/logo'
import { Ornament } from '@/components/brand/lux'
import { EVENT_TYPE_LABELS, EVENT_TYPES } from '@/lib/constants'
import { BRAND } from '@/lib/constants'
import { Facebook, Instagram, Youtube, Mail, Phone, MapPin, Linkedin } from 'lucide-react'

const SERVICE_PATHS: Record<string, string> = {
  WEDDING: '/services/wedding',
  DESTINATION: '/services/destination',
  CORPORATE: '/services/corporate',
  BIRTHDAY: '/services/birthday',
  ENGAGEMENT: '/services/engagement',
  PRIVATE: '/services/private',
}

export function SiteFooter() {
  const t = useT()
  const loc = useLoc()
  const navigate = useStore((s) => s.navigate)
  const lang = useStore((s) => s.lang)

  const companyLinks = [
    { path: '/about', label: t('nav.about') },
    { path: '/story', label: t('nav.story') },
    { path: '/team', label: t('nav.team') },
    { path: '/testimonials', label: t('nav.testimonials') },
    { path: '/journal', label: t('nav.journal') },
    { path: '/faq', label: t('nav.faq') },
    { path: '/contact', label: t('nav.contact') },
    { path: '/workspace', label: t('nav.workspace') },
  ]

  const legalLinks = [
    { path: '/privacy', label: t('nav.privacy') },
    { path: '/terms', label: t('nav.terms') },
    { path: '/admin', label: t('nav.admin') },
  ]

  return (
    <footer className="mt-auto border-t border-gold/20 bg-ink text-ivory dark:bg-[#0d0a08]">
      <div className="mx-auto max-w-7xl px-4 py-14 md:px-6 md:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <BrandLockup tone="light" />
            <p className="mt-4 font-display text-lg italic text-gold-bright">{loc(BRAND.tagline, BRAND.taglineBn)}</p>
            <p className="mt-3 max-w-xs text-sm font-light leading-relaxed text-ivory/60">{t('footer.demoNote')}</p>
            <div className="mt-5 flex items-center gap-3">
              {[
                { icon: Instagram, label: 'Instagram' },
                { icon: Facebook, label: 'Facebook' },
                { icon: Youtube, label: 'YouTube' },
                { icon: Linkedin, label: 'LinkedIn' },
              ].map(({ icon: Icon, label }) => (
                <a
                  key={label}
                  href="#"
                  onClick={(e) => e.preventDefault()}
                  aria-label={label}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-ivory/20 text-ivory/70 transition-all hover:border-gold hover:text-gold-bright"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Company */}
          <nav aria-label="Company">
            <h3 className="kicker mb-4 text-gold-bright">{t('footer.company')}</h3>
            <ul className="space-y-2.5">
              {companyLinks.map((l) => (
                <li key={l.path}>
                  <button onClick={() => navigate(l.path)} className="text-sm font-light text-ivory/70 transition-colors hover:text-gold-bright">
                    {l.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* Experiences */}
          <nav aria-label="Experiences">
            <h3 className="kicker mb-4 text-gold-bright">{t('footer.experiences')}</h3>
            <ul className="space-y-2.5">
              {EVENT_TYPES.map((k) => (
                <li key={k}>
                  <button onClick={() => navigate(SERVICE_PATHS[k])} className="text-sm font-light text-ivory/70 transition-colors hover:text-gold-bright">
                    {loc(EVENT_TYPE_LABELS[k].en, EVENT_TYPE_LABELS[k].bn)}
                  </button>
                </li>
              ))}
              <li>
                <button onClick={() => navigate('/venues')} className="text-sm font-light text-ivory/70 transition-colors hover:text-gold-bright">
                  {t('nav.venues')}
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/packages')} className="text-sm font-light text-ivory/70 transition-colors hover:text-gold-bright">
                  {t('nav.packages')}
                </button>
              </li>
            </ul>
          </nav>

          {/* Contact */}
          <div>
            <h3 className="kicker mb-4 text-gold-bright">{t('footer.contact')}</h3>
            <ul className="space-y-3 text-sm font-light text-ivory/70">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-bright/70" />
                <span>{loc(BRAND.address, BRAND.addressBn)}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-gold-bright/70" />
                <a href={`tel:${BRAND.phone.replace(/\s/g, '')}`} className="hover:text-gold-bright">{loc(BRAND.phone, BRAND.phoneBn)}</a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-gold-bright/70" />
                <a href={`mailto:${BRAND.email}`} className="hover:text-gold-bright">{BRAND.email}</a>
              </li>
            </ul>
            <p className="mt-4 text-xs font-light text-ivory/50">{loc(BRAND.hours, BRAND.hoursBn)}</p>
          </div>
        </div>

        <Ornament className="my-10" tone="light" />

        <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
          <p className="text-xs font-light text-ivory/50">
            © {new Date().getFullYear()} VOW &amp; VISION · {loc('7one Studio', '৭ওয়ান স্টুডিও')} · {t('footer.rights')}
          </p>
          <nav className="flex items-center gap-5" aria-label="Legal">
            {legalLinks.map((l) => (
              <button key={l.path} onClick={() => navigate(l.path)} className="text-xs font-light uppercase lux-tracking text-ivory/50 transition-colors hover:text-gold-bright">
                {l.label}
              </button>
            ))}
          </nav>
          <p className="text-xs font-light italic text-ivory/40">{t('footer.crafted')}</p>
        </div>
      </div>
    </footer>
  )
}
