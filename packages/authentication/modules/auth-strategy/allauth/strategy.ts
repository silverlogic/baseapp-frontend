import type { ResolveApiUrlOptions } from '@baseapp-frontend/utils/functions/api/resolveApiUrl/types'

import AllAuthApi from '../../../services/allauth'
import AllAuthMfaApi from '../../../services/allauthMfa'
import AuthApi from '../../../services/auth'
import { createBrowserSessionStorage } from '../../../session/storage'
import type { AllAuthSignupResponse } from '../../../types/allauth'
import type {
  ChangePasswordRequest,
  ForgotPasswordRequest,
  LoginRequest,
  RegisterRequest,
  ResetPasswordRequest,
} from '../../../types/auth'
import { mapAllAuthErrorsToFields, parseAllAuthErrorPayload } from '../../access/allauth/utils'
import { BaseAuthStrategy } from '../base/base-auth-strategy'
import type { AuthError, AuthResult, SessionMaterial } from '../types'
import { ALLAUTH_STRATEGY_ID, MFA_SESSION_EXPIRED_CODE } from './constants'
import { mapLoginResponse, mapSignUpResponse } from './utils'

export class AllauthStrategy extends BaseAuthStrategy {
  readonly id = ALLAUTH_STRATEGY_ID

  override readonly capabilities = { mfa: true }

  async login(input: LoginRequest): Promise<AuthResult> {
    try {
      const response = await AllAuthApi.login(input)
      return mapLoginResponse(response)
    } catch (error) {
      return this.throwAuthError(error)
    }
  }

  override async verifyMfa({
    ephemeralToken,
    code,
  }: {
    ephemeralToken: string
    code: string
  }): Promise<AuthResult> {
    try {
      const response = await AllAuthMfaApi.authenticate2fa({ code, sessionToken: ephemeralToken })
      return mapLoginResponse(response)
    } catch (error) {
      const payload = parseAllAuthErrorPayload(error)
      // The pending login expired (or was abandoned): allauth answers 401 with login/signup flows
      // and no field errors. Surface a dedicated code so the UI can send the user back to login.
      if (payload?.status === 401 && !payload.errors?.length) {
        const err = Object.assign(new Error('Your login session expired. Please log in again.'), {
          code: MFA_SESSION_EXPIRED_CODE,
          status: 401,
          cause: error,
        })
        throw err
      }
      return this.throwAuthError(error)
    }
  }

  async signUp(input: RegisterRequest): Promise<AuthResult> {
    try {
      const response = await AllAuthApi.register<AllAuthSignupResponse>(input)
      return mapSignUpResponse(response)
    } catch (error) {
      return this.throwAuthError(error)
    }
  }

  override async preAuthenticate(token: string, options: ResolveApiUrlOptions = {}) {
    try {
      return await AuthApi.preAuthenticate(token, options)
    } catch (error) {
      return this.throwAuthError(error)
    }
  }

  async logout(session?: Pick<SessionMaterial, 'accessToken' | 'sessionToken'>): Promise<void> {
    try {
      // The session endpoint is exempt from automatic token injection, so the tokens identifying
      // the session must be sent explicitly or allauth has nothing to end.
      await AllAuthApi.logout({
        sessionToken: session?.sessionToken,
        accessToken: session?.accessToken,
      })
    } catch (error) {
      this.throwAuthError(error)
    }
  }

  async recoverPassword(input: ForgotPasswordRequest): Promise<void> {
    try {
      await AllAuthApi.recoverPassword(input)
    } catch (error) {
      this.throwAuthError(error)
    }
  }

  async resetPassword(input: ResetPasswordRequest): Promise<void> {
    try {
      await AllAuthApi.resetPassword({
        password: input.newPassword,
        key: input.token,
      })
    } catch (error) {
      this.throwAuthError(error)
    }
  }

  override async changePassword(input: ChangePasswordRequest): Promise<void> {
    // Expired-password flow: keep the legacy endpoint.
    if (input.token) {
      await super.changePassword(input)
      return
    }

    try {
      const tokens = await AllAuthApi.changePassword({
        currentPassword: input.currentPassword,
        newPassword: input.newPassword,
      })
      // The backend cycles the session: persist the fresh tokens through the same session
      // storage the refresh flow writes to, keeping the stored user. Nothing is written when
      // the response carries no tokens.
      if (tokens.accessToken || tokens.refreshToken || tokens.sessionToken) {
        const storage = createBrowserSessionStorage()
        const current = storage.read()
        await storage.write({
          accessToken: tokens.accessToken ?? current.accessToken,
          refreshToken: tokens.refreshToken ?? current.refreshToken,
          sessionToken: tokens.sessionToken ?? current.sessionToken,
          user: current.user,
        })
      }
    } catch (error) {
      this.throwAuthError(error)
    }
  }

  protected toCanonicalAuthError(error: unknown): AuthError {
    const payload = parseAllAuthErrorPayload(error)

    if (payload && Array.isArray(payload.errors) && payload.errors.length > 0) {
      const fieldErrors = mapAllAuthErrorsToFields(payload.errors)
      const firstMessage = Object.values(fieldErrors)[0]?.[0] ?? 'Unknown error'

      const firstCode = payload.errors[0]?.code
      const code =
        firstCode === 'email_password_mismatch'
          ? 'invalid_credentials'
          : (firstCode ?? 'validation_error')

      return {
        code,
        message: firstMessage,
        status: payload.status,
        fieldErrors,
        cause: error,
      }
    }

    const drfError = this.toDrfAuthError(error)
    if (drfError) return drfError

    return this.toUnknownError(error)
  }
}

export function createAllauthStrategy(): AllauthStrategy {
  return new AllauthStrategy()
}
