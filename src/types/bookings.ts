import type { EventStatus } from './events'

export type BookingStatus = 'CONFIRMED' | 'CANCELLED'
export type RefundStatus = 'PENDING' | 'SUCCEEDED' | 'FAILED'

export interface Booking {
  id: string
  holdId: string
  seatId: string
  userId: string
  eventId: string
  /** What was actually paid for this seat, after any coupon. */
  priceCents: number
  discountCents: number
  /** The ticket (one reference per purchase per event) this seat belongs to. */
  ticket?: { id: string; ticketRef: string }
  status: BookingStatus
  /** Set once the seat has been scanned at the door. */
  checkedInAt?: string | null
  cancelledAt: string | null
  cancelledBy: 'USER' | 'ORGANISER' | null
  /** null while the booking is live; tracks the Stripe refund once cancelled. */
  refundStatus: RefundStatus | null
  /** What we refund (price minus any Stripe fee withheld). null while the booking is live. */
  refundAmountCents: number | null
  /** Stripe's non-refundable processing fee withheld from the buyer on a buyer-initiated cancel. */
  stripeFeeWithheldCents: number
  refundedCents: number
  createdAt: string
  event?: {
    id: string
    name: string
    venueStreet: string
    venueCity: string
    venueState: string
    date: string
    endDate: string
    status: EventStatus
  }
  user?: {
    id: string
    name: string
    email: string
  }
  seat?: {
    row: number
    col: number
    section: {
      name: string
      rows: number
    }
  }
}

/** What cancelling a booking would refund; the fee fields are null until Stripe's fee is known. */
export interface CancellationPreview {
  priceCents: number
  stripeFeeCents: number | null
  refundCents: number | null
  canCancel: boolean
}

/**
 * What the buyer sees as one ticket: a single reference for everything bought for
 * one event in one payment. Each seat is its own booking, so each can be cancelled
 * (and refunded) independently of the others.
 */
export interface Ticket {
  id: string
  ticketRef: string
  eventId: string
  createdAt: string
  event: NonNullable<Booking['event']>
  bookings: Booking[]
}
