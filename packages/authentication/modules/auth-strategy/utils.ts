import { getAuthStrategyId } from '@baseapp-frontend/utils/functions/auth/getAuthStrategyId'

import type { AuthStrategyId } from './types'

/**
 * Web reads `NEXT_PUBLIC_AUTH_STRATEGY`; React Native reads `EXPO_PUBLIC_AUTH_STRATEGY`. Empty or
 * unset means the default, `jwt`. Resolved in utils, which token refresh shares.
 */
export function getActiveStrategyId(): AuthStrategyId {
  return getAuthStrategyId() as AuthStrategyId
}
