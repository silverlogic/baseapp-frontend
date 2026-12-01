'use client'

import { useMemo } from 'react'

import { setFormApiErrors } from '@baseapp-frontend/utils'

import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { type SubmitHandler, useForm } from 'react-hook-form'

import type { RegisterRequest } from '../../../types/auth'
import { getActiveAuthModule } from '../../auth-strategy/factory'
import type { AuthError, AuthResult } from '../../auth-strategy/types'
import { useCurrentProfile } from '../../profile'
import { setProfileExpoStorage } from '../../profile/utils'
import {
  resolveProfileFromAuthResult,
  writeSessionFromAuthResult,
} from '../useLogin/login-success-handler'
import {
  DEFAULT_INITIAL_VALUES,
  DEFAULT_VALIDATION_SCHEMA,
  DEFAULT_VALIDATION_SCHEMA_WITH_NAME,
} from './constants'
import type { UseSignUpOptions } from './types'

const useSignUp = <TRegisterRequest extends RegisterRequest>({
  formOptions = {},
  enableFormApiErrors = true,
  options = {},
  useNameField = false,
}: UseSignUpOptions<TRegisterRequest> = {}) => {
  const strategy = useMemo(() => getActiveAuthModule().strategy, [])
  const { setCurrentProfile } = useCurrentProfile()

  const form = useForm({
    // @ts-ignore TODO: DeepPartial type error will be fixed on v8
    defaultValues: DEFAULT_INITIAL_VALUES,
    // @ts-ignore TODO: Fix typing for zodResolver
    resolver: zodResolver(
      // @ts-ignore TODO: Fix typing for zodResolver
      useNameField ? DEFAULT_VALIDATION_SCHEMA_WITH_NAME : DEFAULT_VALIDATION_SCHEMA,
    ),
    mode: 'onChange',
    ...formOptions,
  })

  const mutation = useMutation<AuthResult, AuthError | Error, TRegisterRequest>({
    mutationFn: (values) => strategy.signUp(values),
    ...options,
    onError: (error: unknown, variables, context) => {
      const err = error as AuthError | Error
      options?.onError?.(err, variables, context)
      if (enableFormApiErrors) {
        const errorWithFieldErrors =
          err && typeof err === 'object' && 'fieldErrors' in err
            ? { response: { data: err.fieldErrors } }
            : err
        setFormApiErrors(form, errorWithFieldErrors)
      }
    },
    onSuccess: async (result, variables, context) => {
      // Sign-up that returns a session logs the user in: persist it like a login does.
      await writeSessionFromAuthResult(result)
      const profile = resolveProfileFromAuthResult(result)
      if (profile) {
        setCurrentProfile(profile)
        await setProfileExpoStorage(profile)
      }
      options?.onSuccess?.(result, variables, context)
    },
  })

  const handleSubmit: SubmitHandler<TRegisterRequest> = async (values) => {
    try {
      await mutation.mutateAsync(values)
    } catch (error) {
      // handled by onError
    }
  }

  return {
    form: {
      ...form,
      // TODO: improve types
      handleSubmit: form.handleSubmit(handleSubmit as () => void) as any,
    },
    mutation,
  }
}

export default useSignUp
