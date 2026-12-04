import { useMutation } from '@tanstack/react-query'
import { apiRoutes } from '../../api/apiRoutes'
import { apiClient } from '../../api/client'
import { queryKeys } from '../../api/queryKeys'
import { showErrorToast } from '../../lib/toast'
import type { ApiSuccessBodyWithData } from '../../types/api'
import type { CouponPreview } from '../../types/coupons'

/** Checks a code against the cart and returns the saving, without using the coupon up. */
export function useCouponPreviewMutation() {
  return useMutation({
    mutationKey: [queryKeys.coupons.preview],
    mutationFn: (payload: { holdIds: string[]; couponCode: string }) =>
      apiClient.post<ApiSuccessBodyWithData<CouponPreview>>(
        apiRoutes.checkout.couponPreview,
        payload,
      ),
    onError: (error) => showErrorToast(error),
  })
}
