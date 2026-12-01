import { resolveApiUrl } from '@baseapp-frontend/utils/functions/api/resolveApiUrl'
import type { ResolveApiUrlOptions } from '@baseapp-frontend/utils/functions/api/resolveApiUrl/types'
import { baseAppFetch } from '@baseapp-frontend/utils/functions/fetch/baseAppFetch'
import type { JWTResponse } from '@baseapp-frontend/utils/types/jwt'

import type {
  ChangeExpiredPasswordRequest,
  ChangePasswordRequest,
  ConfirmEmailParams,
  ForgotPasswordRequest,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RequestEmailChangeRequest,
  ResetPasswordRequest,
} from '../types/auth'

export default class AuthApi {
  static login({ email, password }: LoginRequest): Promise<LoginResponse> {
    return baseAppFetch(`/auth/login`, { method: 'POST', body: { email, password } })
  }

  static recoverPassword({ email }: ForgotPasswordRequest): Promise<void> {
    return baseAppFetch(`/forgot-password`, { method: 'POST', body: { email } })
  }

  static resetPassword({ newPassword, token }: ResetPasswordRequest): Promise<void> {
    return baseAppFetch(`/forgot-password/reset`, { method: 'POST', body: { newPassword, token } })
  }

  static register<TResponse = void>(request: RegisterRequest): Promise<TResponse> {
    return baseAppFetch(`/register`, { method: 'POST', body: request })
  }

  static async preAuthenticate(
    token: string,
    options: ResolveApiUrlOptions = {},
  ): Promise<JWTResponse> {
    const { url: apiBaseUrl, headers: forwardedHeaders } = await resolveApiUrl(
      process.env.NEXT_PUBLIC_API_BASE_URL,
      options,
    )

    const response = await fetch(`${apiBaseUrl}/auth/pre-auth/jwt`, {
      method: 'POST',
      body: JSON.stringify({ token }),
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
        ...forwardedHeaders,
      },
    })

    if (response instanceof Response && !response.ok) {
      throw new Error('Failed to pre-authenticate.')
    }

    return response.json() as Promise<JWTResponse>
  }

  static async preAuthenticateJWT(
    token: string,
    options: ResolveApiUrlOptions = {},
  ): Promise<JWTResponse> {
    return this.preAuthenticate(token, options)
  }

  static changePassword({ currentPassword, newPassword }: ChangePasswordRequest) {
    return baseAppFetch('/users/change-password', {
      method: 'POST',
      body: { currentPassword, newPassword },
    })
  }

  static changeExpiredPassword({
    currentPassword,
    newPassword,
    token,
  }: ChangeExpiredPasswordRequest): Promise<void> {
    return baseAppFetch(`/change-expired-password`, {
      method: 'POST',
      body: { currentPassword, newPassword, token },
    })
  }

  static requestEmailChange({ newEmail }: RequestEmailChangeRequest): Promise<void> {
    return baseAppFetch(`/change-email`, { method: 'POST', body: { newEmail } })
  }

  static resendRequestEmailChange(): Promise<void> {
    return baseAppFetch(`/change-email/resend-confirm`, { method: 'POST' })
  }

  static confirmEmailChange({ id, token }: ConfirmEmailParams): Promise<void> {
    return baseAppFetch(`/change-email/${id}/confirm`, { method: 'POST', body: { token } })
  }

  static verifyEmailChange({ id, token }: ConfirmEmailParams): Promise<void> {
    return baseAppFetch(`/change-email/${id}/verify`, { method: 'POST', body: { token } })
  }

  static resendVerifyEmailChange(): Promise<void> {
    return baseAppFetch(`/change-email/resend-verify`, { method: 'POST' })
  }

  static cancelEmailChange(): Promise<void> {
    return baseAppFetch(`/change-email/cancel`, { method: 'POST' })
  }
}

export const AUTH_API_KEY = {
  default: ['auth'],
}
