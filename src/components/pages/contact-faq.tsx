'use client'

// ============================================================
// VOW & VISION — Contact + FAQ pages
// ============================================================

import { useState, type FormEvent } from 'react'
import { Clock, Facebook, Instagram, Linkedin, Mail, MapPin, Phone, Youtube } from 'lucide-react'
import { toast } from 'sonner'
import { useStore, useT } from '@/lib/store'
import { api, ApiError } from '@/lib/client-api'
import { BRAND } from '@/lib/constants'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Kicker, LuxButton, PageHero, Reveal, SectionHeading } from '@/components/brand/lux'
import {
  CtaBand,
  DataState,
  EditorialSection,
  Field,
  Img,
  m,
  useApiData,
  type Settings,
} from './shared'

// ------------------------------------------------------------
// ContactPage
// ------------------------------------------------------------

const CONTACT_CARDS = [
  { icon: MapPin, key: 'studio' },
  { icon: Phone, key: 'call' },
  { icon: Mail, key: 'write' },
  { icon: Clock, key: 'hours' },
] as const

const SOCIALS = [
  { key: 'instagram', icon: Instagram, label: 'Instagram' },
  { key: 'facebook', icon: Facebook, label: 'Facebook' },
  { key: 'youtube', icon: Youtube, label: 'YouTube' },
  { key: 'linkedin', icon: Linkedin, label: 'LinkedIn' },
] as const

