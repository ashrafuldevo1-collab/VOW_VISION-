// ============================================================
// VOW & VISION — Workspace local label pairs
// Bilingual strings not covered by the shared dictionary.
// ============================================================

import type { Lang } from '@/lib/i18n'

export type LabelPair = { en: string; bn: string }

export const LOCAL: Record<string, LabelPair> = {
  privacyNote: {
    en: 'Guest data is private to this workspace and must not be shared outside your event.',
    bn: 'অতিথির তথ্য এই ওয়ার্কস্পেসের জন্য ব্যক্তিগত — ইভেন্টের বাইরে শেয়ার করবেন না।',
  },
  onlyStatusEditable: {
    en: 'Only the status of each task can be updated here — your coordinator manages the plan itself.',
    bn: 'এখানে শুধুমাত্র প্রতিটি কাজের অবস্থা পরিবর্তন করা যায় — পরিকল্পনা নিজে আপনার সমন্বয়কারী পরিচালনা করেন।',
  },
  markAllRead: { en: 'Mark all read', bn: 'সব পড়া হয়েছে চিহ্নিত করুন' },
  actions: { en: 'Actions', bn: 'কার্যক্রম' },
  plusOne: { en: 'Plus One', bn: 'সঙ্গী' },
  edit: { en: 'Edit', bn: 'সম্পাদনা' },
  editGuest: { en: 'Edit Guest', bn: 'অতিথি সম্পাদনা' },
  deleteGuest: { en: 'Remove guest', bn: 'অতিথি মুছুন' },
  deleteGuestTitle: { en: 'Remove this guest?', bn: 'এই অতিথিকে মুছবেন?' },
  deleteGuestBody: {
    en: 'This permanently removes the guest and their RSVP response from the list.',
    bn: 'এটি তালিকা থেকে অতিথি এবং তার আরএসভিপি উত্তর স্থায়ীভাবে মুছে ফেলবে।',
  },
  csvPaste: { en: 'Paste CSV content', bn: 'CSV বিষয়বস্তু পেস্ট করুন' },
  csvOrFile: { en: '…or choose a .csv file', bn: '…অথবা একটি .csv ফাইল নির্বাচন করুন' },
  csvHeaderHint: {
    en: 'Header: name,email,phone,category,tableAssignment,dietaryPreference',
    bn: 'হেডার: name,email,phone,category,tableAssignment,dietaryPreference',
  },
  imported: { en: 'imported', bn: 'আমদানি হয়েছে' },
  skipped: { en: 'skipped', bn: 'বাদ পড়েছে' },
  download: { en: 'Download', bn: 'ডাউনলোড' },
  private: { en: 'Private', bn: 'ব্যক্তিগত' },
  add: { en: 'Add', bn: 'যোগ করুন' },
  saveChanges: { en: 'Save Changes', bn: 'পরিবর্তন সংরক্ষণ' },
  coordinator: { en: 'Coordinator', bn: 'সমন্বয়কারী' },
  package: { en: 'Package', bn: 'প্যাকেজ' },
  venue: { en: 'Venue', bn: 'ভেন্যু' },
  specialRequirements: { en: 'Special Requirements', bn: 'বিশেষ প্রয়োজনীয়তা' },
  upcomingTasks: { en: 'Next Up', bn: 'আসন্ন কাজ' },
  latestUpdates: { en: 'Latest Updates', bn: 'সাম্প্রতিক আপডেট' },
  cost: { en: 'Cost', bn: 'খরচ' },
  role: { en: 'Role', bn: 'ভূমিকা' },
  quotation: { en: 'Quotation', bn: 'কোটেশন' },
  dear: { en: 'Dear', bn: 'সম্মানিত' },
  responding: { en: 'Sending response…', bn: 'উত্তর পাঠানো হচ্ছে…' },
  changeResponse: { en: 'You may change your response at any time.', bn: 'আপনি যেকোনো সময় উত্তর পরিবর্তন করতে পারেন।' },
  emptyGuests: { en: 'No guests yet', bn: 'এখনো কোনো অতিথি নেই' },
  emptyGuestsBody: {
    en: 'Add guests one by one or import a CSV list shared by your planner.',
    bn: 'একে একে অতিথি যোগ করুন অথবা আপনার পরিকল্পনাকারীর প্রদত্ত CSV তালিকা আমদানি করুন।',
  },
  emptyVendors: { en: 'No vendors assigned yet', bn: 'এখনো কোনো ভেন্ডর নির্ধারিত হয়নি' },
  emptyVendorsBody: {
    en: 'Your coordinator is assembling the artisan team for your event.',
    bn: 'আপনার সমন্বয়কারী আপনার ইভেন্টের শিল্পী দল একত্র করছেন।',
  },
  emptyDocuments: { en: 'No documents yet', bn: 'এখনো কোনো ডকুমেন্ট নেই' },
  emptyDocumentsBody: {
    en: 'Contracts, proposals and invoices shared by your planner will appear here.',
    bn: 'আপনার পরিকল্পনাকারীর প্রদত্ত চুক্তি, প্রস্তাবনা ও চালান এখানে দেখা যাবে।',
  },
  emptyMeetings: { en: 'No meetings scheduled', bn: 'কোনো মিটিং নির্ধারিত নেই' },
  emptyMeetingsBody: {
    en: 'Consultations arranged by your coordinator will appear here.',
    bn: 'আপনার সমন্বয়কারী আয়োজিত পরামর্শ এখানে দেখা যাবে।',
  },
  emptyNotifications: { en: 'No notifications', bn: 'কোনো নোটিফিকেশন নেই' },
  emptyNotificationsBody: {
    en: 'Updates from your planning team will appear here.',
    bn: 'আপনার পরিকল্পনা দলের আপডেট এখানে দেখা যাবে।',
  },
  emptyTimeline: { en: 'Timeline coming soon', bn: 'টাইমলাইন শীঘ্রই আসছে' },
  emptyTimelineBody: {
    en: 'Your day-of schedule will be published here as the date approaches.',
    bn: 'তারিখ নৈকট্যে আপনার দিনের সূচি এখানে প্রকাশ করা হবে।',
  },
  emptyTasks: { en: 'No tasks on the checklist', bn: 'চেকলিস্টে কোনো কাজ নেই' },
  emptyTasksBody: {
    en: 'Your coordinator has not added planning tasks yet.',
    bn: 'আপনার সমন্বয়কারী এখনো কোনো পরিকল্পনার কাজ যোগ করেননি।',
  },
  retry: { en: 'Retry', bn: 'আবার চেষ্টা করুন' },
  allDone: { en: 'All tasks completed', bn: 'সব কাজ সম্পন্ন' },
  noDueDate: { en: 'No due date', bn: 'নির্ধারিত তারিখ নেই' },
  dueBy: { en: 'Due', bn: 'শেষ তারিখ' },
  assignedTo: { en: 'Assigned to', bn: 'দায়িত্বে' },
}

export function pickLabel(pair: LabelPair | undefined, lang: Lang): string {
  if (!pair) return ''
  return lang === 'bn' ? pair.bn || pair.en : pair.en
}

/** Localize a Record<string, {en,bn,...}> entry (constants.ts label maps). */
export function constLabel(
  rec: Record<string, { en: string; bn: string }>,
  key: string | null | undefined,
  lang: Lang
): string {
  if (!key) return '—'
  const entry = rec[key]
  if (!entry) return key
  return lang === 'bn' ? entry.bn || entry.en : entry.en
}

/** Extract the tone of a constants.ts label map entry. */
export function constTone(rec: Record<string, { tone?: string }>, key: string | null | undefined): string {
  const tone = key ? rec[key]?.tone : undefined
  return tone || 'neutral'
}

/** Title-case a raw enum value (e.g. 'VENUE' -> 'Venue'). */
export function enumLabel(value: string | null | undefined): string {
  if (!value) return '—'
  const lower = value.toLowerCase().replace(/_/g, ' ')
  return lower.charAt(0).toUpperCase() + lower.slice(1)
}
