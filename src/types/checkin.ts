export type CheckInOutcome = 'CHECKED_IN' | 'ALREADY_CHECKED_IN' | 'CANCELLED'

export interface CheckInSeat {
  bookingId: string
  label: string
  status: 'CONFIRMED' | 'CANCELLED'
  checkedInAt: string | null
}

export interface CheckInTicket {
  ticketRef: string
  buyerName: string
  /** Seats still valid on the ticket, how many have gone in, how many are left. */
  totalSeats: number
  enteredSeats: number
  remainingSeats: number
  seats: CheckInSeat[]
  /** Present only on the response to a check-in. */
  results?: { bookingId: string; label: string; outcome: CheckInOutcome }[]
}
