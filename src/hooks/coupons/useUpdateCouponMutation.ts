import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiRoutes } from '../../api/apiRoutes'
import { apiClient } from '../../api/client'
import { queryKeys } from '../../api/queryKeys'
import { invalidateQuery } from '../../lib/queryClient'
import { showErrorToast } from '../../lib/toast'
import type { ApiSuccessBodyWithData } from '../../types/api'
import type { Coupon } from '../../types/coupons'

export function useUpdateCouponMutation(eventId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: [queryKeys.coupons.update, eventId],
    mutationFn: ({
      couponId,
      ...patch
    }: { couponId: string } & Partial<Pick<Coupon, 'active' | 'maxUses' | 'perUserLimit'>>) =>
      apiClient.patch<ApiSuccessBodyWithData<Coupon>>(
        apiRoutes.organiser.coupon(eventId, couponId),
        patch,
      ),
    onSuccess: () => invalidateQuery(queryClient, [queryKeys.coupons.list, eventId]),
    onError: (error) => showErrorToast(error),
  })
}
