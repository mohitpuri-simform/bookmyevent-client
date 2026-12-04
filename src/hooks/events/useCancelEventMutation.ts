import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiRoutes } from '../../api/apiRoutes'
import { apiClient } from '../../api/client'
import { queryKeys } from '../../api/queryKeys'
import { invalidateQuery } from '../../lib/queryClient'
import { showErrorToast, showSuccessToast } from '../../lib/toast'
import { HTTP_STATUS } from '../../shared/constants/http/statusCode'
import type { ApiSuccessBodyWithData } from '../../types/api'
import type { Event } from '../../types/events'

interface CancelEventResult {
  event: Event
  cancelledBookings: number
}

/** Organiser calls the whole event off: every booking is cancelled and refunded. */
export function useCancelEventMutation(eventId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: [queryKeys.events.cancel, eventId],
    mutationFn: () =>
      apiClient.post<ApiSuccessBodyWithData<CancelEventResult>>(
        apiRoutes.organiser.cancelEvent(eventId),
      ),
    onSuccess: (response) => {
      if (response.status === HTTP_STATUS.OK) {
        invalidateQuery(queryClient, [queryKeys.events.myEventDetail, eventId])
        invalidateQuery(queryClient, [queryKeys.events.myEvents])
        invalidateQuery(queryClient, [queryKeys.events.list])
        invalidateQuery(queryClient, [queryKeys.events.detail, eventId])
        invalidateQuery(queryClient, [queryKeys.bookings.organiser])
        invalidateQuery(queryClient, [queryKeys.wallet.summary])
        showSuccessToast(response.data.message)
      } else {
        showErrorToast()
      }
    },
    onError: (error) => {
      showErrorToast(error)
    },
  })
}
