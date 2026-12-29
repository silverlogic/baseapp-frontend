import { DEFAULT_AUTH_STRATEGY_NAME } from '../../../constants/auth'
import { getExpoConstant } from '../../expo'

/**
 * Web reads `NEXT_PUBLIC_AUTH_STRATEGY`; React Native reads `EXPO_PUBLIC_AUTH_STRATEGY`, which the
 * app exposes through `extra` in its Expo config (the same route as `EXPO_PUBLIC_API_BASE_URL`).
 */
export function getAuthStrategyId(): string {
  // `||`, not `??`: production builds inline a placeholder that the deployment may fill with an
  // empty string, which must fall back to the default rather than name an unknown strategy.
  return (
    process.env.NEXT_PUBLIC_AUTH_STRATEGY ||
    (getExpoConstant('EXPO_PUBLIC_AUTH_STRATEGY') as string | undefined) ||
    DEFAULT_AUTH_STRATEGY_NAME
  )
}
