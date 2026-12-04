import { useSearchParams } from 'react-router-dom'
import type { EventListFilter } from '../types/events'

const VALID: EventListFilter[] = ['all', 'published', 'ended']

/** The Ended/Published filter lives in the URL; changing it resets to page 1. */
export function useEventFilterParam(): [EventListFilter, (value: EventListFilter) => void] {
  const [searchParams, setSearchParams] = useSearchParams()
  const raw = searchParams.get('filter')
  const filter = VALID.includes(raw as EventListFilter) ? (raw as EventListFilter) : 'all'

  function setFilter(value: EventListFilter) {
    setSearchParams((prev) => {
      const params = new URLSearchParams(prev)
      if (value === 'all') params.delete('filter')
      else params.set('filter', value)
      params.delete('page')
      return params
    })
  }

  return [filter, setFilter]
}
