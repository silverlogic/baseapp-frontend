import { ALLAUTH_STRATEGY_ID, createAllauthSession, createAllauthStrategy } from './allauth'
import { SUPPORTED_STRATEGIES } from './constants'
import { JWT_STRATEGY_ID, createJwtSession, createJwtStrategy } from './jwt'
import type { ActiveAuthModule, AuthStrategyId } from './types'
import { getActiveStrategyId } from './utils'

function resolveActiveModule(strategyId: AuthStrategyId): ActiveAuthModule {
  if (strategyId === JWT_STRATEGY_ID) {
    return {
      strategy: createJwtStrategy(),
      session: createJwtSession(),
    }
  }

  if (strategyId === ALLAUTH_STRATEGY_ID) {
    return {
      strategy: createAllauthStrategy(),
      session: createAllauthSession(),
    }
  }

  throw new Error(`Unsupported auth strategy: "${strategyId}"`)
}

export function getActiveAuthModule(strategy?: AuthStrategyId): ActiveAuthModule {
  const strategyId = strategy ?? getActiveStrategyId()

  if (!SUPPORTED_STRATEGIES.has(strategyId)) {
    throw new Error(
      `Unsupported auth strategy: "${strategyId}". Supported: ${[...SUPPORTED_STRATEGIES].join(', ')}`,
    )
  }

  return resolveActiveModule(strategyId)
}
