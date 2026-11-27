'use client'

// ============================================================
// VOW & VISION — Legal documents (privacy / terms)
// ============================================================

import { useStore, useT } from '@/lib/store'
import { BRAND } from '@/lib/constants'
import { LuxButton, Ornament, Reveal } from '@/components/brand/lux'

interface DocSection {
  h: { en: string; bn: string }
  ps: { en: string[]; bn: string[] }
}

const PRIVACY_SECTIONS: DocSection[] = [
  {
    h: { en: 'Information We Collect', bn: 'আমরা যে তথ্য সংগ্রহ করি' },
    ps: {
      en: [
        'When you submit an inquiry, consultation request or contact message, we collect the details you provide: your name, phone number, email address, event type, preferred date, guest estimates, budget indications, venue or package preferences, special requirements and any reference links you choose to share.',
        'We do not collect payment card data on this platform. No online payments are stored or processed here; financial arrangements are completed through signed contracts and bank channels outside this website.',
      ],
      bn: [
        'আপনি জানানো, পরামর্শের অনুরোধ বা যোগাযোগ বার্তা জমা দিলে আমরা আপনার প্রদত্ত তথ্য সংগ্রহ করি: নাম, ফোন নম্বর, ইমেইল ঠিকানা, ইভেন্টের ধরন, পছন্দের তারিখ, অতিথির আনুমানিক সংখ্যা, বাজেটের ইঙ্গিত, ভেন্যু বা প্যাকেজ পছন্দ, বিশেষ প্রয়োজনীয়তা এবং আপনার শেয়ার করা রেফারেন্স লিঙ্ক।',
        'এই প্ল্যাটফর্মে আমরা পেমেন্ট কার্ডের তথ্য সংগ্রহ করি না। কোনো অনলাইন পেমেন্ট এখানে সংরক্ষিত বা প্রক্রিয়াকৃত হয় না; আর্থিক ব্যবস্থা সম্পন্ন হয় স্বাক্ষরিত চুক্তি ও ব্যাংক চ্যানেলের মাধ্যমে, এই ওয়েবসাইটের বাইরে।',
      ],
    },
  },
  {
    h: { en: 'How We Use Your Information', bn: 'আপনার তথ্য আমরা যেভাবে ব্যবহার করি' },
    ps: {
      en: [
        'Your details are used solely to respond to your inquiry, prepare quotations, plan and produce your event, and coordinate with the venues and vendors engaged for it. We may contact you by phone or email regarding your booking and consultations.',
        'We do not sell, rent or trade your personal information. Internally, access is limited to the planning team assigned to your celebration.',
      ],
      bn: [
        'আপনার তথ্য শুধুমাত্র জানানোর উত্তর দিতে, মূল্যপ্রস্তাব তৈরিতে, আপনার আয়োজন পরিকল্পনা ও আয়োজনে এবং এর জন্য নিয়োজিত ভেন্যু ও ভেন্ডরদের সাথে সমন্বয়ে ব্যবহৃত হয়। বুকিং ও পরামর্শ সংক্রান্তে আমরা ফোন বা ইমেইলে যোগাযোগ করতে পারি।',
        'আমরা আপনার ব্যক্তিগত তথ্য বিক্রি, ভাড়া বা বিনিময় করি না। অভ্যন্তরীণভাবে, প্রবেশাধিকার সীমাবদ্ধ আপনার আয়োজনে নিয়োজিত পরিকল্পনা টিমের মধ্যে।',
      ],
    },
  },
  {
    h: { en: 'Cookies & Local Storage', bn: 'কুকি ও লোকাল স্টোরেজ' },
    ps: {
      en: [
        'This platform uses a small number of strictly necessary cookies: vv_session and vv_client maintain your session state, and browser local storage remembers your language (vv-lang) and theme (vv-theme) preferences between visits. No advertising or third-party tracking cookies are used.',
        'You may clear these at any time through your browser settings; the site will continue to function with default preferences.',
      ],
      bn: [
        'এই প্ল্যাটফর্মে অল্প কিছু অপরিহার্য কুকি ব্যবহৃত হয়: vv_session ও vv_client আপনার সেশন অবস্থা বজায় রাখে, এবং ব্রাউজার লোকাল স্টোরেজ আপনার ভাষা (vv-lang) ও থিম (vv-theme) পছন্দ মনে রাখে। কোনো বিজ্ঞাপন বা তৃতীয় পক্ষের ট্র্যাকিং কুকি ব্যবহৃত হয় না।',
        'আপনি চাইলে ব্রাউজার সেটিংস থেকে যেকোনো সময় এগুলি মুছে ফেলতে পারেন; ডিফল্ট পছন্দসহ সাইট স্বাভাবিকভাবে চলবে।',
      ],
    },
  },
  {
    h: { en: 'Guest Privacy & RSVP Data', bn: 'অতিথি গোপনীয়তা ও আরএসভিপি তথ্য' },
    ps: {
      en: [
        'Guest lists, RSVP responses and dietary details submitted through your private workspace are visible only to you and the planning team assigned to your event. They are used exclusively for the production of your celebration and are never shared with third parties for marketing.',
        'Guests who respond to an RSVP link provide only the information strictly necessary for seating and catering.',
      ],
      bn: [
        'আপনার ব্যক্তিগত ওয়ার্কস্পেসে জমা দেওয়া অতিথি তালিকা, আরএসভিপি উত্তর ও খাদ্যাভ্যাস কেবল আপনি ও আপনার আয়োজনে নিয়োজিত পরিকল্পনা টিম দেখতে পারেন। এগুলি কেবল আয়োজনের প্রস্তুতির কাজে ব্যবহৃত হয় এবং বিপণনের উদ্দেশ্যে তৃতীয় পক্ষের সাথে কখনো শেয়ার করা হয় না।',
        'আরএসভিপি লিঙ্কে সাড়া দেওয়া অতিথিরা কেবল বসার আসন ও খাদ্য ব্যবস্থার জন্য অপরিহার্য তথ্যই প্রদান করেন।',
      ],
    },
  },
  {
    h: { en: 'Your Rights', bn: 'আপনার অধিকার' },
    ps: {
      en: [
        'You may request a copy of the personal information we hold about you, ask for corrections, or request deletion of your inquiry and planning data at any time by writing to us. Requests relating to an active event may be limited only where records are required for the signed contract.',
        'We retain planning records only as long as necessary to deliver your event and meet accounting obligations, after which they are securely disposed of.',
      ],
      bn: [
        'আমাদের কাছে আপনার সম্পর্কে রাখা ব্যক্তিগত তথ্যের প্রতিলিপি চাইতে পারেন, সংশোধন চাইতে পারেন, বা যেকোনো সময় লিখিতভাবে আপনার জানানো ও পরিকল্পনা তথ্য মুছে ফেলার অনুরোধ করতে পারেন। চলমান আয়োজন সংক্রান্ত অনুরোধ কেবল স্বাক্ষরিত চুক্তির প্রয়োজনীয় নথির ক্ষেত্রে সীমিত হতে পারে।',
        'আমরা আয়োজন সম্পন্ন ও হিসাবরক্ষণের দায়িত্ব পূরণে প্রয়োজনীয় সময়ের জন্যই কেবল পরিকল্পনা নথি সংরক্ষণ করি, এরপর নিরাপদে ধ্বংস করা হয়।',
      ],
    },
  },
  {
    h: { en: 'Contact', bn: 'যোগাযোগ' },
    ps: {
      en: [
        `For any privacy question or request, write to ${BRAND.email} or call ${BRAND.phone}. Our studio address is ${BRAND.address}.`,
      ],
      bn: [
        `গোপনীয়তা সংক্রান্ত যেকোনো প্রশ্ন বা অনুরোধে ${BRAND.email}-এ লিখুন বা ${BRAND.phone}-এ কল করুন। আমাদের স্টুডিওর ঠিকানা ${BRAND.address}।`,
      ],
    },
  },
]

