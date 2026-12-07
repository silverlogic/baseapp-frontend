import type { ResolveApiUrlOptions } from '@baseapp-frontend/utils/functions/api/resolveApiUrl/types'
import type { JWTResponse } from '@baseapp-frontend/utils/types/jwt'

import AuthApi from '../../../services/auth'
import type {
  ChangePasswordRequest,
  ForgotPasswordRequest,
  LoginRequest,
  RegisterRequest,
  ResetPasswordRequest,
} from '../../../types/auth'
import type { AuthError, AuthResult, AuthStrategy, AuthStrategyId, SessionMaterial } from '../types'
import { mapDrfErrorsToFields, parseErrorPayload } from './drf-errors'

export abstract class BaseAuthStrategy implements AuthStrategy {
  abstract readonly id: AuthStrategyId

  readonly capabilities: { mfa: boolean } = { mfa: false }

  abstract login(input: LoginRequest): Promise<AuthResult>
  abstract signUp(input: RegisterRequest): Promise<AuthResult>
  verifyMfa?(input: { ephemeralToken: string; code: string }): Promise<AuthResult>
  preAuthenticate?(_token: string, _options?: ResolveApiUrlOptions): Promise<JWTResponse>
  abstract logout(session?: Pick<SessionMaterial, 'accessToken' | 'sessionToken'>): Promise<void>
  abstract recoverPassword(input: ForgotPasswordRequest): Promise<void>
  abstract resetPassword(input: ResetPasswordRequest): Promise<void>

  // Default (legacy) implementation. Strategies with a native change-password flow override it.
  async changePassword(input: ChangePasswordRequest): Promise<void> {
    try {
      if (input.token) {
        await AuthApi.changeExpiredPassword({
          currentPassword: input.currentPassword,
          newPassword: input.newPassword,
          token: input.token,
        })
      } else {
        await AuthApi.changePassword({
          currentPassword: input.currentPassword,
          newPassword: input.newPassword,
        })
      }
    } catch (error) {
      const drfError = this.toDrfAuthError(error)
      if (drfError) throw Object.assign(new Error(drfError.message), drfError)
      this.throwAuthError(error)
    }
  }

  // DRF validation bodies (`{ field: [msg] }`, `detail`) map to canonical errors for every mode.
  // eslint-disable-next-line class-methods-use-this
  protected toDrfAuthError(error: unknown): AuthError | null {
    const drf = mapDrfErrorsToFields(parseErrorPayload(error))
    if (!drf) return null
    return {
      code: 'validation_error',
      message: drf.message ?? Object.values(drf.fieldErrors)[0]?.[0] ?? 'Unknown error',
      fieldErrors: drf.fieldErrors,
      cause: error,
    }
  }

  protected abstract toCanonicalAuthError(error: unknown): AuthError

  protected throwAuthError(error: unknown): never {
    const authError = this.toCanonicalAuthError(error)
    const err = Object.assign(new Error(authError.message), authError)
    throw err
  }

  // eslint-disable-next-line class-methods-use-this
  protected toUnknownError(error: unknown): AuthError {
    if (error instanceof Error) {
      return {
        code: 'unknown_error',
        message: error.message,
        cause: error,
      }
    }

    return {
      code: 'unknown_error',
      message: 'An unexpected error occurred',
      cause: error,
    }
  }
}
