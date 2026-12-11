import { cn } from '@/lib/utils'
import { STATUS_STYLES, type SeatDisplayStatus } from './SeatMapGrid'

const LEGEND: { status: SeatDisplayStatus; label: string; hint: string }[] = [
  { status: 'AVAILABLE', label: 'Available', hint: 'Tap to hold' },
  { status: 'HELD_BY_ME', label: 'Your hold', hint: 'In your cart' },
  { status: 'BOOKED', label: 'Unavailable', hint: 'Held or booked' },
]

export function SeatLegend() {
  return (
    <aside
      aria-label="Seat legend"
      className="flex shrink-0 flex-col gap-3 rounded-lg border border-border bg-muted/10 p-4 lg:sticky lg:top-6 lg:w-52"
    >
      <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        Seat key
      </h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-1">
        {LEGEND.map(({ status, label, hint }) => (
          <li key={status} className="flex items-center gap-3">
            <span
              aria-hidden
              className={cn(
                'size-7 shrink-0 rounded-md border',
                STATUS_STYLES[status],
                'pointer-events-none',
              )}
            />
            <span className="flex flex-col leading-tight">
              <span className="text-sm font-medium">{label}</span>
              <span className="text-xs text-muted-foreground">{hint}</span>
            </span>
          </li>
        ))}
      </ul>
    </aside>
  )
}
