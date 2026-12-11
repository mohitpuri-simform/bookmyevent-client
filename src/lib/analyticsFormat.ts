export function money(cents: number): string {
  return `$${(cents / 100).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

/** "$1.2k" style for axis ticks and compact figures. */
export function moneyCompact(cents: number): string {
  const dollars = cents / 100
  if (dollars >= 1_000_000) return `$${+(dollars / 1_000_000).toFixed(1)}m`
  if (dollars >= 1_000) return `$${+(dollars / 1_000).toFixed(1)}k`
  return `$${Math.round(dollars)}`
}

export function percent(ratio: number | null, digits = 0): string {
  return ratio === null ? '—' : `${(ratio * 100).toFixed(digits)}%`
}

/** YYYY-MM-DD (UTC) → "Nov 8". */
export function shortDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })
}

/** "Maya Rao" → "Maya R." */
export function shortName(name: string): string {
  const [first, ...rest] = name.trim().split(/\s+/)
  const last = rest.at(-1)
  return last ? `${first} ${last[0]!.toUpperCase()}.` : (first ?? '')
}

export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}
