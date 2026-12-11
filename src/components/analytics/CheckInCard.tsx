import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { initials, money, shortName } from '../../lib/analyticsFormat'
import type { LiveCheckIn, RecentOrder } from '../../types/analytics'

const PHASE: Record<LiveCheckIn['phase'], { label: string; dot: string; text: string }> = {
  LIVE: {
    label: 'Live now',
    dot: 'bg-emerald-500',
    text: 'text-emerald-600 dark:text-emerald-400',
  },
  UPCOMING: { label: 'Upcoming', dot: 'bg-amber-500', text: 'text-muted-foreground' },
  ENDED: { label: 'Ended', dot: 'bg-muted-foreground', text: 'text-muted-foreground' },
}

const RING = 44
const STROKE = 9
const RADIUS = (RING - STROKE) / 2
const CIRC = 2 * Math.PI * RADIUS

function Ring({ ratio }: { ratio: number }) {
  return (
    <div className="relative size-24 shrink-0">
      <svg viewBox={`0 0 ${RING} ${RING}`} className="size-full -rotate-90" aria-hidden>
        <circle
          cx={RING / 2}
          cy={RING / 2}
          r={RADIUS}
          fill="none"
          strokeWidth={STROKE}
          className="stroke-muted"
        />
        <circle
          cx={RING / 2}
          cy={RING / 2}
          r={RADIUS}
          fill="none"
          strokeWidth={STROKE}
          strokeLinecap="round"
          className="stroke-primary"
          strokeDasharray={`${CIRC * ratio} ${CIRC}`}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-lg font-semibold tabular-nums">
        {Math.round(ratio * 100)}%
      </span>
    </div>
  )
}

interface CheckInCardProps {
  checkIn: LiveCheckIn | null
  orders: RecentOrder[]
  /** Hide the event name on each order when the whole page is already about one event. */
  showEventName: boolean
}

export function CheckInCard({ checkIn, orders, showEventName }: CheckInCardProps) {
  const phase = checkIn ? PHASE[checkIn.phase] : null
  const ratio = checkIn && checkIn.totalSeats > 0 ? checkIn.checkedIn / checkIn.totalSeats : 0

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between">
        <div>
          <CardTitle>Check-in</CardTitle>
          {checkIn && (
            <p className="mt-1 text-xs text-muted-foreground">
              {checkIn.eventName} ·{' '}
              {new Date(checkIn.eventDate).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
              })}
            </p>
          )}
        </div>
        {phase && (
          <span className={cn('flex items-center gap-1.5 text-xs font-medium', phase.text)}>
            <span className={cn('size-1.5 rounded-full', phase.dot)} />
            {phase.label}
          </span>
        )}
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {checkIn ? (
          <div className="flex items-center gap-4">
            <Ring ratio={ratio} />
            <div className="flex flex-col gap-0.5 text-sm">
              <p>
                <span className="text-2xl font-semibold tabular-nums">
                  {checkIn.checkedIn.toLocaleString()}
                </span>{' '}
                <span className="text-muted-foreground">
                  / {checkIn.totalSeats.toLocaleString()} checked in
                </span>
              </p>
              <p className="text-xs text-muted-foreground">
                Last 15 min:{' '}
                <span className="font-medium text-foreground tabular-nums">
                  +{checkIn.checkedInLast15Min}
                </span>
              </p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No upcoming or live event right now.</p>
        )}

        <div className="border-t border-border/60 pt-4">
          <p className="mb-3 text-[0.65rem] font-medium uppercase tracking-wide text-muted-foreground">
            Recent orders
          </p>
          {orders.length === 0 ? (
            <p className="text-sm text-muted-foreground">No orders yet.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {orders.map((order) => (
                <li key={order.ticketId} className="flex items-center gap-3">
                  <span
                    className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-medium text-primary"
                    aria-hidden
                  >
                    {initials(order.buyerName)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{shortName(order.buyerName)}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {order.seats} × {order.sectionName}
                      {showEventName && ` · ${order.eventName}`}
                    </p>
                  </div>
                  <span className="text-sm font-medium tabular-nums">
                    {money(order.amountCents)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
