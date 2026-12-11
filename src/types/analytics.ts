export type AnalyticsRange = '7d' | '30d' | '90d' | 'all'

export interface PeriodKpis {
  grossCents: number
  seatsSold: number
  avgSeatPriceCents: number
  /** Checked-in seats / seats sold, 0..1; null when nothing was sold. */
  checkInRate: number | null
  /** What the organiser actually earns (credited wallet entries). */
  netCents: number
}

export interface AnalyticsKpis extends PeriodKpis {
  discountCents: number
  orders: number
  checkedIn: number
  cancelledSeats: number
  refundedCents: number
  /** Cancelled / (sold + cancelled), 0..1; null when there were no bookings. */
  refundRate: number | null
  platformFeeCents: number
  stripeFeeCents: number
}

export interface SalesPoint {
  /** YYYY-MM-DD (UTC); for the "all" range, the start of the week. */
  date: string
  seats: number
  revenueCents: number
}

export interface TicketTypeBreakdown {
  name: string
  sold: number
  revenueCents: number
  avgPriceCents: number
}

export interface HeatmapCell {
  /** 0 = Sunday … 6 = Saturday */
  weekday: number
  /** Start hour of the 3-hour bucket (0, 3 … 21) */
  hour: number
  orders: number
}

export interface SectionBreakdown {
  sectionId: string
  name: string
  priceCents: number
  capacity: number
  sold: number
  revenueCents: number
}

export interface EventBreakdown {
  eventId: string
  name: string
  date: string
  endDate: string
  venueCity: string
  status: string
  capacity: number
  sold: number
  revenueCents: number
}

export interface CouponBreakdown {
  couponId: string
  code: string
  eventId: string
  eventName: string
  discountType: 'PERCENT' | 'FIXED'
  value: number
  maxUses: number
  used: number
  discountCents: number
}

export interface LiveCheckIn {
  eventId: string
  eventName: string
  eventDate: string
  eventEndDate: string
  venueCity: string
  phase: 'LIVE' | 'UPCOMING' | 'ENDED'
  totalSeats: number
  checkedIn: number
  checkedInLast15Min: number
}

export interface RecentOrder {
  ticketId: string
  buyerName: string
  eventName: string
  sectionName: string
  seats: number
  amountCents: number
  createdAt: string
}

export interface OrganiserAnalytics {
  scope: { eventId: string | null; eventName: string | null }
  range: AnalyticsRange
  kpis: AnalyticsKpis
  /** The period right before this one; null for "all time". */
  previous: PeriodKpis | null
  fill: { capacity: number; sold: number; rate: number }
  salesOverTime: SalesPoint[]
  /** Same length as `salesOverTime`, index-aligned; null for "all time". */
  previousSalesOverTime: SalesPoint[] | null
  ticketTypes: TicketTypeBreakdown[]
  heatmap: HeatmapCell[]
  /** Set when a single event is selected. */
  bySection: SectionBreakdown[] | null
  /** Set when viewing all events. */
  byEvent: EventBreakdown[] | null
  coupons: CouponBreakdown[]
  checkIn: LiveCheckIn | null
  recentOrders: RecentOrder[]
}
