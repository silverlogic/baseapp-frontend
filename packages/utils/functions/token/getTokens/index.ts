import { type JWTResponse } from '../../../types/jwt'
import { resolveApiUrl } from '../../api/resolveApiUrl'
import type { ResolveApiUrlOptions } from '../../api/resolveApiUrl/types'
import { getExpoConstant } from '../../expo'
import { getPrototypeFetch } from '../../fetch/prototypeFetch'

const REFRESH_PATH = '/_allauth/app/v1/tokens/refresh'

export const getTokens = async (
  refreshToken?: string | null,
  options: ResolveApiUrlOptions = {},
): Promise<{ access: string; refresh?: string }> => {
  if (!refreshToken) {
    throw new Error('No refresh token provided.')
  }

  const EXPO_PUBLIC_API_BASE_URL = getExpoConstant('EXPO_PUBLIC_API_BASE_URL')

  // A registered prototype handler answers locally, so there is no API address to resolve.
  const prototypeFetch = getPrototypeFetch()
  const { url: apiBaseUrl, headers: forwardedHeaders } = prototypeFetch
    ? { url: '', headers: {} }
    : await resolveApiUrl(process.env.NEXT_PUBLIC_API_BASE_URL ?? EXPO_PUBLIC_API_BASE_URL, options)

  const init: RequestInit = {
    method: 'POST',
    body: JSON.stringify({ refresh_token: refreshToken }),
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
      ...forwardedHeaders,
    },
  }
  const response = prototypeFetch
    ? await prototypeFetch(REFRESH_PATH, init, {
        baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL ?? EXPO_PUBLIC_API_BASE_URL,
      })
    : await fetch(`${apiBaseUrl}${REFRESH_PATH}`, init)

  if (response instanceof Response && !response.ok) {
    throw new Error('Failed to get access token.')
  }

  const responseData = await response.json()

  // AllAuth response
  if (responseData && typeof responseData === 'object' && 'data' in responseData) {
    if (responseData.data?.access_token) {
      return {
        access: responseData.data.access_token,
        refresh: responseData.data.refresh_token,
      }
    }
  }

  // SimpleJWT response
  if (responseData && typeof responseData === 'object' && 'access' in responseData) {
    const jwtResponse = responseData as JWTResponse
    return {
      access: jwtResponse.access,
      refresh: jwtResponse.refresh,
    }
  }

  throw new Error('Invalid response format from token refresh endpoint.')
}
