import { getExpoConstant } from '@baseapp-frontend/utils/functions/expo'

import { DEFAULT_AUTH_STRATEGY } from './constants'
import type { AuthStrategyId } from './types'

/**
 * Web reads `NEXT_PUBLIC_AUTH_STRATEGY`; React Native reads `EXPO_PUBLIC_AUTH_STRATEGY`, which the
 * app exposes through `extra` in its Expo config (the same route as `EXPO_PUBLIC_API_BASE_URL`).
 */
export function getActiveStrategyId(): AuthStrategyId {
  // `||`, not `??`: production builds inline a placeholder that the deployment may fill with an
  // empty string, which must fall back to the default rather than name an unknown strategy.
  return (
    (process.env.NEXT_PUBLIC_AUTH_STRATEGY as AuthStrategyId | undefined) ||
    (getExpoConstant('EXPO_PUBLIC_AUTH_STRATEGY') as AuthStrategyId | undefined) ||
    DEFAULT_AUTH_STRATEGY
  )
}
