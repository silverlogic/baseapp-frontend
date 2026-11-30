import _axios from 'axios'
import humps from 'humps'
import { headers as incomingHeaders } from 'next/headers'
import type { Mock } from 'vitest'

import { createAxiosInstance } from '..'
import { awaitSessionRecovery } from '../../../auth/awaitSessionRecovery'
import { getExpoConstant } from '../../../expo'
import { getToken } from '../../../token/getToken'
import { getTokenSSR } from '../../../token/getTokenSSR'

const { mockRequest } = vi.hoisted(() => ({ mockRequest: vi.fn() }))

vi.mock('humps', async () => {
  const fns = {
    decamelize: vi.fn().mockImplementation((key) => key.replace(/([A-Z])/g, '_$1').toLowerCase()),
    decamelizeKeys: vi.fn().mockImplementation((keys) => keys),
    camelizeKeys: vi.fn().mockImplementation((keys) => keys),
  }
  return { ...fns, default: fns }
})
vi.mock('axios', async () => {
  const actual = await vi.importActual<any>('axios')
  const realAxios = actual.default ?? actual
  const mockedAxios = {
    ...realAxios,
    create: vi.fn(() => {
      const inst = realAxios.create()
      return {
        defaults: inst.defaults,
        request: mockRequest,
        interceptors: {
          ...inst.interceptors,
          request: { eject: vi.fn(), use: vi.fn() },
          response: { eject: vi.fn(), use: vi.fn() },
        },
      }
    }),
  }
  return { ...actual, default: mockedAxios }
})
vi.mock('js-cookie', async () => {
  const actual = await vi.importActual<any>('js-cookie')
  const api = { ...(actual.default ?? actual), get: () => 'someLanguage' }
  return { ...api, default: api }
})
vi.mock('../../../token/getToken', async () => ({
  getToken: vi.fn().mockReturnValue('someAuthToken'),
}))
vi.mock('../../../token/getTokenSSR', async () => ({
  getTokenSSR: vi.fn().mockResolvedValue('someAuthToken'),
}))
vi.mock('../../../auth/awaitSessionRecovery', async () => ({
  awaitSessionRecovery: vi.fn().mockResolvedValue('cleared'),
}))
vi.mock('next/headers', async () => ({
  headers: vi.fn(),
}))
vi.mock('../../../expo', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../../expo')>()
  return { getExpoConstant: vi.fn(actual.getExpoConstant) }
})

Object.defineProperty(global, 'window', {
  value: {},
  writable: true,
})

