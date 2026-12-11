import { Download, Loader2, Plus } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { BuyingHeatmap } from '../../components/analytics/BuyingHeatmap'
import { CheckInCard } from '../../components/analytics/CheckInCard'
import { CouponsCard } from '../../components/analytics/CouponsCard'
import { EventsTable, SectionsTable } from '../../components/analytics/EventsTable'
import { RevenueChart } from '../../components/analytics/RevenueChart'
import { StatCard } from '../../components/analytics/StatCard'
import { TicketTypesCard } from '../../components/analytics/TicketTypesCard'
import { routes } from '../../constants/routes'
import { useAnalyticsEventOptionsQuery } from '../../hooks/analytics/useAnalyticsEventOptionsQuery'
import { useOrganiserAnalyticsQuery } from '../../hooks/analytics/useOrganiserAnalyticsQuery'
import { money, percent } from '../../lib/analyticsFormat'
import type { AnalyticsRange, OrganiserAnalytics } from '../../types/analytics'

const RANGES: { value: AnalyticsRange; label: string }[] = [
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: '30 days' },
  { value: '90d', label: '90 days' },
  { value: 'all', label: 'All time' },
]

function isRange(value: string | null): value is AnalyticsRange {
  return RANGES.some((r) => r.value === value)
}

function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
  label: string
}) {
  return (
    <div role="group" aria-label={label} className="flex rounded-lg bg-muted p-0.5">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            'rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors',
            value === option.value
              ? 'bg-background text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

/** Downloads the daily sales table as CSV (client-side, from the data already on screen). */
function exportCsv(data: OrganiserAnalytics) {
  const rows = [
    ['date', 'seats_sold', 'revenue_usd'],
    ...data.salesOverTime.map((p) => [p.date, p.seats, (p.revenueCents / 100).toFixed(2)]),
  ]
  const csv = rows.map((row) => row.join(',')).join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `analytics-${data.scope.eventId ?? 'all-events'}-${data.range}.csv`
  link.click()
  URL.revokeObjectURL(url)
}

export function OrganizerAnalyticsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const eventId = searchParams.get('event') ?? undefined
  const rangeParam = searchParams.get('range')
  const range: AnalyticsRange = isRange(rangeParam) ? rangeParam : '30d'

  const { data, isLoading, isError, isFetching } = useOrganiserAnalyticsQuery(eventId, range)
  const { data: eventOptions } = useAnalyticsEventOptionsQuery()

  function update(next: { event?: string | undefined; range?: AnalyticsRange }) {
    const params = new URLSearchParams(searchParams)
    if ('event' in next) {
      if (next.event) params.set('event', next.event)
      else params.delete('event')
    }
    if (next.range) params.set('range', next.range)
    setSearchParams(params, { replace: true })
  }

  const kpis = data?.kpis
  const previous = data?.previous ?? null
  const scopeName = data?.scope.eventName
  const hasSales = data?.salesOverTime.some((p) => p.seats > 0) ?? false

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-6 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">Analytics · {scopeName ?? 'All events'}</p>
          <h1 className="truncate text-3xl font-semibold tracking-tight">
            {scopeName ?? 'Event performance'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="analytics-event">
            Event
          </label>
          <select
            id="analytics-event"
            value={eventId ?? ''}
            onChange={(e) => update({ event: e.target.value || undefined })}
            className="h-9 max-w-52 cursor-pointer rounded-lg border border-border bg-card px-3 text-sm text-foreground outline-none [color-scheme:light] focus-visible:border-foreground/40 dark:[color-scheme:dark] [&>option]:bg-card [&>option]:text-foreground"
          >
            <option value="">All events</option>
            {eventOptions?.map((event) => (
              <option key={event.id} value={event.id}>
                {event.name}
              </option>
            ))}
          </select>
          <Segmented
            label="Date range"
            options={RANGES}
            value={range}
            onChange={(value) => update({ range: value })}
          />
          {isFetching && !isLoading && (
            <Loader2 className="size-4 animate-spin text-muted-foreground" />
          )}
          <Button variant="outline" disabled={!data} onClick={() => data && exportCsv(data)}>
            <Download />
            Export
          </Button>
          <Button asChild>
            <Link to={routes.organizer.createEvent}>
              <Plus />
              Create event
            </Link>
          </Button>
        </div>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      )}

      {isError && (
        <Card>
          <CardContent className="flex flex-col items-start gap-3 py-8 text-sm">
            <p className="text-destructive">We couldn't load analytics for this event.</p>
            <Button variant="outline" size="sm" onClick={() => update({ event: undefined })}>
              View all events
            </Button>
          </CardContent>
        </Card>
      )}

      {data && kpis && (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
            <StatCard
              label="Total revenue"
              value={money(kpis.grossCents)}
              delta={
                previous && {
                  kind: 'percent',
                  current: kpis.grossCents,
                  previous: previous.grossCents,
                }
              }
              hint={kpis.discountCents > 0 ? `${money(kpis.discountCents)} in coupons` : undefined}
              trend={data.salesOverTime.map((p) => p.revenueCents)}
            />
            <StatCard
              label="Tickets sold"
              value={kpis.seatsSold.toLocaleString()}
              delta={
                previous && {
                  kind: 'percent',
                  current: kpis.seatsSold,
                  previous: previous.seatsSold,
                }
              }
              hint={`${kpis.orders.toLocaleString()} ${kpis.orders === 1 ? 'order' : 'orders'}`}
              trend={data.salesOverTime.map((p) => p.seats)}
            />
            <StatCard
              label="Avg. ticket price"
              value={money(kpis.avgSeatPriceCents)}
              delta={
                previous && {
                  kind: 'percent',
                  current: kpis.avgSeatPriceCents,
                  previous: previous.avgSeatPriceCents,
                }
              }
              trend={data.salesOverTime.map((p) => (p.seats > 0 ? p.revenueCents / p.seats : 0))}
            />
            <StatCard
              label="Check-in rate"
              value={percent(kpis.checkInRate)}
              delta={
                previous && {
                  kind: 'points',
                  current: kpis.checkInRate,
                  previous: previous.checkInRate,
                }
              }
              hint={`${kpis.checkedIn.toLocaleString()} of ${kpis.seatsSold.toLocaleString()} tickets`}
            />
            <StatCard
              label="Your earnings"
              value={money(kpis.netCents)}
              delta={
                previous && { kind: 'percent', current: kpis.netCents, previous: previous.netCents }
              }
              hint={`After ${money(kpis.platformFeeCents + kpis.stripeFeeCents)} in fees`}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader className="flex flex-row items-start justify-between gap-3">
                <div>
                  <CardTitle>Revenue over time</CardTitle>
                  <p className="text-xs text-muted-foreground">
                    Ticket sales after coupons, before fees
                  </p>
                </div>
                {data.previousSalesOverTime && (
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <span className="h-0.5 w-4 rounded bg-primary" /> This period
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="h-0 w-4 border-t-2 border-dashed border-muted-foreground" />
                      Previous period
                    </span>
                  </div>
                )}
              </CardHeader>
              <CardContent>
                {hasSales ? (
                  <RevenueChart
                    points={data.salesOverTime}
                    previous={data.previousSalesOverTime}
                    bucket={range === 'all' ? 'week' : 'day'}
                  />
                ) : (
                  <p className="py-16 text-center text-sm text-muted-foreground">
                    No sales in this period yet.
                  </p>
                )}
              </CardContent>
            </Card>

            <TicketTypesCard types={data.ticketTypes} refundRate={kpis.refundRate} />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <BuyingHeatmap cells={data.heatmap} />
            <CouponsCard coupons={data.coupons} showEvent={!data.scope.eventId} />
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2">
              {data.byEvent && <EventsTable events={data.byEvent} />}
              {data.bySection && <SectionsTable sections={data.bySection} />}
            </div>
            <CheckInCard
              checkIn={data.checkIn}
              orders={data.recentOrders}
              showEventName={!data.scope.eventId}
            />
          </div>
        </>
      )}
    </div>
  )
}
