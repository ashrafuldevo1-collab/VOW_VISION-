// ============================================================
// VOW & VISION — Client workspace types (mirrors API contract)
// ============================================================

export interface ClientEventSummary {
  id: string
  title: string
  type: string
  status: string
  eventDate: string
  venueName?: string | null
  venueSlug?: string | null
  venueImage?: string | null
  packageId?: string | null
  packageName?: string | null
}

export interface WorkspaceSession {
  client: { id: string; name: string }
  events: ClientEventSummary[]
}

export interface WorkspaceEventDetails {
  id: string
  title: string
  type: string
  status: string
  eventDate: string
  guestCount: number | null
  location: string | null
  description: string | null
  specialRequirements: string | null
  venue: { id: string; name: string; location: string | null; coverImage: string | null } | null
  package: { id: string; name: string; slug: string | null } | null
  coordinator: { name: string } | null
  client: { name: string }
}

export interface TimelineItem {
  id: string
  time: string
  title: string
  titleBn: string | null
  description: string | null
  order: number
}

export interface TaskItem {
  id: string
  title: string
  titleBn: string | null
  category: string
  dueDate: string | null
  status: string
  assignee: string | null
  order: number
}

export interface BudgetItem {
  id: string
  category: string
  description: string | null
  estimatedAmount: number
  actualAmount: number | null
  status: string
}

export interface PaymentItem {
  id: string
  amount: number
  method: string
  reference: string | null
  note: string | null
  paidAt: string
}

export interface BudgetDetails {
  id: string
  estimatedTotal: number
  items: BudgetItem[]
  payments: PaymentItem[]
}

export interface GuestItem {
  id: string
  name: string
  email: string | null
  phone: string | null
  category: string
  rsvpStatus: string
  tableAssignment: string | null
  dietaryPreference: string | null
  plusOne: boolean
  rsvpToken: string
  respondedAt: string | null
}

export interface VendorAssignmentItem {
  id: string
  vendorName: string
  vendorCategory: string
  role: string | null
  status: string
  cost: number | null
}

export interface DocumentItem {
  id: string
  name: string
  url: string
  type: string
  isPrivate: boolean
  uploadedAt: string
}

export interface QuotationItem {
  id: string
  title: string
  totalAmount: number
  status: string
  validUntil: string | null
}

export interface MeetingItem {
  id: string
  name: string
  email: string
  phone: string
  preferredDate: string
  preferredTime: string
  status: string
  message: string | null
}

export type NotificationKind = 'INFO' | 'SUCCESS' | 'WARNING' | string

export interface NotificationItem {
  id: string
  title: string
  message: string | null
  kind: NotificationKind
  isRead: boolean
  createdAt: string
}

export interface WorkspacePayload {
  event: WorkspaceEventDetails
  timelines: TimelineItem[]
  tasks: TaskItem[]
  budget: BudgetDetails | null
  guests: GuestItem[]
  vendors: VendorAssignmentItem[]
  documents: DocumentItem[]
  quotations: QuotationItem[]
  meetings: MeetingItem[]
  notifications: NotificationItem[]
}

export type GuestInputPayload = {
  name: string
  email?: string
  phone?: string
  category?: string
  tableAssignment?: string
  dietaryPreference?: string
  plusOne?: boolean
  rsvpStatus?: string
}

/** Props every workspace tab receives from the shell. */
export interface TabProps {
  data: WorkspacePayload
  eventId: string
  updateCache: (updater: (payload: WorkspacePayload) => WorkspacePayload) => void
  refresh: () => void
}