const TERMS_SECTIONS: DocSection[] = [
  {
    h: { en: 'Nature of Our Services', bn: 'আমাদের সেবার প্রকৃতি' },
    ps: {
      en: [
        `${BRAND.name} is a luxury wedding and event planning house. Through this platform you may browse experiences, packages, venues and partners, and submit inquiries. The platform is a presentation of our services — it is not a marketplace, and no contract is formed through it.`,
        'All celebrations are delivered under an individual event contract signed between the client and VOW & VISION.',
      ],
      bn: [
        `${BRAND.nameBn} একটি লাক্সারি বিবাহ ও ইভেন্ট পরিকল্পনা প্রতিষ্ঠান। এই প্ল্যাটফর্মে আপনি অভিজ্ঞতা, প্যাকেজ, ভেন্যু ও পার্টনার দেখতে পারেন এবং জানানো জমা দিতে পারেন। প্ল্যাটফর্মটি আমাদের সেবার উপস্থাপনা মাত্র — এটি কোনো মার্কেটপ্লেস নয় এবং এর মাধ্যমে কোনো চুক্তি গঠিত হয় না।`,
        'সব আয়োজন ক্লায়েন্ট ও ভাও অ্যান্ড ভিশন-এর মধ্যে স্বাক্ষরিত পৃথক ইভেন্ট চুক্তির অধীনে সম্পন্ন হয়।',
      ],
    },
  },
  {
    h: { en: 'Quotations & Pricing', bn: 'মূল্যপ্রস্তাব ও মূল্য নির্ধারণ' },
    ps: {
      en: [
        'All prices displayed on this platform are indicative starting points. Quotations are prepared individually after consultation and remain non-binding until accepted by both parties in a signed event contract. Prices may vary with guest count, date, venue and seasonal availability of materials and vendors.',
        'No payment is due, and no service is reserved, before a contract is signed.',
      ],
      bn: [
        'এই প্ল্যাটফর্মে প্রদর্শিত সব মূল্য নির্দেশক প্রারম্ভিক মূল্য মাত্র। পরামর্শের পরে পৃথকভাবে মূল্যপ্রস্তাব তৈরি হয় এবং উভয় পক্ষের স্বাক্ষরিত ইভেন্ট চুক্তি গ্রহণের আগে তা বাধ্যতামূলক নয়। অতিথি সংখ্যা, তারিখ, ভেন্যু ও উপকরণ-ভেন্ডরের মৌসুমি প্রাপ্যতা অনুযায়ী মূল্য পরিবর্তিত হতে পারে।',
        'চুক্তি স্বাক্ষরের আগে কোনো পেমেন্ট প্রযোজ্য নয় এবং কোনো সেবা সংরক্ষিত হয় না।',
      ],
    },
  },
  {
    h: { en: 'Booking & Approval Flow', bn: 'বুকিং ও অনুমোদন প্রক্রিয়া' },
    ps: {
      en: [
        'An inquiry submitted through this platform is a request, not a reservation. Our team reviews each inquiry; an approved booking means your date and scope are provisionally accepted and your private workspace is prepared. A booking becomes Confirmed only upon a signed contract and the agreed initial payment.',
        'We may decline or re-scope inquiries where dates, capacity or logistics cannot be honoured.',
      ],
      bn: [
        'এই প্ল্যাটফর্মে জমা দেওয়া জানানো একটি অনুরোধ, সংরক্ষণ নয়। আমাদের টিম প্রতিটি জানানো পর্যালোচনা করে; অনুমোদিত বুকিং মানে আপনার তারিখ ও পরিসর প্রাথমিকভাবে গ্রহণ করা হয়েছে এবং আপনার ব্যক্তিগত ওয়ার্কস্পেস প্রস্তুত করা হয়। স্বাক্ষরিত চুক্তি ও সম্মত প্রাথমিক পেমেন্টের পরেই বুকিং নিশ্চিত (Confirmed) হয়।',
        'তারিখ, ধারণক্ষমতা বা লজিস্টিকস না মেলার ক্ষেত্রে আমরা জানানো প্রত্যাখ্যান বা পুনঃসংজ্ঞায়িত করতে পারি।',
      ],
    },
  },
  {
    h: { en: 'Cancellation Policy', bn: 'বাতিলকরণ নীতি' },
    ps: {
      en: [
        'Cancellation requests must be submitted in writing through your workspace or directly to your planner. Applicable terms depend on the proximity of the event date and the venues and vendors already reserved on your behalf; the definitive schedule of refunds and fees is set out in your signed contract.',
        'Where third-party venues or vendors have been confirmed for your event, their own cancellation terms may apply in addition.',
      ],
      bn: [
        'বাতিলের অনুরোধ আপনার ওয়ার্কস্পেস বা সরাসরি পরিকল্পনাকারীর কাছে লিখিতভাবে জমা দিতে হবে। প্রযোজ্য শর্তাবলী নির্ভর করে আয়োজনের তারিখের নৈকট্য এবং আপনার পক্ষে ইতিমধ্যে সংরক্ষিত ভেন্যু ও ভেন্ডরের উপর; রিফান্ড ও ফি-র চূড়ান্ত সূচি আপনার স্বাক্ষরিত চুক্তিতে বর্ণিত।',
        'আপনার আয়োজনের জন্য তৃতীয় পক্ষের ভেন্যু বা ভেন্ডর নিশ্চিত থাকলে তাদের নিজস্ব বাতিলকরণ শর্তও প্রযোজ্য হতে পারে।',
      ],
    },
  },
  {
    h: { en: 'Venue Availability', bn: 'ভেন্যু প্রাপ্যতা' },
    ps: {
      en: [
        'The date availability checker shown on venue pages is an indicative guide. Availability is subject to confirmation by our planning desk and by the venue itself; a visible open date does not constitute a hold. Venue hire is finalised only within the signed event contract.',
      ],
      bn: [
        'ভেন্যু পৃষ্ঠায় দেখানো তারিখ প্রাপ্যতা যাচাই একটি নির্দেশক তথ্য মাত্র। প্রাপ্যতা আমাদের পরিকল্পনা ডেস্ক ও ভেন্যু কর্তৃপক্ষের নিশ্চিতকরণের অধীন; খালি দেখানো তারিখ কোনো সংরক্ষণ নয়। ভেন্যু ভাড়া চূড়ান্ত হয় কেবল স্বাক্ষরিত ইভেন্ট চুক্তির মধ্যে।',
      ],
    },
  },
  {
    h: { en: 'Demonstration Notice', bn: 'ডেমো বিজ্ঞপ্তি' },
    ps: {
      en: [
        'This platform is a demonstration environment prepared by 7one Studio. The business shown is fictional: venues, packages, partners, testimonials, events and imagery are illustrative, and no real bookings, payments or contracts can be made here. Contact details and prices are placeholders.',
      ],
      bn: [
        'এই প্ল্যাটফর্মটি ৭ওয়ান স্টুডিও প্রস্তুত একটি ডেমো পরিবেশ। প্রদর্শিত প্রতিষ্ঠান কাল্পনিক: ভেন্যু, প্যাকেজ, পার্টনার, প্রশংসাপত্র, আয়োজন ও চিত্র নির্দেশক মাত্র, এবং এখানে কোনো প্রকৃত বুকিং, পেমেন্ট বা চুক্তি সম্ভব নয়। যোগাযোগের তথ্য ও মূল্যসমূহ স্থানধারক।',
      ],
    },
  },
]