export function ContactPage() {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const navigate = useStore((s) => s.navigate)
  const loc = (en: string | null | undefined, bn: string | null | undefined) =>
    lang === 'bn' ? (bn && bn.trim()) || en || '' : en || bn || ''

  const settings = useApiData<Settings>('/api/settings')
  const socials = settings.data?.social

  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [sending, setSending] = useState(false)

  const submit = async (ev: FormEvent) => {
    ev.preventDefault()
    if (!form.message.trim()) {
      toast.error(t('booking.errRequired'))
      return
    }
    setSending(true)
    try {
      const body: Record<string, unknown> = { message: form.message.trim() }
      if (form.name.trim()) body.name = form.name.trim()
      if (form.email.trim()) body.email = form.email.trim()
      await api('/api/contact', { method: 'POST', body })
      toast.success(t('contact.msgSuccess'))
      setForm({ name: '', email: '', message: '' })
    } catch (err) {
      const message = err instanceof ApiError ? err.message : undefined
      toast.error(t('booking.errSubmit'), message ? { description: message } : undefined)
    } finally {
      setSending(false)
    }
  }

  const cardBody = (key: (typeof CONTACT_CARDS)[number]['key']): string => {
    switch (key) {
      case 'studio':
        return loc(BRAND.address, BRAND.addressBn)
      case 'call':
        return loc(BRAND.phone, BRAND.phoneBn)
      case 'write':
        return BRAND.email
      case 'hours':
        return loc(BRAND.hours, BRAND.hoursBn)
    }
  }

  return (
    <main className="flex-1">
      <PageHero image={m('hero', 1)} kicker={t('contact.kicker')} title={t('contact.title')} lead={t('contact.lead')} />

      {/* Info cards */}
      <EditorialSection>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {CONTACT_CARDS.map((card, i) => {
            const Icon = card.icon
            const title = card.key === 'studio' ? t('contact.studio') : card.key === 'write' ? (lang === 'bn' ? 'লিখুন' : 'Write') : card.key === 'call' ? (lang === 'bn' ? 'কল করুন' : 'Call') : t('contact.hours')
            return (
              <Reveal key={card.key} delay={i * 0.06}>
                <div className="h-full border border-border bg-card p-7 transition-all duration-500 hover:shadow-xl">
                  <span className="flex h-11 w-11 items-center justify-center border border-gold/40 bg-gold-soft text-gold-deep dark:bg-gold/15 dark:text-gold-bright">
                    <Icon className="h-4 w-4" aria-hidden />
                  </span>
                  <h3 className="mt-5 font-display text-xl font-medium text-foreground">{title}</h3>
                  <p className="mt-3 text-[0.85rem] font-light leading-relaxed text-muted-foreground">{cardBody(card.key)}</p>
                </div>
              </Reveal>
            )
          })}
        </div>

        {/* Social row */}
        <DataState state={settings} compact empty={null}>
          {socials ? (
            <Reveal className="mt-14 text-center">
              <Kicker className="justify-center">{t('contact.follow')}</Kicker>
              <div className="mt-6 flex items-center justify-center gap-3">
                {SOCIALS.map((s) => {
                  const Icon = s.icon
                  const href = socials[s.key as keyof typeof socials]
                  if (!href) return null
                  return (
                    <a
                      key={s.key}
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`${BRAND.name} on ${s.label}`}
                      className="flex h-11 w-11 items-center justify-center border border-border text-muted-foreground transition-all duration-300 hover:border-gold hover:text-gold-deep dark:hover:text-gold-bright"
                    >
                      <Icon className="h-4 w-4" aria-hidden />
                    </a>
                  )
                })}
              </div>
            </Reveal>
          ) : null}
        </DataState>
      </EditorialSection>

      {/* Message form + map */}
      <EditorialSection tone="alt">
        <div className="grid gap-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <SectionHeading kicker={t('contact.kicker')} title={t('contact.quickMsg')} align="left" titleClassName="text-3xl md:text-4xl" />
            <form onSubmit={submit} noValidate>
              <div className="space-y-5">
                <Field label={t('common.name')}>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    autoComplete="name"
                    className="h-11 w-full rounded-none border border-input bg-transparent px-3 text-sm outline-none transition-colors focus:border-gold"
                  />
                </Field>
                <Field label={t('common.email')}>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    autoComplete="email"
                    className="h-11 w-full rounded-none border border-input bg-transparent px-3 text-sm outline-none transition-colors focus:border-gold"
                  />
                </Field>
                <Field label={t('common.message')} required>
                  <textarea
                    rows={5}
                    value={form.message}
                    onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                    className="w-full rounded-none border border-input bg-transparent px-3 py-2 text-sm outline-none transition-colors focus:border-gold"
                  />
                </Field>
                <LuxButton variantStyle="gold" type="submit" disabled={sending} className="w-full sm:w-auto">
                  {sending ? t('booking.submitting') : t('contact.send')}
                </LuxButton>
              </div>
            </form>
          </Reveal>
          <Reveal delay={0.12} className="lg:col-span-7">
            <div className="relative h-full min-h-[320px] overflow-hidden">
              <Img src={m('ballroom', 2)} alt={lang === 'bn' ? 'আমাদের স্টুডিওর অবস্থান' : 'Our studio location'} className="absolute inset-0 h-full w-full" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-transparent to-transparent" aria-hidden />
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <p className="flex items-center gap-2 kicker text-gold-bright">
                  <MapPin className="h-3.5 w-3.5" aria-hidden />
                  {lang === 'bn' ? 'বনানী, ঢাকা' : 'Banani, Dhaka'}
                </p>
                <p className="mt-2 text-[0.9rem] font-light text-ivory/85">{loc(BRAND.address, BRAND.addressBn)}</p>
                <p className="mt-1 text-[0.75rem] font-light text-ivory/60">
                  {lang === 'bn' ? 'অ্যাপয়েন্টমেন্টে সফর স্বাগত' : 'Visits by appointment'}
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </EditorialSection>

      <CtaBand
        kicker={t('booking.kicker')}
        title={t('home.ctaTitle')}
        body={t('home.ctaBody')}
        ctaLabel={t('home.ctaPrimary')}
        onCta={() => navigate('/consultation')}
        image={m('hero', 4)}
      />
    </main>
  )
}

// ------------------------------------------------------------
// FaqPage
// ------------------------------------------------------------

