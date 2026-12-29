import { ALLAUTH_STRATEGY_ID } from './allauth/constants'
import type { AuthStrategyId } from './types'

export const SUPPORTED_STRATEGIES = new Set<AuthStrategyId>([ALLAUTH_STRATEGY_ID])

export const DEFAULT_AUTH_STRATEGY = ALLAUTH_STRATEGY_ID // NOSONAR

export const SESSION_STATUS = {
  authenticated: 'authenticated',
  anonymous: 'anonymous',
  expired: 'expired',
} as const