export function LegalPage({ kind }: { kind: 'privacy' | 'terms' }) {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const navigate = useStore((s) => s.navigate)

  const sections = kind === 'privacy' ? PRIVACY_SECTIONS : TERMS_SECTIONS
  const title = kind === 'privacy' ? t('nav.privacy') : t('nav.terms')
  const updated = {
    en: 'Last updated: January 2025',
    bn: 'সর্বশেষ হালনাগাদ: জানুয়ারি ২০২৫',
  }

  return (
    <main className="flex-1">
      <article className="pt-28 pb-24 md:pt-32 md:pb-32">
        <div className="mx-auto max-w-3xl px-4 md:px-6">
          <Reveal>
            <p className="kicker text-gold-deep dark:text-gold-bright">{BRAND.name}</p>
            <h1 className="mt-4 font-display text-4xl font-medium leading-tight text-foreground md:text-5xl">{title}</h1>
            <p className="mt-4 text-[0.78rem] font-light uppercase tracking-[0.14em] text-muted-foreground">
              {lang === 'bn' ? updated.bn : updated.en}
            </p>
            <Ornament className="mt-8 justify-start" />
          </Reveal>

          <div className="mt-12 space-y-12">
            {sections.map((s, i) => (
              <Reveal key={s.h.en} delay={Math.min(i, 3) * 0.04}>
                <section>
                  <h2 className="font-display text-2xl font-medium text-foreground">{s.h[lang]}</h2>
                  <div className="mt-4 space-y-4">
                    {(lang === 'bn' ? s.ps.bn || s.ps.en : s.ps.en).map((p, pi) => (
                      <p key={pi} className="text-[0.94rem] font-light leading-[1.9] text-foreground/80">
                        {p}
                      </p>
                    ))}
                  </div>
                </section>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-16 border-t border-border pt-10">
            <Ornament className="justify-start" />
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <LuxButton variantStyle="outline" onClick={() => navigate(kind === 'privacy' ? '/terms' : '/privacy')}>
                {kind === 'privacy' ? t('nav.terms') : t('nav.privacy')}
              </LuxButton>
              <LuxButton variantStyle="ghost" onClick={() => navigate('/contact')}>
                {t('nav.contact')}
              </LuxButton>
            </div>
          </Reveal>
        </div>
      </article>
    </main>
  )
}
