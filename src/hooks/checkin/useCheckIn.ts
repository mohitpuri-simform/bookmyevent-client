import { useMutation } from '@tanstack/react-query'
import { apiRoutes } from '../../api/apiRoutes'
import { apiClient } from '../../api/client'
import { queryKeys } from '../../api/queryKeys'
import { showErrorToast } from '../../lib/toast'
import type { ApiSuccessBodyWithData } from '../../types/api'
import type { CheckInTicket } from '../../types/checkin'

// Both are mutations rather than queries: each scan is an action at the door and
// must always hit the server, never a cached answer for a seat that was just used.

export function useCheckInLookup(eventId: string) {
  return useMutation({
    mutationKey: [queryKeys.checkIn.lookup, eventId],
    mutationFn: async (ticketRef: string) => {
      const { data } = await apiClient.get<ApiSuccessBodyWithData<CheckInTicket>>(
        apiRoutes.organiser.checkInTicket(eventId, ticketRef),
      )
      return data.data
    },
    onError: (error) => showErrorToast(error),
  })
}

export function useCheckInSeats(eventId: string) {
  return useMutation({
    mutationKey: [queryKeys.checkIn.submit, eventId],
    mutationFn: async (payload: { ticketRef: string; count?: number; bookingIds?: string[] }) => {
      const { data } = await apiClient.post<ApiSuccessBodyWithData<CheckInTicket>>(
        apiRoutes.organiser.checkIn(eventId),
        payload,
      )
      return data.data
    },
    onError: (error) => showErrorToast(error),
  })
}
