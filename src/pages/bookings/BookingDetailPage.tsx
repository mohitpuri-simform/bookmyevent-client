import { AlertTriangle, ArrowLeft, Loader2, MapPin } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { BookingStatusBadge } from '../../components/BookingStatusBadge'
import { ConfirmButton } from '../../components/ConfirmButton'
import { useCancelBookingMutation } from '../../hooks/bookings/useCancelBookingMutation'
import { useCancellationPreviewQuery } from '../../hooks/bookings/useCancellationPreviewQuery'
import { routes } from '../../constants/routes'
import { useMyTicketQuery } from '../../hooks/bookings/useMyTicketQuery'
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

/** One seat on a ticket, with its own cancel button — seats are cancelled independently. */
function SeatRow({ booking, eventOver }: { booking: Booking; eventOver: boolean }) {
  const cancelMutation = useCancelBookingMutation(booking.id)
  const canCancel = booking.status === 'CONFIRMED' && !eventOver
  const preview = useCancellationPreviewQuery(booking.id, canCancel)
  const refundKnown = preview.data?.refundCents != null && preview.data.stripeFeeCents != null
  const cancelled = booking.status === 'CANCELLED'

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-border p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="font-medium">
          {booking.seat
            ? `${booking.seat.section.name} · ${seatLabel(booking.seat.row, booking.seat.col, booking.seat.section.rows)}`
            : 'Seat'}
        </span>
        <span className={cancelled ? 'text-muted-foreground line-through' : 'font-medium'}>
          {dollars(booking.priceCents)}
        </span>
      </div>

      {cancelled && (
        <div className="flex flex-col items-start gap-2">
          <BookingStatusBadge booking={booking} />
          <RefundNotice booking={booking} />
        </div>
      )}

      {canCancel && (
        <ConfirmButton
          size="sm"
          prompt={
            refundKnown
              ? `Cancel this seat? You'll get ${dollars(preview.data!.refundCents!)} back of the ${dollars(booking.priceCents)} you paid. Stripe's ${dollars(preview.data!.stripeFeeCents!)} processing fee is non-refundable and is withheld. The seat goes back on sale and this can't be undone. Your other seats on this ticket are not affected.`
              : "Cancel this seat? Stripe's payment processing fee is non-refundable and will be withheld from your refund. The seat goes back on sale and this can't be undone. Your other seats on this ticket are not affected."
          }
          confirmLabel="Yes, cancel & refund"
          isPending={cancelMutation.isPending || preview.isLoading}
          onConfirm={() => cancelMutation.mutate()}
        >
          Cancel this seat
        </ConfirmButton>
      )}
    </div>
  )
}

export function BookingDetailPage() {
  const { bookingId: ticketId } = useParams<{ bookingId: string }>()
  const { data: ticket, isLoading } = useMyTicketQuery(ticketId)
  const Icon = posterIcon(ticket?.eventId ?? '')
  const eventOver = ticket ? hasEventEnded(ticket.event) : false
  const liveTotal = (ticket?.bookings ?? [])
    .filter((b) => b.status === 'CONFIRMED')
    .reduce((sum, b) => sum + b.priceCents, 0)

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

      {!isLoading && !ticket && (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <AlertTriangle className="size-10 text-muted-foreground" />
          <h1 className="text-lg font-semibold">Ticket not found</h1>
          <p className="text-sm text-muted-foreground">
            This ticket doesn't exist, or isn't one of yours.
          </p>
        </div>
      )}

      {ticket && (
        <div className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
          <div
            className={`relative flex aspect-[16/9] items-center justify-center overflow-hidden bg-gradient-to-br p-6 ${posterGradient(ticket.eventId)}`}
          >
            <Icon className="absolute size-24 text-foreground/10" />
            <span className="relative line-clamp-3 text-center font-heading text-xl font-bold text-foreground/90">
              {ticket.event.name}
            </span>
          </div>

          <div className="flex flex-col gap-4 p-5 text-sm">
            <div className="flex flex-col gap-0.5">
              <p className="flex items-center gap-1.5 text-foreground">
                <MapPin className="size-3.5 shrink-0 text-muted-foreground" />
                {formatVenue(ticket.event)}
              </p>
              <p className="text-muted-foreground">{formatEventStart(ticket.event.date)}</p>
              <p className="text-xs text-muted-foreground">
                {formatEventEnd(ticket.event.endDate)}
              </p>
            </div>

            <div className="flex flex-col gap-2 border-t border-dashed border-border pt-4">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Ticket reference</span>
                <span className="font-mono">{ticket.ticketRef}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Booked on</span>
                <span>{new Date(ticket.createdAt).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Active total</span>
                <span className="font-medium">{dollars(liveTotal)}</span>
              </div>
            </div>

            <div className="flex flex-col gap-2 border-t border-dashed border-border pt-4">
              <span className="text-muted-foreground">
                {ticket.bookings.length} {ticket.bookings.length === 1 ? 'seat' : 'seats'}
              </span>
              {ticket.bookings.map((booking) => (
                <SeatRow key={booking.id} booking={booking} eventOver={eventOver} />
              ))}
              <p className="text-xs text-muted-foreground">
                Cancellation closes shortly before the event starts. Stripe's processing fee is not
                refunded.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
