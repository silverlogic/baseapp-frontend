import { DEFAULT_AUTH_STRATEGY } from './constants'
import type { AuthStrategyId } from './types'

export function getActiveStrategyId(): AuthStrategyId {
  // `||`, not `??`: production builds inline a placeholder that the deployment may fill with an
  // empty string, which must fall back to the default rather than name an unknown strategy.
  return (
    (process.env.NEXT_PUBLIC_AUTH_STRATEGY as AuthStrategyId | undefined) || DEFAULT_AUTH_STRATEGY
  )
}
