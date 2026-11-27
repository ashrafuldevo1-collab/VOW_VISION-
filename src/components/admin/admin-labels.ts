'use client'

// ============================================================
// VOW & VISION — Admin bilingual labels (en / bn)
// Local label map following the src/lib/i18n.ts pattern.
// Module-specific labels live inside each module file.
// ============================================================

import { useStore } from '@/lib/store'
import type { LPair } from './admin-types'

export const A = {
  // groups & nav
  groupOverview: { en: 'Overview', bn: 'সারসংক্ষেপ' },
  groupSales: { en: 'Sales', bn: 'সেলস' },
  groupOperations: { en: 'Operations', bn: 'অপারেশনস' },
  groupContent: { en: 'Content', bn: 'কন্টেন্ট' },
  overview: { en: 'Overview', bn: 'সারসংক্ষেপ' },
  bookings: { en: 'Bookings', bn: 'বুকিংসমূহ' },
  consultations: { en: 'Consultations', bn: 'পরামর্শ' },
  quotations: { en: 'Quotations', bn: 'মূল্যপত্র' },
  events: { en: 'Events', bn: 'ইভেন্টসমূহ' },
  clients: { en: 'Clients', bn: 'ক্লায়েন্ট' },
  vendors: { en: 'Vendors', bn: 'ভেন্ডর' },
  venues: { en: 'Venues', bn: 'ভেন্যু' },
  guests: { en: 'Guests', bn: 'অতিথি' },
  budgets: { en: 'Budgets', bn: 'বাজেট' },
  packages: { en: 'Packages', bn: 'প্যাকেজ' },
  testimonials: { en: 'Testimonials', bn: 'প্রশংসাপত্র' },
  journal: { en: 'Journal', bn: 'জার্নাল' },
  gallery: { en: 'Gallery', bn: 'গ্যালারি' },
  team: { en: 'Team', bn: 'টিম' },
  media: { en: 'Media Library', bn: 'মিডিয়া লাইব্রেরি' },
  categories: { en: 'Categories', bn: 'ক্যাটাগরি' },
  settings: { en: 'Settings', bn: 'সেটিংস' },
  backToSite: { en: 'Back to Website', bn: 'ওয়েবসাইটে ফিরুন' },
  notifications: { en: 'Notifications', bn: 'নোটিফিকেশন' },
  markAllRead: { en: 'Mark all as read', bn: 'সব পঠিত করুন' },
  noNotifications: { en: 'No notifications yet.', bn: 'এখনো কোনো নোটিফিকেশন নেই।' },
  signedInAs: { en: 'Signed in as', bn: 'সাইন ইন করেছেন' },

  // common actions
  create: { en: 'Create', bn: 'তৈরি করুন' },
  add: { en: 'Add', bn: 'যোগ করুন' },
  edit: { en: 'Edit', bn: 'সম্পাদনা' },
  save: { en: 'Save', bn: 'সংরক্ষণ' },
  saveChanges: { en: 'Save Changes', bn: 'পরিবর্তন সংরক্ষণ' },
  cancel: { en: 'Cancel', bn: 'বাতিল' },
  close: { en: 'Close', bn: 'বন্ধ' },
  del: { en: 'Delete', bn: 'মুছে ফেলুন' },
  actions: { en: 'Actions', bn: 'কার্যক্রম' },
  search: { en: 'Search', bn: 'খুঁজুন' },
  all: { en: 'All', bn: 'সব' },
  allStatuses: { en: 'All statuses', bn: 'সব অবস্থা' },
  allTypes: { en: 'All types', bn: 'সব ধরন' },
  retry: { en: 'Retry', bn: 'আবার চেষ্টা করুন' },
  none: { en: 'None', bn: 'নেই' },
  selectEvent: { en: 'Select event', bn: 'ইভেন্ট নির্বাচন করুন' },
  copy: { en: 'Copy', bn: 'কপি' },
  copied: { en: 'Copied to clipboard', bn: 'ক্লিপবোর্ডে কপি হয়েছে' },
  loadingShort: { en: 'Loading', bn: 'লোড হচ্ছে' },
  optional: { en: 'optional', bn: 'ঐচ্ছিক' },
  view: { en: 'View', bn: 'দেখুন' },
  details: { en: 'Details', bn: 'বিস্তারিত' },
  name: { en: 'Name', bn: 'নাম' },
  email: { en: 'Email', bn: 'ইমেইল' },
  phone: { en: 'Phone', bn: 'ফোন' },
  status: { en: 'Status', bn: 'অবস্থা' },
  notes: { en: 'Notes', bn: 'নোট' },
  date: { en: 'Date', bn: 'তারিখ' },
  description: { en: 'Description', bn: 'বর্ণনা' },
  type: { en: 'Type', bn: 'ধরন' },
  category: { en: 'Category', bn: 'বিভাগ' },
  active: { en: 'Active', bn: 'সক্রিয়' },
  order: { en: 'Order', bn: 'ক্রম' },
  rating: { en: 'Rating', bn: 'রেটিং' },
  price: { en: 'Price', bn: 'মূল্য' },
  total: { en: 'Total', bn: 'মোট' },
  created: { en: 'Created', bn: 'তৈরি' },
  location: { en: 'Location', bn: 'অবস্থান' },

  // confirmations
  confirmDeleteTitle: { en: 'Delete this record?', bn: 'এই রেকর্ডটি মুছে ফেলবেন?' },
  confirmDeleteBody: {
    en: 'This action cannot be undone. The record will be permanently removed.',
    bn: 'এই কাজটি আর ফেরানো যাবে না। রেকর্ডটি স্থায়ীভাবে মুছে যাবে।',
  },
  yesDelete: { en: 'Yes, delete', bn: 'হ্যাঁ, মুছুন' },

  // toasts
  toastSaved: { en: 'Saved successfully', bn: 'সফলভাবে সংরক্ষিত' },
  toastCreated: { en: 'Created successfully', bn: 'সফলভাবে তৈরি হয়েছে' },
  toastDeleted: { en: 'Deleted successfully', bn: 'সফলভাবে মুছে ফেলা হয়েছে' },
  toastUpdated: { en: 'Updated successfully', bn: 'সফলভাবে আপডেট হয়েছে' },
  toastError: { en: 'Something went wrong', bn: 'কিছু ভুল হয়েছে' },
  toastSessionEnded: { en: 'Signed out', bn: 'সাইন আউট হয়েছে' },

  // empty states
  emptyTitle: { en: 'Nothing here yet', bn: 'এখনো কিছু নেই' },
  emptyBody: { en: 'Records will appear here once added.', bn: 'রেকর্ড যোগ করা হলে এখানে দেখা যাবে।' },
} satisfies Record<string, LPair>

export type AdminLabelKey = keyof typeof A

/** Bound bilingual label picker for admin-local labels. */
export function useA() {
  const lang = useStore((s) => s.lang)
  return (pair: LPair): string => (lang === 'bn' ? (pair.bn && pair.bn.trim()) || pair.en : pair.en)
}

/** Status map entry (en/bn/tone) -> localized label + tone for StatusBadge. */
export function statusInfo(
  map: Record<string, { en: string; bn: string; tone: string }>,
  value: string,
  lang: 'en' | 'bn'
): { label: string; tone: string } {
  const entry = map[value]
  if (!entry) return { label: value, tone: 'neutral' }
  return { label: lang === 'bn' ? entry.bn || entry.en : entry.en, tone: entry.tone }
}

/** Build a localized LPair inline. */
export function lp(en: string, bn: string): LPair {
  return { en, bn }
}
