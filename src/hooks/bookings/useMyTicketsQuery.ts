import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { apiRoutes } from '../../api/apiRoutes'
import { apiClient } from '../../api/client'
import { queryKeys } from '../../api/queryKeys'
import { PAGE_SIZE } from '../../constants/pagination'
import type { ApiSuccessBodyWithData, PaginatedResult } from '../../types/api'
import type { Ticket } from '../../types/bookings'

interface MyTicketsOptions {
  page?: number
  limit?: number
  refetchInterval?: number | false
}

export function useMyTicketsQuery({
  page = 1,
  limit = PAGE_SIZE,
  refetchInterval = false,
}: MyTicketsOptions = {}) {
  return useQuery({
    queryKey: [queryKeys.tickets.mine, page, limit],
    queryFn: async (): Promise<PaginatedResult<Ticket>> => {
      const { data } = await apiClient.get<ApiSuccessBodyWithData<Ticket[]>>(apiRoutes.me.tickets, {
        params: { page, limit },
      })
      return { items: data.data, pagination: data.meta!.pagination! }
    },
    placeholderData: keepPreviousData,
    refetchInterval,
  })
}