interface FaqEntry {
  group: { en: string; bn: string }
  q: { en: string; bn: string }
  a: { en: string; bn: string }
}

const FAQS: FaqEntry[] = [
  {
    group: { en: 'Planning & Process', bn: 'পরিকল্পনা ও প্রক্রিয়া' },
    q: { en: 'How do we begin planning with VOW & VISION?', bn: 'ভাও অ্যান্ড ভিশন-এর সাথে পরিকল্পনা কীভাবে শুরু করব?' },
    a: {
      en: 'Everything begins with the inquiry form on our consultation page — or a private call if you prefer. A senior planner listens to your story, dates and guest profile, then responds with a tailored proposal within one business day. No registration is required at any step.',
      bn: 'সবকিছু শুরু হয় আমাদের পরামর্শ পৃষ্ঠার ফর্ম থেকে — চাইলে একটি ব্যক্তিগত কল থেকেও। একজন সিনিয়র পরিকল্পনাকারী আপনার গল্প, তারিখ ও অতিথি প্রোফাইল শুনে এক কর্মদিবসের মধ্যে সুযোগ-মতো প্রস্তাবনা পাঠান। কোনো ধাপেই নিবন্ধনের প্রয়োজন নেই।',
    },
  },
  {
    group: { en: 'Planning & Process', bn: 'পরিকল্পনা ও প্রক্রিয়া' },
    q: { en: 'What happens during a consultation?', bn: 'পরামর্শের সময় কী হয়?' },
    a: {
      en: 'A private, unhurried conversation — at our Banani studio or by video call. We walk through your vision, venue shortlist, budget range and family traditions, and leave with a clear map of the next steps.',
      bn: 'একটি ব্যক্তিগত, অবিচ্ছিন্ন কথোপকথন — আমাদের বনানী স্টুডিওতে বা ভিডিও কলে। আমরা আপনার স্বপ্ন, ভেন্যুর সংক্ষিপ্ত তালিকা, বাজেট পরিসর ও পারিবারিক ঐতিহ্য নিয়ে আলোচনা করি এবং পরবর্তী ধাপের স্পষ্ট পরিকল্পনা নিয়ে ভেঙে যাই।',
    },
  },
  {
    group: { en: 'Planning & Process', bn: 'পরিকল্পনা ও প্রক্রিয়া' },
    q: { en: 'How does the client workspace and its access code work?', bn: 'ক্লায়েন্ট ওয়ার্কস্পেস ও অ্যাক্সেস কোড কীভাবে কাজ করে?' },
    a: {
      en: 'Once your booking is approved, your planner shares a private access code. Enter it on the Client Login page to view your checklist, timeline, budget, guest list and documents from anywhere — no password to remember, no app to install.',
      bn: 'আপনার বুকিং অনুমোদিত হলে পরিকল্পনাকারী একটি ব্যক্তিগত অ্যাক্সেস কোড প্রদান করেন। ক্লায়েন্ট লগইন পৃষ্ঠায় কোডটি দিলে আপনার চেকলিস্ট, টাইমলাইন, বাজেট, অতিথি তালিকা ও ডকুমেন্ট যেকোনো জায়গা থেকে দেখতে পারবেন।',
    },
  },
  {
    group: { en: 'Pricing & Bookings', bn: 'মূল্য ও বুকিং' },
    q: { en: 'Are the prices shown on the site final?', bn: 'সাইটে দেখানো মূল্য কি চূড়ান্ত?' },
    a: {
      en: 'No. All prices shown are indicative starting points only. Your final quotation is prepared individually after consultation and becomes binding only when you sign the event contract. Nothing is charged before you sign.',
      bn: 'না। দেখানো সব মূল্য শুধুমাত্র নির্দেশক প্রারম্ভিক মূল্য। পরামর্শের পরে আলাদাভাবে চূড়ান্ত মূল্য প্রস্তাব তৈরি হয়, এবং ইভেন্ট চুক্তি স্বাক্ষরের পরেই তা কার্যকর হয়। স্বাক্ষরের আগে কোনো চার্জ নেই।',
    },
  },
  {
    group: { en: 'Pricing & Bookings', bn: 'মূল্য ও বুকিং' },
    q: { en: 'What does my booking status mean?', bn: 'আমার বুকিং স্ট্যাটাসের অর্থ কী?' },
    a: {
      en: 'Pending Review means your inquiry has arrived and is being read; Approved means your date and scope are accepted and your workspace is being prepared; Confirmed means the signed contract and initial payment are complete. You can track the status inside your workspace at any time.',
      bn: 'পর্যালোচনার অপেক্ষায় মানে আপনার জানানো এসেছে এবং পড়া হচ্ছে; অনুমোদিত মানে আপনার তারিখ ও পরিসর গ্রহণ করা হয়েছে এবং ওয়ার্কস্পেস প্রস্তুত হচ্ছে; নিশ্চিত মানে স্বাক্ষরিত চুক্তি ও প্রাথমিক পেমেন্ট সম্পন্ন। ওয়ার্কস্পেসে যেকোনো সময় স্ট্যাটাস দেখতে পারবেন।',
    },
  },
  {
    group: { en: 'Pricing & Bookings', bn: 'মূল্য ও বুকিং' },
    q: { en: 'What is the cancellation policy?', bn: 'বাতিলকরণ নীতি কী?' },
    a: {
      en: 'Cancellations are accepted by written request through your workspace or planner. Terms depend on how close the date is and which venues and vendors are already reserved — the exact schedule is stated in your signed contract.',
      bn: 'আপনার ওয়ার্কস্পেস বা পরিকল্পনাকারীর মাধ্যমে লিখিত অনুরোধে বাতিল গ্রহণ করা হয়। শর্তাবলী নির্ভর করে তারিখের কত কাছাকাছি এবং কোন ভেন্যু ও ভেন্ডর সংরক্ষিত তার উপর — সঠিক সূচি আপনার স্বাক্ষরিত চুক্তিতে উল্লেখ থাকে।',
    },
  },
  {
    group: { en: 'Venues & Vendors', bn: 'ভেন্যু ও ভেন্ডর' },
    q: { en: 'How do I know if a venue is free on my date?', bn: 'আমার তারিখে ভেন্যু খালি আছে কীভাবে জানব?' },
    a: {
      en: 'Every venue page includes a date availability checker. Choose your date to see instantly whether it is still open; our planning desk then confirms the final hold once your booking is approved.',
      bn: 'প্রতিটি ভেন্যু পৃষ্ঠায় তারিখ প্রাপ্যতা যাচাইয়ের ব্যবস্থা আছে। তারিখ নির্বাচন করলেই সাথে সাথে জানা যাবে সেটি খালি আছে কি না; বুকিং অনুমোদনের পর আমাদের পরিকল্পনা ডেস্ক চূড়ান্ত সংরক্ষণ নিশ্চিত করে।',
    },
  },
  {
    group: { en: 'Venues & Vendors', bn: 'ভেন্যু ও ভেন্ডর' },
    q: { en: 'Can we choose our own vendors?', bn: 'আমরা কি নিজেদের ভেন্ডর বেছে নিতে পারি?' },
    a: {
      en: 'We maintain an annually vetted list of photographers, caterers, florists and entertainers, booked through VOW & VISION for accountability and quality. External vendors are considered case by case after a review by our production team.',
      bn: 'আমরা প্রতি বছর যাচাইকৃত ফটোগ্রাফার, ক্যাটারার, ফুলবিশারদ ও বিনোদনকারীদের তালিকা রাখি, যারা দায়বদ্ধতা ও মানের জন্য ভাও অ্যান্ড ভিশন-এর মাধ্যমে বুক হয়। বাহ্যিক ভেন্ডর আমাদের প্রোডাকশন টিমের পর্যালোচনার পর ক্ষেত্রবিশেষে বিবেচিত হয়।',
    },
  },
  {
    group: { en: 'Privacy & Destinations', bn: 'গোপনীয়তা ও ডেস্টিনেশন' },
    q: { en: 'Is our guest list and RSVP data private?', bn: 'আমাদের অতিথি তালিকা ও আরএসভিপি তথ্য কি গোপন?' },
    a: {
      en: 'Yes. Guest details and RSVP responses live only inside your private workspace, are used solely to plan your event, and are never sold, shared or used for marketing.',
      bn: 'জি। অতিথিদের তথ্য ও আরএসভিপি উত্তর শুধু আপনার ব্যক্তিগত ওয়ার্কস্পেসে থাকে, শুধুমাত্র আপনার আয়োজন পরিকল্পনার জন্য ব্যবহৃত হয়, এবং কখনো বিক্রি, শেয়ার বা বিপণনে ব্যবহার করা হয় না।',
    },
  },
  {
    group: { en: 'Privacy & Destinations', bn: 'গোপনীয়তা ও ডেস্টিনেশন' },
    q: { en: 'Which destinations do you cover?', bn: 'আপনারা কোন কোন ডেস্টিনেশন কাভার করেন?' },
    a: {
      en: 'Our home is Dhaka, with celebrations staged across fourteen countries — from the Maldives and Bali to Rajasthan and the Scottish Highlands. Tell us your dream setting; if it can be reached, it can be planned.',
      bn: 'আমাদের ঘর ঢাকা, তবে চৌদ্দটি দেশে আয়োজন পরিচালনা করি — মালদ্বীপ ও বালি থেকে রাজস্থান ও স্কটিশ হাইল্যান্ডস পর্যন্ত। আপনার স্বপ্নের জায়গা বলুন; যদি পৌঁছানো যায়, পরিকল্পনাও করা যাবে।',
    },
  },
]

