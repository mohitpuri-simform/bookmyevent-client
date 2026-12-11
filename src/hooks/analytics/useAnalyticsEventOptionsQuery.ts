import { useQuery } from '@tanstack/react-query'
import { apiRoutes } from '../../api/apiRoutes'
import { apiClient } from '../../api/client'
import { queryKeys } from '../../api/queryKeys'
import type { ApiSuccessBodyWithData } from '../../types/api'
import type { Event } from '../../types/events'

/** The organiser's events (newest first, up to the API's page cap) for the dashboard's picker. */
export function useAnalyticsEventOptionsQuery() {
  return useQuery({
    queryKey: [queryKeys.events.myEvents, 'analytics-options'],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiSuccessBodyWithData<Event[]>>(
        apiRoutes.organiser.events,
        { params: { page: 1, limit: 50, filter: 'all' } },
      )
      return data.data
    },
  })
}
