import type { UseMutationOptions } from '@tanstack/react-query'
import type { UseFormProps } from 'react-hook-form'

import AuthApi from '../../../services/auth'
import type { CustomJWTKeyNames, LoginMfaRequest, LoginResponse } from '../../../types/auth'
import type { MfaRequest } from '../../../types/mfa'
import type { AuthError, AuthResult } from '../../auth-strategy/types'

export type ApiClass = {
  login: (...args: any[]) => Promise<any>
}

export type LoginParams<T extends ApiClass> = Parameters<T['login']>[0]
/** The backend's own answer to the login: SimpleJWT's `LoginResponse` with the default `ApiClass`. */
export type LoginReturn<T extends ApiClass> = Awaited<ReturnType<T['login']>>

export type UseLoginLoginOptions<TApiClass extends ApiClass = typeof AuthApi> = UseMutationOptions<
  LoginReturn<TApiClass>,
  AuthError | Error,
  LoginParams<TApiClass>,
  unknown
> & {
  /**
   * Called with the strategy-neutral result (`success`, `mfa_required`, `redirect_required`)
   * after the session is written and before `onSuccess`. Prefer it in new code: `onSuccess`
   * receives the backend's own answer, as before AllAuth, so its shape depends on the strategy.
   */
  onAuthResult?: (result: AuthResult, variables: LoginParams<TApiClass>) => void | Promise<void>
}

export interface UseLoginOptions<
  TApiClass extends ApiClass = typeof AuthApi,
> extends CustomJWTKeyNames {
  loginFormOptions?: UseFormProps<LoginParams<TApiClass>>
  mfaFormOptions?: UseFormProps<Pick<MfaRequest, 'code'>>
  loginOptions?: UseLoginLoginOptions<TApiClass>
  mfaOptions?: UseMutationOptions<LoginResponse, AuthError | Error, LoginMfaRequest, unknown>
  /**
   * A custom login call, as before AllAuth. Used with the `jwt` strategy, whose answer shape it
   * must return; ignored, with a warning, under `allauth`.
   */
  ApiClass?: TApiClass
  enableFormApiErrors?: boolean
}
