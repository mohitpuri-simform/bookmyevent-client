import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { HeatmapCell } from '../../types/analytics'

const BUCKET_HOURS = 3
const BUCKETS = 24 / BUCKET_HOURS
// Display Monday first; the API uses 0 = Sunday.
const DAYS = [
  { weekday: 1, short: 'Mon', long: 'Monday' },
  { weekday: 2, short: 'Tue', long: 'Tuesday' },
  { weekday: 3, short: 'Wed', long: 'Wednesday' },
  { weekday: 4, short: 'Thu', long: 'Thursday' },
  { weekday: 5, short: 'Fri', long: 'Friday' },
  { weekday: 6, short: 'Sat', long: 'Saturday' },
  { weekday: 0, short: 'Sun', long: 'Sunday' },
]
const AXIS_HOURS = [0, 6, 12, 18]

function hourLabel(hour: number): string {
  const h = hour % 24
  const suffix = h < 12 ? 'am' : 'pm'
  return `${h % 12 === 0 ? 12 : h % 12}${suffix}`
}

function bucketLabel(hour: number): string {
  const end = hour + BUCKET_HOURS
  const startH = hour % 12 === 0 ? 12 : hour % 12
  const endLabel = hourLabel(end)
  // "6–9pm" when both ends share am/pm, otherwise "9pm–12am"
  return hourLabel(hour).slice(-2) === endLabel.slice(-2)
    ? `${startH}–${endLabel}`
    : `${hourLabel(hour)}–${endLabel}`
}

/** Cell shade: one hue, light → dark by order count (empty cells stay neutral). */
function shade(orders: number, max: number): string | undefined {
  if (orders === 0 || max === 0) return undefined
  const alpha = 0.2 + 0.8 * (orders / max)
  return `color-mix(in oklab, var(--primary) ${Math.round(alpha * 100)}%, transparent)`
}

export function BuyingHeatmap({ cells }: { cells: HeatmapCell[] }) {
  const grid = new Map(cells.map((c) => [`${c.weekday}-${c.hour}`, c.orders]))
  const max = Math.max(0, ...cells.map((c) => c.orders))
  const peak = cells.reduce<HeatmapCell | null>(
    (best, c) => (!best || c.orders > best.orders ? c : best),
    null,
  )
  const peakDay = peak ? DAYS.find((d) => d.weekday === peak.weekday) : undefined

  return (
    <Card>
      <CardHeader>
        <CardTitle>When people buy</CardTitle>
        <p className="text-xs text-muted-foreground">Orders by weekday and time of day</p>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {max === 0 ? (
          <p className="py-6 text-sm text-muted-foreground">No orders in this period.</p>
        ) : (
          <>
            <div className="flex gap-2">
              <div
                className="flex flex-col justify-between py-px text-[0.65rem] text-muted-foreground"
                aria-hidden
              >
                {DAYS.map((d) => (
                  <span key={d.weekday} className="flex h-5 items-center">
                    {d.short}
                  </span>
                ))}
              </div>
              <div className="min-w-0 flex-1">
                <div
                  className="grid gap-0.5"
                  style={{ gridTemplateColumns: `repeat(${BUCKETS}, minmax(0, 1fr))` }}
                  role="img"
                  aria-label={
                    peak && peakDay
                      ? `Orders by weekday and time. Busiest: ${peakDay.long} ${bucketLabel(peak.hour)}.`
                      : 'Orders by weekday and time'
                  }
                >
                  {DAYS.flatMap((d) =>
                    Array.from({ length: BUCKETS }, (_, b) => {
                      const hour = b * BUCKET_HOURS
                      const orders = grid.get(`${d.weekday}-${hour}`) ?? 0
                      return (
                        <div
                          key={`${d.weekday}-${hour}`}
                          className="h-5 rounded-[3px] bg-muted"
                          style={{ backgroundColor: shade(orders, max) }}
                          title={`${d.long} ${bucketLabel(hour)}: ${orders} ${orders === 1 ? 'order' : 'orders'}`}
                        />
                      )
                    }),
                  )}
                </div>
                <div
                  className="relative mt-1.5 h-3 text-[0.65rem] text-muted-foreground"
                  aria-hidden
                >
                  {AXIS_HOURS.map((h) => (
                    <span
                      key={h}
                      className="absolute whitespace-nowrap"
                      style={{ left: `${(h / 24) * 100}%` }}
                    >
                      {hourLabel(h)}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            {peak && peakDay && (
              <p className="text-xs text-muted-foreground">
                Peak:{' '}
                <span className="font-medium text-foreground">
                  {peakDay.long} {bucketLabel(peak.hour)}
                </span>
                . Schedule email blasts just before.
              </p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}
