import type { EventStatus } from './events'

export type BookingStatus = 'CONFIRMED' | 'CANCELLED'
export type RefundStatus = 'PENDING' | 'SUCCEEDED' | 'FAILED'

export interface Booking {
  id: string
  holdId: string
  seatId: string
  userId: string
  eventId: string
  priceCents: number
  ticketRef: string
  status: BookingStatus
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
