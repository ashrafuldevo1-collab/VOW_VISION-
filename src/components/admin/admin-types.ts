// ============================================================
// VOW & VISION — Admin dashboard shared API types
// Shapes mirror the /api/admin/* contract (client-side only).
// ============================================================

export interface AdminInfo {
  name: string
  email: string
  role: string
}

// ---------- System / overview ----------

export interface StatsPayload {
  stats: {
    totalEvents: number
    upcomingEvents: number
    completedEvents: number
    pendingInquiries: number
    activeClients: number
    totalVendors: number
    revenueTotal: number
    upcomingConsultations: number
    unreadNotifications: number
  }
  recentBookings: RecentBooking[]
  recentActivity: ActivityLogEntry[]
  eventsByType: { type: string; count: number }[]
}

export interface RecentBooking {
  id: string
  fullName: string
  eventType: string
  preferredDate: string
  status: string
}

export interface ActivityLogEntry {
  id: string
  actor: string
  action: string
  entity?: string | null
  entityId?: string | null
  details?: string | null
  createdAt: string
}

export interface AdminNotification {
  id: string
  title: string
  message: string
  kind: string
  isRead: boolean
  createdAt: string
}

// ---------- Bookings ----------

export interface Booking {
  id: string
  fullName: string
  phone: string
  email: string
  eventType: string
  preferredDate: string
  venuePreference?: string | null
  guestCount?: number | null
  estimatedBudget?: string | null
  eventLocation?: string | null
  specialRequirements?: string | null
  referenceImages?: string[] | string | null
  status: string
  adminNotes?: string | null
  rejectionReason?: string | null
  createdAt: string
  package?: { id: string; name: string; slug?: string } | null
  eventId?: string | null
  hasQuotation?: boolean
}

// ---------- Events ----------

export interface EntityRef {
  id: string
  name: string
}

export interface EventListItem {
  id: string
  title: string
  type: string
  status: string
  eventDate?: string | null
  guestCount?: number | null
  estimatedBudget?: number | null
  location?: string | null
  createdAt: string
  client?: EntityRef | null
  venue?: EntityRef | null
  package?: EntityRef | null
  coordinator?: EntityRef | null
  guestsCount?: number
  tasksTotal?: number
  tasksDone?: number
  hasBudget?: boolean
}

export interface TimelineEntry {
  id: string
  time: string
  title: string
  titleBn?: string | null
  description?: string | null
  order?: number
}

export interface TaskEntry {
  id: string
  title: string
  titleBn?: string | null
  category: string
  dueDate?: string | null
  status: string
  assignee?: string | null
}

export interface Guest {
  id: string
  eventId: string
  name: string
  email?: string | null
  phone?: string | null
  category: string
  rsvpStatus: string
  tableAssignment?: string | null
  dietaryPreference?: string | null
  plusOne: boolean
  rsvpToken: string
  respondedAt?: string | null
  createdAt: string
}

export interface VendorAssignment {
  id: string
  vendorId: string
  eventId: string
  role?: string | null
  status: string
  cost?: number | null
  assignedAt: string
  vendor: { id: string; businessName: string; category: string }
  event?: { id: string; title: string }
}

export interface EventDocument {
  id: string
  eventId: string
  name: string
  url: string
  type: string
  isPrivate: boolean
  uploadedAt: string
}

export interface QuotationLineItem {
  description: string
  amount: number
}

export interface Quotation {
  id: string
  title: string
  bookingId?: string | null
  eventId?: string | null
  lineItems: QuotationLineItem[]
  totalAmount: number
  notes?: string | null
  validUntil?: string | null
  status: string
  createdAt: string
}

export interface BudgetItem {
  id: string
  category: string
  description: string
  estimatedAmount: number
  actualAmount?: number | null
  status: string
}

export interface Payment {
  id: string
  amount: number
  method: string
  reference?: string | null
  note?: string | null
  paidAt: string
}

export interface BudgetData {
  id: string
  eventId: string
  estimatedTotal: number
  items: BudgetItem[]
  payments: Payment[]
}

export interface EventDetailPayload {
  event: EventListItem & {
    description?: string | null
    specialRequirements?: string | null
    referenceImages?: string[] | string | null
  }
  timelines: TimelineEntry[]
  tasks: TaskEntry[]
  guests: Guest[]
  budget: BudgetData | null
  vendorAssignments: VendorAssignment[]
  documents: EventDocument[]
  quotations: Quotation[]
}

