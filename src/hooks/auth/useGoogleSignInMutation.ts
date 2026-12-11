import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { apiClient } from '../../api/client'
import { queryKeys } from '../../api/queryKeys'
import { routes } from '../../constants/routes'
import { invalidateQuery } from '../../lib/queryClient'
import { showErrorToast, showSuccessToast } from '../../lib/toast'
import type { ApiSuccessBodyWithData } from '../../types/api'
import type { Role, User } from '../../types/auth'

export function useGoogleSignInMutation() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return useMutation({
    mutationKey: [queryKeys.auth.login, 'google'],
    mutationFn: (payload: { credential: string; role?: Role }) =>
      apiClient.post<ApiSuccessBodyWithData<User>>('/auth/google', payload),
    onSuccess: (response) => {
      invalidateQuery(queryClient, [queryKeys.auth.me])
      showSuccessToast(response.data.message)
      navigate(routes.home, { replace: true })
    },
    onError: (error) => showErrorToast(error),
  })
}
