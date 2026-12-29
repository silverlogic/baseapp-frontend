import type { JWTContent } from '@baseapp-frontend/utils/types/jwt'

import { getServerSession } from '../../../session/server'
import type { User } from '../../../types/user'
import type { GetUserOptions } from './types'

/**
 * @deprecated Kept for apps built before AllAuth. Use `getServerSession()` from
 * `@baseapp-frontend/authentication/server`.
 *
 * Returns the server session's user under either auth strategy. `accessKeyName` is accepted
 * for compatibility and ignored: the session knows where its tokens are.
 */
const getUserSSR = async <TUser extends Partial<User> & JWTContent>(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _options: GetUserOptions = {},
): Promise<TUser | null> => {
  const { user } = await getServerSession<TUser>()
  return user ?? null
}

export default getUserSSR
