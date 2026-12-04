import { AlertTriangle, ArrowLeft, Loader2, MapPin } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { BookingStatusBadge } from '../../components/BookingStatusBadge'
import { ConfirmButton } from '../../components/ConfirmButton'
import { useCancelBookingMutation } from '../../hooks/bookings/useCancelBookingMutation'
import { useCancellationPreviewQuery } from '../../hooks/bookings/useCancellationPreviewQuery'
import { routes } from '../../constants/routes'
import { useMyBookingQuery } from '../../hooks/bookings/useMyBookingQuery'
import { posterGradient, posterIcon } from '../../lib/eventPoster'
import { seatLabel } from '../../lib/seatLabel'
import { formatEventEnd, formatEventStart, hasEventEnded } from '../../lib/eventTime'
import { formatVenue } from '../../lib/venue'
import type { Booking } from '../../types/bookings'

const dollars = (cents: number) => `$${(cents / 100).toFixed(2)}`

function RefundNotice({ booking }: { booking: Booking }) {
  const price = booking.priceCents
  // Organiser cancels (and rows from before fees were withheld) refund in full.
  const refundCents = booking.refundAmountCents ?? price
  const amount = dollars(refundCents)
  const feeNote =
    booking.stripeFeeWithheldCents > 0
      ? ` ${dollars(booking.stripeFeeWithheldCents)} of the ${dollars(price)} you paid is Stripe's non-refundable processing fee, so it was not refunded.`
      : ''
  const why =
    booking.cancelledBy === 'ORGANISER'
      ? 'The organiser cancelled this event.'
      : 'You cancelled this booking.'

  const detail =
    booking.refundStatus === 'SUCCEEDED'
      ? `${amount} was refunded to your original payment method. Your bank may take 5–10 business days to show it.${feeNote}`
      : booking.refundStatus === 'FAILED'
        ? `We couldn't process your ${amount} refund automatically. Please contact support and quote your ticket reference.`
        : `Your ${amount} refund is being processed. Check back shortly.${feeNote}`

  return (
    <div
      className={`rounded-lg px-3 py-2.5 text-xs ${booking.refundStatus === 'FAILED' ? 'bg-destructive/10 text-destructive' : 'bg-muted text-muted-foreground'}`}
    >
      <p className="font-medium text-foreground">{why}</p>
      <p className="mt-0.5">{detail}</p>
    </div>
  )
}

export function BookingDetailPage() {
  const { bookingId } = useParams<{ bookingId: string }>()
  const { data: booking, isLoading } = useMyBookingQuery(bookingId)
  const Icon = posterIcon(booking?.eventId ?? '')
  const cancelMutation = useCancelBookingMutation(bookingId ?? '')
  const eventOver = booking?.event ? hasEventEnded(booking.event) : false
  const canCancel = booking?.status === 'CONFIRMED' && !eventOver
  const preview = useCancellationPreviewQuery(bookingId, canCancel)
  const refundKnown = preview.data?.refundCents != null && preview.data.stripeFeeCents != null

  return (
    <div className="mx-auto flex w-full max-w-sm flex-1 flex-col gap-6 px-6 py-16">
      <Button variant="ghost" className="w-fit" asChild>
        <Link to={routes.bookings.list}>
          <ArrowLeft />
          Back to my bookings
        </Link>
      </Button>

      {isLoading && (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      )}

      {!isLoading && !booking && (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <AlertTriangle className="size-10 text-muted-foreground" />
          <h1 className="text-lg font-semibold">Booking not found</h1>
          <p className="text-sm text-muted-foreground">
            This booking doesn't exist, or isn't one of yours.
          </p>
        </div>
      )}

      {booking && (
        <div className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
          <div
            className={`relative flex aspect-[16/9] items-center justify-center overflow-hidden bg-gradient-to-br p-6 ${posterGradient(booking.eventId)}`}
          >
            <Icon className="absolute size-24 text-foreground/10" />
            <span className="relative line-clamp-3 text-center font-heading text-xl font-bold text-foreground/90">
              {booking.event?.name ?? 'Event'}
            </span>
          </div>

          <div className="flex flex-col gap-4 p-5 text-sm">
            {booking.event && (
              <div className="flex flex-col gap-0.5">
                <p className="flex items-center gap-1.5 text-foreground">
                  <MapPin className="size-3.5 shrink-0 text-muted-foreground" />
                  {formatVenue(booking.event)}
                </p>
                <p className="text-muted-foreground">{formatEventStart(booking.event.date)}</p>
                <p className="text-xs text-muted-foreground">
                  {formatEventEnd(booking.event.endDate)}
                </p>
              </div>
            )}

            {booking.status === 'CANCELLED' && (
              <div className="flex flex-col items-start gap-2">
                <BookingStatusBadge booking={booking} />
                <RefundNotice booking={booking} />
              </div>
            )}

            <div className="flex flex-col gap-2 border-t border-dashed border-border pt-4">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Ticket reference</span>
                <span className="font-mono">{booking.ticketRef}</span>
              </div>
              {booking.seat && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Seat</span>
                  <span className="font-medium">
                    {booking.seat.section.name} &middot;{' '}
                    {seatLabel(booking.seat.row, booking.seat.col, booking.seat.section.rows)}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">Price</span>
                <span className="font-medium">${(booking.priceCents / 100).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Booked on</span>
                <span>{new Date(booking.createdAt).toLocaleDateString()}</span>
              </div>
            </div>

            {canCancel && (
              <div className="border-t border-dashed border-border pt-4">
                <ConfirmButton
                  prompt={
                    refundKnown
                      ? `Cancel this ticket? You'll get ${dollars(preview.data!.refundCents!)} back of the ${dollars(booking.priceCents)} you paid. Stripe's ${dollars(preview.data!.stripeFeeCents!)} processing fee is non-refundable and is withheld. The seat goes back on sale and this can't be undone.`
                      : "Cancel this ticket? Stripe's payment processing fee is non-refundable and will be withheld from your refund. The seat goes back on sale and this can't be undone."
                  }
                  confirmLabel="Yes, cancel & refund"
                  isPending={cancelMutation.isPending || preview.isLoading}
                  onConfirm={() => cancelMutation.mutate()}
                >
                  Cancel booking
                </ConfirmButton>
                <p className="mt-2 text-xs text-muted-foreground">
                  Cancellation closes shortly before the event starts. Stripe's processing fee is
                  not refunded.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