// ---------- Clients / consultations ----------

export interface Client {
  id: string
  accessCode: string
  name: string
  email?: string | null
  phone?: string | null
  notes?: string | null
  eventsCount?: number
  createdAt: string
}

export interface Consultation {
  id: string
  name: string
  email: string
  phone: string
  eventType?: string | null
  preferredDate: string
  preferredTime?: string | null
  message?: string | null
  status: string
  adminNotes?: string | null
  createdAt: string
}

// ---------- Catalog ----------

export interface LPair {
  en: string
  bn: string
}

export interface Vendor {
  id: string
  businessName: string
  businessNameBn?: string | null
  category: string
  contactPerson?: string | null
  phone?: string | null
  email?: string | null
  description: string
  coverImage?: string | null
  portfolioImages: string[] | string
  serviceAreas: string[] | string
  adminNotes?: string | null
  availabilityStatus: string
  rating: number
  isActive: boolean
}

export interface Venue {
  id: string
  name: string
  nameBn?: string | null
  slug?: string
  type: string
  description: string
  descriptionBn?: string | null
  location: string
  locationBn?: string | null
  capacityMin: number
  capacityMax: number
  priceFrom: number
  coverImage: string
  images: string[] | string
  amenities: LPair[] | string
  isActive: boolean
  isFeatured: boolean
}

export interface VenueAvailability {
  id: string
  venueId: string
  date: string
  status: string
}

export interface EventPackage {
  id: string
  name: string
  nameBn?: string | null
  slug?: string
  category: string
  description: string
  descriptionBn?: string | null
  coverImage: string
  gallery: string[] | string
  startingPrice: number
  currency?: string
  pricingType: string
  includedServices: LPair[] | string
  addOns: (LPair & { price: number })[] | string
  guestCapacity?: string | null
  duration?: string | null
  featured: boolean
  isAvailable: boolean
  order: number
}

// ---------- CMS ----------

export interface Testimonial {
  id: string
  clientName: string
  clientNameBn?: string | null
  eventTitle?: string | null
  eventType?: string | null
  location?: string | null
  quote: string
  quoteBn?: string | null
  rating: number
  avatar?: string | null
  isPublished: boolean
  order: number
  createdAt?: string
}

export interface BlogPost {
  id: string
  title: string
  titleBn?: string | null
  slug: string
  excerpt: string
  excerptBn?: string | null
  content: string
  contentBn?: string | null
  coverImage: string
  category: string
  author: string
  readTime: number
  publishedAt?: string
  isPublished?: boolean
}

export interface GalleryItem {
  id: string
  title: string
  titleBn?: string | null
  category: string
  imageUrl: string
  caption?: string | null
  order: number
  isPublished: boolean
}

export interface TeamMember {
  id: string
  name: string
  nameBn?: string | null
  role: string
  roleBn?: string | null
  bio?: string | null
  bioBn?: string | null
  photo: string
  email?: string | null
  order: number
  isActive: boolean
}

export interface EventCategory {
  id: string
  key: string
  name: string
  nameBn?: string | null
  tagline?: string | null
  taglineBn?: string | null
  description?: string | null
  descriptionBn?: string | null
  longDescription?: string | null
  longDescriptionBn?: string | null
  heroImage?: string | null
  gallery: string[] | string
  highlights?: unknown[]
  order: number
  isPublished: boolean
}

// ---------- Media & settings ----------

export interface MediaAsset {
  id: string
  name: string
  url: string
  source: string
  folder: string
  sizeBytes?: number | null
  uploadedAt: string
}

export interface HeroSettings {
  headlineEn1?: string
  headlineEn2?: string
  headlineBn1?: string
  headlineBn2?: string
  subEn?: string
  subBn?: string
  images?: string[]
}

export interface AboutSettings {
  leadEn?: string
  leadBn?: string
  stats?: { events?: number; destinations?: number; years?: number }
  images?: string[]
}

export interface SocialSettings {
  instagram?: string
  facebook?: string
  pinterest?: string
  youtube?: string
  whatsapp?: string
}

export interface SeoSettings {
  titleSuffix?: string
  ogImage?: string
}

export interface ThemeSettings {
  accent?: string
  footerNote?: string
}

export interface SiteSettings {
  hero?: HeroSettings
  about?: AboutSettings
  social?: SocialSettings
  seo?: SeoSettings
  theme?: ThemeSettings
}
