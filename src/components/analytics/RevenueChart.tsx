import { useState } from 'react'
import type { SalesPoint } from '../../types/analytics'
import { money, moneyCompact, shortDate } from '../../lib/analyticsFormat'

interface RevenueChartProps {
  points: SalesPoint[]
  /** Index-aligned with `points`; null when there is nothing to compare with. */
  previous: SalesPoint[] | null
  bucket: 'day' | 'week'
}

const VIEW_W = 1000
const VIEW_H = 240
const Y_TICKS = 4
const X_LABELS = 5

/** Rounds the axis max up to a "nice" number so the gridlines land on round values. */
function niceMax(max: number): number {
  if (max <= 0) return 100
  const magnitude = 10 ** Math.floor(Math.log10(max))
  const normalized = max / magnitude
  const step = normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10
  return step * magnitude
}

/** Revenue line + soft area for this period, dashed line for the previous one. */
export function RevenueChart({ points, previous, bucket }: RevenueChartProps) {
  const [active, setActive] = useState<number | null>(null)

  const current = points.map((p) => p.revenueCents)
  const before = previous?.map((p) => p.revenueCents) ?? null
  const axisMax = niceMax(Math.max(0, ...current, ...(before ?? [])))
  const last = Math.max(points.length - 1, 1)

  const xPct = (i: number) => (points.length === 1 ? 50 : (i / last) * 100)
  const yPct = (v: number) => 100 - (v / axisMax) * 100
  const toPath = (values: number[]) =>
    values
      .map((v, i) => {
        const x = points.length === 1 ? VIEW_W / 2 : (i / last) * VIEW_W
        const y = (1 - v / axisMax) * VIEW_H
        return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`
      })
      .join(' ')

  const linePath = toPath(current)
  const areaPath = `${linePath} L${points.length === 1 ? VIEW_W / 2 : VIEW_W},${VIEW_H} L${points.length === 1 ? VIEW_W / 2 : 0},${VIEW_H} Z`

  const labelIdx = Array.from({ length: Math.min(X_LABELS, points.length) }, (_, i) =>
    points.length <= X_LABELS ? i : Math.round((i / (X_LABELS - 1)) * last),
  )

  function onMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    const ratio = (e.clientX - rect.left) / rect.width
    setActive(Math.min(last, Math.max(0, Math.round(ratio * last))))
  }

  const activePoint = active !== null ? points[active] : null
  const activePrev = active !== null && previous ? previous[active] : null

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2">
        <div
          className="flex shrink-0 flex-col-reverse justify-between pb-0 text-right text-[0.65rem] text-muted-foreground"
          style={{ height: 270 }}
          aria-hidden
        >
          {Array.from({ length: Y_TICKS + 1 }, (_, i) => (
            <span key={i} className="leading-none">
              {moneyCompact((axisMax / Y_TICKS) * i)}
            </span>
          ))}
        </div>

        <div className="min-w-0 flex-1">
          <div className="relative" style={{ height: 270 }}>
            {/* Recessive gridlines */}
            {Array.from({ length: Y_TICKS + 1 }, (_, i) => (
              <div
                key={i}
                className="pointer-events-none absolute inset-x-0 border-t border-border/50"
                style={{ bottom: `${(i / Y_TICKS) * 100}%` }}
              />
            ))}

            <svg
              viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
              preserveAspectRatio="none"
              className="absolute inset-0 size-full overflow-visible"
              role="img"
              aria-label={`Revenue over time, ${money(current.reduce((a, b) => a + b, 0))} in total`}
            >
              <path d={areaPath} className="fill-primary/10" />
              {before && (
                <path
                  d={toPath(before)}
                  fill="none"
                  className="stroke-muted-foreground/70"
                  strokeWidth="1.5"
                  strokeDasharray="5 4"
                  vectorEffect="non-scaling-stroke"
                />
              )}
              <path
                d={linePath}
                fill="none"
                className="stroke-primary"
                strokeWidth="2"
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>

            {activePoint && active !== null && (
              <>
                <div
                  className="pointer-events-none absolute inset-y-0 w-px bg-border"
                  style={{ left: `${xPct(active)}%` }}
                />
                <span
                  className="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary ring-2 ring-card"
                  style={{ left: `${xPct(active)}%`, top: `${yPct(activePoint.revenueCents)}%` }}
                />
                <div
                  className="pointer-events-none absolute top-0 z-10 w-44 rounded-lg bg-popover p-2.5 text-xs text-popover-foreground shadow-md ring-1 ring-foreground/10"
                  style={{
                    left: `${xPct(active)}%`,
                    transform: `translateX(${active > last / 2 ? 'calc(-100% - 10px)' : '10px'})`,
                  }}
                >
                  <p className="mb-1 font-medium">
                    {bucket === 'week' ? 'Week of ' : ''}
                    {shortDate(activePoint.date)}
                  </p>
                  <p className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-1.5 text-muted-foreground">
                      <span className="h-0.5 w-3 rounded bg-primary" /> This period
                    </span>
                    <span className="font-medium tabular-nums">
                      {money(activePoint.revenueCents)}
                    </span>
                  </p>
                  {activePrev && (
                    <p className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-1.5 text-muted-foreground">
                        <span className="h-0 w-3 border-t-2 border-dashed border-muted-foreground" />
                        Previous
                      </span>
                      <span className="tabular-nums">{money(activePrev.revenueCents)}</span>
                    </p>
                  )}
                  <p className="mt-1 text-muted-foreground">
                    {activePoint.seats} {activePoint.seats === 1 ? 'seat' : 'seats'} sold
                  </p>
                </div>
              </>
            )}

            {/* Hover target spans the whole plot, so hits are far bigger than the line */}
            <div
              className="absolute inset-0"
              onMouseMove={onMove}
              onMouseLeave={() => setActive(null)}
            />
          </div>

          <div className="relative mt-1.5 h-4 text-[0.65rem] text-muted-foreground" aria-hidden>
            {labelIdx.map((i, pos) => (
              <span
                key={i}
                className="absolute whitespace-nowrap"
                style={{
                  left: `${xPct(i)}%`,
                  transform:
                    pos === 0
                      ? 'none'
                      : pos === labelIdx.length - 1
                        ? 'translateX(-100%)'
                        : 'translateX(-50%)',
                }}
              >
                {shortDate(points[i]!.date)}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Same data as a table, for screen readers. */}
      <table className="sr-only">
        <caption>Revenue by {bucket}</caption>
        <thead>
          <tr>
            <th>Date</th>
            <th>Revenue</th>
            <th>Seats sold</th>
          </tr>
        </thead>
        <tbody>
          {points.map((p) => (
            <tr key={p.date}>
              <td>{p.date}</td>
              <td>{money(p.revenueCents)}</td>
              <td>{p.seats}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
