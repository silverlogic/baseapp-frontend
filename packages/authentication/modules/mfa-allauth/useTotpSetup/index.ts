import { type UseQueryOptions, useQuery } from '@tanstack/react-query'

import AllAuthMfaApi from '../../../services/allauthMfa'
import type { TotpSetup } from '../../../types/allauthMfa'
import { MFA_ALLAUTH_API_KEY } from '../constants'
import { retryUnlessReauth } from '../retryUnlessReauth'

export interface UseTotpSetupOptions {
  options?: Partial<UseQueryOptions<TotpSetup, Error>>
  ApiClass?: typeof AllAuthMfaApi
}

const useTotpSetup = ({ options, ApiClass = AllAuthMfaApi }: UseTotpSetupOptions = {}) =>
  useQuery<TotpSetup, Error>({
    queryFn: () => ApiClass.getTotpSetup(),
    queryKey: MFA_ALLAUTH_API_KEY.totpSetup(),
    retry: retryUnlessReauth,
    // allauth issues a new secret on every GET until activation; refetching would invalidate the shown QR/key.
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    ...options, // needs to be placed below all overridable options
  })

export default useTotpSetup
