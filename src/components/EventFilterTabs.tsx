import { Button } from '@/components/ui/button'
import type { EventListFilter } from '../types/events'

interface EventFilterTabsProps {
  value: EventListFilter
  onChange: (value: EventListFilter) => void
  /** What "published" is called on this page, e.g. "Upcoming" for buyers. */
  publishedLabel?: string
}

export function EventFilterTabs({
  value,
  onChange,
  publishedLabel = 'Published',
}: EventFilterTabsProps) {
  const options: { value: EventListFilter; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'published', label: publishedLabel },
    { value: 'ended', label: 'Ended' },
  ]

  return (
    <div role="group" aria-label="Filter events" className="flex gap-1 rounded-lg bg-muted p-1">
      {options.map((option) => (
        <Button
          key={option.value}
          size="sm"
          variant={value === option.value ? 'default' : 'ghost'}
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </Button>
      ))}
    </div>
  )
}
