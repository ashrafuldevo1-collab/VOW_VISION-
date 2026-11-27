'use client'

// ============================================================
// VOW & VISION — Admin CMS modules
// Testimonials, Journal, Gallery, Team — driven by SimpleCrud.
// ============================================================

import { fmtDate } from '@/lib/i18n'
import { EVENT_TYPES, EVENT_TYPE_LABELS, BLOG_CATEGORIES, BLOG_CATEGORY_LABELS } from '@/lib/constants'
import { StatusBadge } from '@/components/brand/lux'
import { SimpleCrud, parseNum, type CrudColumn, type CrudField } from './simple-crud'
import type { BlogPost, GalleryItem, LPair, TeamMember, Testimonial } from './admin-types'

// ---------- shared column render helpers ----------

function textCol(value: string | null | undefined, sub?: string | null) {
  return (
    <div className="min-w-0">
      <p className="max-w-[16rem] truncate font-medium text-foreground">{value || '—'}</p>
      {sub ? <p className="max-w-[16rem] truncate text-[0.68rem] text-muted-foreground">{sub}</p> : null}
    </div>
  )
}

function thumb(url: string | null | undefined) {
  return (
    <span className="block h-11 w-11 overflow-hidden border border-border bg-muted">
      { }
      {url ? <img src={url} alt="" className="h-full w-full object-cover" loading="lazy" /> : null}
    </span>
  )
}

function mapLabel(map: Record<string, LPair>, value: string, lang: 'en' | 'bn') {
  const entry = map[value]
  return entry ? (lang === 'bn' ? entry.bn : entry.en) : value
}

