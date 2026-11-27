// ============================================================
// VOW & VISION — Shared constants & display mappings
// ============================================================

export const BRAND = {
  name: 'VOW & VISION',
  nameBn: 'ভাও অ্যান্ড ভিশন',
  tagline: 'Every Moment, Beautifully Planned.',
  taglineBn: 'প্রতিটি মুহূর্ত, সুন্দরভাবে পরিকল্পিত।',
  email: 'hello@vowandvision.com',
  emailBn: 'hello@vowandvision.com',
  phone: '+880 1700 000 000',
  phoneBn: '+৮৮০ ১৭০০ ০০০ ০০০',
  address: 'House 12, Road 9, Banani, Dhaka 1213, Bangladesh',
  addressBn: 'বাড়ি ১২, রোড ৯, বনানী, ঢাকা ১২১৩, বাংলাদেশ',
  hours: 'Sat – Thu · 10:00 AM – 8:00 PM',
  hoursBn: 'শনি – বৃহঃ · সকাল ১০টা – রাত ৮টা',
}

export const EVENT_TYPES = ['WEDDING', 'DESTINATION', 'CORPORATE', 'BIRTHDAY', 'ENGAGEMENT', 'PRIVATE'] as const
export type EventType = (typeof EVENT_TYPES)[number]

export const EVENT_TYPE_LABELS: Record<string, { en: string; bn: string }> = {
  WEDDING: { en: 'Wedding', bn: 'বিবাহ' },
  DESTINATION: { en: 'Destination Wedding', bn: 'ডেস্টিনেশন বিবাহ' },
  CORPORATE: { en: 'Corporate Event', bn: 'কর্পোরেট ইভেন্ট' },
  BIRTHDAY: { en: 'Birthday Celebration', bn: 'জন্মদিনের আয়োজন' },
  ENGAGEMENT: { en: 'Engagement', bn: 'বাগদান' },
  PRIVATE: { en: 'Private Celebration', bn: 'প্রাইভেট আয়োজন' },
}

export const BOOKING_STATUSES = [
  'PENDING',
  'REVIEWING',
  'APPROVED',
  'REJECTED',
  'CONFIRMED',
  'CANCEL_REQUESTED',
  'CANCELLED',
  'COMPLETED',
] as const

export const BOOKING_STATUS_LABELS: Record<string, { en: string; bn: string; tone: 'neutral' | 'gold' | 'green' | 'red' | 'amber' }> = {
  PENDING: { en: 'Pending Review', bn: 'পর্যালোচনার অপেক্ষায়', tone: 'neutral' },
  REVIEWING: { en: 'Under Review', bn: 'পর্যালোচনাধীন', tone: 'amber' },
  APPROVED: { en: 'Approved', bn: 'অনুমোদিত', tone: 'gold' },
  REJECTED: { en: 'Rejected', bn: 'প্রত্যাখ্যাত', tone: 'red' },
  CONFIRMED: { en: 'Confirmed', bn: 'নিশ্চিত', tone: 'green' },
  CANCEL_REQUESTED: { en: 'Cancellation Requested', bn: 'বাতিলের অনুরোধ', tone: 'amber' },
  CANCELLED: { en: 'Cancelled', bn: 'বাতিল', tone: 'red' },
  COMPLETED: { en: 'Completed', bn: 'সম্পন্ন', tone: 'green' },
}

