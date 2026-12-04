import { Loader2, MapPin, TicketCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Pagination } from '../../components/Pagination'
import { routes } from '../../constants/routes'
import { useMyTicketsQuery } from '../../hooks/bookings/useMyTicketsQuery'
import { usePageParam } from '../../hooks/usePageParam'
import { posterGradient, posterIcon } from '../../lib/eventPoster'
import { formatEventEnd, formatEventStart } from '../../lib/eventTime'
import { formatVenue } from '../../lib/venue'

export function MyBookingsPage() {
  const [page, setPage] = usePageParam()
  const { data, isLoading } = useMyTicketsQuery({ page })
  const tickets = data?.items

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 px-6 py-16">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">My bookings</h1>
        <p className="mt-1 text-sm text-muted-foreground">Your tickets, all in one place</p>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      )}

      {!isLoading && tickets?.length === 0 && (
        <div className="flex flex-col items-center gap-2 py-16 text-center">
          <TicketCheck className="size-10 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">You don't have any bookings yet.</p>
        </div>
      )}

      <div className="flex flex-col gap-4">
        {tickets?.map((ticket) => {
          const eventKey = ticket.eventId
          const Icon = posterIcon(eventKey)
          const live = ticket.bookings.filter((b) => b.status === 'CONFIRMED')
          const cancelledCount = ticket.bookings.length - live.length
          const total = live.reduce((sum, b) => sum + b.priceCents, 0)
          return (
            <Link
              key={ticket.id}
              to={routes.bookings.detail(ticket.id)}
              className="group flex overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10 transition-all hover:-translate-y-0.5 hover:ring-foreground/25"
            >
              <div
                className={`relative flex w-24 shrink-0 items-center justify-center overflow-hidden bg-gradient-to-br sm:w-32 ${posterGradient(eventKey)}`}
              >
                <Icon className="size-9 text-foreground/15 transition-transform duration-300 group-hover:scale-110 sm:size-11" />
              </div>

              <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                <div>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <h3 className="truncate text-sm font-semibold sm:text-base">
                      {ticket.event.name}
                    </h3>
                    {cancelledCount > 0 && (
                      <Badge variant="secondary">
                        {live.length === 0 ? 'Cancelled' : `${cancelledCount} cancelled`}
                      </Badge>
                    )}
                  </div>
                  <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted-foreground">
                    <MapPin className="size-3 shrink-0" />
                    {formatVenue(ticket.event)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatEventStart(ticket.event.date)}
                    {' · '}
                    {formatEventEnd(ticket.event.endDate)}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-dashed border-border pt-2.5">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-mono text-xs text-muted-foreground">
                      {ticket.ticketRef}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {ticket.bookings.length} {ticket.bookings.length === 1 ? 'seat' : 'seats'}
                    </span>
                  </div>
                  <span
                    className={`text-sm font-semibold ${live.length === 0 ? 'text-muted-foreground line-through' : ''}`}
                  >
                    $
                    {(
                      (live.length === 0
                        ? ticket.bookings.reduce((sum, b) => sum + b.priceCents, 0)
                        : total) / 100
                    ).toFixed(2)}
                  </span>
                </div>
              </div>
            </Link>
          )
        })}
      </div>

      <Pagination pagination={data?.pagination} onPageChange={setPage} />
    </div>
  )
}
