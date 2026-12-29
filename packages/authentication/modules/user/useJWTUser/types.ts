import type { CustomJWTKeyNames } from '../../../types/auth'
import type { UseCurrentUserOptions } from '../useCurrentUser/types'

export interface UseJWTUserOptions<TUser> extends CustomJWTKeyNames, UseCurrentUserOptions<TUser> {}
