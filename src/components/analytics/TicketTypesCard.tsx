import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { money, percent } from '../../lib/analyticsFormat'
import type { TicketTypeBreakdown } from '../../types/analytics'

// Categorical slots 1–4 of the chart palette, in fixed order (dark-surface steps in dark mode).
// Anything past the 4th type folds into a neutral "Other" instead of inventing a fifth hue.
const SLOTS = [
  'bg-[#257de0] dark:bg-[#338ced]',
  'bg-[#f47230] dark:bg-[#e76624]',
  'bg-[#00b894] dark:bg-[#00a888]',
  'bg-[#f2a600] dark:bg-[#d28e05]',
]
const OTHER_SLOT = 'bg-muted-foreground/50'
const MAX_NAMED = SLOTS.length

interface Row {
  name: string
  sold: number
  avgPriceCents: number | null
  slot: string
}

function toRows(types: TicketTypeBreakdown[]): Row[] {
  const named = types.slice(0, MAX_NAMED).map((t, i) => ({
    name: t.name,
    sold: t.sold,
    avgPriceCents: t.avgPriceCents,
    slot: SLOTS[i]!,
  }))
  const rest = types.slice(MAX_NAMED)
  if (rest.length === 0) return named
  return [
    ...named,
    {
      name: 'Other',
      sold: rest.reduce((sum, t) => sum + t.sold, 0),
      avgPriceCents: null,
      slot: OTHER_SLOT,
    },
  ]
}

export function TicketTypesCard({
  types,
  refundRate,
}: {
  types: TicketTypeBreakdown[]
  refundRate: number | null
}) {
  const rows = toRows(types)
  const total = rows.reduce((sum, r) => sum + r.sold, 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sales by ticket type</CardTitle>
        <p className="text-xs text-muted-foreground">Share of seats sold, by section</p>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {total === 0 ? (
          <p className="py-6 text-sm text-muted-foreground">No seats sold in this period.</p>
        ) : (
          <>
            <div className="flex h-2.5 gap-0.5 overflow-hidden rounded-full" aria-hidden>
              {rows.map((r) => (
                <div
                  key={r.name}
                  className={r.slot}
                  style={{ width: `${(r.sold / total) * 100}%` }}
                />
              ))}
            </div>
            <ul className="flex flex-col gap-3">
              {rows.map((r) => (
                <li key={r.name} className="flex items-center gap-3">
                  <span className={`size-2.5 shrink-0 rounded-sm ${r.slot}`} aria-hidden />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{r.name}</p>
                    <p className="text-xs text-muted-foreground tabular-nums">
                      {r.sold.toLocaleString()} sold
                      {r.avgPriceCents !== null && ` · ${money(r.avgPriceCents)}`}
                    </p>
                  </div>
                  <span className="text-sm font-medium tabular-nums">
                    {percent(r.sold / total)}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
        <div className="flex items-center justify-between border-t border-border/60 pt-3 text-sm">
          <span className="text-muted-foreground">Refund rate</span>
          <span className="font-medium tabular-nums">{percent(refundRate, 1)}</span>
        </div>
      </CardContent>
    </Card>
  )
}
