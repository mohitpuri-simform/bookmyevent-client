import { Loader2, MapPin, TicketCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Pagination } from '../../components/Pagination'
import { routes } from '../../constants/routes'
import { useMyTicketsQuery } from '../../hooks/bookings/useMyTicketsQuery'
import { usePageParam } from '../../hooks/usePageParam'
import { posterGradient } from '../../lib/eventPoster'
import { formatEventStart } from '../../lib/eventTime'
import {
  bookingSeatLabel,
  dateBlock,
  summarizeTicket,
  type TicketState,
} from '../../lib/ticketSummary'
import { formatVenue } from '../../lib/venue'

const dollars = (cents: number) => `$${(cents / 100).toFixed(2)}`

function StateBadge({ state, cancelledCount }: { state: TicketState; cancelledCount: number }) {
  if (state === 'cancelled') return <Badge variant="secondary">Cancelled</Badge>
  if (state === 'ended') return <Badge variant="secondary">Ended</Badge>
  if (state === 'partial') return <Badge variant="secondary">{cancelledCount} cancelled</Badge>
  return null
}

export function MyBookingsPage() {
  const [page, setPage] = usePageParam()
  const { data, isLoading } = useMyTicketsQuery({ page })
  const tickets = data?.items

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-10 px-6 py-16">
      <header className="flex flex-col gap-1.5">
        <h1 className="text-3xl font-semibold sm:text-4xl">My bookings</h1>
        <p className="text-muted-foreground">
          {data
            ? `${data.pagination.total} ${data.pagination.total === 1 ? 'ticket' : 'tickets'}, newest first`
            : 'Your tickets, newest first'}
        </p>
      </header>

      {isLoading && (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      )}

      {!isLoading && tickets?.length === 0 && (
        <div className="flex flex-col items-start gap-4 border-t border-border pt-10">
          <TicketCheck className="size-8 text-primary" aria-hidden />
          <div className="flex flex-col gap-1">
            <h2 className="text-lg font-semibold">No tickets yet</h2>
            <p className="text-sm text-muted-foreground">
              Once you book a seat, your ticket shows up here.
            </p>
          </div>
          <Button asChild>
            <Link to={routes.events.list}>Browse events</Link>
          </Button>
        </div>
      )}

      <ul className="flex flex-col gap-5">
        {tickets?.map((ticket) => {
          const { live, cancelledCount, liveCents, allCents, state } = summarizeTicket(ticket)
          const { day, month } = dateBlock(ticket.event.date)
          const dimmed = state === 'cancelled'
          const seats = (live.length > 0 ? live : ticket.bookings).map(bookingSeatLabel)

          return (
            <li key={ticket.id}>
              <Link
                to={routes.bookings.detail(ticket.id)}
                className="group relative flex overflow-hidden rounded-xl border border-border bg-card hover:border-foreground/30 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                {/* Date stub, separated from the body by a perforated edge. */}
                <div
                  className={`relative flex w-24 shrink-0 flex-col items-center justify-center gap-0.5 bg-gradient-to-br text-white sm:w-28 ${posterGradient(ticket.eventId)}`}
                >
                  <span className="font-heading text-4xl leading-none font-semibold">{day}</span>
                  <span className="text-sm font-medium text-white/85">{month}</span>
                </div>
                <div className="relative w-0 border-l border-dashed border-border">
                  <span className="absolute -top-2 -left-2 size-4 rounded-full bg-background" />
                  <span className="absolute -bottom-2 -left-2 size-4 rounded-full bg-background" />
                </div>

                <div className="flex min-w-0 flex-1 flex-col gap-4 p-4 sm:p-5">
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <h2
                        className={`truncate text-lg font-semibold ${dimmed ? 'text-muted-foreground' : ''}`}
                      >
                        {ticket.event.name}
                      </h2>
                      <StateBadge state={state} cancelledCount={cancelledCount} />
                    </div>
                    <p className="flex items-center gap-1.5 truncate text-sm text-muted-foreground">
                      <MapPin className="size-3.5 shrink-0" aria-hidden />
                      {formatVenue(ticket.event)}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {formatEventStart(ticket.event.date)}
                    </p>
                  </div>

                  <div className="mt-auto flex items-end justify-between gap-3">
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span className="truncate text-sm font-medium">
                        {ticket.bookings.length === 1 ? 'Seat' : 'Seats'} {seats.join(', ')}
                      </span>
                      <span className="font-mono text-xs text-muted-foreground">
                        {ticket.ticketRef}
                      </span>
                    </div>
                    <span
                      className={`shrink-0 font-heading text-lg font-semibold ${dimmed ? 'text-muted-foreground line-through' : ''}`}
                    >
                      {dollars(dimmed ? allCents : liveCents)}
                    </span>
                  </div>
                </div>
              </Link>
            </li>
          )
        })}
      </ul>

      <Pagination pagination={data?.pagination} onPageChange={setPage} />
    </div>
  )
}
