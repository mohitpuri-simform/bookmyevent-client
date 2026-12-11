import { useMutation } from '@tanstack/react-query'
import { apiClient } from '../../api/client'
import { showErrorToast } from '../../lib/toast'
import type { ApiSuccessBodyWithData } from '../../types/api'

/** Asks the backend for a signed "Save to Google Wallet" link and sends the person there. */
export function useWalletPassMutation(ticketId: string) {
  return useMutation({
    mutationFn: () =>
      apiClient.get<ApiSuccessBodyWithData<{ saveUrl: string }>>(`/me/tickets/${ticketId}/wallet`),
    onSuccess: (response) => {
      window.location.assign(response.data.data.saveUrl)
    },
    onError: (error) => showErrorToast(error),
  })
}
