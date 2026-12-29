import { ComponentWithProviders, act, renderHook, waitFor } from '@baseapp-frontend/test'

import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

import MfaApi from '../../../../services/mfa'
import type { AuthResult } from '../../../auth-strategy/types'
import { useCurrentProfile } from '../../../profile'
import { withAuthenticationTestProviders } from '../../../tests/utils'
import useLogin from '../index'

const mockLogin = vi.fn()
const mockLoginWith = vi.fn()
const mockWriteSession = vi.fn().mockResolvedValue(undefined)
const mockStrategy: { id: string; login: Mock; loginWith?: Mock } = {
  id: 'allauth',
  login: mockLogin,
}

vi.mock('../../../auth-strategy/factory', async () => ({
  getActiveAuthModule: () => ({ strategy: mockStrategy }),
}))

vi.mock('../../../../services/mfa', () => ({ default: { loginStep2: vi.fn() } }))

vi.mock('../../../../session/client', async () => ({
  getSessionService: () => ({
    write: mockWriteSession,
  }),
}))

const successResult: AuthResult = {
  kind: 'success',
  session: {
    accessToken: 'access',
    refreshToken: 'refresh',
    sessionToken: 'session',
  },
  metadata: {
    accessToken: 'access',
    refreshToken: 'refresh',
    sessionToken: 'session',
  },
}

