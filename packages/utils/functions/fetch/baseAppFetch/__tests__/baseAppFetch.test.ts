import humps from 'humps'
import { cookies, headers as incomingHeaders } from 'next/headers'
import type { Mock, MockInstance } from 'vitest'

import { baseAppFetch } from '..'
import { awaitSessionRecovery } from '../../../auth/awaitSessionRecovery'
import { getExpoConstant } from '../../../expo'
import { getToken } from '../../../token'
import { getToken as dynamicGetToken } from '../../../token/getToken'
import { getTokenSSR } from '../../../token/getTokenSSR'

global.fetch = vi.fn()

Object.defineProperty(global, 'window', {
  value: {},
  writable: true,
})

vi.mock('humps', async () => {
  const fns = {
    decamelizeKeys: vi.fn().mockImplementation((keys) => keys),
    camelizeKeys: vi.fn().mockImplementation((keys) => keys),
  }
  return { ...fns, default: fns }
})
vi.mock('../../../auth/awaitSessionRecovery', async () => ({
  awaitSessionRecovery: vi.fn().mockResolvedValue('cleared'),
}))
vi.mock('../../../token', async () => ({
  getToken: vi.fn(),
}))
vi.mock('../../../token/getToken', async () => ({
  getToken: vi.fn(),
}))
vi.mock('../../../token/getTokenSSR', async () => ({
  getTokenSSR: vi.fn(),
}))
vi.mock('next/headers', async () => ({
  cookies: vi.fn(),
  headers: vi.fn(),
}))
vi.mock('../../../expo', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../../expo')>()
  return { getExpoConstant: vi.fn(actual.getExpoConstant) }
})

const DEFAULT_FETCH_RESPONSE = {
  ok: true,
  status: 200,
  headers: {
    get: vi.fn().mockReturnValue('application/json'),
  },
  json: vi.fn().mockResolvedValue({}),
} as any

const mockFetch = (response: any = DEFAULT_FETCH_RESPONSE) => {
  const fetchMock = global.fetch as Mock
  fetchMock.mockResolvedValue(response)

  return response
}

let stringifySpy: MockInstance

