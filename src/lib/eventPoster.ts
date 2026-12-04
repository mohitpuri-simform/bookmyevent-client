import {
  Clapperboard,
  Drama,
  Music,
  PartyPopper,
  Sparkles,
  Ticket,
  Trophy,
  type LucideIcon,
} from 'lucide-react'

// Each cover is one hue at a fixed lightness/chroma, so the grid reads as a set
// (no rainbow, glow or purple). No poster art in the data model — these generate a distinct, deterministic
// "cover" per event (by id) instead, so the same event always looks the same
// across the events grid, bookings list, and detail pages.
const POSTER_GRADIENTS = [
  'from-[oklch(0.46_0.1_35)] to-[oklch(0.26_0.04_35)]',
  'from-[oklch(0.5_0.1_75)] to-[oklch(0.28_0.04_75)]',
  'from-[oklch(0.44_0.09_150)] to-[oklch(0.25_0.04_150)]',
  'from-[oklch(0.46_0.08_195)] to-[oklch(0.26_0.04_195)]',
  'from-[oklch(0.44_0.08_235)] to-[oklch(0.25_0.04_235)]',
  'from-[oklch(0.45_0.1_15)] to-[oklch(0.25_0.04_15)]',
  'from-[oklch(0.46_0.08_115)] to-[oklch(0.26_0.04_115)]',
  'from-[oklch(0.42_0.07_260)] to-[oklch(0.24_0.03_260)]',
] as const

const POSTER_ICONS: LucideIcon[] = [
  Ticket,
  Clapperboard,
  Music,
  PartyPopper,
  Sparkles,
  Drama,
  Trophy,
]

function hashString(value: string): number {
  let hash = 0
  for (let i = 0; i < value.length; i++) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0
  }
  return hash
}

export function posterGradient(seed: string): string {
  return POSTER_GRADIENTS[hashString(seed) % POSTER_GRADIENTS.length]!
}

export function posterIcon(seed: string): LucideIcon {
  return POSTER_ICONS[hashString(`icon:${seed}`) % POSTER_ICONS.length]!
}
