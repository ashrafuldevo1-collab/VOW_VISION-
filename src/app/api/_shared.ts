// ============================================================
// VOW & VISION — Shared helpers for API route handlers.
// Private module (underscore folder/file names are not routed).
// ============================================================
import { NextRequest, NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'
import { db } from '@/lib/db'
import { bad, forbidden, getAdminSession, getClientSession, jsonArr } from '@/lib/api-utils'
import type { SessionPayload } from '@/lib/auth'
import type {
  EventPackage,
  Venue,
  Vendor,
  Guest,
  PlanningTask,
  EventTimeline,
  Booking,
  Quotation,
} from '@prisma/client'
import { EVENT_TYPE_LABELS, GUEST_CATEGORIES } from '@/lib/constants'

// --- Guards -----------------------------------------------------

export async function requireAdminSession(req: NextRequest): Promise<SessionPayload | null> {
  return getAdminSession(req)
}

export function insufficientRole() {
  return forbidden('Insufficient role')
}

export function isSuperOrManager(session: SessionPayload): boolean {
  return session.role === 'SUPER_ADMIN' || session.role === 'MANAGER'
}

// --- Error helpers ------------------------------------------------

/** Thrown inside db.$transaction to abort with a 409 conflict response. */
export class ConflictError extends Error {
  constructor(message = 'Conflict') {
    super(message)
    this.name = 'ConflictError'
  }
}

/** Prisma unique-constraint violation check (P2002). */
export function isUniqueViolation(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    (err as { code?: string }).code === 'P2002'
  )
}

/** Standard catch-block mapper: ConflictError -> 409, P2002 -> 409, else 500. */
export function errorResponse(err: unknown, conflictMessage = 'Value already exists'): NextResponse {
  if (err instanceof ConflictError) return bad(conflictMessage, 409)
  if (isUniqueViolation(err)) return bad(conflictMessage, 409)
  return bad(err instanceof Error ? err.message : 'Server error', 500)
}

// --- Slugs & codes -------------------------------------------------

export function slugify(input: string): string {
  const slug = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
  return slug || 'item'
}

export function generateAccessCode(): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let letters = ''
  for (let i = 0; i < 4; i++) letters += alphabet[Math.floor(Math.random() * alphabet.length)]
  let digits = ''
  for (let i = 0; i < 4; i++) digits += String(Math.floor(Math.random() * 10))
  return `VV-${letters}-${digits}`
}

/** Generate an access code and verify uniqueness (retries up to 8 times). */
export async function createUniqueAccessCode(): Promise<string> {
  for (let i = 0; i < 8; i++) {
    const code = generateAccessCode()
    const exists = await db.client.findUnique({ where: { accessCode: code } })
    if (!exists) return code
  }
  return `VV-${Date.now().toString(36).toUpperCase().slice(-4)}-${String(Date.now() % 10000).padStart(4, '0')}`
}

/** Same as createUniqueAccessCode but inside a transaction client. */
export async function createUniqueAccessCodeTx(tx: Prisma.TransactionClient): Promise<string> {
  for (let i = 0; i < 8; i++) {
    const code = generateAccessCode()
    const exists = await tx.client.findUnique({ where: { accessCode: code } })
    if (!exists) return code
  }
  return `VV-${Date.now().toString(36).toUpperCase().slice(-4)}-${String(Date.now() % 10000).padStart(4, '0')}`
}

// --- Labels --------------------------------------------------------

export function eventTypeLabel(type: string): string {
  return EVENT_TYPE_LABELS[type]?.en ?? type
}

export function strictGuestCategory(value: string): string | null {
  const up = value.trim().toUpperCase()
  return (GUEST_CATEGORIES as readonly string[]).includes(up) ? up : null
}

export function normalizeGuestCategory(value: string | undefined | null, fallback = 'FRIENDS'): string {
  if (!value) return fallback
  const up = value.trim().toUpperCase()
  return (GUEST_CATEGORIES as readonly string[]).includes(up) ? up : fallback
}

// --- Model mappers ---------------------------------------------------

export interface PublicPackageShape {
  id: string
  name: string
  nameBn: string | null
  slug: string
  category: string
  description: string
  descriptionBn: string | null
  coverImage: string
  gallery: string[]
  startingPrice: number
  currency: string
  pricingType: string
  includedServices: { en: string; bn: string }[]
  addOns: { en: string; bn: string; price: number | string }[]
  guestCapacity: string | null
  duration: string | null
  featured: boolean
  isAvailable: boolean
  order: number
}

