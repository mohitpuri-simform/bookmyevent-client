import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiRoutes } from '../../api/apiRoutes'
import { apiClient } from '../../api/client'
import { queryKeys } from '../../api/queryKeys'
import { invalidateQuery } from '../../lib/queryClient'
import { showErrorToast, showSuccessToast } from '../../lib/toast'
import { HTTP_STATUS } from '../../shared/constants/http/statusCode'
import type { ApiSuccessBodyWithData } from '../../types/api'
import type { Booking } from '../../types/bookings'

/**
 * Cancels one of the caller's own bookings. The server decides whether the
 * cancellation window is still open and whether the refund went through, so
 * this only refetches and shows what the API says — it never assumes.
 */
export function useCancelBookingMutation(bookingId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: [queryKeys.bookings.cancel, bookingId],
    mutationFn: () =>
      apiClient.post<ApiSuccessBodyWithData<Booking>>(apiRoutes.me.cancelBooking(bookingId)),
    onSuccess: (response) => {
      if (response.status === HTTP_STATUS.OK) {
        invalidateQuery(queryClient, [queryKeys.tickets.mineDetail])
        invalidateQuery(queryClient, [queryKeys.tickets.mine])
        invalidateQuery(queryClient, [queryKeys.bookings.cancellationPreview, bookingId])
        // The seat is back on sale.
        invalidateQuery(queryClient, [queryKeys.sections.list])
        showSuccessToast(response.data.message)
      } else {
        showErrorToast()
      }
    },
    onError: (error) => {
      showErrorToast(error)
      // The booking may have changed under us (e.g. already cancelled elsewhere).
      invalidateQuery(queryClient, [queryKeys.tickets.mineDetail])
    },
  })
}
