import { type UseMutationOptions, useMutation, useQueryClient } from '@tanstack/react-query'

import AllAuthMfaApi from '../../../services/allauthMfa'
import { MFA_ALLAUTH_API_KEY } from '../constants'

export interface UseRegenerateRecoveryCodesOptions {
  options?: UseMutationOptions<{ unusedCodes: string[] }, Error, void>
  ApiClass?: typeof AllAuthMfaApi
}

const useRegenerateRecoveryCodes = ({
  options,
  ApiClass = AllAuthMfaApi,
}: UseRegenerateRecoveryCodesOptions = {}) => {
  const queryClient = useQueryClient()
  return useMutation<{ unusedCodes: string[] }, Error, void>({
    mutationFn: () => ApiClass.regenerateRecoveryCodes(),
    ...options, // needs to be placed below all overridable options
    onError: (err, variables, context) => {
      options?.onError?.(err, variables, context)
    },
    onSuccess: (response, variables, context) => {
      options?.onSuccess?.(response, variables, context)
      queryClient.invalidateQueries({ queryKey: MFA_ALLAUTH_API_KEY.recoveryCodes() })
    },
  })
}

export default useRegenerateRecoveryCodes
