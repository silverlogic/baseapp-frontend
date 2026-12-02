import type { ResolveApiUrlOptions } from '@baseapp-frontend/utils/functions/api/resolveApiUrl/types'
import type { JWTResponse } from '@baseapp-frontend/utils/types/jwt'

import type {
  ChangePasswordRequest,
  ForgotPasswordRequest,
  LoginRequest,
  RegisterRequest,
  ResetPasswordRequest,
} from '../../types/auth'
import type { MinimalProfile } from '../../types/profile'
import type { User } from '../../types/user'
import { ALLAUTH_STRATEGY_ID } from './allauth/constants'
import type { SESSION_STATUS } from './constants'

export type AuthStrategyId = typeof ALLAUTH_STRATEGY_ID

export interface AuthError {
  code: string
  message: string
  status?: number
  fieldErrors?: Record<string, string[]>
  cause?: unknown
}

export function isAuthError(error: unknown): error is AuthError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    'message' in error &&
    typeof (error as AuthError).code === 'string' &&
    typeof (error as AuthError).message === 'string'
  )
}

export interface AuthSuccessResult<TUser = User> {
  kind: 'success'
  user?: TUser | null
  session?: SessionMaterial
  profile?: MinimalProfile | null
  redirectUrl?: null
  rawResponse?: unknown
  metadata?: Record<string, unknown>
}

export interface AuthMfaRequiredResult {
  kind: 'mfa_required'
  ephemeralToken: string
  method: string
  rawResponse?: unknown
  metadata?: Record<string, unknown>
}

export interface AuthRedirectRequiredResult {
  kind: 'redirect_required'
  redirectUrl: string
  rawResponse?: unknown
  metadata?: Record<string, unknown>
}

export type AuthResult<TUser = User> =
  | AuthSuccessResult<TUser>
  | AuthMfaRequiredResult
  | AuthRedirectRequiredResult

export interface AuthStrategy {
  readonly id: AuthStrategyId
  /** Optional features the strategy supports; UI gates MFA screens on `capabilities.mfa`. */
  readonly capabilities: { mfa: boolean }

  login(input: LoginRequest): Promise<AuthResult>
  signUp(input: RegisterRequest): Promise<AuthResult>
  /** Completes a pending MFA login; `ephemeralToken` is the pending session token. */
  verifyMfa?(input: { ephemeralToken: string; code: string }): Promise<AuthResult>
  preAuthenticate?(token: string, options?: ResolveApiUrlOptions): Promise<JWTResponse>
  /** Ends the server session; `session` is the stored material to authenticate the call with. */
  logout(session?: Pick<SessionMaterial, 'accessToken' | 'sessionToken'>): Promise<void>
  recoverPassword(input: ForgotPasswordRequest): Promise<void>
  resetPassword(input: ResetPasswordRequest): Promise<void>
  changePassword(input: ChangePasswordRequest): Promise<void>
}

export interface SessionMaterial {
  accessToken: string | null
  refreshToken: string | null
  sessionToken: string | null
  // Persisted alongside the tokens so `evaluate`/`refresh` stay pure functions
  // of the stored session. With allauth the user is captured from the response,
  // not decoded from the access token.
  user?: User | null
}

export type SessionStatus = (typeof SESSION_STATUS)[keyof typeof SESSION_STATUS]

// `status` is the single source of truth for authorization: only treat the
// visitor as logged in when `status === 'authenticated'`. `user` may still be
// populated while `status === 'expired'` (so the UI does not flicker during a
// token refresh), so never gate access on `user` truthiness alone.
export interface SessionState<TUser = User> {
  status: SessionStatus
  user: TUser | null
  session: SessionMaterial
}

export interface StrategySession<TUser = User> {
  evaluate(session: SessionMaterial): Promise<SessionState<TUser>>
  refresh(session: SessionMaterial): Promise<SessionState<TUser>>
}

export interface ActiveAuthModule {
  strategy: AuthStrategy
  session: StrategySession
}

export interface SessionContract<TUser = User> {
  isAuthenticated(): Promise<boolean> | boolean
  resolveUser(): Promise<TUser | null> | TUser | null
}

export interface SessionService<TUser = User> extends SessionContract<TUser> {
  read(): Promise<SessionMaterial> | SessionMaterial
  write(session: SessionMaterial): Promise<void>
  clear(reason?: AuthSessionClearedEvent['reason']): Promise<void>
  getState(): Promise<SessionState<TUser>>
  refresh(): Promise<SessionState<TUser>>
  handleUnauthorized(): Promise<SessionState<TUser>>
}

export interface AuthUnauthorizedEvent {
  type: 'AUTH_UNAUTHORIZED'
  source: 'fetch' | 'axios'
  path?: string
  status: 200 | 401
  hasRefreshToken: boolean
  requestId?: string
}

export interface AuthSessionRefreshedEvent {
  type: 'AUTH_SESSION_REFRESHED'
}

export interface AuthSessionClearedEvent {
  type: 'AUTH_SESSION_CLEARED'
  reason: 'refresh_failed' | 'logout' | 'missing_refresh_token'
}

export interface UseAuthOperationResult<TData = AuthResult> {
  submit: (...args: unknown[]) => Promise<TData>
  error: AuthError | null
  isPending: boolean
}
