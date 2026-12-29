import type { ResolveApiUrlOptions } from '@baseapp-frontend/utils/functions/api/resolveApiUrl/types'

import AuthApi from '../../../services/auth'
import type {
  ChangePasswordRequest,
  ForgotPasswordRequest,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  ResetPasswordRequest,
} from '../../../types/auth'
import {
  isLoginChangeExpiredPasswordRedirectResponse,
  isLoginMfaResponse,
} from '../../../utils/login'
import { BaseAuthStrategy } from '../base/base-auth-strategy'
import type { AuthError, AuthResult, ChangePasswordResult, SessionMaterial } from '../types'
import { JWT_STRATEGY_ID } from './constants'
import { authResultFromTokens } from './utils'

type DrfErrorBody = Record<string, unknown>

/** DRF answers an error with a JSON body, which `baseAppFetch` puts in the error message. */
function parseDrfErrorBody(error: unknown): DrfErrorBody | null {
  if (typeof error !== 'object' || !error) return null

  const responseData = (error as { response?: { data?: unknown } }).response?.data
  if (responseData && typeof responseData === 'object') return responseData as DrfErrorBody

  const { message } = error as { message?: unknown }
  if (typeof message !== 'string') return null
  try {
    const parsed = JSON.parse(message)
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null
  } catch {
    return null
  }
}

function firstMessage(body: DrfErrorBody): string | undefined {
  const first = Object.values(body)[0]
  if (typeof first === 'string') return first
  if (Array.isArray(first) && typeof first[0] === 'string') return first[0]
  return undefined
}

/** SimpleJWT, as BaseApp apps used it before AllAuth: the BaseApp REST endpoints, no server session. */
export class JwtStrategy extends BaseAuthStrategy {
  readonly id = JWT_STRATEGY_ID

  async login(input: LoginRequest): Promise<AuthResult> {
    return this.loginWith((request) => AuthApi.login(request), input)
  }

  /**
   * Logs in through `apiLogin` instead of the BaseApp endpoint, as `useLogin`'s `ApiClass`
   * option did before AllAuth. The answer must have SimpleJWT's login shape.
   */
  async loginWith<TInput>(
    apiLogin: (input: TInput) => Promise<LoginResponse>,
    input: TInput,
  ): Promise<AuthResult> {
    try {
      const response = await apiLogin(input)

      if (isLoginMfaResponse(response)) {
        return {
          kind: 'mfa_required',
          ephemeralToken: response.ephemeralToken,
          method: response.method,
          rawResponse: response,
        }
      }

      if (isLoginChangeExpiredPasswordRedirectResponse(response)) {
        return {
          kind: 'redirect_required',
          redirectUrl: response.redirectUrl,
          rawResponse: response,
        }
      }

      return authResultFromTokens(response, response)
    } catch (error) {
      return this.throwAuthError(error)
    }
  }

  async signUp(input: RegisterRequest): Promise<AuthResult> {
    let response: unknown
    try {
      response = await AuthApi.register(input)
    } catch (error) {
      return this.throwAuthError(error)
    }
    // As on master, where both apps called login right after registering: the new account is
    // logged in with the credentials it was created with. If that login fails, the account
    // still exists, so sign-up succeeds without a session and the apps send the user to /login.
    try {
      return await this.login({ email: input.email, password: input.password })
    } catch {
      return { kind: 'success', rawResponse: response }
    }
  }

  override async preAuthenticate(token: string, options: ResolveApiUrlOptions = {}) {
    try {
      return await AuthApi.preAuthenticate(token, options)
    } catch (error) {
      return this.throwAuthError(error)
    }
  }

  // SimpleJWT keeps no server session: dropping the stored tokens, which the caller does, is the
  // whole logout.
  // eslint-disable-next-line class-methods-use-this
  async logout(_session?: Pick<SessionMaterial, 'accessToken' | 'sessionToken'>): Promise<void> {
    return undefined
  }

  async recoverPassword(input: ForgotPasswordRequest): Promise<void> {
    try {
      await AuthApi.recoverPassword(input)
    } catch (error) {
      this.throwAuthError(error)
    }
  }

  async resetPassword(input: ResetPasswordRequest): Promise<void> {
    try {
      await AuthApi.resetPassword(input)
    } catch (error) {
      this.throwAuthError(error)
    }
  }

  async changePassword(input: ChangePasswordRequest): Promise<ChangePasswordResult> {
    try {
      if (input.token) {
        await AuthApi.changeExpiredPassword({
          currentPassword: input.currentPassword,
          newPassword: input.newPassword,
          token: input.token,
        })
      } else {
        await AuthApi.changePassword(input)
      }
      // Master kept the user logged in after a password change.
      return { sessionEnded: false }
    } catch (error) {
      // The form names its fields in camelCase; the endpoint answers in snake_case
      // (`current_password`). Master's card read them through an axios client that camelized them.
      // A body with only `detail` keeps the strategy's usual mapping.
      const drfError = this.toDrfAuthError(error)
      if (drfError && Object.keys(drfError.fieldErrors ?? {}).length > 0) {
        throw Object.assign(new Error(drfError.message), drfError)
      }
      return this.throwAuthError(error)
    }
  }

  protected toCanonicalAuthError(error: unknown): AuthError {
    const body = parseDrfErrorBody(error)
    if (!body || Object.keys(body).length === 0) return this.toUnknownError(error)

    // The body goes to the form as it is, so field errors land on the fields as they did on master.
    const fieldErrors = body as unknown as Record<string, string[]>

    if (typeof body.detail === 'string') {
      return { code: 'invalid_credentials', message: body.detail, fieldErrors, cause: error }
    }

    return {
      code: 'validation_error',
      message: firstMessage(body) ?? 'Unknown error',
      fieldErrors,
      cause: error,
    }
  }
}

export function createJwtStrategy(): JwtStrategy {
  return new JwtStrategy()
}
