import { baseAppFetch } from '@baseapp-frontend/utils/functions/fetch/baseAppFetch'

import { parseAllAuthErrorPayload } from '../modules/access/allauth/utils'
import type {
  AllAuthChangePasswordRequest,
  AllAuthChangePasswordTokens,
  AllAuthLoginResponse,
  AllAuthResetPasswordRequest,
  AllAuthResponse,
} from '../types/allauth'
import type { ForgotPasswordRequest, LoginRequest, RegisterRequest } from '../types/auth'

/**
 * allauth answers a password/provider login that still needs a second factor with HTTP 401, and
 * baseAppFetch throws that body as `Error(JSON.stringify(body))` (snake_case, not camelized).
 * Recover it as a regular (camelized) login response so it maps to `mfa_required`; any other
 * error is rethrown untouched.
 */
const recoverPendingMfaResponse = (error: unknown): AllAuthLoginResponse => {
  const payload = parseAllAuthErrorPayload(error) as any
  const flows: any[] = payload?.data?.flows ?? []
  const hasPendingMfa = flows.some(
    (flow) => (flow.is_pending ?? flow.isPending) && String(flow.id).includes('mfa'),
  )
  if (payload?.status !== 401 || !hasPendingMfa) {
    throw error
  }
  return {
    status: 401,
    data: {
      flows: flows.map((flow) => ({
        id: flow.id,
        isPending: flow.is_pending ?? flow.isPending,
        types: flow.types,
      })),
    },
    meta: {
      isAuthenticated: false,
      sessionToken: payload.meta?.session_token ?? payload.meta?.sessionToken,
    },
  } as unknown as AllAuthLoginResponse
}

/**
 * AllAuth API service for headless authentication endpoints
 * Uses the /_allauth/app/v1/ prefix for AllAuth headless endpoints
 */
export default class AllAuthApi {
  static async login({ email, password }: LoginRequest): Promise<AllAuthLoginResponse> {
    return baseAppFetch(`/_allauth/app/v1/auth/login`, {
      method: 'POST',
      body: { email, password },
    }).catch(recoverPendingMfaResponse)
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
      // A logged-out user has no tokens: a 401 here (pending MFA) must not trigger session recovery.
      servicesWithoutToken: [/.*/],
    }).catch(recoverPendingMfaResponse)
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
   * The backend cycles the session on success, so the old tokens stop working. The fresh pair
   * comes back in `meta` and is returned so the caller can persist it.
   */
  static async changePassword({
    currentPassword,
    newPassword,
  }: AllAuthChangePasswordRequest): Promise<AllAuthChangePasswordTokens> {
    const response = await baseAppFetch<AllAuthResponse>(
      `/_allauth/app/v1/account/password/change`,
      {
        method: 'POST',
        body: { current_password: currentPassword, new_password: newPassword },
      },
    )
    const meta = response?.meta
    return {
      accessToken: meta?.accessToken,
      refreshToken: meta?.refreshToken,
      sessionToken: meta?.sessionToken,
    }
  }

  static register<TResponse = void>(request: RegisterRequest): Promise<TResponse> {
    return baseAppFetch(`/_allauth/app/v1/auth/signup`, { method: 'POST', body: request })
  }
}
