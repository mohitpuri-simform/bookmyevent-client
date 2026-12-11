import { AlertTriangle, ArrowLeft, CalendarPlus, Loader2, MapPin, Wallet } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { BookingStatusBadge } from '../../components/BookingStatusBadge'
import { ConfirmButton } from '../../components/ConfirmButton'
import { useCancelBookingMutation } from '../../hooks/bookings/useCancelBookingMutation'
import { useCancellationPreviewQuery } from '../../hooks/bookings/useCancellationPreviewQuery'
import { routes } from '../../constants/routes'
import { TicketQr } from '../../components/TicketQr'
import { useWalletPassMutation } from '../../hooks/bookings/useWalletPassMutation'
import { downloadIcs, googleCalendarUrl, type CalendarEvent } from '../../lib/calendar'
import { useMyTicketQuery } from '../../hooks/bookings/useMyTicketQuery'
import { posterGradient, posterIcon } from '../../lib/eventPoster'
import { bookingSeatLabel, dateBlock, summarizeTicket } from '../../lib/ticketSummary'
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
    <div className="flex flex-col gap-0.5 text-sm">
      <p className="font-medium">{why}</p>
      <p
        className={booking.refundStatus === 'FAILED' ? 'text-destructive' : 'text-muted-foreground'}
      >
        {detail}
      </p>
    </div>
  )
}

/** One seat on a ticket, with its own cancel control: seats are cancelled independently. */
function SeatRow({ booking, eventOver }: { booking: Booking; eventOver: boolean }) {
  const cancelMutation = useCancelBookingMutation(booking.id)
  const checkedIn = !!booking.checkedInAt
  const canCancel = booking.status === 'CONFIRMED' && !eventOver && !checkedIn
  const preview = useCancellationPreviewQuery(booking.id, canCancel)
  const refundKnown = preview.data?.refundCents != null && preview.data.stripeFeeCents != null
  const cancelled = booking.status === 'CANCELLED'

  return (
    <li className="flex flex-col gap-2.5 py-3.5 first:pt-0 last:pb-0">
      <div className="flex items-baseline justify-between gap-3">
        <div className="flex items-baseline gap-3">
          <span
            className={`font-heading text-2xl font-semibold ${cancelled ? 'text-muted-foreground line-through' : ''}`}
          >
            {bookingSeatLabel(booking)}
          </span>
          <span className="text-sm text-muted-foreground">{booking.seat?.section.name}</span>
        </div>
        <span
          className={`text-right font-medium ${cancelled ? 'text-muted-foreground line-through' : ''}`}
        >
          {dollars(booking.priceCents)}
          {booking.discountCents > 0 && (
            <span className="block text-xs font-normal text-muted-foreground">
              {dollars(booking.discountCents)} coupon applied
            </span>
          )}
        </span>
      </div>

      {checkedIn && !cancelled && (
        <p className="text-sm text-muted-foreground">
          Checked in {new Date(booking.checkedInAt!).toLocaleString()}. This seat can no longer be
          cancelled.
        </p>
      )}

      {cancelled && (
        <div className="flex flex-col items-start gap-2">
          <BookingStatusBadge booking={booking} />
          <RefundNotice booking={booking} />
        </div>
      )}

      {canCancel && (
        <div>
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
        </div>
      )}
    </li>
  )
}

