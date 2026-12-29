import { ALLAUTH_STRATEGY_ID } from './allauth/constants'
import { JWT_STRATEGY_ID } from './jwt/constants'
import type { AuthStrategyId } from './types'

export const SUPPORTED_STRATEGIES = new Set<AuthStrategyId>([JWT_STRATEGY_ID, ALLAUTH_STRATEGY_ID])

// Apps built before AllAuth log in with SimpleJWT; AllAuth is opted into through the env variable.
export const DEFAULT_AUTH_STRATEGY = JWT_STRATEGY_ID // NOSONAR

export const SESSION_STATUS = {
  authenticated: 'authenticated',
  anonymous: 'anonymous',
  expired: 'expired',
} as const
