import { type UseQueryOptions, useQuery } from '@tanstack/react-query'

import AllAuthMfaApi from '../../../services/allauthMfa'
import type { RecoveryCodesState } from '../../../types/allauthMfa'
import { MFA_ALLAUTH_API_KEY } from '../constants'
import { retryUnlessReauth } from '../retryUnlessReauth'

export interface UseRecoveryCodesOptions {
  options?: Partial<UseQueryOptions<RecoveryCodesState, Error>>
  ApiClass?: typeof AllAuthMfaApi
}

const useRecoveryCodes = ({ options, ApiClass = AllAuthMfaApi }: UseRecoveryCodesOptions = {}) =>
  useQuery<RecoveryCodesState, Error>({
    queryFn: () => ApiClass.getRecoveryCodes(),
    queryKey: MFA_ALLAUTH_API_KEY.recoveryCodes(),
    retry: retryUnlessReauth,
    ...options, // needs to be placed below all overridable options
  })

export default useRecoveryCodes