export const EVENT_STATUSES = ['PLANNING', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'] as const

export const EVENT_STATUS_LABELS: Record<string, { en: string; bn: string; tone: 'neutral' | 'gold' | 'green' | 'red' | 'amber' }> = {
  PLANNING: { en: 'Planning', bn: 'পরিকল্পনাধীন', tone: 'amber' },
  CONFIRMED: { en: 'Confirmed', bn: 'নিশ্চিত', tone: 'gold' },
  IN_PROGRESS: { en: 'In Progress', bn: 'চলমান', tone: 'gold' },
  COMPLETED: { en: 'Completed', bn: 'সম্পন্ন', tone: 'green' },
  CANCELLED: { en: 'Cancelled', bn: 'বাতিল', tone: 'red' },
}

export const VENUE_TYPES = ['BALLROOM', 'GARDEN', 'BEACH', 'PALACE', 'ROOFTOP', 'CONSERVATORY', 'BANQUET'] as const

export const VENUE_TYPE_LABELS: Record<string, { en: string; bn: string }> = {
  BALLROOM: { en: 'Grand Ballroom', bn: 'গ্র্যান্ড বলরুম' },
  GARDEN: { en: 'Garden Estate', bn: 'গার্ডেন এস্টেট' },
  BEACH: { en: 'Beachfront', bn: 'সৈকত' },
  PALACE: { en: 'Palace', bn: 'প্রাসাদ' },
  ROOFTOP: { en: 'Rooftop', bn: 'রুফটপ' },
  CONSERVATORY: { en: 'Conservatory', bn: 'কনজারভেটরি' },
  BANQUET: { en: 'Banquet Hall', bn: 'ব্যাংকেট হল' },
}

export const VENDOR_CATEGORIES = [
  'PHOTOGRAPHER',
  'VIDEOGRAPHER',
  'CATERER',
  'FLORIST',
  'DECORATOR',
  'MAKEUP',
  'ENTERTAINMENT',
  'EQUIPMENT',
  'TRANSPORT',
] as const

export const VENDOR_CATEGORY_LABELS: Record<string, { en: string; bn: string; icon: string }> = {
  PHOTOGRAPHER: { en: 'Photography', bn: 'ফটোগ্রাফি', icon: 'Camera' },
  VIDEOGRAPHER: { en: 'Videography', bn: 'ভিডিওগ্রাফি', icon: 'Video' },
  CATERER: { en: 'Catering', bn: 'ক্যাটারিং', icon: 'UtensilsCrossed' },
  FLORIST: { en: 'Floral Design', bn: 'ফুল সাজসজ্জা', icon: 'Flower2' },
  DECORATOR: { en: 'Decoration', bn: 'সাজসজ্জা', icon: 'Sparkles' },
  MAKEUP: { en: 'Makeup & Styling', bn: 'মেকআপ ও স্টাইলিং', icon: 'Brush' },
  ENTERTAINMENT: { en: 'Entertainment', bn: 'বিনোদন', icon: 'Music' },
  EQUIPMENT: { en: 'Equipment', bn: 'সরঞ্জাম', icon: 'Speaker' },
  TRANSPORT: { en: 'Transport', bn: 'পরিবহন', icon: 'CarFront' },
}

export const VENDOR_STATUSES = ['AVAILABLE', 'BUSY', 'UNAVAILABLE'] as const
export const VENDOR_STATUS_LABELS: Record<string, { en: string; bn: string; tone: 'green' | 'amber' | 'red' }> = {
  AVAILABLE: { en: 'Available', bn: 'উপলব্ধ', tone: 'green' },
  BUSY: { en: 'On Assignment', bn: 'কাজে ব্যস্ত', tone: 'amber' },
  UNAVAILABLE: { en: 'Unavailable', bn: 'অনুপলব্ধ', tone: 'red' },
}

export const ASSIGNMENT_STATUSES = ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'] as const
export const ASSIGNMENT_STATUS_LABELS: Record<string, { en: string; bn: string; tone: 'neutral' | 'gold' | 'green' | 'red' }> = {
  PENDING: { en: 'Pending', bn: 'অপেক্ষমান', tone: 'neutral' },
  CONFIRMED: { en: 'Confirmed', bn: 'নিশ্চিত', tone: 'gold' },
  COMPLETED: { en: 'Completed', bn: 'সম্পন্ন', tone: 'green' },
  CANCELLED: { en: 'Cancelled', bn: 'বাতিল', tone: 'red' },
}

export const CONSULTATION_STATUSES = ['PENDING', 'SCHEDULED', 'COMPLETED', 'CANCELLED'] as const
export const CONSULTATION_STATUS_LABELS: Record<string, { en: string; bn: string; tone: 'neutral' | 'gold' | 'green' | 'red' }> = {
  PENDING: { en: 'Pending', bn: 'অপেক্ষমান', tone: 'neutral' },
  SCHEDULED: { en: 'Scheduled', bn: 'নির্ধারিত', tone: 'gold' },
  COMPLETED: { en: 'Completed', bn: 'সম্পন্ন', tone: 'green' },
  CANCELLED: { en: 'Cancelled', bn: 'বাতিল', tone: 'red' },
}

export const TASK_STATUSES = ['PENDING', 'IN_PROGRESS', 'COMPLETED'] as const
export const TASK_STATUS_LABELS: Record<string, { en: string; bn: string }> = {
  PENDING: { en: 'Pending', bn: 'অপেক্ষমান' },
  IN_PROGRESS: { en: 'In Progress', bn: 'চলমান' },
  COMPLETED: { en: 'Completed', bn: 'সম্পন্ন' },
}

export const TASK_CATEGORIES = [
  'GENERAL',
  'VENUE',
  'CATERING',
  'DECOR',
  'MEDIA',
  'ATTIRE',
  'BUDGET',
  'GUESTS',
  'TRANSPORT',
] as const

export const GUEST_CATEGORIES = ['FAMILY', 'FRIENDS', 'COLLEAGUE', 'VIP', 'OFFICE', 'OTHER'] as const
export const GUEST_CATEGORY_LABELS: Record<string, { en: string; bn: string }> = {
  FAMILY: { en: 'Family', bn: 'পরিবার' },
  FRIENDS: { en: 'Friends', bn: 'বন্ধু' },
  COLLEAGUE: { en: 'Colleagues', bn: 'সহকর্মী' },
  VIP: { en: 'VIP', bn: 'ভিআইপি' },
  OFFICE: { en: 'Office', bn: 'অফিস' },
  OTHER: { en: 'Other', bn: 'অন্যান্য' },
}

export const RSVP_STATUSES = ['PENDING', 'ATTENDING', 'DECLINED', 'MAYBE'] as const
export const RSVP_STATUS_LABELS: Record<string, { en: string; bn: string; tone: 'neutral' | 'green' | 'red' | 'amber' }> = {
  PENDING: { en: 'Awaiting Response', bn: 'উত্তরের অপেক্ষায়', tone: 'neutral' },
  ATTENDING: { en: 'Attending', bn: 'উপস্থিত হবেন', tone: 'green' },
  DECLINED: { en: 'Declined', bn: 'উপস্থিত হবেন না', tone: 'red' },
  MAYBE: { en: 'Maybe', bn: 'সম্ভবত', tone: 'amber' },
}

export const BUDGET_CATEGORIES = [
  'VENUE',
  'DECORATION',
  'CATERING',
  'PHOTOGRAPHY',
  'ENTERTAINMENT',
  'ATTIRE',
  'TRANSPORT',
  'OTHER',
] as const

export const BUDGET_CATEGORY_LABELS: Record<string, { en: string; bn: string }> = {
  VENUE: { en: 'Venue', bn: 'ভেন্যু' },
  DECORATION: { en: 'Decoration & Florals', bn: 'সাজসজ্জা ও ফুল' },
  CATERING: { en: 'Catering', bn: 'ক্যাটারিং' },
  PHOTOGRAPHY: { en: 'Photography & Film', bn: 'ফটোগ্রাফি ও চলচ্চিত্র' },
  ENTERTAINMENT: { en: 'Entertainment', bn: 'বিনোদন' },
  ATTIRE: { en: 'Attire & Styling', bn: 'পোশাক ও স্টাইলিং' },
  TRANSPORT: { en: 'Transport', bn: 'পরিবহন' },
  OTHER: { en: 'Other', bn: 'অন্যান্য' },
}

export const PAYMENT_METHODS = ['BANK_TRANSFER', 'CASH', 'CARD', 'CHECK', 'MOBILE_WALLET'] as const
export const PAYMENT_METHOD_LABELS: Record<string, { en: string; bn: string }> = {
  BANK_TRANSFER: { en: 'Bank Transfer', bn: 'ব্যাংক ট্রান্সফার' },
  CASH: { en: 'Cash', bn: 'নগদ' },
  CARD: { en: 'Card', bn: 'কার্ড' },
  CHECK: { en: 'Cheque', bn: 'চেক' },
  MOBILE_WALLET: { en: 'Mobile Wallet', bn: 'মোবাইল ওয়ালেট' },
}

export const QUOTATION_STATUSES = ['DRAFT', 'SENT', 'ACCEPTED', 'DECLINED', 'EXPIRED'] as const
export const QUOTATION_STATUS_LABELS: Record<string, { en: string; bn: string; tone: 'neutral' | 'gold' | 'green' | 'red' | 'amber' }> = {
  DRAFT: { en: 'Draft', bn: 'খসড়া', tone: 'neutral' },
  SENT: { en: 'Sent', bn: 'প্রেরিত', tone: 'gold' },
  ACCEPTED: { en: 'Accepted', bn: 'গৃহীত', tone: 'green' },
  DECLINED: { en: 'Declined', bn: 'প্রত্যাখ্যাত', tone: 'red' },
  EXPIRED: { en: 'Expired', bn: 'মেয়াদোত্তীর্ণ', tone: 'amber' },
}

export const BUDGET_ITEM_STATUSES = ['ESTIMATED', 'BOOKED', 'PAID'] as const
export const BUDGET_ITEM_STATUS_LABELS: Record<string, { en: string; bn: string; tone: 'neutral' | 'gold' | 'green' }> = {
  ESTIMATED: { en: 'Estimated', bn: 'আনুমানিক', tone: 'neutral' },
  BOOKED: { en: 'Booked', bn: 'বুকড', tone: 'gold' },
  PAID: { en: 'Paid', bn: 'পরিশোধিত', tone: 'green' },
}

export const DOCUMENT_TYPES = ['CONTRACT', 'PROPOSAL', 'INVOICE', 'SCHEDULE', 'OTHER'] as const
export const DOCUMENT_TYPE_LABELS: Record<string, { en: string; bn: string }> = {
  CONTRACT: { en: 'Contract', bn: 'চুক্তি' },
  PROPOSAL: { en: 'Proposal', bn: 'প্রস্তাবনা' },
  INVOICE: { en: 'Invoice', bn: 'চালান' },
  SCHEDULE: { en: 'Schedule', bn: 'সময়সূচি' },
  OTHER: { en: 'Other', bn: 'অন্যান্য' },
}

export const PRICING_TYPES = ['FIXED', 'PER_PERSON', 'CUSTOM'] as const
export const PRICING_TYPE_LABELS: Record<string, { en: string; bn: string }> = {
  FIXED: { en: 'Fixed Package', bn: 'নির্দিষ্ট প্যাকেজ' },
  PER_PERSON: { en: 'Per Person', bn: 'জনপ্রতি' },
  CUSTOM: { en: 'Custom Quote', bn: 'কাস্টম মূল্য' },
}

export const BLOG_CATEGORIES = ['INSPIRATION', 'PLANNING', 'DESTINATION', 'TRENDS', 'STORIES'] as const
export const BLOG_CATEGORY_LABELS: Record<string, { en: string; bn: string }> = {
  INSPIRATION: { en: 'Inspiration', bn: 'অনুপ্রেরণা' },
  PLANNING: { en: 'Planning', bn: 'পরিকল্পনা' },
  DESTINATION: { en: 'Destination', bn: 'ডেস্টিনেশন' },
  TRENDS: { en: 'Trends', bn: 'প্রবণতা' },
  STORIES: { en: 'Real Stories', bn: 'প্রকৃত গল্প' },
}

export const NAV_LINKS = [
  { href: '/', key: 'nav.home' },
  { href: '/about', key: 'nav.about' },
  { href: '/services/wedding', key: 'nav.services' },
  { href: '/packages', key: 'nav.packages' },
  { href: '/portfolio', key: 'nav.portfolio' },
  { href: '/venues', key: 'nav.venues' },
  { href: '/vendors', key: 'nav.vendors' },
  { href: '/team', key: 'nav.team' },
  { href: '/journal', key: 'nav.journal' },
  { href: '/gallery', key: 'nav.gallery' },
  { href: '/contact', key: 'nav.contact' },
] as const

export const GALLERY_CATEGORIES = EVENT_TYPES
