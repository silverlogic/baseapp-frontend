import { baseAppFetch } from '@baseapp-frontend/utils/functions/fetch/baseAppFetch'

import type {
  AllAuthLoginResponse,
  AllAuthResetPasswordRequest,
  AllAuthResponse,
} from '../types/allauth'
import type {
  ChangePasswordRequest,
  ForgotPasswordRequest,
  LoginRequest,
  RegisterRequest,
} from '../types/auth'

/**
 * AllAuth API service for headless authentication endpoints
 * Uses the /_allauth/app/v1/ prefix for AllAuth headless endpoints
 */
export default class AllAuthApi {
  static async login({ email, password }: LoginRequest): Promise<AllAuthLoginResponse> {
    return baseAppFetch(`/_allauth/app/v1/auth/login`, {
      method: 'POST',
      body: { email, password },
    })
  }

  static async googleLogin(googleTokens: { id_token: string }): Promise<AllAuthLoginResponse> {
    const idToken = googleTokens.id_token

    const payload = {
      provider: 'google',
      process: 'login',
      token: {
        client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '',
        id_token: idToken,
      },
    }

    return baseAppFetch(`/_allauth/app/v1/auth/provider/token`, {
      method: 'POST',
      body: payload,
    })
  }

  static logout({
    sessionToken,
    accessToken,
  }: { sessionToken?: string | null; accessToken?: string | null } = {}): Promise<void> {
    const headers: Record<string, string> = {}
    if (sessionToken) headers['X-Session-Token'] = sessionToken
    if (accessToken) headers.Authorization = `Bearer ${accessToken}`

    return baseAppFetch(`/_allauth/app/v1/auth/session`, { method: 'DELETE', headers })
  }

  static recoverPassword({ email }: ForgotPasswordRequest): Promise<void> {
    return baseAppFetch(`/_allauth/app/v1/auth/password/request`, {
      method: 'POST',
      body: { email },
    })
  }

  static resetPassword({ password, key }: AllAuthResetPasswordRequest): Promise<void> {
    return baseAppFetch(`/_allauth/app/v1/auth/password/reset`, {
      method: 'POST',
      body: { password, key },
    })
  }

  /**
   * Changes the password of the logged-in user. Allauth revokes the access and refresh tokens and
   * answers with a rotated session token only (`meta.sessionToken`).
   */
  static changePassword({
    currentPassword,
    newPassword,
  }: Pick<ChangePasswordRequest, 'currentPassword' | 'newPassword'>): Promise<AllAuthResponse> {
    return baseAppFetch(`/_allauth/app/v1/account/password/change`, {
      method: 'POST',
      body: { currentPassword, newPassword },
    })
  }

  static register<TResponse = void>(request: RegisterRequest): Promise<TResponse> {
    return baseAppFetch(`/_allauth/app/v1/auth/signup`, { method: 'POST', body: request })
  }
}
