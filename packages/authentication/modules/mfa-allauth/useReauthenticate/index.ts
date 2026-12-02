import { type UseMutationOptions, useMutation } from '@tanstack/react-query'

import AllAuthMfaApi from '../../../services/allauthMfa'

export interface UseReauthenticateOptions {
  options?: UseMutationOptions<void, Error, { password: string }>
  ApiClass?: typeof AllAuthMfaApi
}

const useReauthenticate = ({ options, ApiClass = AllAuthMfaApi }: UseReauthenticateOptions = {}) =>
  useMutation<void, Error, { password: string }>({
    mutationFn: ({ password }) => ApiClass.reauthenticate(password),
    ...options, // needs to be placed below all overridable options
    onError: (err, variables, context) => {
      options?.onError?.(err, variables, context)
    },
    onSuccess: (response, variables, context) => {
      options?.onSuccess?.(response, variables, context)
    },
  })

export default useReauthenticate
