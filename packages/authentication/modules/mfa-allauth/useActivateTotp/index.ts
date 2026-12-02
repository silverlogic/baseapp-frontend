import { type UseMutationOptions, useMutation, useQueryClient } from '@tanstack/react-query'

import AllAuthMfaApi from '../../../services/allauthMfa'
import { MFA_ALLAUTH_API_KEY } from '../constants'

export interface UseActivateTotpOptions {
  options?: UseMutationOptions<void, Error, { code: string }>
  ApiClass?: typeof AllAuthMfaApi
}

const useActivateTotp = ({ options, ApiClass = AllAuthMfaApi }: UseActivateTotpOptions = {}) => {
  const queryClient = useQueryClient()
  return useMutation<void, Error, { code: string }>({
    mutationFn: ({ code }) => ApiClass.activateTotp(code),
    ...options, // needs to be placed below all overridable options
    onError: (err, variables, context) => {
      options?.onError?.(err, variables, context)
    },
    onSuccess: (response, variables, context) => {
      options?.onSuccess?.(response, variables, context)
      queryClient.invalidateQueries({ queryKey: MFA_ALLAUTH_API_KEY.all })
    },
  })
}

export default useActivateTotp