describe('createAxiosInstance', () => {
  afterEach(() => {
    vi.clearAllMocks()
    mockRequest.mockReset()
  })

  it('should set default headers for post, patch, and put methods', () => {
    const { axios } = createAxiosInstance()

    expect(axios.defaults.headers.post['Content-Type']).toEqual('application/json')
    expect(axios.defaults.headers.patch['Content-Type']).toEqual('application/json')
    expect(axios.defaults.headers.put['Content-Type']).toEqual('application/json')
  })

  it('should set file headers for post, patch, and put methods', () => {
    const { axios } = createAxiosInstance({ file: true })

    expect(axios.defaults.headers.post['Content-Type']).toEqual('multipart/form-data')
    expect(axios.defaults.headers.patch['Content-Type']).toEqual('multipart/form-data')
    expect(axios.defaults.headers.put['Content-Type']).toEqual('multipart/form-data')
  })

  it('should use Token as tokenType when provided', async () => {
    const {
      axios: {
        interceptors: {
          request: { use },
        },
      },
    } = createAxiosInstance({ tokenType: 'Token' })

    const [[interceptorFn]] = (use as Mock).mock.calls as any

    const request = {
      headers: { Authorization: undefined },
      url: 'someUrl',
    }

    await interceptorFn(request)

    expect(request.headers.Authorization).toBe('Token someAuthToken')
  })

  it('should add Authorization header using jwt authToken by default', async () => {
    const {
      axios: {
        interceptors: {
          request: { use },
        },
      },
    } = createAxiosInstance()

    const [[interceptorFn]] = (use as Mock).mock.calls as any
    const request = { headers: { Authorization: undefined }, url: 'someUrl' }

    await interceptorFn(request)

    expect(request.headers.Authorization).toBe('Bearer someAuthToken')
  })

  it('should not add Authorization header for services without token', async () => {
    const {
      axios: {
        interceptors: {
          request: { use },
        },
      },
    } = createAxiosInstance({
      servicesWithoutToken: [/\/someUrl$/, /\/someUrl\/\d+\/withSomethingInTheMiddle$/],
    })

    const [[interceptorFn]] = (use as Mock).mock.calls as any

    let request = { headers: { Authorization: undefined }, url: '/someUrl' }
    await interceptorFn(request)
    expect(request.headers.Authorization).toBeUndefined()

    request = {
      headers: { Authorization: undefined },
      url: '/someUrl/123/withSomethingInTheMiddle',
    }
    await interceptorFn(request)
    expect(request.headers.Authorization).toBeUndefined()
  })

  it('should be able to eject an interceptor', () => {
    const {
      axios: {
        interceptors: {
          request: { eject },
        },
      },
      requestInterceptorId,
    } = createAxiosInstance()

    eject(requestInterceptorId)
    expect(eject).toBeCalledWith(requestInterceptorId)
  })

  it('should transform request.data to FormData when file is true and useFormData is true', async () => {
    // @ts-ignore
    global.FormData = class MockFormData {
      _store = {}
      append(key: any, value: any) {
        // @ts-ignore
        this._store[key] = value
      }
      has(key: any) {
        return Object.prototype.hasOwnProperty.call(this._store, key)
      }
    }

    const {
      axios: {
        interceptors: {
          request: { use },
        },
      },
    } = createAxiosInstance({ file: true, useFormData: true })

    const [[interceptorFn]] = (use as Mock).mock.calls as any

    const request = {
      data: { someKey: 'someValue' },
      headers: {},
    }

    await interceptorFn(request)

    expect(request.data instanceof FormData).toBeTruthy()
  })

  it('should stringify and decamelize request body by default', async () => {
    const {
      axios: {
        interceptors: {
          request: { use },
        },
      },
    } = createAxiosInstance()

    const [[interceptorFn]] = (use as Mock).mock.calls as any

    const requestBody = { testKey: 'testValue' }
    const request = { data: requestBody, method: 'POST', headers: {} }

    await interceptorFn(request)

    expect(humps.decamelizeKeys).toHaveBeenCalledWith(requestBody)
    expect(request.data).toEqual(JSON.stringify(requestBody))
  })

  it('should not stringify and decamelize the body if `stringifyBody` is false', async () => {
    const {
      axios: {
        interceptors: {
          request: { use },
        },
      },
    } = createAxiosInstance({ stringifyBody: false })

    const [[interceptorFn]] = (use as Mock).mock.calls as any

    const requestBody = { testKey: 'testValue' }
    const request = { data: requestBody, method: 'POST', headers: {} }

    await interceptorFn(request)

    expect(humps.decamelizeKeys).toHaveBeenCalledWith(requestBody)
    expect(request.data).toEqual(requestBody)
  })

  it('should not decamelize the body if `decamelizeRequestBodyKeys` is false', async () => {
    const {
      axios: {
        interceptors: {
          request: { use },
        },
      },
    } = createAxiosInstance({ decamelizeRequestBodyKeys: false })

    const [[interceptorFn]] = (use as Mock).mock.calls as any

    const requestBody = { testKey: 'testValue' }
    const request = { data: requestBody, method: 'POST', headers: {} }

    await interceptorFn(request)

    expect(humps.decamelizeKeys).not.toHaveBeenCalled()
    expect(request.data).toEqual(JSON.stringify(requestBody))
  })

  it('should decamelize request params keys by default', async () => {
    const {
      axios: {
        interceptors: {
          request: { use },
        },
      },
    } = createAxiosInstance()

    const [[interceptorFn]] = (use as Mock).mock.calls as any

    const params = { testParam: 'value' }
    const request = { params, headers: {}, method: 'GET' }

    await interceptorFn(request)

    expect(humps.decamelizeKeys).toHaveBeenCalledWith(params)
  })

  it('should not decamelize request params keys if `decamelizeRequestParamsKeys` is false', async () => {
    const {
      axios: {
        interceptors: {
          request: { use },
        },
      },
    } = createAxiosInstance({ decamelizeRequestParamsKeys: false })

    const [[interceptorFn]] = (use as Mock).mock.calls as any

    const params = { testParam: 'value' }
    const request = { params, headers: {}, method: 'GET' }

    await interceptorFn(request)

    expect(humps.decamelizeKeys).not.toHaveBeenCalled()
    expect(request.params).toEqual(params)
  })

  describe('stateless transport', () => {
    it('should not decode tokens or call refresh in the request interceptor', async () => {
      const {
        axios: {
          interceptors: {
            request: { use },
          },
        },
      } = createAxiosInstance()

      const [[interceptorFn]] = (use as Mock).mock.calls as any

      const request = {
        headers: { Authorization: undefined },
        url: 'someUrl',
      }

      const result = await interceptorFn(request)

      expect(result.headers.Authorization).toBe('Bearer someAuthToken')
    })

    it('should call awaitSessionRecovery on 401 response in response interceptor', async () => {
      const awaitSessionRecoveryMock = awaitSessionRecovery as Mock
      awaitSessionRecoveryMock.mockResolvedValue('cleared')
      ;(getToken as Mock).mockReturnValue(null)

      const {
        axios: {
          interceptors: {
            response: { use },
          },
        },
      } = createAxiosInstance()

      const [[, errorHandler]] = (use as Mock).mock.calls as any

      const error = {
        response: {
          status: 401,
          headers: { 'content-type': 'application/json' },
          data: { detail: 'Unauthorized' },
        },
        config: { url: '/api/test', headers: {} },
      }

      await expect(errorHandler(error)).rejects.toBeDefined()

      expect(awaitSessionRecoveryMock).toHaveBeenCalledWith(
        expect.objectContaining({
          source: 'axios',
          path: '/api/test',
          status: 401,
        }),
      )
    })

    it('should not call awaitSessionRecovery on non-401 errors', async () => {
      const awaitSessionRecoveryMock = awaitSessionRecovery as Mock
      awaitSessionRecoveryMock.mockClear()

      const {
        axios: {
          interceptors: {
            response: { use },
          },
        },
      } = createAxiosInstance()

      const [[, errorHandler]] = (use as Mock).mock.calls as any

      const error = {
        response: {
          status: 403,
          headers: { 'content-type': 'application/json' },
          data: { detail: 'Forbidden' },
        },
        config: { url: '/api/test', headers: {} },
      }

      await expect(errorHandler(error)).rejects.toBeDefined()

      expect(awaitSessionRecoveryMock).not.toHaveBeenCalled()
    })
  })

  describe('SSR functionality', () => {
    let originalWindow: any

    beforeEach(() => {
      originalWindow = global.window
      delete (global as any).window
    })

    afterEach(() => {
      global.window = originalWindow
    })

    it('should use getTokenSSR in SSR environment', async () => {
      const getTokenSSRMock = getTokenSSR as Mock
      getTokenSSRMock.mockResolvedValue('ssr-access-token')

      const {
        axios: {
          interceptors: {
            request: { use },
          },
        },
      } = createAxiosInstance()

      const [[interceptorFn]] = (use as Mock).mock.calls as any

      const request = {
        headers: { Authorization: undefined },
        url: 'someUrl',
      }

      await interceptorFn(request)

      expect(getTokenSSRMock).toHaveBeenCalledWith('Authorization')
      expect(request.headers.Authorization).toBe('Bearer ssr-access-token')
    })

    it('should not use getTokenSSR when no auth is required in SSR', async () => {
      const getTokenSSRMock = getTokenSSR as Mock
      getTokenSSRMock.mockResolvedValue('ssr-token')

      const {
        axios: {
          interceptors: {
            request: { use },
          },
        },
      } = createAxiosInstance({
        servicesWithoutToken: [/\/public-endpoint/],
      })

      const [[interceptorFn]] = (use as Mock).mock.calls as any

      const request = {
        headers: { Authorization: undefined },
        url: '/public-endpoint',
      }

      await interceptorFn(request)

      expect(getTokenSSRMock).toHaveBeenCalled()
      expect(request.headers.Authorization).toBeUndefined()
    })
  })

  describe('401 retry-once flow', () => {
    it('should retry once and return data when refresh resolves as refreshed', async () => {
      const awaitSessionRecoveryMock = awaitSessionRecovery as Mock
      awaitSessionRecoveryMock.mockResolvedValue('refreshed')

      let accessTokenReads = 0
      ;(getToken as Mock).mockImplementation(() => {
        accessTokenReads += 1
        return accessTokenReads === 1 ? 'old-token' : 'new-refreshed-token'
      })

      mockRequest.mockResolvedValue({ data: 'retried-success' })

      const {
        axios: {
          interceptors: {
            response: { use },
          },
        },
      } = createAxiosInstance()

      const [[, errorHandler]] = (use as Mock).mock.calls as any

      const error = {
        response: {
          status: 401,
          headers: { 'content-type': 'application/json' },
          data: { detail: 'Unauthorized' },
        },
        config: { url: '/api/test', headers: { Authorization: 'Bearer old-token' } },
      }

      const result = await errorHandler(error)

      expect(awaitSessionRecoveryMock).toHaveBeenCalledTimes(1)
      expect(mockRequest).toHaveBeenCalledWith(
        expect.objectContaining({
          authRecoveryRetried: true,
          headers: expect.objectContaining({
            Authorization: 'Bearer new-refreshed-token',
          }),
        }),
      )
      expect(result).toEqual({ data: 'retried-success' })
    })

    it('should reject when refresh resolves as cleared', async () => {
      const awaitSessionRecoveryMock = awaitSessionRecovery as Mock
      awaitSessionRecoveryMock.mockResolvedValue('cleared')
      ;(getToken as Mock).mockReturnValue('old-token')

      const {
        axios: {
          interceptors: {
            response: { use },
          },
        },
      } = createAxiosInstance()

      const [[, errorHandler]] = (use as Mock).mock.calls as any

      const error = {
        response: {
          status: 401,
          headers: { 'content-type': 'application/json' },
          data: { detail: 'Unauthorized' },
        },
        config: { url: '/api/test', headers: { Authorization: 'Bearer old-token' } },
      }

      await expect(errorHandler(error)).rejects.toBeDefined()

      expect(awaitSessionRecoveryMock).toHaveBeenCalledTimes(1)
      expect(mockRequest).not.toHaveBeenCalled()
    })

    it('should retry with the latest cookie token without triggering session recovery when the token changed mid-flight', async () => {
      const awaitSessionRecoveryMock = awaitSessionRecovery as Mock
      awaitSessionRecoveryMock.mockClear()
      ;(getToken as Mock).mockReturnValue('new-refreshed-token')

      mockRequest.mockResolvedValue({ data: 'retried-success' })

      const {
        axios: {
          interceptors: {
            response: { use },
          },
        },
      } = createAxiosInstance()

      const [[, errorHandler]] = (use as Mock).mock.calls as any

      const error = {
        response: {
          status: 401,
          headers: { 'content-type': 'application/json' },
          data: { detail: 'Unauthorized' },
        },
        config: {
          url: '/api/test',
          headers: { Authorization: 'Bearer old-token' },
        },
      }

      const result = await errorHandler(error)

      expect(awaitSessionRecoveryMock).not.toHaveBeenCalled()
      expect(mockRequest).toHaveBeenCalledWith(
        expect.objectContaining({
          authRecoveryRetried: true,
          headers: expect.objectContaining({
            Authorization: 'Bearer new-refreshed-token',
          }),
        }),
      )
      expect(result).toEqual({ data: 'retried-success' })
    })

    it('should not retry a second time if authRecoveryRetried is already true', async () => {
      const awaitSessionRecoveryMock = awaitSessionRecovery as Mock
      awaitSessionRecoveryMock.mockClear()

      const {
        axios: {
          interceptors: {
            response: { use },
          },
        },
      } = createAxiosInstance()

      const [[, errorHandler]] = (use as Mock).mock.calls as any

      const error = {
        response: {
          status: 401,
          headers: { 'content-type': 'application/json' },
          data: { detail: 'Unauthorized' },
        },
        config: { url: '/api/test', headers: {}, authRecoveryRetried: true },
      }

      await expect(errorHandler(error)).rejects.toBeDefined()

      expect(awaitSessionRecoveryMock).not.toHaveBeenCalled()
      expect(mockRequest).not.toHaveBeenCalled()
    })

    it('should not call awaitSessionRecovery for non-auth-required paths on 401', async () => {
      const awaitSessionRecoveryMock = awaitSessionRecovery as Mock
      awaitSessionRecoveryMock.mockClear()

      const {
        axios: {
          interceptors: {
            response: { use },
          },
        },
      } = createAxiosInstance({
        servicesWithoutToken: [/\/public/],
      })

      const [[, errorHandler]] = (use as Mock).mock.calls as any

      const error = {
        response: {
          status: 401,
          headers: { 'content-type': 'application/json' },
          data: { detail: 'Unauthorized' },
        },
        config: { url: '/public/endpoint', headers: {} },
      }

      await expect(errorHandler(error)).rejects.toBeDefined()

      expect(awaitSessionRecoveryMock).not.toHaveBeenCalled()
    })
  })

  // TODO: add tests for response interceptor
  // - should decamelize response data by default
  // - should not decamelize response data if `decamelizeResponseData` is false

  describe('API address', () => {
    let originalWindow: any

    const runRequestInterceptor = async (baseUrl: string) => {
      const {
        axios: {
          interceptors: {
            request: { use },
          },
        },
      } = createAxiosInstance({ baseUrl })
      const [[interceptorFn]] = (use as Mock).mock.calls as any
      const request = { baseURL: baseUrl, headers: {} as Record<string, string>, url: '/users' }
      await interceptorFn(request)
      return request
    }

    beforeEach(() => {
      originalWindow = global.window
      vi.stubEnv('INTERNAL_API_ORIGIN', 'http://web:8000')
      ;(incomingHeaders as Mock).mockResolvedValue(new Headers({ host: 'tenant.example.com' }))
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
    ])('keeps an absolute base URL unchanged %s', async (_, setUp) => {
      setUp()

      const request = await runRequestInterceptor('https://api.example.com/v1')

      expect(request.baseURL).toBe('https://api.example.com/v1')
      expect(request.headers['X-Forwarded-Host']).toBeUndefined()
      expect(incomingHeaders).not.toHaveBeenCalled()
    })

    it('uses the Expo address unchanged in a mobile app', async () => {
      // This suite's `window` has no `location`, like React Native's; the app has no NEXT_PUBLIC_*.
      vi.stubEnv('NEXT_PUBLIC_API_BASE_URL', undefined)
      ;(getExpoConstant as Mock).mockReturnValueOnce('http://192.168.3.4:8000/v1')

      createAxiosInstance()
      const request = await runRequestInterceptor('http://192.168.3.4:8000/v1')

      expect(_axios.create).toHaveBeenCalledWith(
        expect.objectContaining({ baseURL: 'http://192.168.3.4:8000/v1' }),
      )
      expect(request.baseURL).toBe('http://192.168.3.4:8000/v1')
      expect(request.headers['X-Forwarded-Host']).toBeUndefined()
      expect(incomingHeaders).not.toHaveBeenCalled()
    })

    it('keeps a relative base URL in the browser', async () => {
      const request = await runRequestInterceptor('/v1')

      expect(request.baseURL).toBe('/v1')
      expect(request.headers['X-Forwarded-Host']).toBeUndefined()
    })

    it('sends a relative base URL through the internal origin on the server, forwarding the host', async () => {
      delete (global as any).window

      const request = await runRequestInterceptor('/v1')

      expect(request.baseURL).toBe('http://web:8000/v1')
      expect(request.headers['X-Forwarded-Host']).toBe('tenant.example.com')
    })
  })
})
