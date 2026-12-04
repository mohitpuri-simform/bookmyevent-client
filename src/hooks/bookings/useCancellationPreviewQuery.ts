import { useQuery } from '@tanstack/react-query'
import { apiRoutes } from '../../api/apiRoutes'
import { apiClient } from '../../api/client'
import { queryKeys } from '../../api/queryKeys'
import type { ApiSuccessBodyWithData } from '../../types/api'
import type { CancellationPreview } from '../../types/bookings'

/**
 * What the buyer would get back if they cancelled now. Computed by the server
 * (Stripe's processing fee is non-refundable), so the confirmation can state the
 * exact amount instead of promising a "full refund".
 */
export function useCancellationPreviewQuery(bookingId: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: [queryKeys.bookings.cancellationPreview, bookingId],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiSuccessBodyWithData<CancellationPreview>>(
        apiRoutes.me.cancellationPreview(bookingId!),
      )
      return data.data
    },
    enabled: !!bookingId && enabled,
  })
}
