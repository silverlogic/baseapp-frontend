import { assert } from 'vitest'

import { createAllauthStrategy } from '../../modules/auth-strategy/allauth'
import { getActiveAuthModule } from '../../modules/auth-strategy/factory'
import type { AuthError, AuthResult } from '../../modules/auth-strategy/types'
import AllAuthApi from '../../services/allauth'
import AuthApi from '../../services/auth'
import type { AllAuthLoginResponse, AllAuthResponse } from '../../types/allauth'

vi.mock('../../services/allauth')
vi.mock('../../services/auth')

const mockedAllAuthApi = vi.mocked(AllAuthApi)
const mockedAuthApi = vi.mocked(AuthApi)

function buildLoginResponse(overrides: Partial<AllAuthLoginResponse> = {}): AllAuthLoginResponse {
  return {
    status: 200,
    meta: {
      accessToken: 'access-tok',
      refreshToken: 'refresh-tok',
      sessionToken: 'session-tok',
    },
    data: { user: { id: 1, email: 'test@example.com' } },
    ...overrides,
  }
}

function buildAllAuthErrorPayload(
  errors: Array<{ message?: string; code?: string; param?: string }>,
  status = 400,
) {
  return {
    response: {
      data: { status, errors },
    },
    message: errors[0]?.message ?? 'error',
  }
}