describe('baseAppFetch', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    const humpsMock = humps.decamelizeKeys as Mock
    humpsMock.mockClear()
    stringifySpy = vi.spyOn(JSON, 'stringify')

    const staticGetTokenMock = getToken as Mock

    ;(dynamicGetToken as Mock).mockImplementation((...args: any[]) => staticGetTokenMock(...args))

    mockFetch()

    staticGetTokenMock.mockReturnValue(null)
  })

  afterEach(() => {
    stringifySpy.mockRestore()
  })

  it('should stringify and decamelize request body if required', async () => {
    const requestBody = { test_key: 'testValue' }
    mockFetch()

    await baseAppFetch('/test', {
      body: requestBody,
      method: 'POST',
    })

    expect(humps.decamelizeKeys).toHaveBeenCalledWith(requestBody)
    expect(stringifySpy).toHaveBeenCalledWith(requestBody)
  })

  it('should not stringify and decamelize the body if there is no body or if `stringifyBody` is false', async () => {
    mockFetch()

    await baseAppFetch('/test', {
      method: 'POST',
    })

    expect(humps.decamelizeKeys).not.toHaveBeenCalled()
    expect(stringifySpy).not.toHaveBeenCalled()

    await baseAppFetch('/test', {
      body: { test_key: 'testValue' },
      method: 'POST',
      stringifyBody: false,
    })
    expect(humps.decamelizeKeys).not.toHaveBeenCalled()
    expect(stringifySpy).not.toHaveBeenCalled()
  })

  it('should not decamelize the body if `decamelizeRequestBodyKeys` is false', async () => {
    const requestBody = { test_key: 'testValue' }
    await baseAppFetch('/test', {
      body: requestBody,
      method: 'POST',
      decamelizeRequestBodyKeys: false,
    })

    expect(humps.decamelizeKeys).not.toHaveBeenCalled()
    expect(stringifySpy).toHaveBeenCalledWith(requestBody)
  })

  it('should not require auth for paths marked as not requiring a token', async () => {
    const getTokenMock = getToken as Mock
    getTokenMock.mockReturnValue('any-token')
    const path = '/no-auth-required'

    await baseAppFetch(path, { servicesWithoutToken: [/no-auth-required/] })

    expect(fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.not.objectContaining({
        headers: expect.objectContaining({
          Authorization: expect.any(String),
        }),
      }),
    )
  })

  it('should set Authorization header correctly when using jwt token', async () => {
    const token = 'test-token'
    const getTokenMock = getToken as Mock
    getTokenMock.mockReturnValue(token)
    ;(dynamicGetToken as Mock).mockReturnValue(token)

    await baseAppFetch('/test', {})

    expect(fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: `Bearer ${token}`,
        }),
      }),
    )
  })

  it('should set Authorization header when using Token tokentype', async () => {
    const token = 'test-token'
    const getTokenMock = getToken as Mock
    getTokenMock.mockReturnValue(token)
    ;(dynamicGetToken as Mock).mockReturnValue(token)

    await baseAppFetch('/test', { tokenType: 'Token' })

    expect(fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: `Token ${token}`,
        }),
      }),
    )
  })

  it('should set Content-Type header for applicable HTTP methods', async () => {
    await baseAppFetch('/test', { method: 'POST' })

    expect(fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        headers: expect.objectContaining({
          'Content-Type': 'application/json; charset=utf-8',
        }),
      }),
    )

    await baseAppFetch('/test', { method: 'PUT' })
    expect(fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        headers: expect.objectContaining({
          'Content-Type': 'application/json; charset=utf-8',
        }),
      }),
    )

    await baseAppFetch('/test', { method: 'PATCH' })
    expect(fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        headers: expect.objectContaining({
          'Content-Type': 'application/json; charset=utf-8',
        }),
      }),
    )

    await baseAppFetch('/test', { method: 'GET' })
    expect(fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.not.objectContaining({
        headers: expect.objectContaining({
          'Content-Type': 'application/json; charset=utf-8',
        }),
      }),
    )
  })

  it('should decamelize request params keys', async () => {
    const params = { testParam: 'value' }
    await baseAppFetch('/test', { params, baseUrl: 'http://test.api' })

    expect(humps.decamelizeKeys).toHaveBeenCalledWith(params)
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('http://test.api/test?testParam=value'),
      expect.any(Object),
    )
  })

  it('should not decamelize request params keys if `decamelizeRequestParamsKeys` is false', async () => {
    const params = { test_param: 'value' }
    await baseAppFetch('/test', {
      params,
      baseUrl: 'http://test.api',
      decamelizeRequestParamsKeys: false,
    })

    expect(humps.decamelizeKeys).not.toHaveBeenCalled()
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('http://test.api/test?test_param=value'),
      expect.any(Object),
    )
  })

  it('should not append params to the URL if there are no params', async () => {
    await baseAppFetch('/test', { baseUrl: 'http://test.api' })

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('http://test.api/test'),
      expect.any(Object),
    )
  })

  it('should camelize response data keys', async () => {
    const dataResponse = { testData: 'value' }
    mockFetch({
      ...DEFAULT_FETCH_RESPONSE,
      json: vi.fn().mockResolvedValue(dataResponse),
    })

    const response = await baseAppFetch('/test', {})
    expect(humps.camelizeKeys).toHaveBeenCalledWith(dataResponse)
    expect(response).toEqual(dataResponse)
  })

  it('should not camelize response data keys if `camelizeResponseDataKeys` is false', async () => {
    const dataResponse = { test_data: 'value' }
    mockFetch({
      ...DEFAULT_FETCH_RESPONSE,
      json: vi.fn().mockResolvedValue(dataResponse),
    })

    const response = await baseAppFetch('/test', { camelizeResponseDataKeys: false })
    expect(humps.camelizeKeys).not.toHaveBeenCalled()
    expect(response).toEqual(dataResponse)
  })

  describe('stateless transport', () => {
    it('should not decode tokens or validate expiry', async () => {
      const getTokenMock = getToken as Mock
      getTokenMock.mockReturnValue('some-token')
      ;(dynamicGetToken as Mock).mockReturnValue('some-token')

      await baseAppFetch('/test', {})

      expect(fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: 'Bearer some-token',
          }),
        }),
      )
    })

    it('should call awaitSessionRecovery on 401 response for auth-required paths', async () => {
      const getTokenMock = getToken as Mock
      getTokenMock.mockImplementation((key: string) => {
        if (key === 'Authorization') return 'some-token'
        return null
      })
      ;(dynamicGetToken as Mock).mockImplementation((key: string) => {
        if (key === 'Authorization') return 'some-token'
        return null
      })

      mockFetch({
        ok: false,
        status: 401,
        headers: {
          get: vi.fn().mockReturnValue('application/json'),
        },
        json: vi.fn().mockResolvedValue({ detail: 'Unauthorized' }),
      })

      await expect(baseAppFetch('/test', {})).rejects.toThrow()

      expect(awaitSessionRecovery).toHaveBeenCalledWith(
        expect.objectContaining({
          source: 'fetch',
          path: '/test',
          status: 401,
          hasRefreshToken: false,
        }),
      )
    })

    it('should call awaitSessionRecovery with hasRefreshToken true when refresh token exists', async () => {
      const getTokenMock = getToken as Mock
      getTokenMock.mockImplementation((key: string) => {
        if (key === 'Authorization') return 'some-access-token'
        if (key === 'Refresh') return 'some-refresh-token'
        return null
      })
      ;(dynamicGetToken as Mock).mockImplementation((key: string) => {
        if (key === 'Authorization') return 'some-access-token'
        if (key === 'Refresh') return 'some-refresh-token'
        return null
      })

      mockFetch({
        ok: false,
        status: 401,
        headers: {
          get: vi.fn().mockReturnValue('application/json'),
        },
        json: vi.fn().mockResolvedValue({ detail: 'Unauthorized' }),
      })

      await expect(baseAppFetch('/test', {})).rejects.toThrow()

      expect(awaitSessionRecovery).toHaveBeenCalledWith(
        expect.objectContaining({
          hasRefreshToken: true,
        }),
      )
    })

    it('should not call awaitSessionRecovery on non-401 error responses', async () => {
      mockFetch({
        ok: false,
        status: 403,
        headers: {
          get: vi.fn().mockReturnValue('application/json'),
        },
        json: vi.fn().mockResolvedValue({ detail: 'Forbidden' }),
      })

      await expect(baseAppFetch('/test', {})).rejects.toThrow()

      expect(awaitSessionRecovery).not.toHaveBeenCalled()
    })
  })

  describe('SSR functionality', () => {
    let originalWindow: any

    beforeEach(() => {
      originalWindow = globalThis.window
      delete (globalThis as any).window
    })

    afterEach(() => {
      globalThis.window = originalWindow
    })

    it('should use getTokenSSR in SSR environment', async () => {
      const getTokenSSRMock = getTokenSSR as Mock
      getTokenSSRMock.mockResolvedValue('ssr-access-token')

      const mockCookies = {
        get: vi.fn().mockReturnValue({ value: 'en' }),
      }
      ;(cookies as Mock).mockResolvedValue(mockCookies)

      await baseAppFetch('/test', {})

      expect(getTokenSSRMock).toHaveBeenCalledWith('Authorization')
      expect(getTokenSSRMock).toHaveBeenCalledWith('Refresh')
      expect(fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: 'Bearer ssr-access-token',
            'Accept-Language': 'en',
          }),
        }),
      )
    })

    it('should attach SSR token without decoding or refreshing', async () => {
      const getTokenSSRMock = getTokenSSR as Mock
      getTokenSSRMock
        .mockResolvedValueOnce('Current-Profile')
        .mockResolvedValueOnce('ssr-access-token')
        .mockResolvedValueOnce('ssr-refresh-token')

      const mockCookies = {
        get: vi.fn().mockReturnValue({ value: 'fr' }),
      }
      ;(cookies as Mock).mockResolvedValue(mockCookies)

      await baseAppFetch('/test', {})

      expect(getTokenSSRMock).toHaveBeenCalledWith('Authorization')
      expect(fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: 'Bearer ssr-access-token',
          }),
        }),
      )
    })

    it('should not use getTokenSSR when no auth is required in SSR', async () => {
      const getTokenSSRMock = getTokenSSR as Mock
      getTokenSSRMock.mockResolvedValue('ssr-token')

      const path = '/public-endpoint'
      await baseAppFetch(path, { servicesWithoutToken: [/public-endpoint/] })

      expect(getTokenSSRMock).toHaveBeenCalled()
      expect(fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.not.objectContaining({
          headers: expect.objectContaining({
            Authorization: expect.any(String),
          }),
        }),
      )
    })

    it('should handle SSR language header from cookies', async () => {
      const getTokenSSRMock = getTokenSSR as Mock
      getTokenSSRMock.mockResolvedValue(null)

      const mockCookies = {
        get: vi.fn().mockReturnValue({ value: 'es' }),
      }
      ;(cookies as Mock).mockResolvedValue(mockCookies)

      await baseAppFetch('/test', { languageCookieName: 'custom_language' })

      expect(mockCookies.get).toHaveBeenCalledWith('custom_language')
      expect(fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: expect.objectContaining({
            'Accept-Language': 'es',
          }),
        }),
      )
    })

    it('should handle missing language cookie in SSR', async () => {
      const getTokenSSRMock = getTokenSSR as Mock
      getTokenSSRMock.mockResolvedValue(null)

      const mockCookies = {
        get: vi.fn().mockReturnValue(undefined),
      }
      ;(cookies as Mock).mockResolvedValue(mockCookies)

      await baseAppFetch('/test', {})

      expect(fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.not.objectContaining({
          headers: expect.objectContaining({
            'Accept-Language': expect.any(String),
          }),
        }),
      )
    })
  })

  describe('401 retry-once flow', () => {
    const UNAUTHORIZED_RESPONSE = {
      ok: false,
      status: 401,
      headers: {
        get: vi.fn().mockReturnValue('application/json'),
      },
      json: vi.fn().mockResolvedValue({ detail: 'Unauthorized' }),
    }

    const SUCCESS_RESPONSE = {
      ok: true,
      status: 200,
      headers: {
        get: vi.fn().mockReturnValue('application/json'),
      },
      json: vi.fn().mockResolvedValue({ data: 'success' }),
    }

    it('should retry once and succeed when refresh resolves as refreshed', async () => {
      const awaitSessionRecoveryMock = awaitSessionRecovery as Mock
      awaitSessionRecoveryMock.mockResolvedValue('refreshed')

      const getTokenMock = getToken as Mock
      let accessTokenReads = 0
      getTokenMock.mockImplementation((key: string) => {
        if (key === 'Authorization') {
          accessTokenReads += 1
          return accessTokenReads <= 2 ? 'old-token' : 'new-refreshed-token'
        }

        if (key === 'Refresh') return 'old-refresh-token'
        return null
      })
      ;(dynamicGetToken as Mock).mockImplementation((key: string) => getTokenMock(key))

      const fetchMock = globalThis.fetch as Mock
      fetchMock.mockResolvedValueOnce(UNAUTHORIZED_RESPONSE).mockResolvedValueOnce(SUCCESS_RESPONSE)

      const result = await baseAppFetch('/test', {})

      expect(awaitSessionRecoveryMock).toHaveBeenCalledTimes(1)
      expect(fetchMock).toHaveBeenCalledTimes(2)
      expect(result).toEqual({ data: 'success' })
    })

    it('retries each request once, with the new token, after concurrent 401s', async () => {
      let accessToken = 'old-token'
      let finishRecovery: () => void = () => {}
      const recovery = new Promise<'refreshed'>((resolve) => {
        finishRecovery = () => {
          accessToken = 'new-refreshed-token'
          resolve('refreshed')
        }
      })
      const awaitSessionRecoveryMock = awaitSessionRecovery as Mock
      awaitSessionRecoveryMock.mockReturnValue(recovery)

      const getTokenMock = getToken as Mock
      getTokenMock.mockImplementation((key: string) => {
        if (key === 'Authorization') return accessToken
        if (key === 'Refresh') return 'old-refresh-token'
        return null
      })
      ;(dynamicGetToken as Mock).mockImplementation((key: string) => getTokenMock(key))

      const callsByPath: Record<string, number> = {}
      const fetchMock = globalThis.fetch as Mock
      fetchMock.mockImplementation(async (url: string) => {
        const path = new URL(url, 'http://localhost').pathname
        callsByPath[path] = (callsByPath[path] ?? 0) + 1
        if (callsByPath[path] === 1) {
          // The second request's 401 arrives while the first one is still recovering.
          if (Object.keys(callsByPath).length === 2) setTimeout(finishRecovery, 0)
          return UNAUTHORIZED_RESPONSE
        }
        return { ...SUCCESS_RESPONSE, json: vi.fn().mockResolvedValue({ path }) }
      })

      const results = await Promise.all([baseAppFetch('/a', {}), baseAppFetch('/b', {})])

      expect(results).toEqual([{ path: '/a' }, { path: '/b' }])
      expect(fetchMock).toHaveBeenCalledTimes(4)
      expect(callsByPath).toEqual({ '/a': 2, '/b': 2 })
      const retryHeaders = fetchMock.mock.calls
        .slice(2)
        .map(([, init]) => (init as RequestInit).headers as Record<string, string>)
      retryHeaders.forEach((headers) => {
        expect(headers.Authorization).toBe('Bearer new-refreshed-token')
      })
    })

    it('should reject when refresh resolves as cleared', async () => {
      const awaitSessionRecoveryMock = awaitSessionRecovery as Mock
      awaitSessionRecoveryMock.mockResolvedValue('cleared')

      const getTokenMock = getToken as Mock
      getTokenMock.mockReturnValue('old-token')
      ;(dynamicGetToken as Mock).mockReturnValue('old-token')

      mockFetch(UNAUTHORIZED_RESPONSE as any)

      await expect(baseAppFetch('/test', {})).rejects.toThrow()

      expect(awaitSessionRecoveryMock).toHaveBeenCalledTimes(1)
      expect(globalThis.fetch).toHaveBeenCalledTimes(1)
    })

    it('should reject when refresh resolves as timeout', async () => {
      const awaitSessionRecoveryMock = awaitSessionRecovery as Mock
      awaitSessionRecoveryMock.mockResolvedValue('timeout')

      const getTokenMock = getToken as Mock
      getTokenMock.mockReturnValue('old-token')
      ;(dynamicGetToken as Mock).mockReturnValue('old-token')

      mockFetch(UNAUTHORIZED_RESPONSE as any)

      await expect(baseAppFetch('/test', {})).rejects.toThrow()

      expect(awaitSessionRecoveryMock).toHaveBeenCalledTimes(1)
      expect(globalThis.fetch).toHaveBeenCalledTimes(1)
    })

    it('should retry with the latest cookie token without triggering session recovery when the token changed mid-flight', async () => {
      const awaitSessionRecoveryMock = awaitSessionRecovery as Mock
      awaitSessionRecoveryMock.mockClear()

      const getTokenMock = getToken as Mock
      let accessTokenReads = 0
      getTokenMock.mockImplementation((key: string) => {
        if (key === 'Authorization') {
          accessTokenReads += 1
          return accessTokenReads === 1 ? 'old-token' : 'new-token'
        }

        if (key === 'Refresh') return 'refresh-token'
        return null
      })
      ;(dynamicGetToken as Mock).mockImplementation((key: string) => getTokenMock(key))

      const fetchMock = globalThis.fetch as Mock
      fetchMock.mockResolvedValueOnce(UNAUTHORIZED_RESPONSE).mockResolvedValueOnce(SUCCESS_RESPONSE)

      const result = await baseAppFetch('/test', {})

      expect(awaitSessionRecoveryMock).not.toHaveBeenCalled()
      expect(fetchMock).toHaveBeenCalledTimes(2)
      expect(fetchMock.mock.calls[1]?.[1]?.headers?.Authorization).toBe('Bearer new-token')
      expect(result).toEqual({ data: 'success' })
    })

    it('should not retry a second time if the retried request also returns 401', async () => {
      const awaitSessionRecoveryMock = awaitSessionRecovery as Mock
      awaitSessionRecoveryMock.mockResolvedValue('refreshed')

      const getTokenMock = getToken as Mock
      getTokenMock.mockReturnValue('old-token')
      ;(dynamicGetToken as Mock).mockReturnValue('old-token')

      const fetchMock = globalThis.fetch as Mock
      fetchMock.mockResolvedValueOnce(UNAUTHORIZED_RESPONSE).mockResolvedValueOnce({
        ...UNAUTHORIZED_RESPONSE,
        json: vi.fn().mockResolvedValue({ detail: 'Still Unauthorized' }),
      })

      await expect(baseAppFetch('/test', {})).rejects.toThrow()

      expect(awaitSessionRecoveryMock).toHaveBeenCalledTimes(1)
      expect(fetchMock).toHaveBeenCalledTimes(2)
    })

    it('should not call awaitSessionRecovery for non-auth-required paths on 401', async () => {
      const awaitSessionRecoveryMock = awaitSessionRecovery as Mock
      awaitSessionRecoveryMock.mockClear()

      mockFetch(UNAUTHORIZED_RESPONSE as any)

      await expect(baseAppFetch('/public', { servicesWithoutToken: [/public/] })).rejects.toThrow()

      expect(awaitSessionRecoveryMock).not.toHaveBeenCalled()
    })
  })

  describe('API address', () => {
    let originalWindow: any

    beforeEach(() => {
      originalWindow = global.window
      vi.stubEnv('INTERNAL_API_ORIGIN', 'http://web:8000')
      ;(cookies as Mock).mockResolvedValue({ get: vi.fn().mockReturnValue(undefined) })
      ;(incomingHeaders as Mock).mockResolvedValue(
        new Headers({ host: 'tenant.example.com', 'x-forwarded-protocol': 'https' }),
      )
    })

    afterEach(() => {
      global.window = originalWindow
      vi.unstubAllEnvs()
    })

    it.each([
      ['in the browser', () => {}],
      [
        'on the server',
        () => {
          delete (global as any).window
        },
      ],
    ])('calls an absolute address unchanged %s', async (_, setUp) => {
      setUp()

      await baseAppFetch('/users', { baseUrl: 'https://api.example.com/v1' })

      expect(fetch).toHaveBeenCalledWith('https://api.example.com/v1/users', {
        headers: { Accept: 'application/json, text/plain, */*', 'Current-Profile': '' },
      })
      expect(incomingHeaders).not.toHaveBeenCalled()
    })

    it('calls the Expo address unchanged in a mobile app', async () => {
      // This suite's `window` has no `location`, like React Native's; the app has no NEXT_PUBLIC_*.
      vi.stubEnv('NEXT_PUBLIC_API_BASE_URL', undefined)
      ;(getExpoConstant as Mock).mockReturnValueOnce('http://192.168.3.4:8000/v1')

      await baseAppFetch('/users')

      expect(getExpoConstant).toHaveBeenCalledWith('EXPO_PUBLIC_API_BASE_URL')
      expect(fetch).toHaveBeenCalledWith('http://192.168.3.4:8000/v1/users', {
        headers: { Accept: 'application/json, text/plain, */*', 'Current-Profile': '' },
      })
      expect(incomingHeaders).not.toHaveBeenCalled()
    })

    it('calls a relative address on the page host in the browser', async () => {
      await baseAppFetch('/users', { baseUrl: '/v1' })

      expect(fetch).toHaveBeenCalledWith('/v1/users', {
        headers: { Accept: 'application/json, text/plain, */*', 'Current-Profile': '' },
      })
    })

    it('calls a relative address through the internal origin on the server, forwarding the host', async () => {
      delete (global as any).window

      await baseAppFetch('/users', { baseUrl: '/v1' })

      expect(fetch).toHaveBeenCalledWith('http://web:8000/v1/users', {
        headers: {
          Accept: 'application/json, text/plain, */*',
          'Current-Profile': '',
          'X-Forwarded-Host': 'tenant.example.com',
          'X-Forwarded-Protocol': 'https',
        },
      })
    })

    it('lets explicit request headers override the forwarded ones', async () => {
      delete (global as any).window

      await baseAppFetch('/users', {
        baseUrl: '/v1',
        headers: { 'X-Forwarded-Host': 'other.example.com' },
      })

      expect(fetch).toHaveBeenCalledWith(
        'http://web:8000/v1/users',
        expect.objectContaining({
          headers: expect.objectContaining({ 'X-Forwarded-Host': 'other.example.com' }),
        }),
      )
    })
  })
})
