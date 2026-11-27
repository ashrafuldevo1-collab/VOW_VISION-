/**
 * VOW & VISION — Database seed
 * Run: bun prisma/seed.ts
 * Populates demo data: admin, clients, venues, packages, vendors,
 * events (with planning data), guests, budgets, CMS content.
 */
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import { readFileSync } from 'fs'

const db = new PrismaClient()

// ---------- media registry ----------
let media: Record<string, string[]> = {}
try {
  media = JSON.parse(readFileSync(new URL('../src/lib/media-generated.json', import.meta.url), 'utf8'))
} catch {
  media = {}
}
const IMG = (key: string, idx = 0): string => media[key]?.[idx] || ''
const IMGS = (key: string, count = 3): string[] => {
  const arr = media[key] || []
  return arr.slice(0, count)
}
const FALLBACK =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="800" height="600" fill="#efe8db"/><text x="400" y="310" text-anchor="middle" font-family="Georgia" font-size="42" fill="#a17e35" letter-spacing="6">VOW &amp; VISION</text></svg>`
  )
const img = (key: string, idx = 0) => IMG(key, idx) || FALLBACK
const imgs = (key: string, count = 3) => {
  const arr = IMGS(key, count)
  return arr.length ? arr : [FALLBACK]
}

// ---------- helpers ----------
const DAY = 24 * 60 * 60 * 1000
const now = Date.now()
const future = (days: number) => new Date(now + days * DAY)
const past = (days: number) => new Date(now - days * DAY)
const isoDate = (d: Date) => d.toISOString().slice(0, 10)
const J = (v: unknown) => JSON.stringify(v)

async function main() {
  console.log('Seeding VOW & VISION …')

  // wipe in FK-safe order
  await db.activityLog.deleteMany()
  await db.notification.deleteMany()
  await db.websiteSettings.deleteMany()
  await db.mediaAsset.deleteMany()
  await db.galleryItem.deleteMany()
  await db.teamMember.deleteMany()
  await db.blogPost.deleteMany()
  await db.testimonial.deleteMany()
  await db.quotation.deleteMany()
  await db.eventDocument.deleteMany()
  await db.payment.deleteMany()
  await db.budgetItem.deleteMany()
  await db.budget.deleteMany()
  await db.guest.deleteMany()
  await db.planningTask.deleteMany()
  await db.eventTimeline.deleteMany()
  await db.vendorAssignment.deleteMany()
  await db.booking.deleteMany()
  await db.consultation.deleteMany()
  await db.event.deleteMany()
  await db.venueAvailability.deleteMany()
  await db.venue.deleteMany()
  await db.eventPackage.deleteMany()
  await db.vendor.deleteMany()
  await db.vendorCategory.deleteMany()
  await db.eventCategory.deleteMany()
  await db.client.deleteMany()
  await db.adminUser.deleteMany()

  // ============ ADMIN USERS ============
  const adminPass = await bcrypt.hash('Admin@Vow2025', 12)
  const coordPass = await bcrypt.hash('Planner@2025', 12)
  const admin = await db.adminUser.create({
    data: {
      email: 'admin@vowandvision.com',
      passwordHash: adminPass,
      name: 'Zaria Chowdhury',
      role: 'SUPER_ADMIN',
      phone: '+880 1700 000 001',
    },
  })
  const ayesha = await db.adminUser.create({
    data: {
      email: 'ayesha@vowandvision.com',
      passwordHash: coordPass,
      name: 'Ayesha Rahman',
      role: 'MANAGER',
      phone: '+880 1700 000 002',
    },
  })
  const tanvir = await db.adminUser.create({
    data: {
      email: 'tanvir@vowandvision.com',
      passwordHash: coordPass,
      name: 'Tanvir Hasan',
      role: 'COORDINATOR',
      phone: '+880 1700 000 003',
    },
  })
  console.log('✓ admins')

  // ============ CLIENTS ============
  const amara = await db.client.create({
    data: { accessCode: 'VV-AMARA-2025', name: 'Amara Siddiqui', email: 'amara.s@example.com', phone: '+880 1811 111 111' },
  })
  const farhan = await db.client.create({
    data: { accessCode: 'VV-FARHAN-2025', name: 'Farhan Group — Events Division', email: 'events@farhangroup.example.com', phone: '+880 1822 222 222' },
  })
  const nusrat = await db.client.create({
    data: { accessCode: 'VV-NUSRAT-2025', name: 'Nusrat Jahan', email: 'nusrat.j@example.com', phone: '+880 1833 333 333' },
  })
  console.log('✓ clients')

  // ============ EVENT CATEGORIES ============
  const catDefs = [
    {
      key: 'WEDDING', name: 'Wedding Planning', nameBn: 'বিবাহ পরিকল্পনা',
      tagline: 'Your story, told in flowers and candlelight', taglineBn: 'আপনার গল্প, ফুল ও মোমবাতির আলোয়',
      description: 'Full-service wedding production — from engagement rituals to the grand reception.',
      descriptionBn: 'পূর্ণ-সেবা বিবাহ প্রযোজনা — বাগদান থেকে গ্র্যান্ড রিসেপশন পর্যন্ত।',
      longDescription:
        'A VOW & VISION wedding is a privately produced theatrical performance where the only actors are the people you love most. We begin months ahead with moodboards and venue scouting, curate tasting menus with Michelin-trained chefs, and stage every ritual — from the holud night to the final farewell brunch — with obsessive attention to flow, comfort and beauty.',
      longDescriptionBn:
        'ভাও অ্যান্ড ভিশনের একটি বিবাহ হলো একটি ব্যক্তিগতভাবে প্রযোজিত মঞ্চনাটক, যেখানে একমাত্র অভিনেতারা হলেন আপনার সবচেয়ে প্রিয়জন। আমরা মাস আগে মুডবোর্ড ও ভেন্যু নির্বাচন দিয়ে শুরু করি, মিশেলিন-প্রশিক্ষিত শেফদের সাথে টেস্টিং মেনু তৈরি করি এবং হলুদ রাত থেকে শেষ বিদায় ব্রাঞ্চ পর্যন্ত প্রতিটি অনুষ্ঠান মঞ্চস্থ করি।',
      hero: img('hero', 1), gallery: imgs('reception', 4),
      highlights: [
        { title: 'Dedicated creative director', titleBn: 'নিবেদিত সৃজনশীল পরিচালক', en: 'One visionary lead owns your aesthetic from sketch to final candle.', bn: 'স্কেচ থেকে শেষ মোমবাতি পর্যন্ত একজন দূরদর্শী নেতা আপনার নান্দনিকতার মালিক।' },
        { title: 'Multi-day choreography', titleBn: 'বহুদিনের পরিচালনা', en: 'Holud, nikah, sangeet and reception — each styled as its own act.', bn: 'হলুদ, নিকাহ, সঙ্গীত ও রিসেপশন — প্রতিটি আলাদা অঙ্ক হিসেবে সাজানো।' },
        { title: 'Guest concierge', titleBn: 'অতিথি কনসিয়ার্জ', en: 'Travel, accommodation and RSVP management for every invitee.', bn: 'প্রতিটি আমন্ত্রিত অতিথির ভ্রমণ, থাকা ও আরএসভিপি ব্যবস্থাপনা।' },
        { title: 'Cinematic documentation', titleBn: 'সিনেম্যাটিক ডকুমেন্টেশন', en: 'Editorial photography and film crews who remain invisible.', bn: 'সম্পাদকীয় ফটোগ্রাফি ও চলচ্চিত্র ক্রু যারা অদৃশ্য থাকে।' },
      ],
    },
    {
      key: 'DESTINATION', name: 'Destination Weddings', nameBn: 'ডেস্টিনেশন বিবাহ',
      tagline: 'Vows across turquoise shores and royal palaces', taglineBn: 'নীল সৈকত ও রাজকীয় প্রাসাদে প্রতিজ্ঞা',
      description: 'Multi-day wedding journeys staged across the region\u2019s most breathtaking destinations.',
      descriptionBn: 'অঞ্চলের সবচেয়ে সুন্দর গন্তব্যগুলিতে বহুদিনের বিবাহ যাত্রা।',
      longDescription:
        'Our destination studio handles everything a travelling wedding demands: charter logistics, guest accommodation blocks, legal paperwork, welcome dinners on private sands and farewell brunches under palm canopies. From the Maldives atolls to Rajasthan palaces, we have staged celebrations across 14 countries.',
      longDescriptionBn:
        'আমাদের ডেস্টিনেশন স্টুডিও ভ্রমণকারী বিবাহের সবকিছু দেখে: চার্টার লজিস্টিকস, অতিথি থাকার ব্যবস্থা, আইনি কাগজপত্র, ব্যক্তিগত সৈকতে স্বাগত রাত্রির ভোজ ও তালুগাছের ছায়ায় বিদায় ব্রাঞ্চ। মালদ্বীপের অ্যাটল থেকে রাজস্থানের প্রাসাদ পর্যন্ত আমরা ১৪টি দেশে আয়োজন করেছি।',
      hero: img('beach', 0), gallery: imgs('beach', 4),
      highlights: [
        { title: 'Full travel logistics', titleBn: 'সম্পূর্ণ ভ্রমণ ব্যবস্থা', en: 'Flights, ferries, transfers and room blocks handled invisibly.', bn: 'ফ্লাইট, ফেরি, ট্রান্সফার ও কক্ষ ব্লক অদৃশ্যভাবে সম্পন্ন।' },
        { title: 'Local craft, global standard', titleBn: 'স্থানীয় শিল্প, বিশ্বমান', en: 'We fly in our core crew and pair them with vetted local artisans.', bn: 'আমরা আমাদের মূল ক্রু নিয়ে যাই এবং যাচাইকৃত স্থানীয় শিল্পীদের সাথে যুক্ত করি।' },
        { title: 'Weather-proof planning', titleBn: 'আবহাওয়া-প্রমাণ পরিকল্পনা', en: 'Every outdoor ceremony carries a styled indoor twin.', bn: 'প্রতিটি আউটডোর অনুষ্ঠানের সাথে সাজানো ইনডোর বিকল্প থাকে।' },
      ],
    },
    {
      key: 'CORPORATE', name: 'Corporate Events', nameBn: 'কর্পোরেট ইভেন্ট',
      tagline: 'Production-grade polish for brands that lead', taglineBn: 'যে প্রতিষ্ঠান নেতৃত্ব দেয় তাদের জন্য প্রযোজনা-মানের ভাবগাম্ভীর্য',
      description: 'Galas, conferences, launches and retreats engineered with cinematic precision.',
      descriptionBn: 'গালা, সম্মেলন, লঞ্চ ও রিট্রিট — চলচ্চিত্রের মতো নির্মাণ।',
      longDescription:
        'Corporate audiences forgive nothing. We bring broadcast-grade staging, discreet security protocols, speaker green-room management and hospitality that reflects your brand\u2019s standards. Annual dinners, product launches, award ceremonies and multi-city leadership retreats — delivered on time, on budget, every time.',
      longDescriptionBn:
        'কর্পোরেট দর্শক কোনো ত্রুটি ক্ষমা করে না। আমরা ব্রডকাস্ট-মানের মঞ্চ, বিচক্ষণ নিরাপত্তা প্রোটোকল, স্পিকার গ্রিন-রুম ব্যবস্থাপনা ও আপনার ব্র্যান্ডের মান প্রতিফলিত আতিথেয়তা নিয়ে আসি। বার্ষিক ডিনার, পণ্য উন্মোচন, পুরস্কার অনুষ্ঠান ও বহু-শহর নেতৃত্ব রিট্রিট — সময়মতো, বাজেটের মধ্যে।',
      hero: img('corporategala', 0), gallery: imgs('conference', 4),
      highlights: [
        { title: 'Broadcast-grade staging', titleBn: 'ব্রডকাস্ট-মানের মঞ্চ', en: 'LED walls, live-stream rigs and show-calling that never misses.', bn: 'এলইডি ওয়াল, লাইভ-স্ট্রিম রিগ ও কখনো ভুল না করা শো-কলিং।' },
        { title: 'Brand-perfect execution', titleBn: 'ব্র্যান্ড-নিখুঁত সম্পাদন', en: 'Every touchpoint audited against your brand guidelines.', bn: 'আপনার ব্র্যান্ড গাইডলাইন অনুযায়ী প্রতিটি পয়েন্ট পরীক্ষিত।' },
        { title: 'Discretion & security', titleBn: 'বিচক্ষণতা ও নিরাপত্তা', en: 'Vetted crews, NDAs and controlled media access.', bn: 'যাচাইকৃত ক্রু, এনডিএ ও নিয়ন্ত্রিত মিডিয়া প্রবেশ।' },
      ],
    },
    {
      key: 'BIRTHDAY', name: 'Birthday Celebrations', nameBn: 'জন্মদিনের আয়োজন',
      tagline: 'Milestone birthdays, staged like premieres', taglineBn: 'মাইলফলক জন্মদিন, প্রিমিয়ারের মতো মঞ্চস্থ',
      description: 'From first birthdays to golden sixties — themed, theatrical and unforgettable.',
      descriptionBn: 'প্রথম জন্মদিন থেকে স্বর্ণ ষাট পর্যন্ত — থিমযুক্ত, নাটকীয় ও অবিস্মরণীয়।',
      longDescription:
        'A milestone birthday deserves the same production care as a wedding. We design themed worlds — a Gatsby ballroom, a childhood-candy carnival, a golden souk — complete with custom pastry ateliers, live portrait artists, surprise reel productions and party favours guests actually keep.',
      longDescriptionBn:
        'একটি মাইলফলক জন্মদিন বিবাহের মতোই প্রযোজনা যত্নের দাবিদার। আমরা থিমযুক্ত জগৎ ডিজাইন করি — গ্যাটসবি বলরুম, শৈশবের ক্যান্ডি কার্নিভাল, স্বর্ণ সুক — কাস্টম পেস্ট্রি আটেলিয়ে, লাইভ পোর্ট্রেট শিল্পী, সারপ্রাইজ রিল প্রযোজনা ও অতিথিদের পছন্দের পার্টি উপহারসহ।',
      hero: img('birthday', 0), gallery: imgs('birthday', 4),
      highlights: [
        { title: 'Immersive themes', titleBn: 'অনুভূতিময় থিম', en: 'Full-set design that transports guests into another world.', bn: 'অতিথিদের অন্য জগতে নিয়ে যাওয়া সম্পূর্ণ সেট ডিজাইন।' },
        { title: 'Custom pastry studio', titleBn: 'কাস্টম পেস্ট্রি স্টুডিও', en: 'Sculpted cakes and dessert tables as centrepieces.', bn: 'কেন্দ্রবিন্দু হিসেবে ভাস্কর্য কেক ও ডেজার্ট টেবিল।' },
        { title: 'Surprise productions', titleBn: 'সারপ্রাইজ প্রযোজনা', en: 'Secret films, flash mobs and tribute performances.', bn: 'গোপন চলচ্চিত্র, ফ্ল্যাশ মব ও শ্রদ্ধাঞ্জলি পরিবেশনা।' },
      ],
    },
    {
      key: 'ENGAGEMENT', name: 'Engagement Ceremonies', nameBn: 'বাগদান অনুষ্ঠান',
      tagline: 'The promise, sealed in gold and roses', taglineBn: 'প্রতিশ্রুতি, স্বর্ণ ও গোলাপে সিলমোহর',
      description: 'Intimate engagement ceremonies and ring ceremonies with editorial styling.',
      descriptionBn: 'সম্পাদকীয় স্টাইলিংসহ অন্তরঙ্গ বাগদান ও আংটি অনুষ্ঠান।',
      longDescription:
        'The engagement sets the tone for everything that follows. Our designers craft intimate ceremonies — from 40-guest family evenings to 300-guest ballroom announcements — with ring-cushion choreography, signature cocktails named after the couple and portrait sets the families will frame forever.',
      longDescriptionBn:
        'বাগদান পরবর্তী সবকিছুর ভিত্তি স্থাপন করে। আমাদের ডিজাইনাররা অন্তরঙ্গ অনুষ্ঠান তৈরি করেন — ৪০ অতিথির পারিবারিক সন্ধ্যা থেকে ৩০০ অতিথির বলরুম ঘোষণা — আংটি পরিচালনার কোরিওগ্রাফি, দম্পতির নামে সিগনেচার ককটেল ও পরিবার চিরকাল ফ্রেম করবে এমন পোর্ট্রেট সেটসহ।',
      hero: img('engagement', 0), gallery: imgs('engagement', 4),
      highlights: [
        { title: 'Intimate scale mastery', titleBn: 'অন্তরঙ্গ পরিসরে দক্ষতা', en: 'Small guest lists get our fullest attention, never less.', bn: 'ছোট অতিথি তালিকা আমাদের সর্বোচ্চ মনোযোগ পায়।' },
        { title: 'Ring ceremony choreography', titleBn: 'আংটি অনুষ্ঠানের কোরিওগ্রাফি', en: 'Moments timed to the second, filmed from hidden angles.', bn: 'সেকেন্ধা হিসাবে সময় মেলানো মুহূর্ত, লুকানো কোণ থেকে চিত্রায়িত।' },
      ],
    },
    {
      key: 'PRIVATE', name: 'Private Celebrations', nameBn: 'প্রাইভেট আয়োজন',
      tagline: 'Anniversaries, soirées and moments between', taglineBn: 'বার্ষিকী, সোয়ারে ও মাঝপথের মুহূর্ত',
      description: 'Discreet, personal celebrations — anniversaries, graduations, homecomings.',
      descriptionBn: 'বিচক্ষণ, ব্যক্তিগত আয়োজন — বার্ষিকী, গ্র্যাজুয়েশন, প্রত্যাবর্তন।',
      longDescription:
        'Some celebrations are meant for no audience but the people in the room. We produce private dinners for twenty, anniversary recreations of first dates, rooftop screenings and surprise vow renewals — with the same craft as our grandest weddings and absolute discretion always.',
      longDescriptionBn:
        'কিছু আয়োজন শুধুমাত্র ঘরে উপস্থিত মানুষদের জন্যই হয়। আমরা বিশ জনের ব্যক্তিগত ডিনার, প্রথম ডেটের পুনরায় সৃষ্টি বার্ষিকী, রুফটপ স্ক্রিনিং ও সারপ্রাইজ প্রতিজ্ঞা নবীকরণ প্রযোজনা করি — আমাদের বৃহত্তম বিবাহের মতোই শিল্পকলা ও সম্পূর্ণ বিচক্ষণতাসহ।',
      hero: img('private', 0), gallery: imgs('private', 4),
      highlights: [
        { title: 'Absolute discretion', titleBn: 'সম্পূর্ণ বিচক্ষণতা', en: 'Unmarked crews, NDAs and privacy-first operations.', bn: 'অচিহ্নিত ক্রু, এনডিএ ও গোপনীয়তা-প্রথম পরিচালনা।' },
        { title: 'Storytelling design', titleBn: 'গল্প-ভিত্তিক ডিজাইন', en: 'Every detail references a chapter of your shared story.', bn: 'প্রতিটি বিবরণ আপনার ভাগ করা গল্পের একটি অধ্যায়কে নির্দেশ করে।' },
      ],
    },
  ]
  for (let i = 0; i < catDefs.length; i++) {
    const c = catDefs[i]
    await db.eventCategory.create({
      data: {
        key: c.key, name: c.name, nameBn: c.nameBn, tagline: c.tagline, taglineBn: c.taglineBn,
        description: c.description, descriptionBn: c.descriptionBn,
        longDescription: c.longDescription, longDescriptionBn: c.longDescriptionBn,
        heroImage: c.hero, gallery: J(c.gallery), highlights: J(c.highlights), order: i,
      },
    })
  }
  console.log('✓ event categories')

  // ============ VENDOR CATEGORIES ============
  const vcatDefs = [
    ['PHOTOGRAPHER', 'Photography', 'ফটোগ্রাফি', 'Editorial & documentary wedding photography', 'Camera'],
    ['VIDEOGRAPHER', 'Videography', 'ভিডিওগ্রাফি', 'Cinematic wedding films & corporate coverage', 'Video'],
    ['CATERER', 'Catering', 'ক্যাটারিং', 'Fine-dining catering & live culinary stations', 'UtensilsCrossed'],
    ['FLORIST', 'Floral Design', 'ফুল সাজসজ্জা', 'Luxury floral installations & stage decor', 'Flower2'],
    ['DECORATOR', 'Decoration', 'সাজসজ্জা', 'Stage design, drapery & thematic styling', 'Sparkles'],
    ['MAKEUP', 'Makeup & Styling', 'মেকআপ ও স্টাইলিং', 'Bridal makeup & grooming studios', 'Brush'],
    ['ENTERTAINMENT', 'Entertainment', 'বিনোদন', 'DJs, live bands & cultural performances', 'Music'],
    ['EQUIPMENT', 'Equipment', 'সরঞ্জাম', 'Sound, lighting & staging equipment', 'Speaker'],
    ['TRANSPORT', 'Transport', 'পরিবহন', 'Luxury fleet & guest logistics', 'CarFront'],
  ]
  for (let i = 0; i < vcatDefs.length; i++) {
    const [key, name, nameBn, description, icon] = vcatDefs[i]
    await db.vendorCategory.create({ data: { key, name, nameBn, description, icon, order: i } })
  }
  console.log('✓ vendor categories')

  // ============ VENUES ============
  const venueDefs = [
    {
      name: 'The Ivory Grand Ballroom', nameBn: 'দ্য আইভরি গ্র্যান্ড বলরুম', slug: 'ivory-grand-ballroom', type: 'BALLROOM',
      description: 'A pillarless 1,200 m² ballroom crowned by Vienna crystal chandeliers, hand-gilded mouldings and a 9-metre ceiling that swallows light beautifully. Ideal for royal receptions and corporate galas of up to 800.',
      descriptionBn: 'ভিয়েনা ক্রিস্টাল শ্যান্ডেলিয়ার দ্বারা মুকুটহীন ১,২০০ বর্গমিটার বলরুম, হাতে সোনালি করা মোল্ডিং ও ৯ মিটার সিলিং। ৮০০ পর্যন্ত রাজকীয় রিসেপশন ও কর্পোরেট গালার জন্য আদর্শ।',
      location: 'Gulshan Avenue, Dhaka', locationBn: 'গুলশান এভিনিউ, ঢাকা',
      capacityMin: 150, capacityMax: 800, priceFrom: 6500,
      cover: img('ballroom', 0), images: imgs('ballroom', 4),
      amenities: [
        { en: 'Bridal suite & green rooms', bn: 'ব্রাইডাল স্যুট ও গ্রিন রুম' },
        { en: 'In-house premium kitchen', bn: 'ইন-হাউস প্রিমিয়াম রান্নাঘর' },
        { en: 'Valet parking (220 cars)', bn: 'ভ্যালে পার্কিং (২২০ গাড়ি)' },
        { en: 'Integrated LED wall & rigging', bn: 'ইন্টিগ্রেটেড এলইডি ওয়াল ও রিগিং' },
      ],
      featured: true,
    },
    {
      name: 'Rosewood Garden Estate', nameBn: 'রোজউড গার্ডেন এস্টেট', slug: 'rosewood-garden-estate', type: 'GARDEN',
      description: 'A four-acre colonial garden estate with a century-old rain tree, rose promenades and a glass pavilion. Twilight receptions here feel like a film set — string lights, fireflies and all.',
      descriptionBn: 'শতবর্ষী বৃক্ষ, গোলাপ পথ ও কাচ প্যাভিলিয়নসহ চার একর ঔপনিবেশিক গার্ডেন এস্টেট। সন্ধ্যার রিসেপশন একটি চলচ্চিত্র সেটের মতো।',
      location: 'Savar, Dhaka outskirts', locationBn: 'সাভার, ঢাকা',
      capacityMin: 80, capacityMax: 500, priceFrom: 4800,
      cover: img('garden', 0), images: imgs('garden', 4),
      amenities: [
        { en: 'Glass pavilion (weather-proof)', bn: 'কাচ প্যাভিলিয়ন (আবহাওয়া-প্রমাণ)' },
        { en: 'Fairy-light canopy across lawns', bn: 'লনে জুড়ে ফেয়ারি-লাইট ক্যানোপি' },
        { en: 'Helipad access', bn: 'হেলিপ্যাড সুবিধা' },
        { en: 'Farmhouse suites for families', bn: 'পরিবারের জন্য ফার্মহাউস স্যুট' },
      ],
      featured: true,
    },
    {
      name: 'Azure Shores Beach Retreat', nameBn: 'অ্যাজুর শোরস বিচ রিট্রিট', slug: 'azure-shores-beach-retreat', type: 'BEACH',
      description: 'A private cove resort on Cox\u2019s Bazar\u2019s quietest stretch — white sand ceremonies at sunset, bioluminescent evenings and over-water dining decks for destination weddings of up to 300.',
      descriptionBn: 'কক্সবাজারের সবচেয়ে শান্ত অংশে একটি ব্যক্তিগত কোভ রিসোর্ট — সূর্যাস্তে সাদা বালুকার অনুষ্ঠান, জৈব আলোর সন্ধ্যা ও ৩০০ পর্যন্ত ডেস্টিনেশন বিবাহের জন্য পানির উপর ডাইনিং ডেক।',
      location: 'Cox\u2019s Bazar, Chittagong', locationBn: 'কক্সবাজার, চট্টগ্রাম',
      capacityMin: 60, capacityMax: 300, priceFrom: 7200,
      cover: img('beach', 0), images: imgs('beach', 4),
      amenities: [
        { en: 'Private beachfront chapel arch', bn: 'ব্যক্তিগত সৈকত আর্চ' },
        { en: '120 beach-villa room block', bn: '১২০ বিচ-ভিলা রুম ব্লক' },
        { en: 'Sunset cruise add-on', bn: 'সানসেট ক্রুজ সংযোজন' },
        { en: 'Water-sports concierge', bn: 'ওয়াটার-স্পোর্টস কনসিয়ার্জ' },
      ],
      featured: true,
    },
    {
      name: 'The Royal Durbar Palace', nameBn: 'দ্য রয়্যাল দুর্বার প্যালেস', slug: 'royal-durbar-palace', type: 'PALACE',
      description: 'A restored 1904 zamindar palace with marble courtyards, jali-screened corridors and a durbar hall that seats 600 under a hand-painted Mughal fresco ceiling. Weddings here are heirlooms.',
      descriptionBn: '১৯০৪ সালের পুনরুদ্ধারকৃত জমিদার প্রাসাদ, মার্বেল উঠান, জালি-জানালা ও হাতে আঁকা মুঘল ফ্রেস্কো সিলিংয়ের নিচে ৬০০ আসনের দুর্বার হল। এখানকার বিবাহ একটি উত্তরাধিকার।',
      location: 'Sonargaon, Narayanganj', locationBn: 'সোনারগাঁও, নারায়ণগঞ্জ',
      capacityMin: 120, capacityMax: 600, priceFrom: 8500,
      cover: img('palace', 0), images: imgs('palace', 4),
      amenities: [
        { en: 'Heritage durbar hall', bn: 'ঐতিহ্যবাহী দুর্বার হল' },
        { en: 'Elephant-gate processional entry', bn: 'হাতি-গেট প্রসেশনাল প্রবেশ' },
        { en: 'Royal suite for the couple', bn: 'দম্পতির জন্য রাজকীয় স্যুট' },
        { en: 'Folk-art performance courtyard', bn: 'লোকশিল্প পরিবেশনার উঠান' },
      ],
      featured: false,
    },
    {
      name: 'Skyline Terrace Loft', nameBn: 'স্কাইলাইন টেরেস লফট', slug: 'skyline-terrace-loft', type: 'ROOFTOP',
      description: 'A 38th-floor glass penthouse terrace suspended above the city — ideal for corporate receptions, engagement soirées and private dinners of 40 to 180 with the skyline as your backdrop.',
      descriptionBn: 'শহরের উপরে ঝুলে থাকা ৩৮ তলার কাচ পেন্টহাউস টেরেস — ৪০ থেকে ১৮০ অতিথির কর্পোরেট রিসেপশন, বাগদান সোয়ারে ও ব্যক্তিগত ডিনারের জন্য আদর্শ।',
      location: 'Banani, Dhaka', locationBn: 'বনানী, ঢাকা',
      capacityMin: 40, capacityMax: 180, priceFrom: 3200,
      cover: img('rooftop', 0), images: imgs('rooftop', 4),
      amenities: [
        { en: '360° skyline panorama', bn: '৩৬০° স্কাইলাইন প্যানোরামা' },
        { en: 'Indoor–outdoor flow lounge', bn: 'ইনডোর-আউটডোর ফ্লো লাউঞ্জ' },
        { en: 'Premium bar & cigar terrace', bn: 'প্রিমিয়াম বার ও সিগার টেরেস' },
        { en: 'Helipad-adjacent heliport', bn: 'হেলিপ্যাড-সংলগ্ন হেলিপোর্ট' },
      ],
      featured: false,
    },
    {
      name: 'The Glass Conservatory', nameBn: 'দ্য গ্লাস কনজারভেটরি', slug: 'glass-conservatory', type: 'CONSERVATORY',
      description: 'A Victorian-inspired glasshouse wrapped in jasmine and ferns, with a starlit retractable roof. Engagements and intimate weddings of up to 150 feel suspended in a private greenhouse dream.',
      descriptionBn: 'জুঁই ও ফার্নে মোড়া ভিক্টোরিয়ান-অনুপ্রাণিত কাচঘর, তারাভরা রিট্র্যাক্টেবল ছাদসহ। ১৫০ পর্যন্ত বাগদান ও অন্তরঙ্গ বিবাহ একটি ব্যক্তিগত সবুজ স্বপ্নের মতো।',
      location: 'Baridhara, Dhaka', locationBn: 'বারিধারা, ঢাকা',
      capacityMin: 40, capacityMax: 150, priceFrom: 3900,
      cover: img('conservatory', 0), images: imgs('conservatory', 4),
      amenities: [
        { en: 'Retractable starlight roof', bn: 'রিট্র্যাক্টেবল স্টারলাইট ছাদ' },
        { en: 'Living-walls photography backdrops', bn: 'লিভিং-ওয়াল ফটোগ্রাফি ব্যাকড্রপ' },
        { en: 'Adjacent reflecting pool', bn: 'সংলগ্ন রিফ্লেক্টিং পুল' },
        { en: 'Rain-safe ceremony guarantee', bn: 'বৃষ্টি-নিরাপদ অনুষ্ঠানের গ্যারান্টি' },
      ],
      featured: false,
    },
  ]
  const venues: { id: string; slug: string; name: string }[] = []
  for (const v of venueDefs) {
    const created = await db.venue.create({
      data: {
        name: v.name, nameBn: v.nameBn, slug: v.slug, type: v.type,
        description: v.description, descriptionBn: v.descriptionBn,
        location: v.location, locationBn: v.locationBn,
        capacityMin: v.capacityMin, capacityMax: v.capacityMax, priceFrom: v.priceFrom,
        coverImage: v.cover, images: J(v.images), amenities: J(v.amenities), isFeatured: v.featured,
      },
    })
    venues.push({ id: created.id, slug: v.slug, name: v.name })
  }
  // pre-book some venue dates to demo availability checking
  const booked = [
    [0, future(21)], [0, future(35)], [1, future(48)], [2, future(60)],
    [3, future(90)], [4, future(14)], [5, future(7)], [5, future(30)],
  ] as const
  for (const [vi, d] of booked) {
    await db.venueAvailability.create({ data: { venueId: venues[vi].id, date: isoDate(d), status: 'BOOKED' } })
  }
  console.log('✓ venues + availability')

  // ============ PACKAGES ============
  const pkgDefs = [
    {
      name: 'Essential Wedding', nameBn: 'এসেনশিয়াল বিবাহ', slug: 'essential-wedding', category: 'WEDDING',
      description: 'A beautifully complete single-day wedding for families who value elegance and clarity — venue styling, catering for 200, photography and full-day coordination, without the theatre of extras.',
      descriptionBn: 'যে পরিবার রুচি ও স্পষ্টতা মূল্য দেয় তাদের জন্য সুন্দরভাবে সম্পূর্ণ একদিনের বিবাহ — ভেন্যু স্টাইলিং, ২০০ অতিথির ক্যাটারিং, ফটোগ্রাফি ও সম্পূর্ণ দিনের সমন্বয়।',
      price: 9500, pricingType: 'FIXED', cover: img('garden', 0), gallery: imgs('garden', 3),
      included: [
        { en: 'Venue styling & floral arch', bn: 'ভেন্যু স্টাইলিং ও ফুলের আর্চ' },
        { en: 'Catering for up to 200 guests', bn: '২০০ অতিথি পর্যন্ত ক্যাটারিং' },
        { en: 'Full-day lead planner', bn: 'সম্পূর্ণ দিনের লিড প্ল্যানার' },
        { en: '8-hour photography team', bn: '৮ ঘণ্টার ফটোগ্রাফি টিম' },
        { en: 'Basic sound & lighting', bn: 'বেসিক সাউন্ড ও লাইটিং' },
        { en: 'Digital RSVP page', bn: 'ডিজিটাল আরএসভিপি পেজ' },
      ],
      addOns: [
        { en: 'Drone cinematography', bn: 'ড্রোন সিনেম্যাটোগ্রাফি', price: 600 },
        { en: 'Live food stations', bn: 'লাইভ ফুড স্টেশন', price: 900 },
        { en: 'Extended bar service', bn: 'এক্সটেন্ডেড বার সেবা', price: 750 },
      ],
      capacity: '150 – 250', duration: '1 day', featured: false,
    },
    {
      name: 'Signature Wedding', nameBn: 'সিগনেচার বিবাহ', slug: 'signature-wedding', category: 'WEDDING',
      description: 'Our most-loved collection: a two-day celebration with a holud night, designed reception, cinematic film crew, guest concierge and a personal creative director who owns your aesthetic.',
      descriptionBn: 'আমাদের সবচেয়ে প্রিয় সংগ্রহ: হলুদ রাতসহ দুইদিনের আয়োজন, ডিজাইন রিসেপশন, সিনেম্যাটিক ফিল্ম ক্রু, অতিথি কনসিয়ার্জ ও ব্যক্তিগত সৃজনশীল পরিচালক।',
      price: 24000, pricingType: 'FIXED', cover: img('reception', 0), gallery: imgs('reception', 4),
      included: [
        { en: 'Creative director & styling team', bn: 'সৃজনশীল পরিচালক ও স্টাইলিং টিম' },
        { en: 'Holud night production', bn: 'হলুদ রাতের প্রযোজনা' },
        { en: 'Reception stage & ballroom styling', bn: 'রিসেপশন মঞ্চ ও বলরুম স্টাইলিং' },
        { en: 'Catering for up to 400 guests', bn: '৪০০ অতিথি পর্যন্ত ক্যাটারিং' },
        { en: 'Cinematic photo + film crew', bn: 'সিনেম্যাটিক ফটো + ফিল্ম ক্রু' },
        { en: 'Guest travel & RSVP concierge', bn: 'অতিথি ভ্রমণ ও আরএসভিপি কনসিয়ার্জ' },
        { en: 'Bridal makeup & styling', bn: 'ব্রাইডাল মেকআপ ও স্টাইলিং' },
        { en: 'Planning workspace access', bn: 'পরিকল্পনা ওয়ার্কস্পেস অ্যাক্সেস' },
      ],
      addOns: [
        { en: 'Fireworks & cold-spark show', bn: 'ফায়ারওয়ার্কস ও কোল্ড-স্পার্ক শো', price: 2200 },
        { en: 'International guest flights desk', bn: 'আন্তর্জাতিক অতিথি ফ্লাইট ডেস্ক', price: 1500 },
        { en: 'Live band & DJ combo', bn: 'লাইভ ব্যান্ড ও ডিজে কম্বো', price: 1800 },
      ],
      capacity: '250 – 450', duration: '2 days', featured: true,
    },
    {
      name: 'Royal Wedding', nameBn: 'রয়্যাল বিবাহ', slug: 'royal-wedding', category: 'WEDDING',
      description: 'Palace venues, a three-act wedding epic, live orchestration, fireworks over heritage courtyards and a dedicated production office running your week like a state ceremony.',
      descriptionBn: 'প্রাসাদ ভেন্যু, তিন-অঙ্কের বিবাহ মহাকাব্য, লাইভ অর্কেস্ট্রেশন, ঐতিহ্যবাহী উঠানে ফায়ারওয়ার্কস ও রাজ্য অনুষ্ঠানের মতো আপনার সপ্তাহ পরিচালনাকারী নিবেদিত প্রযোজনা অফিস।',
      price: 48000, pricingType: 'FIXED', cover: img('palace', 0), gallery: imgs('palace', 4),
      included: [
        { en: 'Heritage palace venue hire', bn: 'ঐতিহ্যবাহী প্রাসাদ ভেন্যু ভাড়া' },
        { en: 'Three-act event production', bn: 'তিন-অঙ্কের ইভেন্ট প্রযোজনা' },
        { en: 'Live orchestra & folk ensemble', bn: 'লাইভ অর্কেস্ট্রা ও লোকসংগীত দল' },
        { en: 'Catering for up to 600 guests', bn: '৬০০ অতিথি পর্যন্ত ক্যাটারিং' },
        { en: 'Fireworks & light shows', bn: 'ফায়ারওয়ার্কস ও লাইট শো' },
        { en: 'Dedicated production office', bn: 'নিবেদিত প্রযোজনা অফিস' },
        { en: 'Royal suite & guest suites', bn: 'রাজকীয় স্যুট ও অতিথি স্যুট' },
        { en: 'Wedding film (feature length)', bn: 'বিবাহ চলচ্চিত্র (ফিচার দৈর্ঘ্য)' },
      ],
      addOns: [
        { en: 'Helicopter bridal entry', bn: 'হেলিকপ্টার ব্রাইডাল এন্ট্রি', price: 3500 },
        { en: 'Celebrity performance booking', bn: 'সেলিব্রিটি পারফরম্যান্স বুকিং', price: 'on request' },
      ],
      capacity: '350 – 650', duration: '3 days', featured: true,
    },
    {
      name: 'Destination Wedding', nameBn: 'ডেস্টিনেশন বিবাহ', slug: 'destination-wedding', category: 'DESTINATION',
      description: 'A three-day journey in a hand-picked destination — beach or palace — with guest travel desk, welcome sundowner, ceremony on the sand and farewell brunch under the palms.',
      descriptionBn: 'নির্বাচিত গন্তব্যে তিনদিনের যাত্রা — সৈকত বা প্রাসাদ — অতিথি ভ্রমণ ডেস্ক, স্বাগত সানডাউনার, বালুকায় অনুষ্ঠান ও তালুগাছের ছায়ায় বিদায় ব্রাঞ্চসহ।',
      price: 38000, pricingType: 'PER_PERSON', cover: img('beach', 0), gallery: imgs('beach', 4),
      included: [
        { en: 'Destination scouting & legal desk', bn: 'গন্তব্য নির্বাচন ও আইনি ডেস্ক' },
        { en: 'Guest travel & room-block management', bn: 'অতিথি ভ্রমণ ও রুম-ব্লক ব্যবস্থাপনা' },
        { en: 'Welcome sundowner event', bn: 'স্বাগত সানডাউনার আয়োজন' },
        { en: 'Beach / palace ceremony production', bn: 'সৈকত / প্রাসাদ অনুষ্ঠান প্রযোজনা' },
        { en: 'Beach party & farewell brunch', bn: 'বিচ পার্টি ও বিদায় ব্রাঞ্চ' },
        { en: 'Traveling photo & film crew', bn: 'ভ্রমণকারী ফটো ও ফিল্ম ক্রু' },
      ],
      addOns: [
        { en: 'Sunset yacht cruise', bn: 'সানসেট ইয়ট ক্রুজ', price: 2400 },
        { en: 'Underwater photography session', bn: 'আন্ডারওয়াটার ফটোগ্রাফি সেশন', price: 800 },
      ],
      capacity: '50 – 200', duration: '3 days', featured: true,
    },
    {
      name: 'Corporate Gala', nameBn: 'কর্পোরেট গালা', slug: 'corporate-gala', category: 'CORPORATE',
      description: 'A broadcast-grade corporate evening — awards staging, LED production, brand-audited styling, premium banquet service and show-calling that keeps 500 executives on schedule.',
      descriptionBn: 'ব্রডকাস্ট-মানের কর্পোরেট সন্ধ্যা — অ্যাওয়ার্ড মঞ্চ, এলইডি প্রযোজনা, ব্র্যান্ড-পরীক্ষিত স্টাইলিং, প্রিমিয়াম ব্যাংকেট সেবা ও ৫০০ নির্বাহীকে সময়মতো রাখা শো-কলিং।',
      price: 16000, pricingType: 'FIXED', cover: img('corporategala', 0), gallery: imgs('corporategala', 3),
      included: [
        { en: 'Stage, LED & lighting production', bn: 'মঞ্চ, এলইডি ও লাইটিং প্রযোজনা' },
        { en: 'Show-calling & rehearsals', bn: 'শো-কলিং ও রিহার্সাল' },
        { en: 'Premium banquet for 300 guests', bn: '৩০০ অতিথির প্রিমিয়াম ব্যাংকেট' },
        { en: 'Brand-audited decor styling', bn: 'ব্র্যান্ড-পরীক্ষিত সাজসজ্জা' },
        { en: 'Photography & highlight reel', bn: 'ফটোগ্রাফি ও হাইলাইট রিল' },
        { en: 'MC & entertainment curation', bn: 'এমসি ও বিনোদন কিউরেশন' },
      ],
      addOns: [
        { en: 'Live-streaming to remote offices', bn: 'দূরবর্তী অফিসে লাইভ-স্ট্রিমিং', price: 1200 },
        { en: 'Custom award sculptures', bn: 'কাস্টম অ্যাওয়ার্ড ভাস্কর্য', price: 600 },
      ],
      capacity: '150 – 600', duration: '1 evening', featured: false,
    },
    {
      name: 'Private Celebration', nameBn: 'প্রাইভেট আয়োজন', slug: 'private-celebration', category: 'PRIVATE',
      description: 'Anniversaries, engagements and intimate soirées for 30–120 guests — chef\u2019s-table dining, storytelling decor and absolute discretion.',
      descriptionBn: '৩০–১২০ অতিথির বার্ষিকী, বাগদান ও অন্তরঙ্গ সোয়ারে — শেফের টেবিল ডাইনিং, গল্প-ভিত্তিক সাজসজ্জা ও সম্পূর্ণ বিচক্ষণতা।',
      price: 4200, pricingType: 'PER_PERSON', cover: img('private', 0), gallery: imgs('private', 3),
      included: [
        { en: 'Chef\u2019s-table multi-course menu', bn: 'শেফের টেবিল মাল্টি-কোর্স মেনু' },
        { en: 'Storytelling decor design', bn: 'গল্প-ভিত্তিক সাজসজ্জা ডিজাইন' },
        { en: 'Live acoustic performance', bn: 'লাইভ অ্যাকোস্টিক পারফরম্যান্স' },
        { en: 'Discreet photography', bn: 'বিচক্ষণ ফটোগ্রাফি' },
        { en: 'Event coordination (6 hours)', bn: 'ইভেন্ট সমন্বয় (৬ ঘণ্টা)' },
      ],
      addOns: [
        { en: 'Private bartender & cocktail atelier', bn: 'ব্যক্তিগত বারটেন্ডার ও ককটেল আটেলিয়ে', price: 550 },
        { en: 'Memory-film production', bn: 'মেমরি-ফিল্ম প্রযোজনা', price: 900 },
      ],
      capacity: '30 – 120', duration: '1 evening', featured: false,
    },
  ]
  const packages: { id: string; slug: string; name: string }[] = []
  for (let i = 0; i < pkgDefs.length; i++) {
    const p = pkgDefs[i]
    const created = await db.eventPackage.create({
      data: {
        name: p.name, nameBn: p.nameBn, slug: p.slug, category: p.category,
        description: p.description, descriptionBn: p.descriptionBn,
        coverImage: p.cover, gallery: J(p.gallery),
        startingPrice: p.price, pricingType: p.pricingType,
        includedServices: J(p.included), addOns: J(p.addOns),
        guestCapacity: p.capacity, duration: p.duration, featured: p.featured, order: i,
      },
    })
    packages.push({ id: created.id, slug: p.slug, name: p.name })
  }
  console.log('✓ packages')

  // ============ VENDORS ============
  const vendorDefs = [
    ['Lumen & Co. Photography', 'PHOTOGRAPHER', 'Rafiq Ahmed', '+880 1711 100 001', 'rafiq@lumenandco.example', 'Editorial wedding photography duo, featured in three regional bridal magazines. Masters of natural light and unposed candids.', 'photography', ['Dhaka', 'Sylhet', 'Goa']],
    ['Frame at Forty-Eight', 'VIDEOGRAPHER', 'Shafin Karim', '+880 1711 100 002', 'shafin@frame48.example', 'Cinematic wedding films with an in-house colour studio. Known for whispered vows captured at 40 metres.', 'photography', ['Dhaka', 'Chittagong', 'Maldives']],
    ['Saffron & Sage Catering', 'CATERER', 'Chef Dipu Rani', '+880 1711 100 003', 'dipu@saffronsage.example', 'Fine-dining banquet house blending Bengali heritage recipes with French plating. Halal and vegetarian masters.', 'tablesetting', ['Dhaka', 'Narayanganj', 'Cox\u2019s Bazar']],
    ['Fleur atelier', 'FLORIST', 'Maya Iqbal', '+880 1711 100 004', 'maya@fleuratelier.example', 'Luxury floral installations — arches, meadows and suspended gardens — using daily flights of Dutch and local blooms.', 'floral', ['Dhaka', 'Savar', 'Kolkata']],
    ['Maison Drapery', 'DECORATOR', 'Imtiaz Noor', '+880 1711 100 005', 'imtiaz@maisondrapery.example', 'Stage and ceiling design house specialising in fabric architecture, crystal rigging and thematic worlds.', 'banquethall', ['Dhaka', 'Nationwide']],
    ['Glow by Nabila', 'MAKEUP', 'Nabila Sultana', '+880 1711 100 006', 'nabila@glowby.example', 'Bridal makeup studio trusted by three generations of Dhaka families. HD-airbrush specialists for long ceremonies.', 'bride', ['Dhaka']],
    ['The Beat Collective', 'ENTERTAINMENT', 'DJ Arefin', '+880 1711 100 007', 'arefin@beatcollective.example', 'Live band + DJ hybrid crews covering Bollywood, Bangla folk, jazz and international chart sets.', 'dancefloor', ['Dhaka', 'Nationwide']],
    ['StageWorks BD', 'EQUIPMENT', 'Tanvir Alam', '+880 1711 100 008', 'tanvir@stageworks.example', 'Sound, lighting, LED and rigging inventory with on-site engineers for broadcast-grade events.', 'lighting', ['Dhaka', 'Nationwide']],
    ['Regal Rides', 'TRANSPORT', 'Kamal Uddin', '+880 1711 100 009', 'kamal@regalrides.example', 'Vintage car, limousine and luxury coach fleet for couples and guest logistics, with uniformed chauffeurs.', 'hero', ['Dhaka', 'Nationwide']],
    ['Coastline Cruises', 'ENTERTAINMENT', 'Sadia Hoque', '+880 1711 100 010', 'sadia@coastline.example', 'Sunset yacht cruises and beach-sport productions for destination celebrations.', 'beach', ['Cox\u2019s Bazar', 'Saint Martin']],
  ]
  const vendors: { id: string; name: string; category: string }[] = []
  for (const [name, category, contact, phone, email, description, imgKey, areas] of vendorDefs as [string, string, string, string, string, string, string, string[]][]) {
    const created = await db.vendor.create({
      data: {
        businessName: name, category, contactPerson: contact, phone, email,
        description, coverImage: img(imgKey, 1), portfolioImages: J(imgs(imgKey, 3)),
        serviceAreas: J(areas), rating: 4.4 + Math.random() * 0.6,
      },
    })
    vendors.push({ id: created.id, name, category })
  }
  console.log('✓ vendors')

  // ============ EVENTS ============
  // -- Event 1: Amara & Rahim wedding (CONFIRMED, upcoming)
  const ev1 = await db.event.create({
    data: {
      title: 'Amara & Rahim — The Grand Wedding',
      type: 'WEDDING', status: 'CONFIRMED', eventDate: future(56),
      guestCount: 380, estimatedBudget: 52000, location: 'The Ivory Grand Ballroom, Gulshan',
      description: 'Two-day celebration: holud at Rosewood Garden Estate, reception at The Ivory Grand Ballroom.',
      specialRequirements: 'Vegetarian section for bride\u2019s family; prayer room required; wheelchair access on stage ramp.',
      clientId: amara.id, venueId: venues[0].id, packageId: packages[1].id, coordinatorId: ayesha.id,
      referenceImages: J(imgs('reception', 2)),
    },
  })
  // -- Event 2: engagement (COMPLETED, past)
  const ev2 = await db.event.create({
    data: {
      title: 'Amara & Rahim — Engagement Soirée',
      type: 'ENGAGEMENT', status: 'COMPLETED', eventDate: past(120),
      guestCount: 110, estimatedBudget: 9800, location: 'The Glass Conservatory, Baridhara',
      description: 'An evening of jasmine, signature cocktails and the first ring exchange.',
      clientId: amara.id, venueId: venues[5].id, packageId: packages[5].id, coordinatorId: ayesha.id,
    },
  })
  // -- Event 3: Farhan corporate gala (PLANNING)
  const ev3 = await db.event.create({
    data: {
      title: 'Farhan Group Annual Excellence Gala',
      type: 'CORPORATE', status: 'PLANNING', eventDate: future(85),
      guestCount: 450, estimatedBudget: 34000, location: 'The Ivory Grand Ballroom, Gulshan',
      description: 'Award night for 450 executives with live-stream to two overseas offices.',
      specialRequirements: 'Live-stream feed to Singapore and Dubai offices; strict 3-minute award speeches.',
      clientId: farhan.id, venueId: venues[0].id, packageId: packages[4].id, coordinatorId: tanvir.id,
    },
  })
  // -- Event 4: Nusrat destination wedding (PLANNING)
  const ev4 = await db.event.create({
    data: {
      title: 'Nusrat & Javed — Azure Shores Wedding',
      type: 'DESTINATION', status: 'PLANNING', eventDate: future(140),
      guestCount: 160, estimatedBudget: 68000, location: 'Azure Shores Beach Retreat, Cox\u2019s Bazar',
      description: 'Three-day destination celebration: sundowner, beach ceremony, farewell brunch.',
      specialRequirements: '15 international guests flying in; vegan dessert table requested.',
      clientId: nusrat.id, venueId: venues[2].id, packageId: packages[3].id, coordinatorId: ayesha.id,
    },
  })
  // -- Event 5: birthday (COMPLETED, past)
  const ev5 = await db.event.create({
    data: {
      title: 'Aarav\u2019s Golden Thirty',
      type: 'BIRTHDAY', status: 'COMPLETED', eventDate: past(60),
      guestCount: 90, estimatedBudget: 7600, location: 'Rosewood Garden Estate, Savar',
      description: 'A golden-theme carnival evening with sculpted cake and surprise reel.',
      clientId: amara.id, venueId: venues[1].id, coordinatorId: tanvir.id,
    },
  })
  console.log('✓ events')

  // -- Timelines
  const tl1 = [
    ['15:30', 'Guest arrivals & welcome mocktails', 'বার অতিথি আগমন ও স্বাগত মকটেল'],
    ['16:30', 'Holud ceremony begins', 'হলুদ অনুষ্ঠান শুরু'],
    ['18:00', 'Sangeet performances', 'সঙ্গীত পরিবেশনা'],
    ['19:30', 'Family dinner served', 'পারিবারিক ডিনার'],
    ['21:00', 'Dance floor opens', 'ড্যান্স ফ্লোর শুরু'],
    ['22:30', 'Farewell & gift handover', 'বিদায় ও উপহার প্রদান'],
  ] as const
  for (let i = 0; i < tl1.length; i++) {
    const [time, title, titleBn] = tl1[i]
    await db.eventTimeline.create({ data: { eventId: ev1.id, time, title, titleBn, order: i } })
  }
  const tl3 = [
    ['18:00', 'Registration & networking lounge', 'রেজিস্ট্রেশন ও নেটওয়ার্কিং লাউঞ্জ'],
    ['18:45', 'Welcome address by Group Chairman', 'গ্রুপ চেয়ারম্যানের স্বাগত ভাষণ'],
    ['19:15', 'Excellence awards ceremony', 'এক্সিলেন্স অ্যাওয়ার্ড অনুষ্ঠান'],
    ['20:30', 'Gala dinner & live orchestra', 'গালা ডিনার ও লাইভ অর্কেস্ট্রা'],
    ['22:00', 'Closing remarks & group photo', 'সমাপনী বক্তব্য ও দলীয় ছবি'],
  ] as const
  for (let i = 0; i < tl3.length; i++) {
    const [time, title, titleBn] = tl3[i]
    await db.eventTimeline.create({ data: { eventId: ev3.id, time, title, titleBn, order: i } })
  }
  const tl4 = [
    ['Day 1 · 17:00', 'Welcome sundowner on the sand', 'বালুকায় স্বাগত সানডাউনার'],
    ['Day 2 · 10:00', 'Beachside wedding ceremony', 'সৈকতে বিবাহ অনুষ্ঠান'],
    ['Day 2 · 19:00', 'Seafood banquet & bonfire', 'সমুদ্রের ভোজ ও আগুন'],
    ['Day 3 · 10:00', 'Farewell brunch under the palms', 'তালুগাছের ছায়ায় বিদায় ব্রাঞ্চ'],
  ] as const
  for (let i = 0; i < tl4.length; i++) {
    const [time, title, titleBn] = tl4[i]
    await db.eventTimeline.create({ data: { eventId: ev4.id, time, title, titleBn, order: i } })
  }

  // -- Planning tasks
  const tasks1 = [
    ['Finalise catering tasting menu', 'চূড়ান্ত ক্যাটারিং টেস্টিং মেনু', 'CATERING', future(20), 'COMPLETED'],
    ['Book bridal makeup trial', 'ব্রাইডাল মেকআপ ট্রায়াল বুক করুন', 'ATTIRE', past(10), 'COMPLETED'],
    ['Confirm stage ramp accessibility', 'মঞ্চ র‌্যাম্প অ্যাক্সেসিবিলিটি নিশ্চিত করুন', 'VENUE', future(30), 'IN_PROGRESS'],
    ['Send invitations to international guests', 'আন্তর্জাতিক অতিথিদের আমন্ত্রণ পাঠান', 'GUESTS', past(25), 'COMPLETED'],
    ['Approve floral installation mockup', 'ফুলের ইনস্টলেশন মকআপ অনুমোদন', 'DECOR', future(35), 'PENDING'],
    ['Collect vendor final payments schedule', 'ভেন্ডর চূড়ান্ত পেমেন্ট সূচি সংগ্রহ', 'BUDGET', future(40), 'PENDING'],
    ['Wedding film shot-list review', 'বিবাহ ফিল্ম শট-লিস্ট পর্যালোচনা', 'MEDIA', future(42), 'PENDING'],
    ['Guest seating chart v2', 'অতিথি আসন বিন্যাস v২', 'GUESTS', future(44), 'IN_PROGRESS'],
  ] as const
  for (let i = 0; i < tasks1.length; i++) {
    const [title, titleBn, category, due, status] = tasks1[i]
    await db.planningTask.create({
      data: { eventId: ev1.id, title, titleBn, category, dueDate: due, status, order: i, assignee: i % 2 ? 'VOW & VISION' : 'Client' },
    })
  }
  const tasks3 = [
    ['Confirm live-stream vendor', 'লাইভ-স্ট্রিম ভেন্ডর নিশ্চিত করুন', 'MEDIA', future(40), 'IN_PROGRESS'],
    ['Draft award script & show-call', 'অ্যাওয়ার্ড স্ক্রিপ্ট ও শো-কল খসড়া', 'GENERAL', future(50), 'PENDING'],
    ['Brand audit of stage design', 'মঞ্চ ডিজাইনের ব্র্যান্ড অডিট', 'DECOR', future(55), 'PENDING'],
    ['Collect award recipients list', 'অ্যাওয়ার্ড প্রাপকদের তালিকা সংগ্রহ', 'GENERAL', future(45), 'COMPLETED'],
  ] as const
  for (let i = 0; i < tasks3.length; i++) {
    const [title, titleBn, category, due, status] = tasks3[i]
    await db.planningTask.create({
      data: { eventId: ev3.id, title, titleBn, category, dueDate: due, status, order: i, assignee: 'VOW & VISION' },
    })
  }
  const tasks4 = [
    ['Submit travel details for international guests', 'আন্তর্জাতিক অতিথিদের ভ্রমণ তথ্য জমা দিন', 'TRANSPORT', future(60), 'IN_PROGRESS'],
    ['Vegan dessert table tasting', 'ভেগান ডেজার্ট টেবিল টেস্টিং', 'CATERING', future(70), 'PENDING'],
    ['Beach ceremony legal paperwork', 'সৈকত অনুষ্ঠানের আইনি কাগজপত্র', 'GENERAL', future(65), 'PENDING'],
    ['Confirm weather backup pavilion', 'আবহাওয়া ব্যাকআপ প্যাভিলিয়ন নিশ্চিত করুন', 'VENUE', future(75), 'PENDING'],
    ['Sundowner menu approval', 'সানডাউনার মেনু অনুমোদন', 'CATERING', past(5), 'COMPLETED'],
  ] as const
  for (let i = 0; i < tasks4.length; i++) {
    const [title, titleBn, category, due, status] = tasks4[i]
    await db.planningTask.create({
      data: { eventId: ev4.id, title, titleBn, category, dueDate: due, status, order: i, assignee: 'VOW & VISION' },
    })
  }

  // -- Guests
  const guestSeed = [
    // [name, email, category, rsvp, table, dietary, plusOne, token]
    ['Siddique Mahmood', 'siddique.m@example.com', 'FAMILY', 'ATTENDING', 'A1', 'None', true, 'rsvp-demo-siddique'],
    ['Rahima Siddiqui', 'rahima.s@example.com', 'FAMILY', 'ATTENDING', 'A1', 'Diabetic-friendly', false, 'rsvp-demo-rahima'],
    ['Farhan Chowdhury', 'farhan.c@example.com', 'FAMILY', 'ATTENDING', 'A2', 'None', true, 'rsvp-demo-farhan-c'],
    ['Zoya Karim', 'zoya.k@example.com', 'FRIENDS', 'ATTENDING', 'B3', 'Vegan', false, 'rsvp-demo-zoya'],
    ['Imran Vohra', 'imran.v@example.com', 'FRIENDS', 'MAYBE', 'B3', 'None', false, 'rsvp-demo-imran'],
    ['Tasnim Ahmed', 'tasnim.a@example.com', 'FRIENDS', 'ATTENDING', 'B4', 'Gluten-free', true, 'rsvp-demo-tasnim'],
    ['Prof. Anisul Islam', 'anisul.i@example.com', 'VIP', 'ATTENDING', 'V1', 'None', false, 'rsvp-demo-anisul'],
    ['Dr. Sabrina Haque', 'sabrina.h@example.com', 'VIP', 'PENDING', 'V1', 'None', true, 'rsvp-demo-sabrina'],
    ['Rehan Malik', 'rehan.m@example.com', 'COLLEAGUE', 'DECLINED', '—', 'None', false, 'rsvp-demo-rehan'],
    ['Nadia Feroze', 'nadia.f@example.com', 'COLLEAGUE', 'ATTENDING', 'C2', 'Jain', false, 'rsvp-demo-nadia'],
    ['Omar Siddiqui', 'omar.s@example.com', 'FAMILY', 'PENDING', 'A2', 'None', false, 'rsvp-demo-omar'],
    ['Lubna Azad', 'lubna.a@example.com', 'FRIENDS', 'ATTENDING', 'B4', 'None', false, 'rsvp-demo-lubna'],
  ] as const
  for (let i = 0; i < guestSeed.length; i++) {
    const [name, email, category, rsvp, table, dietary, plusOne, token] = guestSeed[i]
    await db.guest.create({
      data: {
        eventId: ev1.id, name, email, phone: `+880 18${String(40 + i).padStart(2, '0')} ${String(100 + i).padStart(3, '0')} ${String(200 + i).padStart(3, '0')}`,
        category, rsvpStatus: rsvp, tableAssignment: table, dietaryPreference: dietary, plusOne,
        rsvpToken: token, respondedAt: rsvp === 'PENDING' ? null : past(20 - i),
      },
    })
  }
  // fewer guests for other events
  const miniGuests = [
    ['Kamrul Hasan', 'FRIENDS', 'ATTENDING'], ['Mitu Rahman', 'FRIENDS', 'ATTENDING'],
    ['Joyonto Das', 'COLLEAGUE', 'DECLINED'], ['Priya Saha', 'COLLEAGUE', 'ATTENDING'],
    ['Arif Mahmud', 'FAMILY', 'PENDING'],
  ] as const
  for (let i = 0; i < miniGuests.length; i++) {
    const [name, cat, rsvp] = miniGuests[i]
    await db.guest.create({
      data: { eventId: ev3.id, name, email: `${name.split(' ')[0].toLowerCase()}@example.com`, category: cat, rsvpStatus: rsvp, tableAssignment: `T${i + 1}` },
    })
  }
  const miniGuests2 = [
    ['Ravi Menon', 'FRIENDS', 'ATTENDING'], ['Anjali Nair', 'FRIENDS', 'ATTENDING'],
    ['David Chen', 'FRIENDS', 'PENDING'], ['Meera Pillai', 'FAMILY', 'ATTENDING'],
  ] as const
  for (let i = 0; i < miniGuests2.length; i++) {
    const [name, cat, rsvp] = miniGuests2[i]
    await db.guest.create({
      data: { eventId: ev4.id, name, email: `${name.split(' ')[0].toLowerCase()}@example.com`, category: cat, rsvpStatus: rsvp },
    })
  }

  // -- Vendor assignments
  await db.vendorAssignment.create({ data: { vendorId: vendors[0].id, eventId: ev1.id, role: 'Lead wedding photography', status: 'CONFIRMED', cost: 3200 } })
  await db.vendorAssignment.create({ data: { vendorId: vendors[1].id, eventId: ev1.id, role: 'Wedding film crew', status: 'CONFIRMED', cost: 2800 } })
  await db.vendorAssignment.create({ data: { vendorId: vendors[2].id, eventId: ev1.id, role: 'Banquet catering (380 pax)', status: 'CONFIRMED', cost: 11000 } })
  await db.vendorAssignment.create({ data: { vendorId: vendors[3].id, eventId: ev1.id, role: 'Stage florals & bridal bouquets', status: 'CONFIRMED', cost: 4600 } })
  await db.vendorAssignment.create({ data: { vendorId: vendors[4].id, eventId: ev1.id, role: 'Ballroom ceiling & stage design', status: 'CONFIRMED', cost: 5400 } })
  await db.vendorAssignment.create({ data: { vendorId: vendors[6].id, eventId: ev1.id, role: 'Sangeet night band', status: 'PENDING', cost: 2100 } })
  await db.vendorAssignment.create({ data: { vendorId: vendors[2].id, eventId: ev2.id, role: 'Engagement dinner (110 pax)', status: 'COMPLETED', cost: 3400 } })
  await db.vendorAssignment.create({ data: { vendorId: vendors[3].id, eventId: ev2.id, role: 'Jasmine conservatory styling', status: 'COMPLETED', cost: 1800 } })
  await db.vendorAssignment.create({ data: { vendorId: vendors[7].id, eventId: ev3.id, role: 'LED wall & broadcast audio', status: 'CONFIRMED', cost: 6800 } })
  await db.vendorAssignment.create({ data: { vendorId: vendors[2].id, eventId: ev3.id, role: 'Gala dinner (450 pax)', status: 'PENDING', cost: 12400 } })
  await db.vendorAssignment.create({ data: { vendorId: vendors[0].id, eventId: ev4.id, role: 'Destination photography (3 days)', status: 'CONFIRMED', cost: 5200 } })
  await db.vendorAssignment.create({ data: { vendorId: vendors[9].id, eventId: ev4.id, role: 'Sunset cruise production', status: 'PENDING', cost: 2400 } })

  // -- Budgets
  const budget1 = await db.budget.create({ data: { eventId: ev1.id, estimatedTotal: 52000 } })
  const b1items = [
    ['VENUE', 'Ivory Grand Ballroom hire (2 days)', 8500, 8500, 'PAID'],
    ['CATERING', 'Saffron & Sage banquet — 380 pax', 11000, 11000, 'PAID'],
    ['DECORATION', 'Maison Drapery stage & ceiling design', 5400, 5400, 'PAID'],
    ['PHOTOGRAPHY', 'Lumen & Co. photography + Frame48 film', 6000, 6000, 'BOOKED'],
    ['ENTERTAINMENT', 'The Beat Collective — sangeet band', 2100, null, 'ESTIMATED'],
    ['ATTIRE', 'Bridal makeup & styling (Glow by Nabila)', 1500, null, 'ESTIMATED'],
    ['TRANSPORT', 'Regal Rides — couple & family fleet', 900, null, 'ESTIMATED'],
    ['OTHER', 'Contingency reserve (5%)', 2000, null, 'ESTIMATED'],
  ] as const
  for (const [category, description, est, actual, status] of b1items) {
    await db.budgetItem.create({ data: { budgetId: budget1.id, category, description, estimatedAmount: est, actualAmount: actual, status } })
  }
  await db.payment.create({ data: { budgetId: budget1.id, amount: 8500, method: 'BANK_TRANSFER', reference: 'VVD-2025-1001', note: 'Venue booking advance', paidAt: past(30) } })
  await db.payment.create({ data: { budgetId: budget1.id, amount: 6000, method: 'CARD', reference: 'VVD-2025-1002', note: 'Catering deposit 40%', paidAt: past(18) } })
  await db.payment.create({ data: { budgetId: budget1.id, amount: 5400, method: 'BANK_TRANSFER', reference: 'VVD-2025-1003', note: 'Decoration milestone 1', paidAt: past(9) } })

  const budget3 = await db.budget.create({ data: { eventId: ev3.id, estimatedTotal: 34000 } })
  const b3items = [
    ['VENUE', 'Ivory Grand Ballroom — gala evening', 6500, null, 'ESTIMATED'],
    ['CATERING', 'Gala banquet — 450 pax', 12400, null, 'ESTIMATED'],
    ['PHOTOGRAPHY', 'Broadcast crew & highlight reel', 3800, null, 'ESTIMATED'],
    ['ENTERTAINMENT', 'Live orchestra for dinner service', 3000, null, 'ESTIMATED'],
    ['OTHER', 'Live-stream + contingency', 4300, null, 'ESTIMATED'],
  ] as const
  for (const [category, description, est, actual, status] of b3items) {
    await db.budgetItem.create({ data: { budgetId: budget3.id, category, description, estimatedAmount: est, actualAmount: actual, status } })
  }
  await db.payment.create({ data: { budgetId: budget3.id, amount: 5000, method: 'CHECK', reference: 'FG-ADV-2201', note: 'Corporate advance 20%', paidAt: past(6) } })

  const budget4 = await db.budget.create({ data: { eventId: ev4.id, estimatedTotal: 68000 } })
  const b4items = [
    ['VENUE', 'Azure Shores — resort takeover (3 days)', 21000, null, 'ESTIMATED'],
    ['CATERING', 'Destination catering & beach banquet', 14500, null, 'ESTIMATED'],
    ['PHOTOGRAPHY', 'Traveling photo + film team', 6800, null, 'ESTIMATED'],
    ['ENTERTAINMENT', 'Bonfire night & cruise production', 5200, null, 'ESTIMATED'],
    ['TRANSPORT', 'Guest transfers & ferry logistics', 3600, null, 'ESTIMATED'],
    ['OTHER', 'Contingency & permits', 4900, null, 'ESTIMATED'],
  ] as const
  for (const [category, description, est, actual, status] of b4items) {
    await db.budgetItem.create({ data: { budgetId: budget4.id, category, description, estimatedAmount: est, actualAmount: actual, status } })
  }

  // -- Documents
  const docText = (title: string, lines: string[]) =>
    'data:text/plain;base64,' + Buffer.from(`${title}\n${'='.repeat(title.length)}\n\n${lines.join('\n')}\n\nVOW & VISION — demonstration document.`).toString('base64')
  await db.eventDocument.create({
    data: {
      eventId: ev1.id, name: 'Wedding Production Contract (signed)', type: 'CONTRACT', isPrivate: true,
      url: docText('Wedding Production Contract', ['Client: Amara Siddiqui & Rahim Vohra', 'Package: Signature Wedding', 'Event date: ' + isoDate(future(56)), 'Status: SIGNED — both parties', 'This is a demonstration document.']),
    },
  })
  await db.eventDocument.create({
    data: {
      eventId: ev1.id, name: 'Creative Proposal v3 (approved)', type: 'PROPOSAL', isPrivate: true,
      url: docText('Creative Proposal v3', ['Theme: Ivory & Champagne Evening', 'Key visuals: jasmine arch, chandelier canopy', 'Approved by client on ' + isoDate(past(14))]),
    },
  })
  await db.eventDocument.create({
    data: {
      eventId: ev1.id, name: 'Payment Schedule', type: 'INVOICE', isPrivate: true,
      url: docText('Payment Schedule', ['Milestone 1 — Venue advance: $8,500 (PAID)', 'Milestone 2 — Catering deposit: $6,000 (PAID)', 'Milestone 3 — Decoration: $5,400 (PAID)', 'Milestone 4 — Final balance: due 14 days before event']),
    },
  })
  await db.eventDocument.create({
    data: {
      eventId: ev3.id, name: 'Gala Show-Flow Draft', type: 'SCHEDULE', isPrivate: true,
      url: docText('Gala Show-Flow Draft', ['18:00 — Doors & registration', '18:45 — Chairman address', '19:15 — Awards (12 categories)', '20:30 — Dinner service', '22:00 — Close']),
    },
  })

  // -- Quotations
  await db.quotation.create({
    data: {
      title: 'Quotation — Signature Wedding (Amara & Rahim)', bookingId: null, eventId: ev1.id,
      lineItems: J([
        { description: 'Signature Wedding collection', amount: 24000 },
        { description: 'Additional dance-floor rigging', amount: 1400 },
        { description: 'Extended bar service', amount: 750 },
        { description: 'Destination-day bridal fleet', amount: 600 },
      ]),
      totalAmount: 26750, validUntil: future(45), status: 'ACCEPTED',
    },
  })
  await db.quotation.create({
    data: {
      title: 'Quotation — Annual Excellence Gala (Farhan Group)', eventId: ev3.id,
      lineItems: J([
        { description: 'Corporate Gala collection', amount: 16000 },
        { description: 'Live-streaming to 2 offices', amount: 1200 },
        { description: 'Custom award sculptures (12)', amount: 600 },
        { description: 'Extended orchestra set', amount: 900 },
      ]),
      totalAmount: 18700, validUntil: future(30), status: 'SENT',
    },
  })

  // -- Bookings (inquiries pipeline)
  const booking1 = await db.booking.create({
    data: {
      fullName: 'Sharmin Akter', phone: '+880 1855 555 001', email: 'sharmin.a@example.com',
      eventType: 'WEDDING', preferredDate: future(150), venuePreference: 'The Royal Durbar Palace',
      guestCount: 300, estimatedBudget: '20000 – 30000', packageId: packages[2].id,
      eventLocation: 'Narayanganj', specialRequirements: 'Traditional Muslim wedding with separate family sections.',
      status: 'PENDING',
    },
  })
  const booking2 = await db.booking.create({
    data: {
      fullName: 'Vivel Rahman (Meridian Tech)', phone: '+880 1855 555 002', email: 'vivel@meridian.example',
      eventType: 'CORPORATE', preferredDate: future(110), venuePreference: 'Skyline Terrace Loft',
      guestCount: 120, estimatedBudget: '10000 – 15000', packageId: packages[4].id,
      eventLocation: 'Dhaka', specialRequirements: 'Product launch with demo stations.',
      status: 'REVIEWING', adminNotes: 'Called — wants revised proposal with demo-zone layout.',
    },
  })
  const booking3 = await db.booking.create({
    data: {
      fullName: 'Deepa & Karthik Iyer', phone: '+880 1855 555 003', email: 'deepa.iyer@example.com',
      eventType: 'ENGAGEMENT', preferredDate: future(75), venuePreference: 'The Glass Conservatory',
      guestCount: 80, estimatedBudget: '5000 – 8000', packageId: packages[5].id,
      eventLocation: 'Dhaka', status: 'APPROVED', adminNotes: 'Approved pending contract signature.',
    },
  })
  await db.booking.create({
    data: {
      fullName: 'Mahin Chowdhury', phone: '+880 1855 555 004', email: 'mahin.c@example.com',
      eventType: 'BIRTHDAY', preferredDate: future(40), venuePreference: 'Rosewood Garden Estate',
      guestCount: 150, estimatedBudget: '8000 – 12000', eventLocation: 'Savar',
      specialRequirements: 'Golden-thirtieth with carnival games.',
      status: 'CANCEL_REQUESTED', adminNotes: 'Client asked to move to next quarter — resolving.',
    },
  })

  // -- Consultations
  await db.consultation.create({
    data: { name: 'Sharmin Akter', email: 'sharmin.a@example.com', phone: '+880 1855 555 001', eventType: 'WEDDING', preferredDate: future(3), preferredTime: '11:00 AM', message: 'Wants to discuss Royal Wedding package at Durbar Palace.', status: 'PENDING' },
  })
  await db.consultation.create({
    data: { name: 'Vivel Rahman', email: 'vivel@meridian.example', phone: '+880 1855 555 002', eventType: 'CORPORATE', preferredDate: future(5), preferredTime: '4:00 PM', message: 'Product launch walkthrough.', status: 'SCHEDULED', adminNotes: 'Video call link sent.' },
  })
  await db.consultation.create({
    data: { name: 'Deepa Iyer', email: 'deepa.iyer@example.com', phone: '+880 1855 555 003', eventType: 'ENGAGEMENT', preferredDate: past(7), preferredTime: '12:00 PM', message: 'Conservatory walkthrough completed.', status: 'COMPLETED' },
  })

  // ============ CMS CONTENT ============
  // Testimonials
  const testis = [
    ['Amara Siddiqui', 'The Grand Wedding', 'WEDDING', 'Dhaka', 'They did not plan our wedding — they understood it. Every corner of the ballroom felt like our own story told back to us in flowers and light.', 'তারা আমাদের বিবাহ পরিকল্পনা করেনি — তারা এটি বুঝেছিল। বলরুমের প্রতিটি কোণ আমাদের নিজের গল্পের মতো ছিল।', 5, 'bride'],
    ['Vivel Rahman', 'Meridian Product Launch', 'CORPORATE', 'Dhaka', 'Flawless. Our board measured the launch\u2019s success by the production quality, and VOW & VISION set a new internal benchmark.', 'নিখুঁত। আমাদের বোর্ড লঞ্চের সাফল্য প্রযোজনার মান দিয়ে মেপেছে, এবং ভাও অ্যান্ড ভিশন একটি নতুন অভ্যন্তরীণ মান নির্ধারণ করেছে।', 5, 'corporategala'],
    ['Nusrat Jahan', 'Azure Shores Wedding', 'DESTINATION', 'Cox\u2019s Bazar', 'Sixty guests flew in from five countries and not one of them lifted a finger. The beach ceremony at sunset still makes me cry.', 'পাঁচটি দেশ থেকে ষাট অতিথি এসেছিলেন এবং কেউ আঙুল তোলেনি। সূর্যাস্তে সৈকতের অনুষ্ঠান এখনো আমাকে কাঁদায়।', 5, 'beach'],
    ['Sharmin Akter', 'Consultation', 'WEDDING', 'Narayanganj', 'From the first consultation call, I knew my wedding was in the hands of people who listen. Everything after simply confirmed it.', 'প্রথম পরামর্শ কল থেকেই আমি জানতাম আমার বিবাহ শোনা মানুষের হাতে। এরপরের সবকিছু তা নিশ্চিত করেছে।', 5, 'tablesetting'],
    ['Aarav Mehta', 'Golden Thirty', 'BIRTHDAY', 'Savar', 'My thirtieth was a golden carnival I did not have to think about once. Guests still talk about the cake and the surprise reel.', 'আমার ত্রিশতম জন্মদিন একটি স্বর্ণ কার্নিভাল ছিল যা নিয়ে আমাকে একবারও ভাবতে হয়নি। অতিথিরা এখনো কেক ও সারপ্রাইজ রিল নিয়ে কথা বলে।', 5, 'birthday'],
    ['Deepa Iyer', 'Engagement Soirée', 'ENGAGEMENT', 'Dhaka', 'The conservatory under the stars felt suspended outside time. Small guest list, enormous heart.', 'তারার নিচে কনজারভেটরি সময়ের বাইরে ঝুলে ছিল। ছোট অতিথি তালিকা, বিশাল হৃদয়।', 5, 'engagement'],
  ] as const
  for (let i = 0; i < testis.length; i++) {
    const [name, ev, type, locn, quote, quoteBn, rating, imgKey] = testis[i]
    await db.testimonial.create({
      data: { clientName: name, eventTitle: ev, eventType: type, location: locn, quote, quoteBn, rating, avatar: img(imgKey, 2), order: i },
    })
  }

  // Journal posts
  const posts = [
    ['How to Choose Between a Ballroom and a Garden Wedding', 'বলরুম না গার্ডেন বিবাহ — কীভাবে বাছবেন', 'ballroom-vs-garden-wedding', 'PLANNING',
      'The two great stages of South Asian weddings demand different choreographies. Here is the honest comparison our planners walk every family through.',
      'দক্ষিণ এশিয়ার বিবাহের দুটি বৃহৎ মঞ্চের জন্য আলাদা পরিচালনা প্রয়োজন। এখানে আমাদের পরিকল্পনাকারীদের সৎ তুলনা রইল।',
      `Every family asks us the same question in the first consultation: ballroom or garden?\n\nThe honest answer is that neither is better — they are different theatres.\n\n**Choose a ballroom when:**\n- Your guest list exceeds 350\n- The date falls in monsoon season\n- You want ceiling installations and chandelier canopies\n- Elders need climate certainty\n\n**Choose a garden when:**\n- You dream of twilight and fairy lights\n- Your photography leans editorial and natural\n- You want lounges, lawns and movement\n- Weather (and a pavilion backup) cooperates\n\nOur rule of thumb: the venue is a costume for your story. Try both on with your planner before deciding.`],
    ['The Art of the Holud Night: Tradition Meets Production', 'হলুদ রাতের শিল্প: ঐতিহ্য ও প্রযোজনা', 'art-of-holud-night', 'STORIES',
      'How we stage the most colourful evening of a wedding week without letting production drown the tradition.',
      'কীভাবে আমরা বিবাহ সপ্তাহের সবচেয়ে রঙিন সন্ধ্যা মঞ্চস্থ করি যাতে প্রযোজনা ঐতিহ্যকে ডুবিয়ে না দেয়।',
      `The holud night is the emotional overture of a wedding week.\n\nOur design philosophy: tradition leads, production supports.\n\n- **Colour story:** We build palettes from the family's own history — a grandmother's saree, the groom's favourite marigold.\n- **Ritual timing:** Pithi rituals are scheduled before performances so elders never wait.\n- **Guest comfort:** Shaded seating, hydration stations and a quiet room for the couple's grandparents.\n\nThe best holud nights feel invented by the family itself — that is our success metric.`],
    ['Destination Weddings in Bangladesh: An Honest Field Guide', 'বাংলাদেশে ডেস্টিনেশন বিবাহ: একটি সৎ গাইড', 'destination-weddings-bangladesh-guide', 'DESTINATION',
      'Beaches, palaces, tea hills — what actually works for a travelling wedding in Bangladesh, and what our production team insists you know first.',
      'সৈকত, প্রাসাদ, চা পাহাড় — বাংলাদেশে ভ্রমণকারী বিবাহের জন্য কী সত্যিই কাজ করে, এবং আমাদের প্রোডাকশন টিম কী জানতে চায়।',
      `Bangladesh is a secret weapon for destination weddings.\n\n**What works beautifully:**\n- Cox's Bazar for sunset beach ceremonies (Oct–Mar)\n- Sonargaon palaces for heritage weekends\n- Sylhet tea hills for intimate 60-guest celebrations\n\n**What to plan for:**\n- Ferry and charter logistics need 90-day lead time\n- Monsoon months (Jun–Sep) require indoor twins for every outdoor moment\n- International guests need visa invitation letters — our legal desk issues these in 48 hours\n\nWith the right production partner, the logistics disappear and only the beauty remains.`],
    ['2025 Wedding Trends We Actually Recommend', '২০২৫ সালের বিবাহ প্রবণতা যা আমরা সত্যিই সুপারিশ করি', 'wedding-trends-2025', 'TRENDS',
      'Editorial separates, living walls, whispered vows — separating the trends worth your budget from the ones worth skipping.',
      'সম্পাদকীয় পোশাক, লিভিং ওয়াল, ফিসফিসানি প্রতিজ্ঞা — বাজেট দেওয়ার মতো প্রবণতা থেকে বাদ দেওয়ার মতো প্রবণতা আলাদা করা।',
      `Trends arrive loudly; taste quietly decides.\n\n**Worth your budget:**\n- Editorial separates for brides — two looks, one story\n- Living walls and potted gardens (they donate to cities afterwards)\n- Whispered-vow filming with contact mics\n- Chef's-table tasting menus for the family wing\n\n**Worth skipping:**\n- Trends that age your photographs\n- Anything your grandmother would find bewildering without explanation\n\nThe test: will it still move you in 2045?`],
    ['Inside a Royal Wedding Weekend at Durbar Palace', 'দুর্বার প্যালেসে রয়্যাল বিবাহ উইকেন্ড', 'inside-royal-wedding-weekend', 'STORIES',
      'Three days, one 1904 palace, 600 guests and a fireworks finale — a production diary from our favourite heritage venue.',
      'তিন দিন, এক ১৯০৪ প্রাসাদ, ৬০০ অতিথি ও ফায়ারওয়ার্কস সমাপ্তি — আমাদের প্রিয় ঐতিহ্যবাহী ভেন্যু থেকে একটি প্রযোজনা ডায়েরি।',
      `5:00 AM — the palace courtyards wake with the sound of marigold garlands being strung.\n\nOur royal weekends run on a military-grade schedule wearing silk gloves:\n\n- **Day 0:** Rigging audit, 400 candles tested, fresco lighting calibrated\n- **Day 1:** Holud in the marble courtyard, folk ensemble from Sonargaon\n- **Day 2:** Nikah under the jali screens, durbar reception for 600\n- **Day 3:** Farewell brunch, elephant-gate exit, fireworks at 21:00\n\nThe palace teaches humility. We simply add light.`],
  ] as const
  for (let i = 0; i < posts.length; i++) {
    const [title, titleBn, slug, category, excerpt, excerptBn, content] = posts[i]
    await db.blogPost.create({
      data: {
        title, titleBn, slug, category, excerpt, excerptBn, content,
        coverImage: img(['ballroom', 'reception', 'beach', 'floral', 'palace'][i], 2),
        readTime: 4 + i, publishedAt: past(10 * (i + 1)),
      },
    })
  }

  // Gallery
  const gal: [string, string, string, string][] = [
    ['Chandelier Canopy Reveal', 'WEDDING', 'reception', 'The Ivory Grand Ballroom'],
    ['Vows at First Light', 'DESTINATION', 'beach', 'Azure Shores Retreat'],
    ['Marigold Mountain', 'WEDDING', 'floral', 'Holud night production'],
    ['The Long Table', 'PRIVATE', 'tablesetting', 'Chef\u2019s-table anniversary'],
    ['First Dance, Last Light', 'WEDDING', 'dancefloor', 'Rosewood Garden Estate'],
    ['Boardroom to Ballroom', 'CORPORATE', 'corporategala', 'Annual Excellence Gala'],
    ['Thirty & Golden', 'BIRTHDAY', 'birthday', 'Aarav\u2019s golden carnival'],
    ['The Ring Moment', 'ENGAGEMENT', 'engagement', 'Glass Conservatory'],
    ['Velvet & Gild', 'WEDDING', 'banquethall', 'Royal Durbar reception'],
    ['The Bride, Unposed', 'WEDDING', 'bride', 'Editorial portrait session'],
    ['The Groom\u2019s Hour', 'WEDDING', 'groom', 'Morning preparations'],
    ['A Thousand Candles', 'PRIVATE', 'lighting', 'Courtyard dinner, Sonargaon'],
    ['Behind the Lens', 'CORPORATE', 'photography', 'Our documentation crew'],
    ['Skyline Toast', 'CORPORATE', 'rooftop', 'Skyline Terrace Loft'],
    ['The Toast', 'WEDDING', 'champagne', 'Champagne tower reveal'],
    ['Palace of Memories', 'DESTINATION', 'palace', 'Royal Durbar Palace'],
  ] as const
  for (let i = 0; i < gal.length; i++) {
    const [title, category, imgKey, caption] = gal[i]
    await db.galleryItem.create({
      data: { title, titleBn: title, category, imageUrl: img(imgKey, i % 3), caption, order: i },
    })
  }

  // Team
  const team = [
    ['Zaria Chowdhury', 'জারিয়া চৌধুরী', 'Founder & Creative Director', 'প্রতিষ্ঠাতা ও সৃজনশীল পরিচালক', 'Two decades, fourteen countries, one obsession: celebrations that feel inevitable.', 'team3'],
    ['Ayesha Rahman', 'আয়েশা রহমান', 'Head of Weddings', 'বিবাহ প্রধান', 'The calm centre of every wedding week. Brides call her the human schedule.', 'team1'],
    ['Tanvir Hasan', 'তানভীর হাসান', 'Director of Productions', 'প্রোডাকশন পরিচালক', 'Ex-broadcast producer. Runs ballrooms like live television — nothing slips.', 'team4'],
    ['Maya Iqbal', 'মায়া ইকবাল', 'Lead Floral Designer', 'প্রধান ফুল ডিজাইনার', 'Builds gardens where gardens cannot grow. Her arches have ended many proposals.', 'team5'],
    ['Rafiq Ahmed', 'রফিক আহমেদ', 'Chief Photographer', 'প্রধান ফটোগ্রাফার', 'Shoots weddings like editorials and editorials like memories.', 'team2'],
    ['Chef Dipu Rani', 'শেফ দিপু রানী', 'Culinary Director', 'কালিনারি পরিচালক', 'Heritage recipes, French precision. Her kosha mangsho ends negotiations.', 'team6'],
  ] as const
  for (let i = 0; i < team.length; i++) {
    const [name, nameBn, role, roleBn, bio, imgKey] = team[i]
    await db.teamMember.create({
      data: { name, nameBn, role, roleBn, bio, photo: img(imgKey, 0), order: i, email: `${name.split(' ')[0].toLowerCase()}@vowandvision.com` },
    })
  }

  // Media assets registry (from search results, for Media Library demo)
  let mediaCount = 0
  for (const [key, urls] of Object.entries(media)) {
    for (let i = 0; i < urls.length && i < 3; i++) {
      await db.mediaAsset.create({
        data: { name: `${key}-${i + 1}`, url: urls[i], source: 'URL', folder: key },
      })
      mediaCount++
    }
  }
  console.log(`✓ media assets (${mediaCount})`)

  // Website settings
  const settings: Record<string, unknown> = {
    hero: {
      headlineEn1: 'Every Moment,', headlineEn2: 'Beautifully Planned.',
      headlineBn1: 'প্রতিটি মুহূর্ত,', headlineBn2: 'সুন্দরভাবে পরিকল্পিত।',
      subEn: 'VOW & VISION crafts weddings, destination celebrations and corporate soirées of extraordinary grace — from the first sketch to the final toast.',
      subBn: 'ভাও অ্যান্ড ভিশন প্রথম স্কেচ থেকে শেষ টোস্ট পর্যন্ত অসাধারণ রুচিশীল আয়োজন রচনা করে।',
      images: imgs('hero', 3),
    },
    about: {
      leadEn: 'Founded in Dhaka in 2012, VOW & VISION has grown from a two-person studio into one of South Asia\u2019s most trusted luxury event houses — with celebrations staged across 14 countries.',
      leadBn: '২০১২ সালে ঢাকায় প্রতিষ্ঠিত, ভাও অ্যান্ড ভিশন দক্ষিণ এশিয়ার সবচেয়ে বিশ্বস্ত লাক্সারি ইভেন্ট হাউসগুলির একটিতে পরিণত হয়েছে — ১৪টি দেশে আয়োজন পরিচালিত।',
      stats: { events: 480, destinations: 14, years: 13 },
      images: imgs('planningwork', 2),
    },
    social: { instagram: 'https://instagram.com/vowandvision', facebook: 'https://facebook.com/vowandvision', youtube: 'https://youtube.com/@vowandvision', linkedin: 'https://linkedin.com/company/vowandvision' },
    seo: { titleSuffix: ' | VOW & VISION', ogImage: img('hero', 0) },
    contact: { mapEmbedUrl: '' },
    theme: { accent: '#C6A15B', footerNote: 'Demonstration platform for 7one Studio. Prices are indicative and not confirmed quotations.' },
  }
  for (const [key, value] of Object.entries(settings)) {
    await db.websiteSettings.create({ data: { key, value: J(value) } })
  }

  // Notifications
  await db.notification.create({ data: { target: 'ADMIN', title: 'New inquiry pending review', message: 'Sharmin Akter requested the Royal Wedding package for a palace venue.', kind: 'INFO' } })
  await db.notification.create({ data: { target: 'ADMIN', title: 'Cancellation requested', message: 'Mahin Chowdhury requested cancellation of a birthday booking.', kind: 'WARNING' } })
  await db.notification.create({ data: { target: 'CLIENT', clientId: amara.id, eventId: ev1.id, title: 'Floral mockup ready for review', message: 'The stage floral installation mockup is ready in your workspace documents.', kind: 'INFO' } })
  await db.notification.create({ data: { target: 'CLIENT', clientId: farhan.id, eventId: ev3.id, title: 'Show-flow draft uploaded', message: 'Gala show-flow draft v1 has been added to your documents.', kind: 'SUCCESS' } })

  // Activity logs
  await db.activityLog.create({ data: { actor: 'system', action: 'seed.completed', details: J({ note: 'Initial demo seed' }) } })
  await db.activityLog.create({ data: { actor: admin.email, action: 'quotation.sent', entity: 'Quotation', details: J({ title: 'Annual Excellence Gala' }) } })

  console.log('Seed complete ✓')
  console.log('  Admin:    admin@vowandvision.com / Admin@Vow2025')
  console.log('  Planner:  ayesha@vowandvision.com / Planner@2025')
  console.log('  Client:   VV-AMARA-2025 · VV-FARHAN-2025 · VV-NUSRAT-2025')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