export function mapPackage(p: EventPackage): PublicPackageShape {
  return {
    id: p.id,
    name: p.name,
    nameBn: p.nameBn,
    slug: p.slug,
    category: p.category,
    description: p.description,
    descriptionBn: p.descriptionBn,
    coverImage: p.coverImage,
    gallery: jsonArr<string>(p.gallery),
    startingPrice: p.startingPrice,
    currency: p.currency,
    pricingType: p.pricingType,
    includedServices: jsonArr<{ en: string; bn: string }>(p.includedServices),
    addOns: jsonArr<{ en: string; bn: string; price: number | string }>(p.addOns),
    guestCapacity: p.guestCapacity,
    duration: p.duration,
    featured: p.featured,
    isAvailable: p.isAvailable,
    order: p.order,
  }
}

export function mapVenue(v: Venue) {
  return {
    id: v.id,
    name: v.name,
    nameBn: v.nameBn,
    slug: v.slug,
    type: v.type,
    description: v.description,
    descriptionBn: v.descriptionBn,
    location: v.location,
    locationBn: v.locationBn,
    capacityMin: v.capacityMin,
    capacityMax: v.capacityMax,
    priceFrom: v.priceFrom,
    coverImage: v.coverImage,
    images: jsonArr<string>(v.images),
    amenities: jsonArr<{ en: string; bn: string }>(v.amenities),
    isActive: v.isActive,
    isFeatured: v.isFeatured,
  }
}

export function mapPublicVenue(v: Venue) {
  const full = mapVenue(v)
  return {
    id: full.id,
    name: full.name,
    nameBn: full.nameBn,
    slug: full.slug,
    type: full.type,
    description: full.description,
    descriptionBn: full.descriptionBn,
    location: full.location,
    locationBn: full.locationBn,
    capacityMin: full.capacityMin,
    capacityMax: full.capacityMax,
    priceFrom: full.priceFrom,
    coverImage: full.coverImage,
    images: full.images,
    amenities: full.amenities,
    isFeatured: full.isFeatured,
  }
}

export function mapVendor(v: Vendor) {
  return {
    id: v.id,
    businessName: v.businessName,
    businessNameBn: v.businessNameBn,
    category: v.category,
    contactPerson: v.contactPerson,
    phone: v.phone,
    email: v.email,
    description: v.description,
    coverImage: v.coverImage,
    portfolioImages: jsonArr<string>(v.portfolioImages),
    serviceAreas: jsonArr<string>(v.serviceAreas),
    availabilityStatus: v.availabilityStatus,
    rating: v.rating,
    adminNotes: v.adminNotes,
    isActive: v.isActive,
  }
}

export function mapPublicVendor(v: Vendor) {
  return {
    id: v.id,
    businessName: v.businessName,
    businessNameBn: v.businessNameBn,
    category: v.category,
    contactPerson: v.contactPerson,
    phone: v.phone,
    email: v.email,
    description: v.description,
    coverImage: v.coverImage,
    portfolioImages: jsonArr<string>(v.portfolioImages),
    serviceAreas: jsonArr<string>(v.serviceAreas),
    availabilityStatus: v.availabilityStatus,
    rating: v.rating,
  }
}

export function mapGuest(g: Guest) {
  return {
    id: g.id,
    name: g.name,
    email: g.email,
    phone: g.phone,
    category: g.category,
    rsvpStatus: g.rsvpStatus,
    tableAssignment: g.tableAssignment,
    dietaryPreference: g.dietaryPreference,
    plusOne: g.plusOne,
    rsvpToken: g.rsvpToken,
    respondedAt: g.respondedAt,
  }
}

export function mapTask(t: PlanningTask) {
  return {
    id: t.id,
    title: t.title,
    titleBn: t.titleBn,
    category: t.category,
    dueDate: t.dueDate,
    status: t.status,
    assignee: t.assignee,
    order: t.order,
  }
}

export function mapTimeline(t: EventTimeline) {
  return {
    id: t.id,
    time: t.time,
    title: t.title,
    titleBn: t.titleBn,
    description: t.description,
    order: t.order,
  }
}

export type BookingWithRelations = Booking & {
  pkg: EventPackage | null
  _count?: { quotations: number }
}

export function mapBookingAdmin(b: BookingWithRelations) {
  return {
    id: b.id,
    fullName: b.fullName,
    phone: b.phone,
    email: b.email,
    eventType: b.eventType,
    preferredDate: b.preferredDate,
    venuePreference: b.venuePreference,
    guestCount: b.guestCount,
    estimatedBudget: b.estimatedBudget,
    eventLocation: b.eventLocation,
    specialRequirements: b.specialRequirements,
    referenceImages: jsonArr<string>(b.referenceImages),
    status: b.status,
    adminNotes: b.adminNotes,
    rejectionReason: b.rejectionReason,
    createdAt: b.createdAt,
    updatedAt: b.updatedAt,
    eventId: b.eventId,
    package: b.pkg ? { id: b.pkg.id, name: b.pkg.name, slug: b.pkg.slug } : null,
    hasQuotation: b._count ? b._count.quotations > 0 : false,
  }
}

