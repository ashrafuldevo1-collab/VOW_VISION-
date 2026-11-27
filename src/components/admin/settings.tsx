'use client'

// ============================================================
// VOW & VISION — Admin Settings module
// Edits the website settings JSON keys (hero, about, social,
// seo, theme) with per-key saves.
// ============================================================

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { useStore } from '@/lib/store'
import { api } from '@/lib/client-api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Loader2, Save } from 'lucide-react'
import type { AboutSettings, HeroSettings, SeoSettings, SiteSettings, SocialSettings, ThemeSettings } from './admin-types'
import {
  AdminError,
  AdminLoading,
  Field,
  ImageField,
  ImageUrlListEditor,
  ModuleHeader,
  SectionCard,
  errMessage,
  parseNum,
} from './admin-shared'
import { A, lp, useA } from './admin-labels'

const L = {
  lead: lp('Website copy, imagery and global configuration.', 'ওয়েবসাইটের কপি, ইমেজ ও বৈশ্বিক কনফিগারেশন।'),
  hero: lp('Hero Section', 'হিরো সেকশন'),
  about: lp('About Section', 'আমাদের সম্পর্কে সেকশন'),
  social: lp('Social Links', 'সোশ্যাল লিঙ্ক'),
  seo: lp('SEO', 'এসইও'),
  theme: lp('Theme & Footer', 'থিম ও ফুটার'),
  headlineEn1: lp('Headline (EN) — line 1', 'হেডলাইন (EN) — লাইন ১'),
  headlineEn2: lp('Headline (EN) — line 2', 'হেডলাইন (EN) — লাইন ২'),
  headlineBn1: lp('Headline (BN) — line 1', 'হেডলাইন (BN) — লাইন ১'),
  headlineBn2: lp('Headline (BN) — line 2', 'হেডলাইন (BN) — লাইন ২'),
  subEn: lp('Subheadline (EN)', 'সাবহেডলাইন (EN)'),
  subBn: lp('Subheadline (BN)', 'সাবহেডলাইন (BN)'),
  images: lp('Hero Images', 'হিরো ইমেজ'),
  leadEn: lp('Lead Paragraph (EN)', 'লিড প্যারাগ্রাফ (EN)'),
  leadBn: lp('Lead Paragraph (BN)', 'লিড প্যারাগ্রাফ (BN)'),
  statsEvents: lp('Stat: Events', 'পরিসংখ্যান: ইভেন্ট'),
  statsDestinations: lp('Stat: Destinations', 'পরিসংখ্যান: ডেস্টিনেশন'),
  statsYears: lp('Stat: Years', 'পরিসংখ্যান: বছর'),
  instagram: lp('Instagram URL', 'ইনস্টাগ্রাম URL'),
  facebook: lp('Facebook URL', 'ফেসবুক URL'),
  pinterest: lp('Pinterest URL', 'পিন্টারেস্ট URL'),
  youtube: lp('YouTube URL', 'ইউটিউব URL'),
  titleSuffix: lp('Title Suffix', 'টাইটেল সাফিক্স'),
  ogImage: lp('OG Image', 'OG ইমেজ'),
  accent: lp('Accent Color', 'অ্যাকসেন্ট কালার'),
  footerNote: lp('Footer Note', 'ফুটার নোট'),
  saveKey: lp('Save section', 'সেকশন সংরক্ষণ'),
}

export function SettingsModule() {
  const a = useA()
  const lang = useStore((s) => s.lang)
  const [settings, setSettings] = useState<SiteSettings | null>(null)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let live = true
    setError('')
    api<{ settings: SiteSettings }>('/api/admin/settings')
      .then((res) => {
        if (live) setSettings(res.settings || {})
      })
      .catch((e) => {
        if (live) setError(errMessage(e))
      })
    return () => {
      live = false
    }
  }, [reloadKey])

  const saveKey = async (key: string, value: unknown) => {
    await api('/api/admin/settings', { method: 'PUT', body: { key, value } })
    toast.success(a(A.toastSaved))
  }

  const reload = () => setReloadKey((k) => k + 1)

  return (
    <div>
      <ModuleHeader title={a(A.settings)} lead={lang === 'bn' ? L.lead.bn : L.lead.en} />

      {error ? (
        <AdminError message={error} onRetry={reload} />
      ) : !settings ? (
        <AdminLoading label={a(A.loadingShort)} />
      ) : (
        <div className="space-y-5">
          <HeroSettingsCard
            initial={settings.hero || {}}
            lang={lang}
            onSave={(value) => saveKey('hero', value)}
            labels={L}
          />
          <AboutSettingsCard initial={settings.about || {}} lang={lang} onSave={(value) => saveKey('about', value)} labels={L} />
          <SocialSettingsCard initial={settings.social || {}} lang={lang} onSave={(value) => saveKey('social', value)} labels={L} />
          <SeoSettingsCard initial={settings.seo || {}} lang={lang} onSave={(value) => saveKey('seo', value)} labels={L} />
          <ThemeSettingsCard initial={settings.theme || {}} lang={lang} onSave={(value) => saveKey('theme', value)} labels={L} />
        </div>
      )}
    </div>
  )
}

