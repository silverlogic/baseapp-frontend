import { type UseMutationOptions, useMutation, useQueryClient } from '@tanstack/react-query'

import AllAuthMfaApi from '../../../services/allauthMfa'
import { MFA_ALLAUTH_API_KEY } from '../constants'

export interface UseDeactivateTotpOptions {
  options?: UseMutationOptions<void, Error, void>
  ApiClass?: typeof AllAuthMfaApi
}

const useDeactivateTotp = ({
  options,
  ApiClass = AllAuthMfaApi,
}: UseDeactivateTotpOptions = {}) => {
  const queryClient = useQueryClient()
  return useMutation<void, Error, void>({
    mutationFn: () => ApiClass.deactivateTotp(),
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

export default useDeactivateTotp