export function mapQuotation(q: Quotation) {
  return {
    id: q.id,
    title: q.title,
    bookingId: q.bookingId,
    eventId: q.eventId,
    lineItems: jsonArr<{ description: string; amount: number }>(q.lineItems),
    totalAmount: q.totalAmount,
    notes: q.notes,
    validUntil: q.validUntil,
    status: q.status,
    createdAt: q.createdAt,
  }
}

// --- Client workspace helpers -----------------------------------------

export async function clientEventSummaries(clientId: string) {
  const events = await db.event.findMany({
    where: { clientId },
    include: { venue: true, pkg: true },
    orderBy: { createdAt: 'desc' },
  })
  return events.map((e) => ({
    id: e.id,
    title: e.title,
    type: e.type,
    status: e.status,
    eventDate: e.eventDate,
    venueName: e.venue?.name ?? null,
    venueSlug: e.venue?.slug ?? null,
    venueImage: e.venue?.coverImage ?? null,
    packageId: e.pkg?.id ?? null,
    packageName: e.pkg?.name ?? null,
  }))
}

// --- Venue availability helpers ---------------------------------------

/** Conflict-check a venue+date pair inside a transaction; throws ConflictError. */
export async function assertVenueFreeTx(tx: Prisma.TransactionClient, venueId: string, dateIso: string) {
  const conflict = await tx.venueAvailability.findFirst({
    where: { venueId, date: dateIso, status: { in: ['BOOKED', 'BLOCKED'] } },
  })
  if (conflict) throw new ConflictError()
}

/** Create (or reassert) the BOOKED availability row inside a transaction. */
export async function bookVenueDateTx(tx: Prisma.TransactionClient, venueId: string, dateIso: string) {
  await tx.venueAvailability.upsert({
    where: { venueId_date: { venueId, date: dateIso } },
    create: { venueId, date: dateIso, status: 'BOOKED' },
    update: { status: 'BOOKED' },
  })
}

/** Validate FK references exist; returns the name of the first invalid field or null. */
export async function firstInvalidRef(refs: {
  venueId?: string
  packageId?: string
  coordinatorId?: string
  clientId?: string
  eventId?: string
  vendorId?: string
  bookingId?: string
}): Promise<string | null> {
  if (refs.venueId && !(await db.venue.findUnique({ where: { id: refs.venueId } }))) return 'venueId'
  if (refs.packageId && !(await db.eventPackage.findUnique({ where: { id: refs.packageId } }))) return 'packageId'
  if (refs.coordinatorId && !(await db.adminUser.findUnique({ where: { id: refs.coordinatorId } }))) return 'coordinatorId'
  if (refs.clientId && !(await db.client.findUnique({ where: { id: refs.clientId } }))) return 'clientId'
  if (refs.eventId && !(await db.event.findUnique({ where: { id: refs.eventId } }))) return 'eventId'
  if (refs.vendorId && !(await db.vendor.findUnique({ where: { id: refs.vendorId } }))) return 'vendorId'
  if (refs.bookingId && !(await db.booking.findUnique({ where: { id: refs.bookingId } }))) return 'bookingId'
  return null
}

// --- CSV helpers -------------------------------------------------------

export function csvEscapeCell(value: string | null | undefined): string {
  if (value === null || value === undefined) return ''
  const s = String(value)
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`
  return s
}

export function guestsToCsv(guests: Guest[]): string {
  const header = 'name,email,phone,category,rsvpStatus,tableAssignment,dietaryPreference'
  const lines = guests.map((g) =>
    [g.name, g.email, g.phone, g.category, g.rsvpStatus, g.tableAssignment, g.dietaryPreference]
      .map(csvEscapeCell)
      .join(',')
  )
  return [header, ...lines].join('\r\n')
}

export function csvResponse(csv: string, filename: string): NextResponse {
  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'no-store',
    },
  })
}

/** Minimal RFC-4180-ish CSV parser: handles quoted cells, escaped quotes, \n and \r\n. */
export function parseCsv(csv: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let inQuotes = false
  for (let i = 0; i < csv.length; i++) {
    const ch = csv[i]
    if (inQuotes) {
      if (ch === '"') {
        if (csv[i + 1] === '"') {
          cell += '"'
          i++
        } else {
          inQuotes = false
        }
      } else {
        cell += ch
      }
    } else if (ch === '"') {
      inQuotes = true
    } else if (ch === ',') {
      row.push(cell)
      cell = ''
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && csv[i + 1] === '\n') i++
      row.push(cell)
      cell = ''
      rows.push(row)
      row = []
    } else {
      cell += ch
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell)
    rows.push(row)
  }
  return rows
}
