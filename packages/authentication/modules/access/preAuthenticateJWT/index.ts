import type { ResolveApiUrlOptions } from '@baseapp-frontend/utils/functions/api/resolveApiUrl/types'

import { preAuthenticateWithActiveStrategy } from '../../auth-strategy/preAuthenticate'

/**
 * This function is intended for web usage only
 * because it relies on `NEXT_PUBLIC_API_BASE_URL`.
 */
const preAuthenticateJWT = async (token?: string, options: ResolveApiUrlOptions = {}) =>
  preAuthenticateWithActiveStrategy(token, options)

export default preAuthenticateJWT
