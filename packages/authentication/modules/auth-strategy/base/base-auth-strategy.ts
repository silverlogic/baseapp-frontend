import type { ResolveApiUrlOptions } from '@baseapp-frontend/utils/functions/api/resolveApiUrl/types'
import type { JWTResponse } from '@baseapp-frontend/utils/types/jwt'

import type {
  ChangePasswordRequest,
  ForgotPasswordRequest,
  LoginRequest,
  RegisterRequest,
  ResetPasswordRequest,
} from '../../../types/auth'
import type {
  AuthError,
  AuthResult,
  AuthStrategy,
  AuthStrategyId,
  ChangePasswordResult,
  SessionMaterial,
} from '../types'
import { mapDrfErrorsToFields, parseErrorPayload } from './drf-errors'

export abstract class BaseAuthStrategy implements AuthStrategy {
  abstract readonly id: AuthStrategyId

  abstract login(input: LoginRequest): Promise<AuthResult>
  abstract signUp(input: RegisterRequest): Promise<AuthResult>
  preAuthenticate?(_token: string, _options?: ResolveApiUrlOptions): Promise<JWTResponse>
  abstract logout(session?: Pick<SessionMaterial, 'accessToken' | 'sessionToken'>): Promise<void>
  abstract recoverPassword(input: ForgotPasswordRequest): Promise<void>
  abstract resetPassword(input: ResetPasswordRequest): Promise<void>
  abstract changePassword(input: ChangePasswordRequest): Promise<ChangePasswordResult>

  // DRF validation bodies (`{ field: [msg] }`, `detail`) from the BaseApp endpoints, mapped to
  // canonical errors with camelCase field names.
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
