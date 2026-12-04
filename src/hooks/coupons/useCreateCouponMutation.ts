import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiRoutes } from '../../api/apiRoutes'
import { apiClient } from '../../api/client'
import { queryKeys } from '../../api/queryKeys'
import { invalidateQuery } from '../../lib/queryClient'
import { showErrorToast, showSuccessToast } from '../../lib/toast'
import type { ApiSuccessBodyWithData } from '../../types/api'
import type { Coupon, CouponDiscountType } from '../../types/coupons'

export interface CreateCouponPayload {
  code: string
  discountType: CouponDiscountType
  value: number
  maxUses: number
  perUserLimit: number
}

export function useCreateCouponMutation(eventId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: [queryKeys.coupons.create, eventId],
    mutationFn: (payload: CreateCouponPayload) =>
      apiClient.post<ApiSuccessBodyWithData<Coupon>>(apiRoutes.organiser.coupons(eventId), payload),
    onSuccess: (response) => {
      invalidateQuery(queryClient, [queryKeys.coupons.list, eventId])
      showSuccessToast(response.data.message)
    },
    onError: (error) => showErrorToast(error),
  })
}
