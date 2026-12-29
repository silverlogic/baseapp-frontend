export const AUTH_STRATEGY = {
  jwt: 'jwt',
  allauth: 'allauth',
} as const

export type AuthStrategyName = (typeof AUTH_STRATEGY)[keyof typeof AUTH_STRATEGY]

// Apps built before AllAuth log in with SimpleJWT; AllAuth is opted into through the env variable.
export const DEFAULT_AUTH_STRATEGY_NAME: AuthStrategyName = AUTH_STRATEGY.jwt
