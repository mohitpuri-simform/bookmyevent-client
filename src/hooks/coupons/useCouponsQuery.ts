import { useQuery } from '@tanstack/react-query'
import { apiRoutes } from '../../api/apiRoutes'
import { apiClient } from '../../api/client'
import { queryKeys } from '../../api/queryKeys'
import type { ApiSuccessBodyWithData } from '../../types/api'
import type { Coupon } from '../../types/coupons'

export function useCouponsQuery(eventId: string | undefined) {
  return useQuery({
    queryKey: [queryKeys.coupons.list, eventId],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiSuccessBodyWithData<Coupon[]>>(
        apiRoutes.organiser.coupons(eventId!),
      )
      return data.data
    },
    enabled: !!eventId,
  })
}
