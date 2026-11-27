// ============================================================
// VOW & VISION — Bilingual dictionary (English / বাংলা)
// ============================================================

export type Lang = 'en' | 'bn'

const dict = {
  // --- Navigation ---
  'nav.home': { en: 'Home', bn: 'হোম' },
  'nav.about': { en: 'About Us', bn: 'আমাদের সম্পর্কে' },
  'nav.story': { en: 'Our Story', bn: 'আমাদের গল্প' },
  'nav.services': { en: 'Experiences', bn: 'অভিজ্ঞতা' },
  'nav.packages': { en: 'Packages', bn: 'প্যাকেজ' },
  'nav.portfolio': { en: 'Portfolio', bn: 'পোর্টফোলিও' },
  'nav.venues': { en: 'Venues', bn: 'ভেন্যু' },
  'nav.vendors': { en: 'Partners', bn: 'পার্টনার' },
  'nav.team': { en: 'Our Team', bn: 'আমাদের টিম' },
  'nav.gallery': { en: 'Gallery', bn: 'গ্যালারি' },
  'nav.journal': { en: 'Journal', bn: 'জার্নাল' },
  'nav.testimonials': { en: 'Testimonials', bn: 'প্রশংসাপত্র' },
  'nav.contact': { en: 'Contact', bn: 'যোগাযোগ' },
  'nav.faq': { en: 'FAQ', bn: 'সাধারণ প্রশ্ন' },
  'nav.consultation': { en: 'Consultation', bn: 'পরামর্শ' },
  'nav.workspace': { en: 'Client Login', bn: 'ক্লায়েন্ট লগইন' },
  'nav.admin': { en: 'Admin', bn: 'অ্যাডমিন' },
  'nav.privacy': { en: 'Privacy Policy', bn: 'গোপনীয়তা নীতি' },
  'nav.terms': { en: 'Terms & Conditions', bn: 'শর্তাবলী' },
  'nav.menu': { en: 'Menu', bn: 'মেনু' },
  'nav.company': { en: 'Company', bn: 'প্রতিষ্ঠান' },

  // --- Common ---
  'common.viewAll': { en: 'View All', bn: 'সব দেখুন' },
  'common.viewDetails': { en: 'View Details', bn: 'বিস্তারিত দেখুন' },
  'common.explore': { en: 'Explore', bn: 'ঘুরে দেখুন' },
  'common.discover': { en: 'Discover', bn: 'আবিষ্কার করুন' },
  'common.learnMore': { en: 'Learn More', bn: 'আরও জানুন' },
  'common.enquireNow': { en: 'Enquire Now', bn: 'এখনই জানান' },
  'common.bookNow': { en: 'Begin Your Journey', bn: 'আপনার যাত্রা শুরু করুন' },
  'common.from': { en: 'From', bn: 'শুরু' },
  'common.perPerson': { en: 'per person', bn: 'জনপ্রতি' },
  'common.startingAt': { en: 'Starting from', bn: 'শুরু মাত্র' },
  'common.customQuote': { en: 'Custom Quote', bn: 'কাস্টম মূল্য' },
  'common.guests': { en: 'Guests', bn: 'অতিথি' },
  'common.capacity': { en: 'Capacity', bn: 'ধারণক্ষমতা' },
  'common.duration': { en: 'Duration', bn: 'সময়কাল' },
  'common.location': { en: 'Location', bn: 'অবস্থান' },
  'common.date': { en: 'Date', bn: 'তারিখ' },
  'common.status': { en: 'Status', bn: 'অবস্থা' },
  'common.category': { en: 'Category', bn: 'বিভাগ' },
  'common.price': { en: 'Price', bn: 'মূল্য' },
  'common.readMore': { en: 'Read More', bn: 'আরও পড়ুন' },
  'common.min': { en: 'min', bn: 'মিনিট' },
  'common.readTime': { en: 'min read', bn: 'মিনিট পড়া' },
  'common.loading': { en: 'Loading…', bn: 'লোড হচ্ছে…' },
  'common.error': { en: 'Something went wrong. Please try again.', bn: 'কিছু ভুল হয়েছে। আবার চেষ্টা করুন।' },
  'common.backHome': { en: 'Back to Home', bn: 'হোমে ফিরুন' },
  'common.share': { en: 'Share', bn: 'শেয়ার' },
  'common.close': { en: 'Close', bn: 'বন্ধ' },
  'common.save': { en: 'Save', bn: 'সংরকণ' },
  'common.cancel': { en: 'Cancel', bn: 'বাতিল' },
  'common.confirm': { en: 'Confirm', bn: 'নিশ্চিত করুন' },
  'common.search': { en: 'Search', bn: 'খুঁজুন' },
  'common.filter': { en: 'Filter', bn: 'ফিল্টার' },
  'common.all': { en: 'All', bn: 'সব' },
  'common.name': { en: 'Name', bn: 'নাম' },
  'common.email': { en: 'Email', bn: 'ইমেইল' },
  'common.phone': { en: 'Phone', bn: 'ফোন' },
  'common.message': { en: 'Message', bn: 'বার্তা' },
  'common.optional': { en: 'optional', bn: 'ঐচ্ছিক' },
  'common.selectPlaceholder': { en: 'Select…', bn: 'নির্বাচন করুন…' },
  'common.featured': { en: 'Featured', bn: 'বিশেষভাবে উপস্থাপিত' },
  'common.amenities': { en: 'Amenities', bn: 'সুবিধাদি' },
  'common.included': { en: 'What is Included', bn: 'যা অন্তর্ভুক্ত' },
  'common.addOns': { en: 'Optional Add-Ons', bn: 'ঐচ্ছিক সংযোজন' },
  'common.itinerary': { en: 'Itinerary', bn: 'ভ্রমণসূচি' },
  'common.upcoming': { en: 'Upcoming', bn: 'আসন্ন' },
  'common.completed': { en: 'Completed', bn: 'সম্পন্ন' },

  // --- Hero / Home ---
  'home.heroBadge': { en: 'Luxury Wedding & Event House', bn: 'লাক্সারি বিবাহ ও ইভেন্ট হাউস' },
  'home.heroTitle1': { en: 'Every Moment,', bn: 'প্রতিটি মুহূর্ত,' },
  'home.heroTitle2': { en: 'Beautifully Planned.', bn: 'সুন্দরভাবে পরিকল্পিত।' },
  'home.heroSub': {
    en: 'VOW & VISION crafts weddings, destination celebrations and corporate soirées of extraordinary grace — from the first sketch to the final toast.',
    bn: 'ভাও অ্যান্ড ভিশন প্রথম স্কেচ থেকে শেষ টোস্ট পর্যন্ত অসাধারণ রুচিশীল বিবাহ, ডেস্টিনেশন উদযাপন ও কর্পোরেট আয়োজন পরিকল্পনা করে।',
  },
  'home.ctaPrimary': { en: 'Request a Consultation', bn: 'পরামর্শের অনুরোধ' },
  'home.ctaSecondary': { en: 'Explore Our World', bn: 'আমাদের জগৎ দেখুন' },
  'home.scroll': { en: 'Scroll to discover', bn: 'ঘুরে দেখতে স্ক্রল করুন' },

  'home.philoKicker': { en: 'Our Philosophy', bn: 'আমাদের দর্শন' },
  'home.philoTitle': { en: 'Quiet Luxury, Remembered Forever', bn: 'শান্ত বিলাসিতা, চিরকালের জন্য স্মরণীয়' },
  'home.philoBody': {
    en: 'We believe true luxury is invisible — it lives in the unhurried guest arrival, the scent of tuberose at dusk, the pause before the first dance. Our atelier of planners, florists, chefs and storytellers designs celebrations that feel effortless, intimate and utterly yours.',
    bn: 'আমরা বিশ্বাস করি প্রকৃত বিলাসিতা অদৃশ্য — এটি অতিথির শান্ত আগমনে, সন্ধ্যায় বেলির সুবাসে, প্রথম নৃত্যের আগের বিরতিতে বাস করে। আমাদের পরিকল্পনাকারী, ফুলবিশারদ, শেফ ও গল্পকারদের আটেলিয়ে এমন আয়োজন রচনা করে যা প্রাকৃতিক, অন্তরঙ্গ ও সম্পূর্ণ আপনার।',
  },
  'home.philoStat1': { en: 'Celebrations Crafted', bn: 'সম্পাদিত আয়োজন' },
  'home.philoStat2': { en: 'Destinations Reached', bn: 'পৌঁছানো ডেস্টিনেশন' },
  'home.philoStat3': { en: 'Years of Artistry', bn: 'বছরের শিল্পকলা' },

  'home.expKicker': { en: 'What We Curate', bn: 'আমরা যা রচনা করি' },
  'home.expTitle': { en: 'Wedding Planning Experiences', bn: 'বিবাহ পরিকল্পনার অভিজ্ঞতা' },
  'home.destKicker': { en: 'Beyond Borders', bn: 'সীমানার বাইরে' },
  'home.destTitle': { en: 'Destination Weddings', bn: 'ডেস্টিনেশন বিবাহ' },
  'home.destBody': {
    en: 'From the turquoise shores of the Maldives to the palaces of Rajasthan, our destination studio choreographs multi-day wedding journeys for families who travel together and celebrate deeply.',
    bn: 'মালদ্বীপের নীল সৈকত থেকে রাজস্থানের প্রাসাদ পর্যন্ত, আমাদের ডেস্টিনেশন স্টুডিও এমন পরিবারদের জন্য বহুদিনের বিবাহ যাত্রা পরিকল্পনা করে যারা একসাথে ভ্রমণ করে এবং গভীরভাবে উদযাপন করে।',
  },
  'home.corpKicker': { en: 'Corporate Grace', bn: 'কর্পোরেট ভাবগাম্ভীর্য' },
  'home.corpTitle': { en: 'Corporate Events & Galas', bn: 'কর্পোরেট ইভেন্ট ও গালা' },
  'home.corpBody': {
    en: 'Conferences, product launches, award nights and leadership retreats — produced with cinematic precision, discreet security and flawless hospitality.',
    bn: 'সম্মেলন, পণ্য উন্মোচন, পুরস্কার রাত্রি ও নেতৃত্ব রিট্রিট — চলচ্চিত্রের মতো নির্মাণ, বিচক্ষণ নিরাপত্তা ও নিখুঁত আতিথেয়তাসহ।',
  },
  'home.featKicker': { en: 'Recent Highlights', bn: 'সাম্প্রতিক উল্লেখযোগ্য আয়োজন' },
  'home.featTitle': { en: 'Featured Celebrations', bn: 'উল্লেখযোগ্য আয়োজনসমূহ' },
  'home.featBody': {
    en: 'A curated glimpse into the celebrations we have had the honour to design — each one private, personal, unforgettable.',
    bn: 'আমাদের সম্মানজনক আয়োজনগুলির একটি নির্বাচিত দৃশ্য — প্রতিটি ব্যক্তিগত, অন্তরঙ্গ, অবিস্মরণীয়।',
  },

  'home.pkgKicker': { en: 'Signature Collections', bn: 'সিগনেচার সংগ্রহ' },
  'home.pkgTitle': { en: 'Signature Packages', bn: 'সিগনেচার প্যাকেজসমূহ' },
  'home.pkgNote': {
    en: 'Indicative starting prices. Every celebration is quoted individually after consultation.',
    bn: 'প্রারম্ভিক মূল্য নির্দেশক। পরামর্শের পর প্রতিটি আয়োজনের জন্য আলাদা মূল্য নির্ধারিত হয়।',
  },
  'home.venueKicker': { en: 'The Collection', bn: 'সংগ্রহ' },
  'home.venueTitle': { en: 'Luxury Venue Collection', bn: 'লাক্সারি ভেন্যু সংগ্রহ' },
  'home.processKicker': { en: 'How We Work', bn: 'আমরা যেভাবে কাজ করি' },
  'home.processTitle': { en: 'Our Planning Process', bn: 'আমাদের পরিকল্পনা প্রক্রিয়া' },
  'home.processNote': { en: 'A calm, transparent journey from first conversation to final farewell.', bn: 'প্রথম কথোপকথন থেকে শেষ বিদায় পর্যন্ত একটি শান্ত, স্বচ্ছ যাত্রা।' },
  'home.process1Title': { en: 'Discover', bn: 'আবিষ্কার' },
  'home.process1Body': { en: 'A private consultation where we listen to your story, your guests and your dreams.', bn: 'একটি ব্যক্তিগত পরামর্শ যেখানে আমরা আপনার গল্প, অতিথি ও স্বপ্ন শুনি।' },
  'home.process2Title': { en: 'Design', bn: 'ডিজাইন' },
  'home.process2Body': { en: 'Moodboards, venue scouting, tastings and a bespoke creative proposal.', bn: 'মুডবোর্ড, ভেন্যু নির্বাচন, টেস্টিং ও একটি ব্যক্তিগত সৃজনশীল প্রস্তাবনা।' },
  'home.process3Title': { en: 'Craft', bn: 'নির্মাণ' },
  'home.process3Body': { en: 'Our atelier builds every detail — florals, staging, menus, lighting — with obsessive care.', bn: 'আমাদের আটেলিয়ে প্রতিটি বিবরণ তৈরি করে — ফুল, মঞ্চ, মেনু, আলো — অসাধারণ যত্নে।' },
  'home.process4Title': { en: 'Celebrate', bn: 'উদযাপন' },
  'home.process4Body': { en: 'On the day, you are a guest at your own celebration. We orchestrate everything.', bn: 'সেদিন, আপনি নিজের আয়োজনের অতিথি। আমরা সবকিছু পরিচালনা করি।' },

  'home.galKicker': { en: 'Moments', bn: 'মুহূর্ত' },
  'home.galTitle': { en: 'Event Gallery', bn: 'ইভেন্ট গ্যালারি' },
  'home.testiKicker': { en: 'Kind Words', bn: 'স্নেহমাখন কথা' },
  'home.testiTitle': { en: 'Client Testimonials', bn: 'ক্লায়েন্ট প্রশংসাপত্র' },
  'home.teamKicker': { en: 'The Atelier', bn: 'আটেলিয়ে' },
  'home.teamTitle': { en: 'Our Creative Team', bn: 'আমাদের সৃজনশীল টিম' },
  'home.ctaTitle': { en: 'Let Us Plan Your Most Beautiful Day', bn: 'আপনার সবচেয়ে সুন্দর দিন পরিকল্পনা করতে দিন' },
  'home.ctaBody': {
    en: 'Share your date and dreams — our senior planners will respond within one business day.',
    bn: 'আপনার তারিখ ও স্বপ্ন শেয়ার করুন — আমাদের সিনিয়র পরিকল্পনাকারীরা এক কর্মদিবসের মধ্যে সাড়া দেবে।',
  },

  // --- About ---
  'about.kicker': { en: 'About Us', bn: 'আমাদের সম্পর্কে' },
  'about.title': { en: 'A House of Celebration', bn: 'উদযাপনের এক প্রতিষ্ঠান' },
  'about.lead': {
    en: 'Founded in Dhaka in 2012, VOW & VISION has grown from a two-person studio into one of South Asia\u2019s most trusted luxury event houses — with celebrations staged across 14 countries.',
    bn: '২০১২ সালে ঢাকায় প্রতিষ্ঠিত, ভাও অ্যান্ড ভিশন দুই জনের স্টুডিও থেকে দক্ষিণ এশিয়ার সবচেয়ে বিশ্বস্ত লাক্সারি ইভেন্ট হাউসগুলির একটিতে পরিণত হয়েছে — ১৪টি দেশে আয়োজন পরিচালিত।',
  },
  'about.valuesTitle': { en: 'What We Stand For', bn: 'আমরা যার জন্য দাঁড়িয়ে' },
  'about.storyKicker': { en: 'Our Story', bn: 'আমাদের গল্প' },
  'about.storyTitle': { en: 'From One Promise to a Thousand Celebrations', bn: 'এক প্রতিশ্রুতি থেকে হাজার উদযাপন' },
  'about.milestones': { en: 'Milestones', bn: 'মাইলফলক' },

  // --- Services ---
  'services.kicker': { en: 'Experiences', bn: 'অভিজ্ঞতা' },
  'services.highlights': { en: 'What Defines This Experience', bn: 'এই অভিজ্ঞতার বৈশিষ্ট্য' },
  'services.cta': { en: 'Plan This Experience', bn: 'এই অভিজ্ঞতা পরিকল্পনা করুন' },

  // --- Packages ---
  'packages.kicker': { en: 'Event Packages', bn: 'ইভেন্ট প্যাকেজ' },
  'packages.title': { en: 'Signature Collections', bn: 'সিগনেচার সংগ্রহ' },
  'packages.lead': {
    en: 'Thoughtfully composed collections — each a foundation to be personalised into something entirely yours.',
    bn: 'যত্নে রচিত সংগ্রহ — প্রতিটি একটি ভিত্তি যা সম্পূর্ণ আপনার কিছুতে ব্যক্তিগত করা হয়।',
  },
  'packages.priceNote': { en: 'Indicative pricing — final quotation follows consultation.', bn: 'নির্দেশক মূল্য — চূড়ান্ত মূল্য পরামর্শের পর প্রদান করা হয়।' },
  'packages.empty': { en: 'No packages in this category yet.', bn: 'এই বিভাগে এখনো কোনো প্যাকেজ নেই।' },

  // --- Portfolio ---
  'portfolio.kicker': { en: 'Our Portfolio', bn: 'আমাদের পোর্টফোলিও' },
  'portfolio.title': { en: 'Featured Celebrations', bn: 'উল্লেখযোগ্য আয়োজন' },
  'portfolio.lead': {
    en: 'Every celebration tells a story. These are a few we will never forget — shared with the kind permission of our clients.',
    bn: 'প্রতিটি আয়োজন একটি গল্প বলে। এগুলি এমন কিছু যা আমরা কখনো ভুলব না — আমাদের ক্লায়েন্টদের অনুগ্রহে শেয়ার করা।',
  },

  // --- Venues ---
  'venues.kicker': { en: 'Venues', bn: 'ভেন্যু' },
  'venues.title': { en: 'The Luxury Venue Collection', bn: 'লাক্সারি ভেন্যু সংগ্রহ' },
  'venues.lead': {
    en: 'Hand-selected estates, ballrooms and shores — each audited by our production team for beauty, logistics and privacy.',
    bn: 'নির্বাচিত এস্টেট, বলরুম ও সৈকত — প্রতিটি সৌন্দর্য, লজিস্টিকস ও গোপনীয়তার জন্য আমাদের প্রোডাকশন টিম দ্বারা পরীক্ষিত।',
  },
  'venues.checkAvailability': { en: 'Check Date Availability', bn: 'তারিখ প্রাপ্যতা দেখুন' },
  'venues.availHint': { en: 'Select a date to confirm availability with our planning desk.', bn: 'আমাদের পরিকল্পনা ডেস্কের সাথে প্রাপ্যতা নিশ্চিত করতে তারিখ নির্বাচন করুন।' },
  'venues.available': { en: 'Available on this date', bn: 'এই তারিখে উপলব্ধ' },
  'venues.booked': { en: 'Already reserved on this date', bn: 'এই তারিখে ইতিমধ্যে সংরক্ষিত' },
  'venues.selectDate': { en: 'Select a date', bn: 'তারিখ নির্বাচন করুন' },
  'venues.capacity': { en: 'Guest capacity', bn: 'অতিথি ধারণক্ষমতা' },
  'venues.priceFrom': { en: 'Venue hire from', bn: 'ভেন্যু ভাড়া শুরু' },

  // --- Vendors ---
  'vendors.kicker': { en: 'Vendor Partners', bn: 'ভেন্ডর পার্টনার' },
  'vendors.title': { en: 'The Artisans Behind the Magic', bn: 'জাদুর আড়ালের শিল্পীরা' },
  'vendors.lead': {
    en: 'We partner with the finest photographers, chefs, florists and entertainers — vetted annually for craft and reliability.',
    bn: 'আমরা সেরা ফটোগ্রাফার, শেফ, ফুলবিশারদ ও বিনোদনকারীদের সাথে অংশীদার — প্রতি বছর দক্ষতা ও নির্ভরযোগ্যতার জন্য যাচাই করা।',
  },

  // --- Team ---
  'team.kicker': { en: 'Our Team', bn: 'আমাদের টিম' },
  'team.title': { en: 'Meet the Atelier', bn: 'আটেলিয়ে পরিচিতি' },
  'team.lead': {
    en: 'Planners, designers and producers who treat every celebration as if it were their own.',
    bn: 'পরিকল্পনাকারী, ডিজাইনার ও প্রোডিউসার যারা প্রতিটি আয়োজনকে নিজের বলে মনে করেন।',
  },

  // --- Gallery ---
  'gallery.kicker': { en: 'Gallery', bn: 'গ্যালারি' },
  'gallery.title': { en: 'Moments We Have Made', bn: 'আমরা যে মুহূর্ত তৈরি করেছি' },
  'gallery.lead': {
    en: 'An editorial glimpse across weddings, galas and private soirées.',
    bn: 'বিবাহ, গালা ও ব্যক্তিগত সোয়ারে জুড়ে একটি সম্পাদকীয় দৃশ্য।',
  },

  // --- Testimonials page ---
  'testimonials.kicker': { en: 'Testimonials', bn: 'প্রশংসাপত্র' },
  'testimonials.title': { en: 'In Their Words', bn: 'তাদের ভাষায়' },
  'testimonials.lead': {
    en: 'Unedited words from the families and brands we have served.',
    bn: 'আমাদের সেবাপ্রাপ্ত পরিবার ও প্রতিষ্ঠানের অসম্পাদিত কথা।',
  },

  // --- Journal ---
  'journal.kicker': { en: 'The Journal', bn: 'জার্নাল' },
  'journal.title': { en: 'Notes on Beautiful Planning', bn: 'সুন্দর পরিকল্পনার নোট' },
  'journal.lead': {
    en: 'Guides, trends and behind-the-scenes stories from our planning studio.',
    bn: 'আমাদের পরিকল্পনা স্টুডিও থেকে গাইড, প্রবণতা ও অন্দরমহলের গল্প।',
  },
  'journal.by': { en: 'By', bn: 'লেখক' },

  // --- Booking / consultation ---
  'booking.kicker': { en: 'Request a Consultation', bn: 'পরামর্শের অনুরোধ' },
  'booking.title': { en: 'Begin Your Celebration', bn: 'আপনার আয়োজন শুরু করুন' },
  'booking.lead': {
    en: 'No registration needed. Tell us about your event and our senior planner will respond within one business day.',
    bn: 'নিবন্ধনের প্রয়োজন নেই। আপনার ইভেন্ট সম্পর্কে জানান, আমাদের সিনিয়র পরিকল্পনাকারী এক কর্মদিবসের মধ্যে সাড়া দেবে।',
  },
  'booking.fullName': { en: 'Full Name', bn: 'পূর্ণ নাম' },
  'booking.eventType': { en: 'Event Type', bn: 'ইভেন্টের ধরন' },
  'booking.preferredDate': { en: 'Preferred Event Date', bn: 'পছন্দের ইভেন্ট তারিখ' },
  'booking.venuePreference': { en: 'Venue Preference', bn: 'ভেন্যু পছন্দ' },
  'booking.noPreference': { en: 'No preference — advise me', bn: 'কোনো পছন্দ নেই — আমাকে পরামর্শ দিন' },
  'booking.guestCount': { en: 'Estimated Guest Count', bn: 'আনুমানিক অতিথি সংখ্যা' },
  'booking.budget': { en: 'Estimated Budget (USD)', bn: 'আনুমানিক বাজেট (USD)' },
  'booking.budgetHint': { en: 'A range helps us propose the right collection', bn: 'একটি পরিসর আমাদের সঠিক সংগ্রহ প্রস্তাব করতে সাহায্য করে' },
  'booking.package': { en: 'Preferred Package', bn: 'পছন্দের প্যাকেজ' },
  'booking.noPackage': { en: 'Not sure yet — advise me', bn: 'এখনো নিশ্চিত নয় — আমাকে পরামর্শ দিন' },
  'booking.eventLocation': { en: 'Event Location / City', bn: 'ইভেন্টের অবস্থান / শহর' },
  'booking.specialRequirements': { en: 'Special Requirements', bn: 'বিশেষ প্রয়োজনীয়তা' },
  'booking.specialHint': { en: 'Theme, cultural traditions, accessibility, dietary needs…', bn: 'থিম, সাংস্কৃতিক ঐতিহ্য, প্রবেশযোগ্যতা, খাদ্যাভ্যাস…' },
  'booking.referenceImages': { en: 'Reference Image URLs', bn: 'রেফারেন্স ইমেজ URL' },
  'booking.referenceHint': { en: 'Paste image links (one per line) that inspire you', bn: 'আপনাকে অনুপ্রাণিত করে এমন ইমেজ লিঙ্ক (প্রতি লাইনে একটি) পেস্ট করুন' },
  'booking.submit': { en: 'Submit Inquiry', bn: 'জানান সাবমিট' },
  'booking.submitting': { en: 'Submitting…', bn: 'সাবমিট হচ্ছে…' },
  'booking.successTitle': { en: 'Inquiry Received', bn: 'জানানো গৃহীত হয়েছে' },
  'booking.successBody': {
    en: 'Thank you. Your inquiry has been logged — our planning desk will reach you within one business day. Please note: submitted details are not a confirmed booking until formally approved.',
    bn: 'ধন্যবাদ। আপনার জানানো সংরক্ষিত হয়েছে — আমাদের পরিকল্পনা ডেস্ক এক কর্মদিবসের মধ্যে যোগাযোগ করবে। অনুগ্রহ করে খেয়াল রাখুন: আনুষ্ঠানিক অনুমোদনের আগে জমা দেওয়া তথ্য নিশ্চিত বুকিং নয়।',
  },
  'booking.reference': { en: 'Your Inquiry Reference', bn: 'আপনার জানানো রেফারেন্স' },
  'booking.another': { en: 'Submit Another Inquiry', bn: 'আরেকটি জানানো সাবমিট করুন' },
  'booking.consultSection': { en: 'Prefer a Conversation First?', bn: 'আগে কথা বলতে চান?' },
  'booking.consultBody': { en: 'Schedule a private consultation call with a senior planner.', bn: 'একজন সিনিয়র পরিকল্পনাকারীর সাথে একটি ব্যক্তিগত পরামর্শ কল নির্ধারণ করুন।' },
  'booking.preferredTime': { en: 'Preferred Time', bn: 'পছন্দের সময়' },
  'booking.scheduleConsult': { en: 'Schedule Consultation', bn: 'পরামর্শ নির্ধারণ করুন' },
  'booking.consultSuccess': { en: 'Consultation request received. We will confirm your slot by phone or email.', bn: 'পরামর্শের অনুরোধ গৃহীত হয়েছে। আমরা ফোন বা ইমেইলে আপনার স্লট নিশ্চিত করব।' },
  'booking.errRequired': { en: 'Please complete all required fields.', bn: 'অনুগ্রহ করে সমস্ত প্রয়োজনীয় ঘর পূরণ করুন।' },
  'booking.errDate': { en: 'Please choose a future date.', bn: 'অনুগ্রহ করে একটি ভবিষ্যৎ তারিখ নির্বাচন করুন।' },
  'booking.errSubmit': { en: 'Submission failed. Please check your details and try again.', bn: 'সাবমিট ব্যর্থ হয়েছে। অনুগ্রহ করে আপনার তথ্য পরীক্ষা করে আবার চেষ্টা করুন।' },

  // --- Contact ---
  'contact.kicker': { en: 'Contact', bn: 'যোগাযোগ' },
  'contact.title': { en: 'Let the Conversation Begin', bn: 'কথোপকথন শুরু হোক' },
  'contact.lead': {
    en: 'Our studio welcomes visits by appointment. Write, call or simply arrive — the coffee is always warm.',
    bn: 'আমাদের স্টুডিও অ্যাপয়েন্টমেন্টে সফর স্বাগত জানায়। লিখুন, কল করুন বা এসে পৌঁছান — কফি সবসময় উষ্ণ।',
  },
  'contact.studio': { en: 'The Studio', bn: 'স্টুডিও' },
  'contact.hours': { en: 'Opening Hours', bn: 'খোলার সময়' },
  'contact.follow': { en: 'Follow Our World', bn: 'আমাদের জগৎ অনুসরণ করুন' },
  'contact.quickMsg': { en: 'Send a Quick Message', bn: 'দ্রুত বার্তা পাঠান' },
  'contact.send': { en: 'Send Message', bn: 'বার্তা পাঠান' },
  'contact.msgSuccess': { en: 'Message received — we will reply shortly.', bn: 'বার্তা গৃহীত — আমরা দ্রুত উত্তর দেব।' },

  // --- FAQ ---
  'faq.kicker': { en: 'FAQ', bn: 'সাধারণ প্রশ্ন' },
  'faq.title': { en: 'Questions, Answered', bn: 'প্রশ্নের উত্তর' },
  'faq.lead': { en: 'Everything families usually ask before beginning the journey with us.', bn: 'আমাদের সাথে যাত্রা শুরু করার আগে পরিবারগুলি সাধারণত যা জিজ্ঞাসা করে।' },

  // --- Workspace ---
  'ws.kicker': { en: 'Planning Workspace', bn: 'পরিকল্পনা ওয়ার্কস্পেস' },
  'ws.title': { en: 'Client Portal', bn: 'ক্লায়েন্ট পোর্টাল' },
  'ws.loginLead': {
    en: 'Enter the access code shared by your planner to view your event\u2019s private workspace.',
    bn: 'আপনার ইভেন্টের ব্যক্তিগত ওয়ার্কস্পেস দেখতে আপনার পরিকল্পনাকারী প্রদত্ত অ্যাক্সেস কোড প্রবেশ করান।',
  },
  'ws.accessCode': { en: 'Access Code', bn: 'অ্যাক্সেস কোড' },
  'ws.login': { en: 'Enter Workspace', bn: 'ওয়ার্কস্পেসে প্রবেশ' },
  'ws.loginError': { en: 'Invalid access code. Please check with your planner.', bn: 'অবৈধ অ্যাক্সেস কোড। অনুগ্রহ করে আপনার পরিকল্পনাকারীর সাথে যাচাই করুন।' },
  'ws.logout': { en: 'Sign Out', bn: 'সাইন আউট' },
  'ws.overview': { en: 'Overview', bn: 'সারসংক্ষেপ' },
  'ws.checklist': { en: 'Checklist', bn: 'চেকলিস্ট' },
  'ws.timeline': { en: 'Event Timeline', bn: 'ইভেন্ট টাইমলাইন' },
  'ws.budget': { en: 'Budget', bn: 'বাজেট' },
  'ws.guests': { en: 'Guests', bn: 'অতিথি' },
  'ws.vendorsTab': { en: 'Vendors', bn: 'ভেন্ডর' },
  'ws.documents': { en: 'Documents', bn: 'ডকুমেন্ট' },
  'ws.meetings': { en: 'Meetings', bn: 'মিটিং' },
  'ws.notifications': { en: 'Notifications', bn: 'নোটিফিকেশন' },
  'ws.selectEvent': { en: 'Select Event', bn: 'ইভেন্ট নির্বাচন করুন' },
  'ws.progress': { en: 'Planning Progress', bn: 'পরিকল্পনা অগ্রগতি' },
  'ws.tasksDone': { en: 'tasks completed', bn: 'কাজ সম্পন্ন' },
  'ws.estimated': { en: 'Estimated', bn: 'আনুমানিক' },
  'ws.actual': { en: 'Actual', bn: 'প্রকৃত' },
  'ws.paid': { en: 'Paid', bn: 'পরিশোধিত' },
  'ws.remaining': { en: 'Remaining', bn: 'অবশিষ্ট' },
  'ws.addGuest': { en: 'Add Guest', bn: 'অতিথি যোগ করুন' },
  'ws.importCsv': { en: 'Import CSV', bn: 'CSV আমদানি' },
  'ws.exportCsv': { en: 'Export CSV', bn: 'CSV রপ্তানি' },
  'ws.table': { en: 'Table', bn: 'টেবিল' },
  'ws.dietary': { en: 'Dietary', bn: 'খাদ্যাভ্যাস' },
  'ws.rsvp': { en: 'RSVP', bn: 'আরএসভিপি' },
  'ws.rsvpLink': { en: 'RSVP Link', bn: 'আরএসভিপি লিঙ্ক' },
  'ws.copyLink': { en: 'Copy link', bn: 'লিঙ্ক কপি' },
  'ws.linkCopied': { en: 'RSVP link copied to clipboard', bn: 'আরএসভিপি লিঙ্ক ক্লিপবোর্ডে কপি হয়েছে' },
  'ws.noEvents': { en: 'No approved events yet. Once your booking is approved, your workspace will appear here.', bn: 'এখনো কোনো অনুমোদিত ইভেন্ট নেই। আপনার বুকিং অনুমোদিত হলে আপনার ওয়ার্কস্পেস এখানে দেখা যাবে।' },
  'ws.meetingNote': { en: 'Meeting schedule is maintained by your planning coordinator.', bn: 'মিটিং সূচি আপনার পরিকল্পনা সমন্বয়কারী দ্বারা পরিচালিত হয়।' },
  'ws.budgetNote': { en: 'Financial figures shown are estimates for planning. Final amounts appear on signed documents.', bn: 'প্রদর্শিত আর্থিক সংখ্যা পরিকল্পনার জন্য আনুমানিক। চূড়ান্ত পরিমাণ স্বাক্ষরিত ডকুমেন্টে প্রদর্শিত হয়।' },
  'ws.markDone': { en: 'Mark done', bn: 'সম্পন্ন করুন' },

  // --- RSVP ---
  'rsvp.kicker': { en: 'RSVP', bn: 'আরএসভিপি' },
  'rsvp.title': { en: 'You Are Invited', bn: 'আপনি আমন্ত্রিত' },
  'rsvp.willAttend': { en: 'Joyfully Accept', bn: 'আনন্দের সাথে গ্রহণ করছি' },
  'rsvp.decline': { en: 'Regretfully Decline', bn: 'দুঃখজনকভাবে অস্বীকার করছি' },
  'rsvp.maybe': { en: 'Still Deciding', bn: 'এখনো ভাবছি' },
  'rsvp.thanks': { en: 'Thank you — your response has been recorded.', bn: 'ধন্যবাদ — আপনার উত্তর সংরক্ষিত হয়েছে।' },
  'rsvp.dietary': { en: 'Any dietary preference?', bn: 'কোনো খাদ্য পছন্দ?' },
  'rsvp.invalid': { en: 'This invitation link is invalid or has expired.', bn: 'এই আমন্ত্রণ লিঙ্কটি অবৈধ বা মেয়াদোত্তীর্ণ।' },

  // --- Admin ---
  'admin.title': { en: 'Command Center', bn: 'কমান্ড সেন্টার' },
  'admin.login': { en: 'Admin Sign In', bn: 'অ্যাডমিন সাইন ইন' },
  'admin.email': { en: 'Email', bn: 'ইমেইল' },
  'admin.password': { en: 'Password', bn: 'পাসওয়ার্ড' },
  'admin.signIn': { en: 'Sign In', bn: 'সাইন ইন' },
  'admin.signOut': { en: 'Sign Out', bn: 'সাইন আউট' },
  'admin.invalid': { en: 'Invalid email or password.', bn: 'অবৈধ ইমেইল বা পাসওয়ার্ড।' },

  // --- Footer ---
  'footer.tagline': { en: 'Every Moment, Beautifully Planned.', bn: 'প্রতিটি মুহূর্ত, সুন্দরভাবে পরিকল্পিত।' },
  'footer.company': { en: 'Company', bn: 'প্রতিষ্ঠান' },
  'footer.experiences': { en: 'Experiences', bn: 'অভিজ্ঞতা' },
  'footer.contact': { en: 'Get in Touch', bn: 'যোগাযোগ করুন' },
  'footer.legal': { en: 'Legal', bn: 'আইনি' },
  'footer.rights': { en: 'All rights reserved.', bn: 'সর্বস্বত্ব সংরক্ষিত।' },
  'footer.demoNote': {
    en: 'Demonstration platform for 7one Studio. Prices are indicative and not confirmed quotations.',
    bn: '৭ওয়ান স্টুডিওর জন্য ডেমো প্ল্যাটফর্ম। মূল্যসমূহ নির্দেশক, নিশ্চিত মূল্য নয়।',
  },
  'footer.crafted': { en: 'Crafted with grace in Dhaka', bn: 'ঢাকায় যত্নে নির্মিত' },

  // --- Language & theme ---
  'lang.switch': { en: 'বাংলা', bn: 'English' },
  'theme.dark': { en: 'Dark', bn: 'গাঢ়' },
  'theme.light': { en: 'Light', bn: 'উজ্জ্বল' },
} as const