export function BookingDetailPage() {
  const { bookingId: ticketId } = useParams<{ bookingId: string }>()
  const { data: ticket, isLoading } = useMyTicketQuery(ticketId)
  const Icon = posterIcon(ticket?.eventId ?? '')
  const eventOver = ticket ? hasEventEnded(ticket.event) : false
  const summary = ticket ? summarizeTicket(ticket) : null
  const when = ticket ? dateBlock(ticket.event.date) : null
  const walletPass = useWalletPassMutation(ticketId ?? '')
  const calendarEvent: CalendarEvent | null = ticket
    ? {
        id: ticket.eventId,
        name: ticket.event.name,
        date: ticket.event.date,
        endDate: ticket.event.endDate,
        location: formatVenue(ticket.event),
        description: `Ticket ${ticket.ticketRef}`,
      }
    : null
  const liveSeats = ticket?.bookings.filter((b) => b.status === 'CONFIRMED') ?? []
  const live = liveSeats.length
  const entered = liveSeats.filter((b) => b.checkedInAt).length
  const canAddToApps = summary?.state === 'active' || summary?.state === 'partial'

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-4 px-6 py-6">
      <Button variant="ghost" className="-ml-3 w-fit" asChild>
        <Link to={routes.bookings.list}>
          <ArrowLeft />
          My bookings
        </Link>
      </Button>

      {isLoading && (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      )}

      {!isLoading && !ticket && (
        <div className="flex flex-col items-start gap-3 py-8">
          <AlertTriangle className="size-8 text-muted-foreground" aria-hidden />
          <h1 className="text-xl font-semibold">Ticket not found</h1>
          <p className="text-sm text-muted-foreground">
            This ticket doesn't exist, or isn't one of yours.
          </p>
        </div>
      )}

      {ticket && summary && when && (
        <div className="grid items-stretch gap-5 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
          {/* Left: the ticket itself. */}
          <article className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card">
            <header
              className={`relative flex flex-1 flex-col justify-end gap-1.5 overflow-hidden bg-gradient-to-br p-5 pt-14 text-white ${posterGradient(ticket.eventId)}`}
            >
              <Icon className="absolute top-4 right-4 size-10 text-white/20" aria-hidden />
              <p className="text-sm font-medium text-white/85">
                {when.day} {when.month}
                {summary.state === 'ended' && ' · Ended'}
                {summary.state === 'cancelled' && ' · Cancelled'}
              </p>
              <h1 className="font-heading text-2xl leading-tight font-semibold">
                {ticket.event.name}
              </h1>
            </header>

            <div className="flex flex-col gap-1 p-5 text-sm">
              <p className="flex items-center gap-2">
                <MapPin className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                {formatVenue(ticket.event)}
              </p>
              <p className="text-muted-foreground">
                {formatEventStart(ticket.event.date)} &middot;{' '}
                {formatEventEnd(ticket.event.endDate)}
              </p>
            </div>

            {/* Perforated tear line between the event and the ticket itself. */}
            <div className="relative border-t border-dashed border-border">
              <span className="absolute -top-2.5 -left-2.5 size-5 rounded-full bg-background" />
              <span className="absolute -top-2.5 -right-2.5 size-5 rounded-full bg-background" />
            </div>

            <div className="flex items-center justify-between gap-4 p-5">
              <div className="flex min-w-0 flex-col gap-1">
                <span className="text-sm text-muted-foreground">Ticket reference</span>
                <span className="font-mono text-2xl font-semibold tracking-wide">
                  {ticket.ticketRef}
                </span>
                <span className="text-sm text-muted-foreground">
                  Booked {new Date(ticket.createdAt).toLocaleDateString()}
                </span>
                {canAddToApps && (
                  <span className="mt-1 text-sm font-medium">
                    {entered} of {live} {live === 1 ? 'person' : 'people'} entered
                  </span>
                )}
              </div>
              {canAddToApps && <TicketQr value={ticket.ticketRef} />}
            </div>

            {canAddToApps && calendarEvent && (
              <div className="flex flex-wrap gap-2 border-t border-border p-5 pt-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => walletPass.mutate()}
                  disabled={walletPass.isPending}
                >
                  {walletPass.isPending ? <Loader2 className="animate-spin" /> : <Wallet />}
                  Add to Google Wallet
                </Button>
                <Button variant="outline" size="sm" asChild>
                  <a href={googleCalendarUrl(calendarEvent)} target="_blank" rel="noreferrer">
                    <CalendarPlus />
                    Google Calendar
                  </a>
                </Button>
                <Button variant="ghost" size="sm" onClick={() => downloadIcs(calendarEvent)}>
                  Download .ics
                </Button>
              </div>
            )}
          </article>

          {/* Right: seats and cancellation, all in view. */}
          <section
            className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5"
            aria-label="Seats"
          >
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-base font-semibold">
                {ticket.bookings.length} {ticket.bookings.length === 1 ? 'seat' : 'seats'}
              </h2>
              <span className="text-sm text-muted-foreground">
                Active total{' '}
                <span className="font-semibold text-foreground">{dollars(summary.liveCents)}</span>
              </span>
            </div>
            <ul className="flex flex-col divide-y divide-border">
              {ticket.bookings.map((booking) => (
                <SeatRow key={booking.id} booking={booking} eventOver={eventOver} />
              ))}
            </ul>
            <p className="text-xs text-muted-foreground">
              Cancel any seat on its own; the rest of your ticket stays valid. Cancellation closes
              shortly before the event starts, and Stripe's processing fee is not refunded.
            </p>
          </section>
        </div>
      )}
    </div>
  )
}