export function FaqPage() {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const loc = (en: string | null | undefined, bn: string | null | undefined) =>
    lang === 'bn' ? (bn && bn.trim()) || en || '' : en || bn || ''
  const navigate = useStore((s) => s.navigate)

  // Group questions by their group label while preserving order
  const groups: { label: string; items: FaqEntry[] }[] = []
  for (const f of FAQS) {
    const label = f.group[lang]
    const existing = groups.find((g) => g.label === label)
    if (existing) existing.items.push(f)
    else groups.push({ label, items: [f] })
  }

  return (
    <main className="flex-1">
      <PageHero image={m('tablesetting', 0)} kicker={t('faq.kicker')} title={t('faq.title')} lead={t('faq.lead')} />

      <EditorialSection>
        <div className="mx-auto max-w-3xl space-y-14">
          {groups.map((g, gi) => (
            <Reveal key={g.label} delay={gi * 0.05}>
              <Kicker>{g.label}</Kicker>
              <Accordion type="single" collapsible className="mt-6">
                {g.items.map((f, i) => (
                  <AccordionItem key={f.q.en} value={`q-${gi}-${i}`} className="border-border">
                    <AccordionTrigger className="py-5 font-display text-lg font-medium text-foreground hover:no-underline hover:text-gold-deep dark:hover:text-gold-bright [&>svg]:text-gold">
                      {f.q[lang]}
                    </AccordionTrigger>
                    <AccordionContent className="pb-5 text-[0.9rem] font-light leading-[1.85] text-muted-foreground">
                      {f.a[lang]}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </Reveal>
          ))}
        </div>
      </EditorialSection>

      <CtaBand
        kicker={t('contact.kicker')}
        title={lang === 'bn' ? 'আরও প্রশ্ন আছে?' : 'Still have questions?'}
        body={t('contact.lead')}
        ctaLabel={t('nav.contact')}
        onCta={() => navigate('/contact')}
        image={m('tablesetting', 3)}
      />
    </main>
  )
}