export type DictKey = keyof typeof dict

export function translate(key: DictKey, lang: Lang): string {
  const entry = dict[key]
  if (!entry) return key
  return entry[lang] || entry.en
}

/** Pick localized value from a pair of fields (e.g. name / nameBn). */
export function loc(lang: Lang, en: string | null | undefined, bn: string | null | undefined): string {
  if (lang === 'bn') return (bn && bn.trim()) || en || ''
  return en || bn || ''
}

export function fmtMoney(amount: number | null | undefined, lang: Lang): string {
  if (amount == null) return '—'
  if (lang === 'bn') {
    return `৳${new Intl.NumberFormat('bn-BD').format(Math.round(amount))}`
  }
  return `$${new Intl.NumberFormat('en-US').format(Math.round(amount))}`
}

export function fmtDate(d: string | Date | null | undefined, lang: Lang, withTime = false): string {
  if (!d) return '—'
  const date = typeof d === 'string' ? new Date(d) : d
  if (isNaN(date.getTime())) return '—'
  const opts: Intl.DateTimeFormatOptions = withTime
    ? { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true }
    : { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }
  const locale = lang === 'bn' ? 'bn-BD' : 'en-US'
  try {
    return new Intl.DateTimeFormat(locale, opts).format(date)
  } catch {
    return date.toISOString().slice(0, 10)
  }
}

export function fmtNum(n: number | null | undefined, lang: Lang): string {
  if (n == null) return '—'
  return new Intl.NumberFormat(lang === 'bn' ? 'bn-BD' : 'en-US').format(n)
}
