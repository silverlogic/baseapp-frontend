import type { ResolveApiUrlOptions } from '@baseapp-frontend/utils/functions/api/resolveApiUrl/types'

import AllAuthApi from '../../../services/allauth'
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
import type { AuthError, AuthResult, ChangePasswordResult, SessionMaterial } from '../types'
import { ALLAUTH_STRATEGY_ID } from './constants'
import { mapLoginResponse, mapSignUpResponse } from './utils'

export class AllauthStrategy extends BaseAuthStrategy {
  readonly id = ALLAUTH_STRATEGY_ID

  async login(input: LoginRequest): Promise<AuthResult> {
    try {
      const response = await AllAuthApi.login(input)
      return mapLoginResponse(response)
    } catch (error) {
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

  async changePassword(input: ChangePasswordRequest): Promise<ChangePasswordResult> {
    try {
      if (input.token) {
        // An expired password is changed by a logged-out user holding an emailed token. Allauth
        // has no such flow, so this one stays on the BaseApp endpoint and touches no session.
        await AuthApi.changeExpiredPassword({
          currentPassword: input.currentPassword,
          newPassword: input.newPassword,
          token: input.token,
        })
        return { sessionEnded: false }
      }

      const tokens = await AllAuthApi.changePassword({
        currentPassword: input.currentPassword,
        newPassword: input.newPassword,
      })
      if (!tokens.accessToken) {
        // Without a fresh pair the tokens held here died with the rotated session.
        await this.endRotatedSession(tokens.sessionToken)
        return { sessionEnded: true }
      }

      // The backend rotated the session and sent a fresh pair for it: keep the user signed in on
      // this device, through the same storage the refresh flow writes to.
      const storage = createBrowserSessionStorage()
      const current = storage.read()
      await storage.write({
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken ?? current.refreshToken,
        sessionToken: tokens.sessionToken ?? current.sessionToken,
        user: current.user,
      })
      return { sessionEnded: false }
    } catch (error) {
      return this.throwAuthError(error)
    }
  }

  /**
   * A rotated session the client holds no tokens for cannot be used again. End it, so nothing
   * stays signed in and the user starts over with the new password.
   */
  // eslint-disable-next-line class-methods-use-this
  private async endRotatedSession(sessionToken?: string): Promise<void> {
    if (!sessionToken) return

    try {
      await AllAuthApi.logout({ sessionToken })
    } catch {
      // Allauth answers a successful logout with 401, and the password is already changed either
      // way, so there is nothing to report from here.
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