type SectionProps<S> = {
  initial: S
  lang: 'en' | 'bn'
  onSave: (value: S) => Promise<void>
}

function SaveBar({ busy, label, onClick }: { busy: boolean; label: string; onClick: () => void }) {
  const a = useA()
  return (
    <Button className="rounded-none text-xs" disabled={busy} onClick={onClick}>
      {busy ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" aria-hidden /> : <Save className="mr-1.5 h-3.5 w-3.5" aria-hidden />}
      {label || a(A.save)}
    </Button>
  )
}

function SectionFooter({ title, busy, onSave }: { title: { en: string; bn: string }; busy: boolean; onSave: () => void }) {
  const lang = useStore((s) => s.lang)
  return (
    <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
      <p className="text-[0.66rem] uppercase tracking-[0.16em] text-muted-foreground">
        {lang === 'bn' ? title.bn : title.en} · {lang === 'bn' ? 'সেকশন সংরক্ষণ' : 'Save section'}
      </p>
      <SaveBar busy={busy} label="" onClick={onSave} />
    </div>
  )
}

function HeroSettingsCard({
  initial,
  lang,
  onSave,
  labels,
}: SectionProps<HeroSettings> & { labels: typeof L }) {
  const [form, setForm] = useState({
    headlineEn1: initial.headlineEn1 || '',
    headlineEn2: initial.headlineEn2 || '',
    headlineBn1: initial.headlineBn1 || '',
    headlineBn2: initial.headlineBn2 || '',
    subEn: initial.subEn || '',
    subBn: initial.subBn || '',
    images: initial.images || [],
  })
  const [busy, setBusy] = useState(false)
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }))

  const save = async () => {
    setBusy(true)
    try {
      await onSave({
        headlineEn1: form.headlineEn1.trim(),
        headlineEn2: form.headlineEn2.trim(),
        headlineBn1: form.headlineBn1.trim(),
        headlineBn2: form.headlineBn2.trim(),
        subEn: form.subEn.trim(),
        subBn: form.subBn.trim(),
        images: form.images,
      })
    } catch (e) {
      toast.error(errMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <SectionCard title={lang === 'bn' ? labels.hero.bn : labels.hero.en}>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label={lang === 'bn' ? labels.headlineEn1.bn : labels.headlineEn1.en}>
          <Input value={form.headlineEn1} onChange={(e) => set({ headlineEn1: e.target.value })} className="h-9 rounded-none text-sm" />
        </Field>
        <Field label={lang === 'bn' ? labels.headlineEn2.bn : labels.headlineEn2.en}>
          <Input value={form.headlineEn2} onChange={(e) => set({ headlineEn2: e.target.value })} className="h-9 rounded-none text-sm" />
        </Field>
        <Field label={lang === 'bn' ? labels.headlineBn1.bn : labels.headlineBn1.en}>
          <Input value={form.headlineBn1} onChange={(e) => set({ headlineBn1: e.target.value })} className="h-9 rounded-none text-sm" />
        </Field>
        <Field label={lang === 'bn' ? labels.headlineBn2.bn : labels.headlineBn2.en}>
          <Input value={form.headlineBn2} onChange={(e) => set({ headlineBn2: e.target.value })} className="h-9 rounded-none text-sm" />
        </Field>
        <Field label={lang === 'bn' ? labels.subEn.bn : labels.subEn.en} className="md:col-span-2">
          <Textarea value={form.subEn} onChange={(e) => set({ subEn: e.target.value })} rows={2} className="rounded-none text-sm" />
        </Field>
        <Field label={lang === 'bn' ? labels.subBn.bn : labels.subBn.en} className="md:col-span-2">
          <Textarea value={form.subBn} onChange={(e) => set({ subBn: e.target.value })} rows={2} className="rounded-none text-sm" />
        </Field>
        <Field label={lang === 'bn' ? labels.images.bn : labels.images.en} className="md:col-span-2">
          <ImageUrlListEditor value={form.images} onChange={(urls) => set({ images: urls })} />
        </Field>
      </div>
      <div className="mt-4">
        <SectionFooter title={{ en: 'Hero', bn: 'হিরো' }} busy={busy} onSave={() => void save()} />
      </div>
    </SectionCard>
  )
}

function AboutSettingsCard({ initial, lang, onSave, labels }: SectionProps<AboutSettings> & { labels: typeof L }) {
  const stats = initial.stats || {}
  const [form, setForm] = useState({
    leadEn: initial.leadEn || '',
    leadBn: initial.leadBn || '',
    events: String(stats.events ?? ''),
    destinations: String(stats.destinations ?? ''),
    years: String(stats.years ?? ''),
    images: initial.images || [],
  })
  const [busy, setBusy] = useState(false)
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }))

  const save = async () => {
    setBusy(true)
    try {
      await onSave({
        leadEn: form.leadEn.trim(),
        leadBn: form.leadBn.trim(),
        stats: {
          events: parseNum(form.events) ?? 0,
          destinations: parseNum(form.destinations) ?? 0,
          years: parseNum(form.years) ?? 0,
        },
        images: form.images,
      })
    } catch (e) {
      toast.error(errMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <SectionCard title={lang === 'bn' ? labels.about.bn : labels.about.en}>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label={lang === 'bn' ? labels.leadEn.bn : labels.leadEn.en} className="md:col-span-2">
          <Textarea value={form.leadEn} onChange={(e) => set({ leadEn: e.target.value })} rows={3} className="rounded-none text-sm" />
        </Field>
        <Field label={lang === 'bn' ? labels.leadBn.bn : labels.leadBn.en} className="md:col-span-2">
          <Textarea value={form.leadBn} onChange={(e) => set({ leadBn: e.target.value })} rows={3} className="rounded-none text-sm" />
        </Field>
        <Field label={lang === 'bn' ? labels.statsEvents.bn : labels.statsEvents.en}>
          <Input type="number" value={form.events} onChange={(e) => set({ events: e.target.value })} className="h-9 rounded-none text-sm" />
        </Field>
        <Field label={lang === 'bn' ? labels.statsDestinations.bn : labels.statsDestinations.en}>
          <Input type="number" value={form.destinations} onChange={(e) => set({ destinations: e.target.value })} className="h-9 rounded-none text-sm" />
        </Field>
        <Field label={lang === 'bn' ? labels.statsYears.bn : labels.statsYears.en}>
          <Input type="number" value={form.years} onChange={(e) => set({ years: e.target.value })} className="h-9 rounded-none text-sm" />
        </Field>
        <Field label={lang === 'bn' ? labels.images.bn : labels.images.en} className="md:col-span-2">
          <ImageUrlListEditor value={form.images} onChange={(urls) => set({ images: urls })} />
        </Field>
      </div>
      <div className="mt-4">
        <SectionFooter title={{ en: 'About', bn: 'আমাদের সম্পর্কে' }} busy={busy} onSave={() => void save()} />
      </div>
    </SectionCard>
  )
}

function SocialSettingsCard({ initial, lang, onSave, labels }: SectionProps<SocialSettings> & { labels: typeof L }) {
  const [form, setForm] = useState({
    instagram: initial.instagram || '',
    facebook: initial.facebook || '',
    pinterest: initial.pinterest || '',
    youtube: initial.youtube || '',
    whatsapp: initial.whatsapp || '',
  })
  const [busy, setBusy] = useState(false)
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }))

  const save = async () => {
    setBusy(true)
    try {
      const value: SocialSettings = {
        instagram: form.instagram.trim(),
        facebook: form.facebook.trim(),
        pinterest: form.pinterest.trim(),
        youtube: form.youtube.trim(),
      }
      if (form.whatsapp.trim()) value.whatsapp = form.whatsapp.trim()
      await onSave(value)
    } catch (e) {
      toast.error(errMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <SectionCard title={lang === 'bn' ? labels.social.bn : labels.social.en}>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label={lang === 'bn' ? labels.instagram.bn : labels.instagram.en}>
          <Input value={form.instagram} onChange={(e) => set({ instagram: e.target.value })} placeholder="https://instagram.com/…" className="h-9 rounded-none text-sm" />
        </Field>
        <Field label={lang === 'bn' ? labels.facebook.bn : labels.facebook.en}>
          <Input value={form.facebook} onChange={(e) => set({ facebook: e.target.value })} placeholder="https://facebook.com/…" className="h-9 rounded-none text-sm" />
        </Field>
        <Field label={lang === 'bn' ? labels.pinterest.bn : labels.pinterest.en}>
          <Input value={form.pinterest} onChange={(e) => set({ pinterest: e.target.value })} placeholder="https://pinterest.com/…" className="h-9 rounded-none text-sm" />
        </Field>
        <Field label={lang === 'bn' ? labels.youtube.bn : labels.youtube.en}>
          <Input value={form.youtube} onChange={(e) => set({ youtube: e.target.value })} placeholder="https://youtube.com/@…" className="h-9 rounded-none text-sm" />
        </Field>
      </div>
      <div className="mt-4">
        <SectionFooter title={{ en: 'Social', bn: 'সোশ্যাল' }} busy={busy} onSave={() => void save()} />
      </div>
    </SectionCard>
  )
}

function SeoSettingsCard({ initial, lang, onSave, labels }: SectionProps<SeoSettings> & { labels: typeof L }) {
  const [form, setForm] = useState({
    titleSuffix: initial.titleSuffix || '',
    ogImage: initial.ogImage || '',
  })
  const [busy, setBusy] = useState(false)

  const save = async () => {
    setBusy(true)
    try {
      await onSave({ titleSuffix: form.titleSuffix.trim(), ogImage: form.ogImage.trim() })
    } catch (e) {
      toast.error(errMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <SectionCard title={lang === 'bn' ? labels.seo.bn : labels.seo.en}>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label={lang === 'bn' ? labels.titleSuffix.bn : labels.titleSuffix.en} hint={lang === 'bn' ? undefined : 'Appended to every page title.'}>
          <Input value={form.titleSuffix} onChange={(e) => setForm((f) => ({ ...f, titleSuffix: e.target.value }))} className="h-9 rounded-none text-sm" />
        </Field>
        <Field label={lang === 'bn' ? labels.ogImage.bn : labels.ogImage.en}>
          <ImageField value={form.ogImage} onChange={(url) => setForm((f) => ({ ...f, ogImage: url }))} placeholder="https://…" />
        </Field>
      </div>
      <div className="mt-4">
        <SectionFooter title={{ en: 'SEO', bn: 'এসইও' }} busy={busy} onSave={() => void save()} />
      </div>
    </SectionCard>
  )
}

function ThemeSettingsCard({ initial, lang, onSave, labels }: SectionProps<ThemeSettings> & { labels: typeof L }) {
  const [form, setForm] = useState({
    accent: initial.accent || '',
    footerNote: initial.footerNote || '',
  })
  const [busy, setBusy] = useState(false)

  const save = async () => {
    setBusy(true)
    try {
      await onSave({ accent: form.accent.trim(), footerNote: form.footerNote.trim() })
    } catch (e) {
      toast.error(errMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <SectionCard title={lang === 'bn' ? labels.theme.bn : labels.theme.en}>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label={lang === 'bn' ? labels.accent.bn : labels.accent.en} hint={lang === 'bn' ? undefined : 'e.g. #c6a15b'}>
          <Input value={form.accent} onChange={(e) => setForm((f) => ({ ...f, accent: e.target.value }))} className="h-9 rounded-none font-mono text-sm" />
        </Field>
        <Field label={lang === 'bn' ? labels.footerNote.bn : labels.footerNote.en}>
          <Input value={form.footerNote} onChange={(e) => setForm((f) => ({ ...f, footerNote: e.target.value }))} className="h-9 rounded-none text-sm" />
        </Field>
      </div>
      <div className="mt-4">
        <SectionFooter title={{ en: 'Theme', bn: 'থিম' }} busy={busy} onSave={() => void save()} />
      </div>
    </SectionCard>
  )
}
