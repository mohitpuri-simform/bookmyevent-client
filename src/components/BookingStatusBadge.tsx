import { Badge } from '@/components/ui/badge'
import type { Booking } from '../types/bookings'

/** Shows nothing for a live booking; says what happened (and to the money) once cancelled. */
export function BookingStatusBadge({
  booking,
}: {
  booking: Pick<Booking, 'status' | 'refundStatus'>
}) {
  if (booking.status !== 'CANCELLED') return null

  const refund =
    booking.refundStatus === 'SUCCEEDED'
      ? 'Refunded'
      : booking.refundStatus === 'FAILED'
        ? 'Refund needs attention'
        : 'Refund pending'

  return (
    <Badge variant={booking.refundStatus === 'FAILED' ? 'destructive' : 'secondary'}>
      Cancelled &middot; {refund}
    </Badge>
  )
}
