import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { Sparkline } from './Sparkline'

export type Delta =
  | { kind: 'percent'; current: number; previous: number }
  | { kind: 'points'; current: number | null; previous: number | null }

function deltaText(delta: Delta): { text: string; sign: number } | null {
  if (delta.kind === 'percent') {
    if (delta.previous === 0) {
      return delta.current > 0 ? { text: 'New', sign: 1 } : null
    }
    const pct = ((delta.current - delta.previous) / delta.previous) * 100
    if (Math.abs(pct) < 0.05) return { text: '0%', sign: 0 }
    return { text: `${pct > 0 ? '+' : '−'}${Math.abs(pct).toFixed(1)}%`, sign: Math.sign(pct) }
  }
  if (delta.current === null || delta.previous === null) return null
  const pts = (delta.current - delta.previous) * 100
  if (Math.abs(pts) < 0.05) return { text: '0 pts', sign: 0 }
  return { text: `${pts > 0 ? '+' : '−'}${Math.abs(pts).toFixed(1)} pts`, sign: Math.sign(pts) }
}

interface StatCardProps {
  label: string
  value: string
  /** Comparison with the previous period; omit for "all time". */
  delta?: Delta | null
  /** Optional line shown instead of the delta when there is nothing to compare. */
  hint?: string
  trend?: number[]
}

export function StatCard({ label, value, delta, hint, trend }: StatCardProps) {
  const change = delta ? deltaText(delta) : null

  return (
    <Card size="sm">
      <CardContent className="flex flex-col gap-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <div className="flex items-end justify-between gap-2">
          <p className="text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
          {trend && <Sparkline values={trend} className="mb-1 h-6 w-16 shrink-0 text-primary" />}
        </div>
        <p className="text-xs text-muted-foreground">
          {change ? (
            <>
              <span
                className={cn(
                  'font-medium',
                  change.sign > 0 && 'text-emerald-600 dark:text-emerald-400',
                  change.sign < 0 && 'text-red-600 dark:text-red-400',
                )}
              >
                {change.text}
              </span>{' '}
              vs previous period
            </>
          ) : (
            (hint ?? ' ')
          )}
        </p>
      </CardContent>
    </Card>
  )
}
