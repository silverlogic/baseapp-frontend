'use client'

import type { JWTContent } from '@baseapp-frontend/utils/types/jwt'

import type { User } from '../../../types/user'
import useCurrentUser from '../useCurrentUser'
import type { UseJWTUserOptions } from './types'

/**
 * @deprecated Kept for apps built before AllAuth. Use `useCurrentUser`, which this calls.
 *
 * Same contract as before: the session's user as instant placeholder, then the fresh user from
 * the server. `accessKeyName` and `refreshKeyName` are accepted for compatibility and ignored.
 */
const useJWTUser = <TUser extends Partial<User> & JWTContent>({
  options,
  ApiClass,
}: UseJWTUserOptions<TUser> = {}) => useCurrentUser<TUser>({ options, ApiClass })

export default useJWTUser
