'use client'

import { useMemo } from 'react'

import { type UseMutationOptions, useMutation } from '@tanstack/react-query'

import {
  resolveProfileFromAuthResult,
  writeSessionFromAuthResult,
} from '../../access/useLogin/login-success-handler'
import { getActiveAuthModule } from '../../auth-strategy/factory'
import type { AuthError, AuthResult } from '../../auth-strategy/types'
import { useCurrentProfile } from '../../profile'
import { setProfileExpoStorage } from '../../profile/utils'

export type VerifyMfaVariables = { ephemeralToken: string; code: string }

export interface UseVerifyMfaOptions {
  options?: UseMutationOptions<AuthResult, AuthError, VerifyMfaVariables>
}

/** Completes a pending MFA login and persists the session exactly like `useLogin` does. */
const useVerifyMfa = ({ options }: UseVerifyMfaOptions = {}) => {
  const { setCurrentProfile } = useCurrentProfile()
  const strategy = useMemo(() => getActiveAuthModule().strategy, [])

  return useMutation<AuthResult, AuthError, VerifyMfaVariables>({
    mutationFn: (input) => {
      if (!strategy.verifyMfa) {
        return Promise.reject(new Error('The active auth strategy does not support MFA'))
      }
      return strategy.verifyMfa(input)
    },
    ...options, // needs to be placed below all overridable options
    onError: (err, variables, context) => {
      options?.onError?.(err, variables, context)
    },
    onSuccess: async (result, variables, context) => {
      if (result.kind === 'success') {
        await writeSessionFromAuthResult(result)
        const profile = resolveProfileFromAuthResult(result)
        if (profile) {
          setCurrentProfile(profile)
          await setProfileExpoStorage(profile)
        }
      }
      options?.onSuccess?.(result, variables, context)
    },
  })
}

export default useVerifyMfa