describe('useLogin', () => {
  const email = 'test@tsl.io'
  const password = '123456789'

  afterEach(() => {
    mockLogin.mockReset()
    mockLoginWith.mockReset()
    mockWriteSession.mockClear()
    mockStrategy.id = 'allauth'
    delete mockStrategy.loginWith
    vi.restoreAllMocks()
  })

  test('should call strategy.login and run onSuccess', async () => {
    mockLogin.mockResolvedValueOnce(successResult)

    let hasOnSuccessRan = false

    const { result } = renderHook(
      () =>
        useLogin({
          loginFormOptions: {
            defaultValues: {
              email,
              password,
            },
          },
          loginOptions: {
            onSuccess: () => {
              hasOnSuccessRan = true
            },
          },
        }),
      {
        wrapper: withAuthenticationTestProviders(ComponentWithProviders),
      },
    )

    await result.current.form.handleSubmit()

    expect(mockLogin).toHaveBeenCalledWith({ email, password })
    expect(hasOnSuccessRan).toBe(true)
    expect(mockWriteSession).toHaveBeenCalledWith({
      accessToken: 'access',
      refreshToken: 'refresh',
      sessionToken: 'session',
    })
  })

  test('should run onError when strategy rejects', async () => {
    mockLogin.mockRejectedValueOnce({
      code: 'invalid_credentials',
      message: 'Invalid credentials',
    })

    let hasOnErrorRan = false

    const { result } = renderHook(
      () =>
        useLogin({
          loginFormOptions: {
            defaultValues: {
              email,
              password,
            },
          },
          loginOptions: {
            onError: () => {
              hasOnErrorRan = true
            },
          },
        }),
      {
        wrapper: withAuthenticationTestProviders(ComponentWithProviders),
      },
    )

    await result.current.form.handleSubmit()

    expect(hasOnErrorRan).toBe(true)
  })

  test('should allow custom defaultValues and validationSchema', async () => {
    mockLogin.mockResolvedValueOnce(successResult)

    const customDefaultValues = {
      email: 'test@tsl.io',
      password: 'fW7q0jwv',
    }
    const customValidationSchema = z.object({
      password: z.string().min(1),
      email: z.string().min(1).email(),
    })

    let hasOnSuccessRan = false

    const { result } = renderHook(
      () =>
        useLogin({
          loginFormOptions: {
            defaultValues: customDefaultValues,
            resolver: zodResolver(customValidationSchema),
          },
          loginOptions: {
            onSuccess: () => {
              hasOnSuccessRan = true
            },
          },
        }),
      {
        wrapper: withAuthenticationTestProviders(ComponentWithProviders),
      },
    )

    await result.current.form.handleSubmit()

    expect(hasOnSuccessRan).toBe(true)
  })

  test('should set mfa state when strategy returns mfa_required', async () => {
    const mfaResult: AuthResult = {
      kind: 'mfa_required',
      ephemeralToken: 'ephemeral-token',
      method: 'totp',
    }
    mockLogin.mockResolvedValueOnce(mfaResult)

    let receivedResult: AuthResult | null = null

    const { result } = renderHook(
      () =>
        useLogin({
          loginFormOptions: {
            defaultValues: { email, password },
          },
          loginOptions: {
            onAuthResult: (res) => {
              receivedResult = res
            },
          },
        }),
      {
        wrapper: withAuthenticationTestProviders(ComponentWithProviders),
      },
    )

    await result.current.form.handleSubmit()

    expect(receivedResult).toMatchObject({ kind: 'mfa_required' })
    expect(mockWriteSession).not.toHaveBeenCalled()
  })

  test('completing the MFA step logs the user in with the user and profile from the access token', async () => {
    const base64Url = (value: object) =>
      btoa(JSON.stringify(value)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_')
    const access = `${base64Url({ alg: 'HS256' })}.${base64Url({
      token_type: 'access',
      exp: Math.floor(Date.now() / 1000) + 300,
      id: 1,
      email,
      profile: { id: 'UHJvZmlsZTox', name: 'Test', image: null, url_path: '/test' },
    })}.signature`
    mockLogin.mockResolvedValueOnce({
      kind: 'mfa_required',
      ephemeralToken: 'ephemeral-token',
      method: 'email',
    } satisfies AuthResult)
    vi.mocked(MfaApi.loginStep2).mockResolvedValueOnce({ access, refresh: 'refresh' })

    const { result } = renderHook(
      () => ({
        login: useLogin({
          loginFormOptions: { defaultValues: { email, password } },
          mfaFormOptions: { defaultValues: { code: '123456' } },
        }),
        profile: useCurrentProfile(),
      }),
      { wrapper: withAuthenticationTestProviders(ComponentWithProviders) },
    )

    // The MFA step reads the ephemeral token from state, so let the login re-render first.
    await act(async () => {
      await result.current.login.form.handleSubmit()
    })
    await act(async () => {
      await result.current.login.mfaForm.handleSubmit()
    })

    expect(MfaApi.loginStep2).toHaveBeenCalledWith({
      token: '123456',
      ephemeralToken: 'ephemeral-token',
    })
    expect(mockWriteSession).toHaveBeenCalledWith(
      expect.objectContaining({
        accessToken: access,
        refreshToken: 'refresh',
        user: expect.objectContaining({ id: 1, email }),
      }),
    )
    await waitFor(() => expect(result.current.profile.currentProfile?.id).toBe('UHJvZmlsZTox'))
  })

  describe("master's contract, for apps built before AllAuth", () => {
    const rawResponse = { access: 'access', refresh: 'refresh' }

    test('onSuccess and mutation.data get the backend response; onAuthResult gets the AuthResult', async () => {
      mockLogin.mockResolvedValueOnce({ ...successResult, rawResponse })
      const onSuccess = vi.fn()
      const onAuthResult = vi.fn()

      const { result } = renderHook(
        () =>
          useLogin({
            loginFormOptions: { defaultValues: { email, password } },
            loginOptions: { onSuccess, onAuthResult },
          }),
        { wrapper: withAuthenticationTestProviders(ComponentWithProviders) },
      )

      await act(async () => {
        await result.current.form.handleSubmit()
      })

      expect(onSuccess).toHaveBeenCalledWith(rawResponse, { email, password }, undefined)
      expect(onAuthResult).toHaveBeenCalledWith(expect.objectContaining({ kind: 'success' }), {
        email,
        password,
      })
      await waitFor(() => expect(result.current.mutation.data).toEqual(rawResponse))
    })

    test('onSuccess gets the AuthResult itself when the strategy kept no response', async () => {
      mockLogin.mockResolvedValueOnce(successResult)
      const onSuccess = vi.fn()

      const { result } = renderHook(
        () =>
          useLogin({
            loginFormOptions: { defaultValues: { email, password } },
            loginOptions: { onSuccess },
          }),
        { wrapper: withAuthenticationTestProviders(ComponentWithProviders) },
      )

      await result.current.form.handleSubmit()

      expect(onSuccess).toHaveBeenCalledWith(successResult, { email, password }, undefined)
    })

    test('a custom ApiClass logs in through it under the jwt strategy', async () => {
      mockStrategy.id = 'jwt'
      mockStrategy.loginWith = mockLoginWith
      mockLoginWith.mockResolvedValueOnce({ ...successResult, rawResponse })
      const ApiClass = { login: vi.fn() }

      const { result } = renderHook(
        () =>
          useLogin({
            loginFormOptions: { defaultValues: { email, password } },
            ApiClass,
          }),
        { wrapper: withAuthenticationTestProviders(ComponentWithProviders) },
      )

      await result.current.form.handleSubmit()

      expect(mockLoginWith).toHaveBeenCalledWith(expect.any(Function), { email, password })
      await mockLoginWith.mock.calls[0]![0]({ email, password })
      expect(ApiClass.login).toHaveBeenCalledWith({ email, password })
      expect(mockLogin).not.toHaveBeenCalled()
      expect(mockWriteSession).toHaveBeenCalled()
    })

    test('a custom ApiClass is ignored, with a warning, under the allauth strategy', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      mockLogin.mockResolvedValueOnce(successResult)
      const ApiClass = { login: vi.fn() }

      const { result } = renderHook(
        () =>
          useLogin({
            loginFormOptions: { defaultValues: { email, password } },
            ApiClass,
          }),
        { wrapper: withAuthenticationTestProviders(ComponentWithProviders) },
      )

      await result.current.form.handleSubmit()

      expect(ApiClass.login).not.toHaveBeenCalled()
      expect(mockLogin).toHaveBeenCalledWith({ email, password })
      expect(warn).toHaveBeenCalledWith(expect.stringContaining('ApiClass'))
    })

    test('custom token key names are accepted, with a warning that they are ignored', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

      renderHook(() => useLogin({ accessKeyName: 'MyAccess' }), {
        wrapper: withAuthenticationTestProviders(ComponentWithProviders),
      })

      expect(warn).toHaveBeenCalledWith(expect.stringContaining('accessKeyName'))
    })
  })
})
