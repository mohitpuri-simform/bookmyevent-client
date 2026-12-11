interface SparklineProps {
  values: number[]
  className?: string
}

/** Tiny trend line for a stat card. Decorative: the figure beside it carries the meaning. */
export function Sparkline({ values, className }: SparklineProps) {
  if (values.length < 2 || values.every((v) => v === values[0])) {
    return null
  }
  const max = Math.max(...values)
  const min = Math.min(...values)
  const span = max - min || 1
  const points = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * 100
      const y = 28 - ((v - min) / span) * 24 - 2
      return `${x.toFixed(2)},${y.toFixed(2)}`
    })
    .join(' ')

  return (
    <svg
      viewBox="0 0 100 28"
      preserveAspectRatio="none"
      className={className}
      aria-hidden
      focusable="false"
    >
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}
