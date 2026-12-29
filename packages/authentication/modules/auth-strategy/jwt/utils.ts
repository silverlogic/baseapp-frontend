import { decodeJWT } from '@baseapp-frontend/utils/functions/token/decodeJWT'

import type { MinimalProfile } from '../../../types/profile'
import type { User } from '../../../types/user'

// Claims SimpleJWT adds to every token; the rest of the payload is the user.
const TOKEN_CLAIMS = ['tokenType', 'exp', 'iat', 'jti'] as const

/**
 * SimpleJWT carries the user, profile included, in the access token's claims, so the user is read
 * from the token, as master's `getUserSSR` did.
 */
export function userFromAccessToken(accessToken?: string | null): User | null {
  if (!accessToken) return null

  const payload = decodeJWT<Record<string, unknown>>(accessToken)
  if (!payload) return null

  const user = { ...payload }
  TOKEN_CLAIMS.forEach((claim) => delete user[claim])
  return user as unknown as User
}

export function profileFromUser(user: User | null): MinimalProfile | null {
  const profile = user?.profile
  if (!profile?.id) return null

  return {
    id: profile.id,
    name: profile.name ?? null,
    image: profile.image ?? null,
    urlPath: profile.urlPath ?? null,
  }
}