describe('AllauthStrategy — contract', () => {
  const strategy = createAllauthStrategy()

  afterEach(() => {
    vi.resetAllMocks()
  })

  describe('identity', () => {
    it('has id "allauth"', () => {
      expect(strategy.id).toBe('allauth')
    })
  })

  describe('login', () => {
    it('maps a success response to AuthResult { kind: "success" } and captures the user', async () => {
      const loginResponse = buildLoginResponse()
      mockedAllAuthApi.login.mockResolvedValue(loginResponse)

      const result: AuthResult = await strategy.login({
        email: 'test@example.com',
        password: 'pass123', // NOSONAR
      })

      expect(result.kind).toBe('success')
      expect(result).toMatchObject({
        kind: 'success',
        // Identity is captured from the response, not decoded from the token.
        user: { id: 1, email: 'test@example.com' },
        session: {
          accessToken: 'access-tok',
          refreshToken: 'refresh-tok',
          sessionToken: 'session-tok',
          user: { id: 1, email: 'test@example.com' },
        },
        rawResponse: loginResponse,
        metadata: expect.objectContaining({
          accessToken: 'access-tok',
          refreshToken: 'refresh-tok',
          sessionToken: 'session-tok',
        }),
      })
    })

    it('captures the user from the response meta, preferring it over data.user', async () => {
      const loginResponse = buildLoginResponse({
        meta: {
          accessToken: 'access-tok',
          refreshToken: 'refresh-tok',
          sessionToken: 'session-tok',
          id: 'public-uuid',
          email: 'meta@example.com',
          isEmailVerified: true,
        },
        data: { user: { id: 1, email: 'data@example.com' } },
      })
      mockedAllAuthApi.login.mockResolvedValue(loginResponse)

      const result = await strategy.login({
        email: 'test@example.com',
        password: 'pass123', // NOSONAR
      })

      expect(result).toMatchObject({
        kind: 'success',
        user: { id: 'public-uuid', email: 'meta@example.com', isEmailVerified: true },
      })
    })

    it('excludes the heavy profile blob from the persisted user', async () => {
      const loginResponse = buildLoginResponse({
        meta: {
          accessToken: 'access-tok',
          refreshToken: 'refresh-tok',
          sessionToken: 'session-tok',
          id: 1,
          email: 'test@example.com',
          profile: { id: 'p1', name: 'n', image: 'https://cdn.example.com/x.png', urlPath: '/u' },
        },
        data: { user: { id: 1, email: 'test@example.com' } },
      })
      mockedAllAuthApi.login.mockResolvedValue(loginResponse)

      const result = await strategy.login({
        email: 'test@example.com',
        password: 'pass123', // NOSONAR
      })

      expect(result.kind).toBe('success')
      // profile is owned by the CurrentProfile cookie, never duplicated on the user
      expect((result as { user?: { profile?: unknown } }).user?.profile).toBeUndefined()
    })

    it('resolves the user from id alone when email is absent', async () => {
      const loginResponse = buildLoginResponse({
        meta: {
          accessToken: 'access-tok',
          refreshToken: 'refresh-tok',
          sessionToken: 'session-tok',
        },
        data: { user: { id: 7 } },
      })
      mockedAllAuthApi.login.mockResolvedValue(loginResponse)

      const result = await strategy.login({
        email: 'test@example.com',
        password: 'pass123', // NOSONAR
      })

      expect(result.kind).toBe('success')
      expect((result as { user?: { id?: unknown } }).user?.id).toBe(7)
    })

    it('does not leak session/control fields from meta into the user', async () => {
      const loginResponse = buildLoginResponse({
        meta: {
          accessToken: 'access-tok',
          refreshToken: 'refresh-tok',
          sessionToken: 'session-tok',
          isAuthenticated: true,
          expiresIn: 300,
          id: 1,
          email: 'test@example.com',
          someFutureControlKey: 'secret', // an unknown key the backend might add later
        },
        data: { user: { id: 1, email: 'test@example.com' } },
      })
      mockedAllAuthApi.login.mockResolvedValue(loginResponse)

      const result = await strategy.login({
        email: 'test@example.com',
        password: 'pass123', // NOSONAR
      })

      const user = (result as { user?: Record<string, unknown> }).user ?? {}
      expect(user).toMatchObject({ id: 1, email: 'test@example.com' })
      for (const leaked of [
        'accessToken',
        'refreshToken',
        'sessionToken',
        'isAuthenticated',
        'expiresIn',
        'someFutureControlKey',
      ]) {
        expect(user[leaked]).toBeUndefined()
      }
    })

    it('maps a redirect response to AuthResult { kind: "redirect_required" }', async () => {
      const loginResponse = buildLoginResponse({
        redirectUrl: '/change-password',
      })
      mockedAllAuthApi.login.mockResolvedValue(loginResponse)

      const result = await strategy.login({
        email: 'test@example.com',
        password: 'pass123', // NOSONAR
      })

      expect(result).toMatchObject({
        kind: 'redirect_required',
        redirectUrl: '/change-password',
      })
    })

    it('maps a pending MFA flow to AuthResult { kind: "mfa_required" }', async () => {
      const loginResponse = buildLoginResponse({
        data: {
          user: { id: 1 },
          flows: [{ id: 'mfa_authenticate', isPending: true }],
        },
      })
      mockedAllAuthApi.login.mockResolvedValue(loginResponse)

      const result = await strategy.login({
        email: 'test@example.com',
        password: 'pass123', // NOSONAR
      })

      expect(result).toMatchObject({
        kind: 'mfa_required',
        ephemeralToken: 'session-tok',
        method: 'mfa_authenticate',
      })
    })

    it('maps allauth field errors to canonical AuthError with fieldErrors', async () => {
      const apiError = buildAllAuthErrorPayload([
        { message: 'Email is required.', param: 'email' },
        { message: 'Password is too short.', param: 'password' }, // NOSONAR
      ])
      mockedAllAuthApi.login.mockRejectedValue(apiError)

      try {
        await strategy.login({ email: '', password: '' })
        assert.fail('Expected an error to be thrown')
      } catch (error_) {
        const authError = error_ as AuthError
        expect(authError.code).toBe('validation_error')
        expect(authError.fieldErrors).toEqual({
          email: ['Email is required.'],
          password: ['Password is too short.'], // NOSONAR
        })
        expect(authError.status).toBe(400)
        expect(authError.cause).toBe(apiError)
      }
    })

    it('maps email_password_mismatch to "invalid_credentials" code', async () => {
      const apiError = buildAllAuthErrorPayload([
        { code: 'email_password_mismatch', message: 'original', param: 'email' },
      ])
      mockedAllAuthApi.login.mockRejectedValue(apiError)

      try {
        await strategy.login({ email: 'test@example.com', password: 'wrong' }) // NOSONAR
        assert.fail('Expected an error to be thrown')
      } catch (error_) {
        const authError = error_ as AuthError
        expect(authError.code).toBe('invalid_credentials')
        expect(authError.fieldErrors?.email).toEqual(['Invalid email or password.'])
      }
    })

    it('maps a plain Error to AuthError with code "unknown_error"', async () => {
      mockedAllAuthApi.login.mockRejectedValue(new Error('Network failure'))

      try {
        await strategy.login({ email: 'a@b.com', password: 'x' })
        assert.fail('Expected an error to be thrown')
      } catch (error_) {
        const authError = error_ as AuthError
        expect(authError.code).toBe('unknown_error')
        expect(authError.message).toBe('Network failure')
      }
    })
  })

  describe('signUp', () => {
    it('maps a success response to AuthResult { kind: "success" }', async () => {
      const signUpResponse: AllAuthResponse = {
        status: 200,
        data: { user: { id: 2 } },
      }
      mockedAllAuthApi.register.mockResolvedValue(signUpResponse as any)

      const result = await strategy.signUp({
        email: 'new@example.com',
        password: 'securePass1', // NOSONAR
      })

      expect(result.kind).toBe('success')
    })

    it('returns the session when sign-up logs the user in', async () => {
      const signUpResponse = {
        status: 200,
        data: { user: { id: 2, email: 'new@example.com' } },
        meta: {
          isAuthenticated: true,
          accessToken: 'access-token',
          refreshToken: 'refresh-token',
          sessionToken: 'session-token',
        },
      }
      mockedAllAuthApi.register.mockResolvedValue(signUpResponse as any)

      const result = await strategy.signUp({
        email: 'new@example.com',
        password: 'securePass1', // NOSONAR
      })

      expect(result.kind).toBe('success')
      expect(result.kind === 'success' && result.session).toMatchObject({
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
        sessionToken: 'session-token',
      })
    })

    it('maps allauth errors to canonical AuthError', async () => {
      const apiError = buildAllAuthErrorPayload([
        { message: 'Email already exists.', param: 'email' },
      ])
      mockedAllAuthApi.register.mockRejectedValue(apiError)

      try {
        await strategy.signUp({ email: 'dup@example.com', password: 'pass' }) // NOSONAR
        assert.fail('Expected an error to be thrown')
      } catch (error_) {
        const authError = error_ as AuthError
        expect(authError.fieldErrors).toEqual({
          email: ['Email already exists.'],
        })
      }
    })
  })

  describe('logout', () => {
    it('delegates to AllAuthApi.logout()', async () => {
      mockedAllAuthApi.logout.mockResolvedValue(undefined)

      await strategy.logout()

      expect(mockedAllAuthApi.logout).toHaveBeenCalledTimes(1)
    })

    it('sends the stored session and access tokens so the server session ends', async () => {
      mockedAllAuthApi.logout.mockResolvedValue(undefined)

      await strategy.logout({ accessToken: 'access-token', sessionToken: 'session-token' })

      expect(mockedAllAuthApi.logout).toHaveBeenCalledWith({
        accessToken: 'access-token',
        sessionToken: 'session-token',
      })
    })

    it('maps logout errors to canonical AuthError', async () => {
      mockedAllAuthApi.logout.mockRejectedValue(new Error('server error'))

      try {
        await strategy.logout()
        assert.fail('Expected an error to be thrown')
      } catch (error_) {
        const authError = error_ as AuthError
        expect(authError.code).toBe('unknown_error')
      }
    })
  })

  describe('recoverPassword', () => {
    it('delegates to AllAuthApi.recoverPassword()', async () => {
      mockedAllAuthApi.recoverPassword.mockResolvedValue(undefined)

      await strategy.recoverPassword({ email: 'test@example.com' })

      expect(mockedAllAuthApi.recoverPassword).toHaveBeenCalledWith({
        email: 'test@example.com',
      })
    })

    it('maps errors to canonical AuthError', async () => {
      const apiError = buildAllAuthErrorPayload([{ message: 'User not found.', param: 'email' }])
      mockedAllAuthApi.recoverPassword.mockRejectedValue(apiError)

      try {
        await strategy.recoverPassword({ email: 'nope@example.com' })
        assert.fail('Expected an error to be thrown')
      } catch (error_) {
        const authError = error_ as AuthError
        expect(authError.fieldErrors).toEqual({
          email: ['User not found.'],
        })
      }
    })
  })

  describe('resetPassword', () => {
    it('maps canonical input { newPassword, token } to allauth { password, key }', async () => {
      mockedAllAuthApi.resetPassword.mockResolvedValue(undefined)

      await strategy.resetPassword({ newPassword: 'newPass123', token: 'reset-key' }) // NOSONAR

      expect(mockedAllAuthApi.resetPassword).toHaveBeenCalledWith({
        password: 'newPass123', // NOSONAR
        key: 'reset-key',
      })
    })

    it('maps errors to canonical AuthError', async () => {
      const apiError = buildAllAuthErrorPayload([{ message: 'Invalid token.', param: 'key' }])
      mockedAllAuthApi.resetPassword.mockRejectedValue(apiError)

      try {
        await strategy.resetPassword({ newPassword: 'x', token: 'bad' })
        assert.fail('Expected an error to be thrown')
      } catch (error_) {
        const authError = error_ as AuthError
        expect(authError.fieldErrors).toEqual({
          key: ['Invalid token.'],
        })
      }
    })
  })

  describe('changePassword', () => {
    const passwords = {
      currentPassword: 'old', // NOSONAR
      newPassword: 'new', // NOSONAR
    }
    // What allauth answers a password change with: no access or refresh token, only a rotated
    // session token.
    const changeResponse = {
      status: 200,
      data: { user: { id: 1 } },
      meta: { isAuthenticated: true, sessionToken: 'rotated-session-tok' },
    }

    it('changes the password through allauth, not the legacy endpoint', async () => {
      mockedAllAuthApi.changePassword.mockResolvedValue(changeResponse)

      await strategy.changePassword(passwords)

      expect(mockedAllAuthApi.changePassword).toHaveBeenCalledWith(passwords)
      expect(mockedAuthApi.changePassword).not.toHaveBeenCalled()
    })

    it('reports the session as ended and ends the rotated session allauth leaves behind', async () => {
      mockedAllAuthApi.changePassword.mockResolvedValue(changeResponse)

      const result = await strategy.changePassword(passwords)

      expect(result).toEqual({ sessionEnded: true })
      expect(mockedAllAuthApi.logout).toHaveBeenCalledWith({ sessionToken: 'rotated-session-tok' })
    })

    it('still succeeds when ending the rotated session rejects, as allauth does on success', async () => {
      mockedAllAuthApi.changePassword.mockResolvedValue(changeResponse)
      mockedAllAuthApi.logout.mockRejectedValue(new Error('401'))

      await expect(strategy.changePassword(passwords)).resolves.toEqual({ sessionEnded: true })
    })

    it('skips ending a session when allauth hands back no session token', async () => {
      mockedAllAuthApi.changePassword.mockResolvedValue({ status: 200 })

      await expect(strategy.changePassword(passwords)).resolves.toEqual({ sessionEnded: true })
      expect(mockedAllAuthApi.logout).not.toHaveBeenCalled()
    })

    it('maps a wrong current password to the form field', async () => {
      mockedAllAuthApi.changePassword.mockRejectedValue(
        buildAllAuthErrorPayload([
          {
            code: 'enter_current_password',
            param: 'current_password',
            message: 'Please type your current password.',
          },
        ]),
      )

      try {
        await strategy.changePassword(passwords)
        assert.fail('Expected an error to be thrown')
      } catch (error_) {
        const authError = error_ as AuthError
        expect(authError.code).toBe('enter_current_password')
        expect(authError.fieldErrors).toEqual({
          currentPassword: ['Please type your current password.'],
        })
      }
      expect(mockedAllAuthApi.logout).not.toHaveBeenCalled()
    })

    it('delegates to AuthApi.changeExpiredPassword when token is provided, leaving the session alone', async () => {
      mockedAuthApi.changeExpiredPassword.mockResolvedValue(undefined as any)

      const result = await strategy.changePassword({ ...passwords, token: 'expired-token' })

      expect(mockedAuthApi.changeExpiredPassword).toHaveBeenCalledWith({
        ...passwords,
        token: 'expired-token',
      })
      expect(result).toEqual({ sessionEnded: false })
      expect(mockedAllAuthApi.changePassword).not.toHaveBeenCalled()
      expect(mockedAllAuthApi.logout).not.toHaveBeenCalled()
    })

    it('maps errors to canonical AuthError', async () => {
      mockedAllAuthApi.changePassword.mockRejectedValue(new Error('server error'))

      try {
        await strategy.changePassword(passwords)
        assert.fail('Expected an error to be thrown')
      } catch (error_) {
        const authError = error_ as AuthError
        expect(authError.code).toBe('unknown_error')
      }
    })
  })
})

describe('AuthStrategyFactory — returns real AllauthStrategy', () => {
  it('factory-resolved strategy has a working login method (not a stub)', async () => {
    const { strategy } = getActiveAuthModule('allauth')

    const loginResponse = buildLoginResponse()
    mockedAllAuthApi.login.mockResolvedValue(loginResponse)

    const result = await strategy.login({
      email: 'test@example.com',
      password: 'pass', // NOSONAR
    })

    expect(result.kind).toBe('success')
  })
})
