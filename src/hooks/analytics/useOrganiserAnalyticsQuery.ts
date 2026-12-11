import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { apiRoutes } from '../../api/apiRoutes'
import { apiClient } from '../../api/client'
import { queryKeys } from '../../api/queryKeys'
import type { ApiSuccessBodyWithData } from '../../types/api'
import type { AnalyticsRange, OrganiserAnalytics } from '../../types/analytics'

/** While an event is in progress the check-in numbers move, so refresh every 30s. */
const LIVE_REFETCH_MS = 30_000

const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone

/** `eventId` undefined = every event the organiser owns. */
export function useOrganiserAnalyticsQuery(eventId: string | undefined, range: AnalyticsRange) {
  return useQuery({
    queryKey: [queryKeys.analytics.organiser, eventId ?? 'all', range],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiSuccessBodyWithData<OrganiserAnalytics>>(
        apiRoutes.organiser.analytics,
        { params: { range, tz: timeZone, ...(eventId ? { eventId } : {}) } },
      )
      return data.data
    },
    placeholderData: keepPreviousData,
    refetchInterval: (query) =>
      query.state.data?.checkIn?.phase === 'LIVE' ? LIVE_REFETCH_MS : false,
  })
}
