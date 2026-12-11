import {
  BarChart3,
  CalendarCheck,
  Clock,
  Loader2,
  MapPin,
  Plus,
  ScanLine,
  Tag,
  TicketCheck,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { EventFilterTabs } from '../../components/EventFilterTabs'
import { Pagination } from '../../components/Pagination'
import { routes } from '../../constants/routes'
import { useMyEventsQuery } from '../../hooks/events/useMyEventsQuery'
import { useEventFilterParam } from '../../hooks/useEventFilterParam'
import { usePageParam } from '../../hooks/usePageParam'
import { formatEventEnd, formatEventStart, hasEventEnded } from '../../lib/eventTime'
import { formatVenue } from '../../lib/venue'
import { EVENT_STATUS } from '../../shared/constants/event/status'

function SeatOccupancy({ bookedSeats, totalSeats }: { bookedSeats: number; totalSeats: number }) {
  const emptySeats = totalSeats - bookedSeats
  const percentBooked = totalSeats > 0 ? Math.round((bookedSeats / totalSeats) * 100) : 0

  return (
    <div className="flex flex-col gap-2 rounded-lg bg-muted/50 p-3">
      <div className="flex items-baseline justify-between">
        <p className="text-xs text-muted-foreground">
          <span className="text-sm font-semibold text-foreground tabular-nums">{bookedSeats}</span>{' '}
          / {totalSeats} seats booked
        </p>
        <span className="text-xs font-medium text-foreground tabular-nums">{percentBooked}%</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-foreground/10">
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-500"
          style={{ width: `${percentBooked}%` }}
        />
      </div>
      <p className="text-xs text-muted-foreground tabular-nums">{emptySeats} seats available</p>
    </div>
  )
}

export function OrganizerEventsPage() {
  const [page, setPage] = usePageParam()
  const [filter, setFilter] = useEventFilterParam()
  const { data, isLoading } = useMyEventsQuery(page, filter)
  const events = data?.items
  const navigate = useNavigate()

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="font-heading text-3xl font-semibold tracking-tight">My events</h1>
          <p className="text-sm text-muted-foreground">
            Manage bookings, coupons and check-in for the events you organise.
          </p>
        </div>
        <Button asChild>
          <Link to={routes.organizer.createEvent}>
            <Plus />
            Create event
          </Link>
        </Button>
      </div>

      <EventFilterTabs value={filter} onChange={setFilter} />

      {isLoading && (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      )}

      {!isLoading && events?.length === 0 && (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            {filter === 'all' ? "You haven't created any events yet." : `No ${filter} events.`}
          </CardContent>
        </Card>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        {events?.map((event) => {
          const actions = [
            { label: 'Bookings', icon: TicketCheck, to: routes.organizer.eventBookings(event.id) },
            { label: 'Coupons', icon: Tag, to: routes.organizer.eventCoupons(event.id) },
            { label: 'Check-in', icon: ScanLine, to: routes.organizer.eventCheckIn(event.id) },
            { label: 'Analytics', icon: BarChart3, to: routes.organizer.eventAnalytics(event.id) },
          ]

          return (
            <Link
              key={event.id}
              to={routes.organizer.eventSections(event.id)}
              className="group/event rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Card className="h-full gap-5 transition-all duration-200 [--card-spacing:--spacing(5)] group-hover/event:-translate-y-0.5 group-hover/event:shadow-lg group-hover/event:ring-primary/40">
                <CardHeader className="gap-3">
                  <div className="flex items-center justify-between">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/20">
                      <CalendarCheck className="size-5" />
                    </span>
                    <div className="flex items-center gap-1.5">
                      {hasEventEnded(event) && event.status !== EVENT_STATUS.CANCELLED && (
                        <Badge variant="destructive">Ended</Badge>
                      )}
                      <Badge
                        variant={
                          event.status === EVENT_STATUS.CANCELLED
                            ? 'destructive'
                            : event.status === EVENT_STATUS.PUBLISHED
                              ? 'default'
                              : 'secondary'
                        }
                      >
                        {event.status === EVENT_STATUS.CANCELLED
                          ? 'Cancelled'
                          : event.status === EVENT_STATUS.PUBLISHED
                            ? 'Published'
                            : 'Draft'}
                      </Badge>
                    </div>
                  </div>
                  <CardTitle className="text-lg tracking-tight">{event.name}</CardTitle>
                </CardHeader>

                <CardContent className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5 text-sm text-muted-foreground">
                    <p className="flex items-center gap-2">
                      <MapPin className="size-4 shrink-0" />
                      <span className="truncate">{formatVenue(event)}</span>
                    </p>
                    <p className="flex items-center gap-2 text-xs">
                      <Clock className="size-4 shrink-0" />
                      <span>
                        {formatEventStart(event.date)} &middot; {formatEventEnd(event.endDate)}
                      </span>
                    </p>
                  </div>

                  <SeatOccupancy
                    bookedSeats={event.bookedSeats ?? 0}
                    totalSeats={event.totalSeats ?? 0}
                  />
                </CardContent>

                <CardContent className="mt-auto grid grid-cols-2 gap-2 border-t pt-4">
                  {actions.map(({ label, icon: Icon, to }) => (
                    <Button
                      key={label}
                      variant="outline"
                      size="sm"
                      className="justify-start"
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        navigate(to)
                      }}
                    >
                      <Icon />
                      {label}
                    </Button>
                  ))}
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>

      <Pagination pagination={data?.pagination} onPageChange={setPage} />
    </div>
  )
}
