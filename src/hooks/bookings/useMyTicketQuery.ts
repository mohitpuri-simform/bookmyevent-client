import { useQuery } from '@tanstack/react-query'
import { apiRoutes } from '../../api/apiRoutes'
import { apiClient } from '../../api/client'
import { queryKeys } from '../../api/queryKeys'
import type { ApiSuccessBodyWithData } from '../../types/api'
import type { Ticket } from '../../types/bookings'

/** One of the caller's own tickets by id, with every seat on it. */
export function useMyTicketQuery(ticketId: string | undefined) {
  return useQuery({
    queryKey: [queryKeys.tickets.mineDetail, ticketId],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiSuccessBodyWithData<Ticket>>(
        apiRoutes.me.ticket(ticketId!),
      )
      return data.data
    },
    enabled: !!ticketId,
  })
}
