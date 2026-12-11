import { Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { routes } from '../../constants/routes'
import { money, percent } from '../../lib/analyticsFormat'
import type { EventBreakdown, SectionBreakdown } from '../../types/analytics'

function CapacityBar({ sold, capacity }: { sold: number; capacity: number }) {
  const ratio = capacity > 0 ? Math.min(1, sold / capacity) : 0
  return (
    <div className="flex min-w-36 flex-col gap-1">
      <div className="flex items-center gap-2">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-primary" style={{ width: `${ratio * 100}%` }} />
        </div>
        <span className="w-9 text-right text-xs tabular-nums text-muted-foreground">
          {percent(ratio)}
        </span>
      </div>
      <span className="text-xs tabular-nums text-muted-foreground">
        {sold.toLocaleString()} / {capacity.toLocaleString()}
      </span>
    </div>
  )
}

type Status = { label: string; className: string }

function eventStatus(event: EventBreakdown): Status {
  if (event.status === 'CANCELLED') {
    return { label: 'Cancelled', className: 'bg-destructive/15 text-destructive' }
  }
  if (new Date(event.endDate).getTime() < Date.now()) {
    return { label: 'Ended', className: 'bg-muted text-muted-foreground' }
  }
  if (event.capacity > 0 && event.sold >= event.capacity) {
    return { label: 'Sold out', className: 'bg-blue-500/15 text-blue-600 dark:text-blue-400' }
  }
  return { label: 'On sale', className: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' }
}

const TH = 'pb-2 text-left text-[0.65rem] font-medium uppercase tracking-wide text-muted-foreground'

export function EventsTable({ events }: { events: EventBreakdown[] }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Events at a glance</CardTitle>
          <p className="text-xs text-muted-foreground">Top events by revenue · all time</p>
        </div>
        <Link
          to={routes.organizer.events}
          className="text-sm font-medium text-primary hover:underline"
        >
          View all events
        </Link>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        {events.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Publish an event to start seeing sales here.
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className={TH}>Event</th>
                <th className={TH}>Status</th>
                <th className={TH}>Capacity sold</th>
                <th className={cn(TH, 'text-right')}>Revenue</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => {
                const status = eventStatus(event)
                return (
                  <tr key={event.eventId} className="border-t border-border/60">
                    <td className="py-3 pr-3">
                      <Link
                        to={routes.organizer.eventAnalytics(event.eventId)}
                        className="font-medium hover:underline"
                      >
                        {event.name}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {new Date(event.date).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}{' '}
                        · {event.venueCity}
                      </p>
                    </td>
                    <td className="py-3 pr-3">
                      <span
                        className={cn(
                          'rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap',
                          status.className,
                        )}
                      >
                        {status.label}
                      </span>
                    </td>
                    <td className="py-3 pr-3">
                      <CapacityBar sold={event.sold} capacity={event.capacity} />
                    </td>
                    <td className="py-3 text-right font-medium tabular-nums">
                      {money(event.revenueCents)}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </CardContent>
    </Card>
  )
}

export function SectionsTable({ sections }: { sections: SectionBreakdown[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Sections at a glance</CardTitle>
        <p className="text-xs text-muted-foreground">Capacity and sales · all time</p>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        {sections.length === 0 ? (
          <p className="text-sm text-muted-foreground">This event has no sections yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className={TH}>Section</th>
                <th className={cn(TH, 'text-right')}>Price</th>
                <th className={cn(TH, 'pl-4')}>Capacity sold</th>
                <th className={cn(TH, 'text-right')}>Revenue</th>
              </tr>
            </thead>
            <tbody>
              {sections.map((section) => (
                <tr key={section.sectionId} className="border-t border-border/60">
                  <td className="py-3 pr-3 font-medium">{section.name}</td>
                  <td className="py-3 pr-3 text-right tabular-nums">{money(section.priceCents)}</td>
                  <td className="py-3 pl-4 pr-3">
                    <CapacityBar sold={section.sold} capacity={section.capacity} />
                  </td>
                  <td className="py-3 text-right font-medium tabular-nums">
                    {money(section.revenueCents)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </CardContent>
    </Card>
  )
}