function publishedBadge(value: boolean, lang: 'en' | 'bn') {
  return <StatusBadge label={value ? (lang === 'bn' ? 'Published' : 'Published') : lang === 'bn' ? 'Hidden' : 'Hidden'} tone={value ? 'green' : 'neutral'} />
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-') || `post-${Date.now()}`

// ============================================================
// TESTIMONIALS
// ============================================================

const testimonialFields: CrudField[] = [
  { key: 'clientName', label: { en: 'Client Name', bn: 'ক্লায়েন্টের নাম' }, type: 'text', required: true },
  { key: 'clientNameBn', label: { en: 'Client Name (Bangla)', bn: 'ক্লায়েন্টের নাম (বাংলা)' }, type: 'text' },
  { key: 'eventTitle', label: { en: 'Event Title', bn: 'ইভেন্টের শিরোনাম' }, type: 'text' },
  { key: 'eventType', label: { en: 'Event Type', bn: 'ইভেন্টের ধরন' }, type: 'select', options: EVENT_TYPES, optionLabels: EVENT_TYPE_LABELS, defaultValue: 'WEDDING' },
  { key: 'location', label: { en: 'Location', bn: 'অবস্থান' }, type: 'text' },
  { key: 'rating', label: { en: 'Rating (1-5)', bn: 'রেটিং (১-৫)' }, type: 'number', defaultValue: 5 },
  { key: 'quote', label: { en: 'Quote', bn: 'উদ্ধৃতি' }, type: 'textarea', required: true, full: true },
  { key: 'quoteBn', label: { en: 'Quote (Bangla)', bn: 'উদ্ধৃতি (বাংলা)' }, type: 'textarea', full: true },
  { key: 'avatar', label: { en: 'Avatar', bn: 'অবতার' }, type: 'image', full: true },
  { key: 'order', label: { en: 'Order', bn: 'ক্রম' }, type: 'number', defaultValue: 0 },
  { key: 'isPublished', label: { en: 'Published', bn: 'প্রকাশিত' }, type: 'switch', defaultValue: true },
]

const testimonialColumns: CrudColumn<Testimonial>[] = [
  { key: 'avatar', label: { en: 'Photo', bn: 'ছবি' }, render: (r) => thumb(r.avatar) },
  { key: 'clientName', label: { en: 'Client', bn: 'ক্লায়েন্ট' }, render: (r) => textCol(r.clientName, r.eventTitle || r.location) },
  { key: 'eventType', label: { en: 'Type', bn: 'ধরন' }, render: (r, lang) => mapLabel(EVENT_TYPE_LABELS, r.eventType || '', lang) },
  { key: 'rating', label: { en: 'Rating', bn: 'রেটিং' }, render: (r) => <span className="text-gold-deep dark:text-gold-bright">{r.rating}/5</span> },
  { key: 'isPublished', label: { en: 'Published', bn: 'প্রকাশিত' }, render: (r, lang) => publishedBadge(r.isPublished, lang) },
]

export function TestimonialsModule() {
  return (
    <SimpleCrud<Testimonial>
      config={{
        endpoint: '/api/admin/testimonials',
        title: { en: 'Testimonials', bn: 'প্রশংসাপত্র' },
        lead: { en: 'Kind words from the families and brands we serve.', bn: 'আমাদের সেবাপ্রাপ্ত পরিবার ও প্রতিষ্ঠানের স্নেহমাখন কথা।' },
        createLabel: { en: 'Add Testimonial', bn: 'প্রশংসাপত্র যোগ করুন' },
        fields: testimonialFields,
        columns: testimonialColumns,
        searchValue: (r) => `${r.clientName} ${r.eventTitle || ''} ${r.quote}`,
        toBody: (form) => ({
          clientName: String(form.clientName || '').trim(),
          clientNameBn: String(form.clientNameBn || '').trim() || undefined,
          eventTitle: String(form.eventTitle || '').trim() || undefined,
          eventType: String(form.eventType || 'WEDDING'),
          location: String(form.location || '').trim() || undefined,
          rating: parseNum(form.rating as string) ?? 5,
          quote: String(form.quote || '').trim(),
          quoteBn: String(form.quoteBn || '').trim() || undefined,
          avatar: String(form.avatar || '').trim() || undefined,
          order: parseNum(form.order as string) ?? 0,
          isPublished: Boolean(form.isPublished),
        }),
        rowName: (r) => r.clientName,
      }}
    />
  )
}

// ============================================================
// JOURNAL
// ============================================================

const journalFields: CrudField[] = [
  { key: 'title', label: { en: 'Title', bn: 'শিরোনাম' }, type: 'text', required: true, full: true },
  { key: 'titleBn', label: { en: 'Title (Bangla)', bn: 'শিরোনাম (বাংলা)' }, type: 'text', full: true },
  { key: 'slug', label: { en: 'Slug', bn: 'স্লাগ' }, type: 'text', hint: { en: 'Auto-generated from the title if left blank.', bn: 'খালি রাখলে শিরোনাম থেকে স্বয়ংক্রিয় হবে।' } },
  { key: 'category', label: { en: 'Category', bn: 'বিভাগ' }, type: 'select', options: BLOG_CATEGORIES, optionLabels: BLOG_CATEGORY_LABELS, defaultValue: 'INSPIRATION' },
  { key: 'excerpt', label: { en: 'Excerpt', bn: 'সারসংক্ষেপ' }, type: 'textarea', required: true, full: true },
  { key: 'excerptBn', label: { en: 'Excerpt (Bangla)', bn: 'সারসংক্ষেপ (বাংলা)' }, type: 'textarea', full: true },
  { key: 'content', label: { en: 'Content', bn: 'বিষয়বস্তু' }, type: 'textarea', required: true, full: true },
  { key: 'contentBn', label: { en: 'Content (Bangla)', bn: 'বিষয়বস্তু (বাংলা)' }, type: 'textarea', full: true },
  { key: 'coverImage', label: { en: 'Cover Image', bn: 'কভার ইমেজ' }, type: 'image', required: true, full: true },
  { key: 'author', label: { en: 'Author', bn: 'লেখক' }, type: 'text', defaultValue: 'VOW & VISION Editorial' },
  { key: 'readTime', label: { en: 'Read Time (min)', bn: 'পড়ার সময় (মিনিট)' }, type: 'number', defaultValue: 5 },
]

const journalColumns: CrudColumn<BlogPost>[] = [
  { key: 'coverImage', label: { en: 'Cover', bn: 'কভার' }, render: (r) => thumb(r.coverImage) },
  { key: 'title', label: { en: 'Title', bn: 'শিরোনাম' }, render: (r) => textCol(r.title, `/${r.slug}`) },
  { key: 'category', label: { en: 'Category', bn: 'বিভাগ' }, render: (r, lang) => mapLabel(BLOG_CATEGORY_LABELS, r.category, lang) },
  { key: 'author', label: { en: 'Author', bn: 'লেখক' }, render: (r) => <span className="text-xs text-muted-foreground">{r.author}</span> },
  { key: 'publishedAt', label: { en: 'Published', bn: 'প্রকাশকাল' }, render: (r, lang) => <span className="text-xs text-muted-foreground">{fmtDate(r.publishedAt, lang)}</span> },
]

export function JournalModule() {
  return (
    <SimpleCrud<BlogPost>
      config={{
        endpoint: '/api/admin/journal',
        title: { en: 'Journal', bn: 'জার্নাল' },
        lead: { en: 'Guides, trends and behind-the-scenes stories.', bn: 'গাইড, প্রবণতা ও অন্দরমহলের গল্প।' },
        createLabel: { en: 'New Article', bn: 'নতুন প্রবন্ধ' },
        fields: journalFields,
        columns: journalColumns,
        searchValue: (r) => `${r.title} ${r.slug} ${r.author}`,
        toBody: (form) => {
          const title = String(form.title || '').trim()
          const slug = String(form.slug || '').trim() || slugify(title)
          return {
            title,
            titleBn: String(form.titleBn || '').trim() || undefined,
            slug,
            category: String(form.category || 'INSPIRATION'),
            excerpt: String(form.excerpt || '').trim(),
            excerptBn: String(form.excerptBn || '').trim() || undefined,
            content: String(form.content || '').trim(),
            contentBn: String(form.contentBn || '').trim() || undefined,
            coverImage: String(form.coverImage || '').trim(),
            author: String(form.author || '').trim() || 'VOW & VISION Editorial',
            readTime: parseNum(form.readTime as string) ?? 5,
          }
        },
        rowName: (r) => r.title,
      }}
    />
  )
}

// ============================================================
// GALLERY
// ============================================================

const galleryFields: CrudField[] = [
  { key: 'title', label: { en: 'Title', bn: 'শিরোনাম' }, type: 'text', required: true },
  { key: 'titleBn', label: { en: 'Title (Bangla)', bn: 'শিরোনাম (বাংলা)' }, type: 'text' },
  { key: 'category', label: { en: 'Category', bn: 'বিভাগ' }, type: 'select', options: EVENT_TYPES, optionLabels: EVENT_TYPE_LABELS, defaultValue: 'WEDDING' },
  { key: 'imageUrl', label: { en: 'Image', bn: 'ছবি' }, type: 'image', required: true, full: true },
  { key: 'caption', label: { en: 'Caption', bn: 'ক্যাপশন' }, type: 'textarea', full: true },
  { key: 'order', label: { en: 'Order', bn: 'ক্রম' }, type: 'number', defaultValue: 0 },
  { key: 'isPublished', label: { en: 'Published', bn: 'প্রকাশিত' }, type: 'switch', defaultValue: true },
]

const galleryColumns: CrudColumn<GalleryItem>[] = [
  { key: 'imageUrl', label: { en: 'Image', bn: 'ছবি' }, render: (r) => thumb(r.imageUrl) },
  { key: 'title', label: { en: 'Title', bn: 'শিরোনাম' }, render: (r) => textCol(r.title, r.caption) },
  { key: 'category', label: { en: 'Category', bn: 'বিভাগ' }, render: (r, lang) => mapLabel(EVENT_TYPE_LABELS, r.category, lang) },
  { key: 'order', label: { en: 'Order', bn: 'ক্রম' }, render: (r) => <span className="text-xs text-muted-foreground">{r.order}</span> },
  { key: 'isPublished', label: { en: 'Published', bn: 'প্রকাশিত' }, render: (r, lang) => publishedBadge(r.isPublished, lang) },
]

export function GalleryModule() {
  return (
    <SimpleCrud<GalleryItem>
      config={{
        endpoint: '/api/admin/gallery',
        title: { en: 'Gallery', bn: 'গ্যালারি' },
        lead: { en: 'Editorial moments across weddings, galas and soirées.', bn: 'বিবাহ, গালা ও সোয়ারের সম্পাদকীয় মুহূর্তসমূহ।' },
        createLabel: { en: 'Add Gallery Item', bn: 'গ্যালারি আইটেম যোগ করুন' },
        fields: galleryFields,
        columns: galleryColumns,
        searchValue: (r) => `${r.title} ${r.caption || ''}`,
        toBody: (form) => ({
          title: String(form.title || '').trim(),
          titleBn: String(form.titleBn || '').trim() || undefined,
          category: String(form.category || 'WEDDING'),
          imageUrl: String(form.imageUrl || '').trim(),
          caption: String(form.caption || '').trim() || undefined,
          order: parseNum(form.order as string) ?? 0,
          isPublished: Boolean(form.isPublished),
        }),
        rowName: (r) => r.title,
      }}
    />
  )
}

// ============================================================
// TEAM
// ============================================================

const teamFields: CrudField[] = [
  { key: 'name', label: { en: 'Name', bn: 'নাম' }, type: 'text', required: true },
  { key: 'nameBn', label: { en: 'Name (Bangla)', bn: 'নাম (বাংলা)' }, type: 'text' },
  { key: 'role', label: { en: 'Role', bn: 'পদবি' }, type: 'text', required: true },
  { key: 'roleBn', label: { en: 'Role (Bangla)', bn: 'পদবি (বাংলা)' }, type: 'text' },
  { key: 'photo', label: { en: 'Photo', bn: 'ছবি' }, type: 'image', required: true, full: true },
  { key: 'bio', label: { en: 'Bio', bn: 'জীবনবৃত্তান্ত' }, type: 'textarea', full: true },
  { key: 'email', label: { en: 'Email', bn: 'ইমেইল' }, type: 'text' },
  { key: 'order', label: { en: 'Order', bn: 'ক্রম' }, type: 'number', defaultValue: 0 },
  { key: 'isActive', label: { en: 'Active', bn: 'সক্রিয়' }, type: 'switch', defaultValue: true },
]

const teamColumns: CrudColumn<TeamMember>[] = [
  { key: 'photo', label: { en: 'Photo', bn: 'ছবি' }, render: (r) => thumb(r.photo) },
  { key: 'name', label: { en: 'Name', bn: 'নাম' }, render: (r, lang) => textCol(lang === 'bn' ? r.nameBn || r.name : r.name, lang === 'bn' ? r.roleBn || r.role : r.role) },
  { key: 'email', label: { en: 'Email', bn: 'ইমেইল' }, render: (r) => <span className="text-xs text-muted-foreground">{r.email || '—'}</span> },
  { key: 'order', label: { en: 'Order', bn: 'ক্রম' }, render: (r) => <span className="text-xs text-muted-foreground">{r.order}</span> },
  { key: 'isActive', label: { en: 'Active', bn: 'সক্রিয়' }, render: (r, lang) => publishedBadge(r.isActive, lang) },
]

export function TeamModule() {
  return (
    <SimpleCrud<TeamMember>
      config={{
        endpoint: '/api/admin/team',
        title: { en: 'Team', bn: 'টিম' },
        lead: { en: 'The planners, designers and producers of the atelier.', bn: 'আটেলিয়ের পরিকল্পনাকারী, ডিজাইনার ও প্রোডিউসারগণ।' },
        createLabel: { en: 'Add Team Member', bn: 'টিম সদস্য যোগ করুন' },
        fields: teamFields,
        columns: teamColumns,
        searchValue: (r) => `${r.name} ${r.role} ${r.email || ''}`,
        toBody: (form) => ({
          name: String(form.name || '').trim(),
          nameBn: String(form.nameBn || '').trim() || undefined,
          role: String(form.role || '').trim(),
          roleBn: String(form.roleBn || '').trim() || undefined,
          photo: String(form.photo || '').trim(),
          bio: String(form.bio || '').trim() || undefined,
          email: String(form.email || '').trim() || undefined,
          order: parseNum(form.order as string) ?? 0,
          isActive: Boolean(form.isActive),
        }),
        rowName: (r) => r.name,
      }}
    />
  )
}
