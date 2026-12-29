'use client'

import { AUTH_STRATEGY } from '@baseapp-frontend/utils/constants/auth'
import { ACCESS_KEY_NAME, CURRENT_USER_KEY_NAME } from '@baseapp-frontend/utils/constants/jwt'
import { getAuthStrategyId } from '@baseapp-frontend/utils/functions/auth/getAuthStrategyId'
import { decodeJWT } from '@baseapp-frontend/utils/functions/token/decodeJWT'
import { getToken } from '@baseapp-frontend/utils/functions/token/getToken'
import type { JWTContent } from '@baseapp-frontend/utils/types/jwt'

import { parseUserCookie } from '../../../session/user-cookie'
import type { User } from '../../../types/user'
import type { GetUserOptions } from './types'

/**
 * @deprecated Kept for apps built before AllAuth. Use `useSession().user` in components, or
 * `getServerSession()` on the server.
 *
 * Reads the user synchronously from the stored session: with SimpleJWT (`jwt`) from the access
 * token's claims, as before; with AllAuth from the stored user, since its tokens carry none.
 */
const getUser = <TUser extends Partial<User> & JWTContent>({
  accessKeyName = ACCESS_KEY_NAME,
}: GetUserOptions = {}) => {
  if (getAuthStrategyId() === AUTH_STRATEGY.allauth) {
    return parseUserCookie(getToken(CURRENT_USER_KEY_NAME)) as TUser | null
  }
  const token = getToken(accessKeyName)
  if (token) {
    try {
      const user = decodeJWT<TUser>(token)
      return user
    } catch (error) {
      return null
    }
  }
  return null
}

export default getUser
