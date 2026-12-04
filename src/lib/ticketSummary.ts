import type { Booking, Ticket } from '../types/bookings'
import { hasEventEnded } from './eventTime'
import { seatLabel } from './seatLabel'

export type TicketState = 'active' | 'partial' | 'cancelled' | 'ended'

/** What the buyer needs at a glance: which seats are still live, what they cost, and the overall state. */
export function summarizeTicket(ticket: Ticket) {
  const live = ticket.bookings.filter((b) => b.status === 'CONFIRMED')
  const cancelledCount = ticket.bookings.length - live.length
  const liveCents = live.reduce((sum, b) => sum + b.priceCents, 0)
  const allCents = ticket.bookings.reduce((sum, b) => sum + b.priceCents, 0)

  const state: TicketState =
    live.length === 0
      ? 'cancelled'
      : hasEventEnded(ticket.event)
        ? 'ended'
        : cancelledCount > 0
          ? 'partial'
          : 'active'

  return { live, cancelledCount, liveCents, allCents, state }
}

export function bookingSeatLabel(booking: Booking): string {
  return booking.seat
    ? seatLabel(booking.seat.row, booking.seat.col, booking.seat.section.rows)
    : 'Seat'
}

/** Day-of-month and short month for the date block; stored dates are UTC calendar days. */
export function dateBlock(date: string) {
  const d = new Date(date)
  return {
    day: d.toLocaleDateString(undefined, { day: 'numeric', timeZone: 'UTC' }),
    month: d.toLocaleDateString(undefined, { month: 'short', timeZone: 'UTC' }),
  }
}
