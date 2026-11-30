import type { ResolveApiUrlOptions } from '../../api/resolveApiUrl/types'
import { getTokens } from '../getTokens'

export const getAccessToken = async (
  refreshToken?: string | null,
  options: ResolveApiUrlOptions = {},
): Promise<string> => {
  const tokens = await getTokens(refreshToken, options)
  return tokens.access
}
