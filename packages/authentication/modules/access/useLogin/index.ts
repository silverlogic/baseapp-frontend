'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

import { setFormApiErrors } from '@baseapp-frontend/utils'

import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'

import MfaApi from '../../../services/mfa'
import type { LoginJWTResponse, LoginMfaRequest, LoginResponse } from '../../../types/auth'
import type { MfaRequest } from '../../../types/mfa'
import { getActiveAuthModule } from '../../auth-strategy/factory'
import { JWT_STRATEGY_ID } from '../../auth-strategy/jwt/constants'
import type { JwtStrategy } from '../../auth-strategy/jwt/strategy'
import { authResultFromTokens } from '../../auth-strategy/jwt/utils'
import type { AuthError, AuthResult } from '../../auth-strategy/types'
import { CODE_VALIDATION_INITIAL_VALUES, CODE_VALIDATION_SCHEMA } from '../../mfa/constants'
import { useCurrentProfile } from '../../profile'
import { setProfileExpoStorage } from '../../profile/utils'
import { DEFAULT_INITIAL_VALUES, DEFAULT_VALIDATION_SCHEMA } from './constants'
import { resolveProfileFromAuthResult, writeSessionFromAuthResult } from './login-success-handler'
import type { ApiClass, LoginParams, LoginReturn, UseLoginOptions } from './types'

const useLogin = <TApiClass extends ApiClass>({
  loginFormOptions = {},
  mfaFormOptions = {},
  loginOptions = {},
  mfaOptions = {},
  ApiClass: CustomApiClass,
  accessKeyName,
  refreshKeyName,
  enableFormApiErrors = true,
}: UseLoginOptions<TApiClass> = {}) => {
  const [mfaEphemeralToken, setMfaEphemeralToken] = useState<string | null>(null)
  const { setCurrentProfile } = useCurrentProfile()
  const strategy = useMemo(() => getActiveAuthModule().strategy, [])
  const { onAuthResult, ...mutationOptions } = loginOptions
  // The result of the login in flight: the session is written from it, while `onSuccess` and
  // `mutation.data` carry the backend's own answer, as before AllAuth.
  const authResultRef = useRef<AuthResult | null>(null)
  const usesCustomApiClass = Boolean(CustomApiClass) && strategy.id === JWT_STRATEGY_ID

  useEffect(() => {
    if (CustomApiClass && strategy.id !== JWT_STRATEGY_ID) {
      // eslint-disable-next-line no-console
      console.warn(
        `[auth] useLogin: ApiClass is used only with the jwt strategy; the ${strategy.id} strategy logs in itself.`,
      )
    }
    if (accessKeyName || refreshKeyName) {
      // eslint-disable-next-line no-console
      console.warn(
        '[auth] useLogin: accessKeyName and refreshKeyName are ignored; the session stores its tokens under fixed names.',
      )
    }
    // Configuration warnings: once per mount is enough.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function runLogin(data: LoginParams<TApiClass>): Promise<AuthResult> {
    if (usesCustomApiClass) {
      return (strategy as JwtStrategy).loginWith(
        (input: LoginParams<TApiClass>) => CustomApiClass!.login(input),
        data,
      )
    }
    return strategy.login(data)
  }

  async function handleLoginSuccess(result: AuthResult) {
    await writeSessionFromAuthResult(result)
    const profile = resolveProfileFromAuthResult(result)
    if (profile) {
      setCurrentProfile(profile)
      await setProfileExpoStorage(profile)
    }
  }

  const form = useForm<LoginParams<TApiClass>>({
    defaultValues: DEFAULT_INITIAL_VALUES as LoginParams<TApiClass>,
    resolver: zodResolver(DEFAULT_VALIDATION_SCHEMA),
    mode: 'onChange',
    ...loginFormOptions,
  })

  const mutation = useMutation<LoginReturn<TApiClass>, AuthError | Error, LoginParams<TApiClass>>({
    mutationFn: async (data: LoginParams<TApiClass>) => {
      const result = await runLogin(data)
      authResultRef.current = result
      return (result.rawResponse ?? result) as LoginReturn<TApiClass>
    },
    ...mutationOptions,
    onError: (error: unknown, variables, context) => {
      const err = error as AuthError | Error
      mutationOptions?.onError?.(err, variables, context)
      if (enableFormApiErrors) {
        const errorWithFieldErrors =
          err && typeof err === 'object' && 'fieldErrors' in err
            ? { response: { data: err.fieldErrors } }
            : err
        setFormApiErrors(form, errorWithFieldErrors)
      }
    },
    onSuccess: async (response, variables, context) => {
      const result = authResultRef.current
      if (result?.kind === 'mfa_required') {
        setMfaEphemeralToken(result.ephemeralToken)
      } else if (result?.kind === 'success') {
        await handleLoginSuccess(result)
      }
      if (result) await onAuthResult?.(result, variables)
      // Called after the session is written, as before AllAuth.
      mutationOptions?.onSuccess?.(response, variables, context)
    },
  })

  const mfaForm = useForm<Pick<MfaRequest, 'code'>>({
    defaultValues: CODE_VALIDATION_INITIAL_VALUES,
    resolver: zodResolver(CODE_VALIDATION_SCHEMA),
    mode: 'onBlur',
    ...mfaFormOptions,
  })

  const mfaMutation = useMutation({
    mutationFn: (data: LoginMfaRequest) => MfaApi.loginStep2(data),
    ...mfaOptions, // needs to be placed bellow all overridable options
    onError: (err, variables, context) => {
      mfaOptions?.onError?.(err, variables, context)
      if (enableFormApiErrors) {
        setFormApiErrors(form, err)
      }
    },
    onSuccess: async (response, variables, context) => {
      const isTokenResponse = (data: LoginResponse): data is LoginJWTResponse =>
        'access' in data && 'refresh' in data
      if (isTokenResponse(response)) {
        // The code step answers with the same token pair as a login, so log in the same way:
        // session, user and current profile, as master did.
        await handleLoginSuccess(authResultFromTokens(response, response))
      }
      mfaOptions?.onSuccess?.(response, variables, context)
    },
  })

  return {
    form: {
      ...form,
      handleSubmit: form.handleSubmit(async (values) => {
        try {
          await mutation.mutateAsync(values)
        } catch (error) {
          // mutateAsync will raise an error if there's an API error
        }
      }),
    },
    mutation,
    mfaForm: {
      ...mfaForm,
      handleSubmit: mfaForm.handleSubmit(async (values) => {
        try {
          const newValues = { token: values.code, ephemeralToken: mfaEphemeralToken || '' }
          await mfaMutation.mutateAsync(newValues)
        } catch (error) {
          // mutateAsync will raise an error if there's an API error
        }
      }),
    },
    mfaMutation,
  }
}

export default useLogin
