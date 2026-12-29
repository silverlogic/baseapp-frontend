import { createJwtStrategy } from '../../modules/auth-strategy/jwt'
import type { AuthError } from '../../modules/auth-strategy/types'
import AuthApi from '../../services/auth'

vi.mock('../../services/auth')

const mockedAuthApi = vi.mocked(AuthApi)

const base64Url = (value: object) =>
  btoa(JSON.stringify(value)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_')

// SimpleJWT puts the user, profile included, in the access token's claims (snake_case).
const accessToken = base64Url({ alg: 'HS256', typ: 'JWT' }).concat(
  '.',
  base64Url({
    token_type: 'access',
    exp: Math.floor(Date.now() / 1000) + 300,
    iat: Math.floor(Date.now() / 1000),
    jti: 'jti-1',
    user_id: 1,
    id: 1,
    email: 'test@example.com',
    profile: { id: 'UHJvZmlsZTox', name: 'Test', image: null, url_path: '/test' },
  }),
  '.signature',
)

const expectedUser = {
  userId: 1,
  id: 1,
  email: 'test@example.com',
  profile: { id: 'UHJvZmlsZTox', name: 'Test', image: null, urlPath: '/test' },
}

const drfError = (body: object) => new Error(JSON.stringify(body))

async function catchAuthError(promise: Promise<unknown>): Promise<AuthError> {
  try {
    await promise
  } catch (error) {
    return error as AuthError
  }
  throw new Error('expected the call to throw')
}

describe('JwtStrategy — contract', () => {
  const strategy = createJwtStrategy()

  afterEach(() => {
    vi.resetAllMocks()
  })

  it('has id "jwt"', () => {
    expect(strategy.id).toBe('jwt')
  })

  describe('login', () => {
    it('maps a token pair to a session whose user and profile come from the access token', async () => {
      mockedAuthApi.login.mockResolvedValue({ access: accessToken, refresh: 'refresh-tok' })

      const result = await strategy.login({ email: 'test@example.com', password: 'pw' })

      expect(mockedAuthApi.login).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'pw',
      })
      expect(result).toMatchObject({
        kind: 'success',
        user: expectedUser,
        session: {
          accessToken,
          refreshToken: 'refresh-tok',
          sessionToken: null,
          user: expectedUser,
        },
        profile: expectedUser.profile,
      })
    })

    it('maps a trench MFA answer to mfa_required', async () => {
      mockedAuthApi.login.mockResolvedValue({ ephemeralToken: 'eph', method: 'email' } as never)

      await expect(strategy.login({ email: 'a@b.c', password: 'pw' })).resolves.toMatchObject({
        kind: 'mfa_required',
        ephemeralToken: 'eph',
        method: 'email',
      })
    })

    it('maps an expired-password answer to redirect_required', async () => {
      mockedAuthApi.login.mockResolvedValue({
        redirectUrl: '/change-expired-password?token=t',
      } as never)

      await expect(strategy.login({ email: 'a@b.c', password: 'pw' })).resolves.toMatchObject({
        kind: 'redirect_required',
        redirectUrl: '/change-expired-password?token=t',
      })
    })

    it('maps a DRF detail to invalid_credentials and keeps the body for the form', async () => {
      const body = { detail: 'No active account found with the given credentials' }
      mockedAuthApi.login.mockRejectedValue(drfError(body))

      const error = await catchAuthError(strategy.login({ email: 'a@b.c', password: 'pw' }))

      expect(error).toMatchObject({
        code: 'invalid_credentials',
        message: body.detail,
        fieldErrors: body,
      })
    })

    it('maps DRF field errors to validation_error', async () => {
      const body = { email: ['Enter a valid email address.'] }
      mockedAuthApi.login.mockRejectedValue(drfError(body))

      const error = await catchAuthError(strategy.login({ email: 'x', password: 'pw' }))

      expect(error).toMatchObject({
        code: 'validation_error',
        message: 'Enter a valid email address.',
        fieldErrors: body,
      })
    })

    it('maps anything else to unknown_error', async () => {
      mockedAuthApi.login.mockRejectedValue(new Error('Network down'))

      const error = await catchAuthError(strategy.login({ email: 'a@b.c', password: 'pw' }))

      expect(error).toMatchObject({ code: 'unknown_error', message: 'Network down' })
    })
  })

  describe('loginWith', () => {
    it("logs in through the given API call, as useLogin's custom ApiClass did on master", async () => {
      const apiLogin = vi.fn().mockResolvedValue({ access: accessToken, refresh: 'refresh-tok' })

      const result = await strategy.loginWith(apiLogin, { email: 'a@b.c', password: 'pw' })

      expect(apiLogin).toHaveBeenCalledWith({ email: 'a@b.c', password: 'pw' })
      expect(mockedAuthApi.login).not.toHaveBeenCalled()
      expect(result.kind).toBe('success')
    })

    it('maps its errors like a login', async () => {
      const body = { detail: 'No active account found with the given credentials' }
      const apiLogin = vi.fn().mockRejectedValue(drfError(body))

      await expect(
        strategy.loginWith(apiLogin, { email: 'a', password: 'b' }),
      ).rejects.toMatchObject({ code: 'invalid_credentials', fieldErrors: body })
    })
  })

  describe('signUp', () => {
    const input = { email: 'a@b.c', password: 'pw', firstName: 'A', lastName: 'B' }

    it('registers, then logs in with the same credentials, as master did', async () => {
      mockedAuthApi.register.mockResolvedValue(undefined)
      mockedAuthApi.login.mockResolvedValue({ access: accessToken, refresh: 'refresh-tok' })

      const result = await strategy.signUp(input as never)

      expect(mockedAuthApi.register).toHaveBeenCalledWith(input)
      expect(mockedAuthApi.login).toHaveBeenCalledWith({ email: 'a@b.c', password: 'pw' })
      expect(result.kind).toBe('success')
      if (result.kind !== 'success') return
      expect(result.session?.accessToken).toBe(accessToken)
      expect(result.session?.refreshToken).toBe('refresh-tok')
    })

    it('returns the login step when the new account needs MFA', async () => {
      mockedAuthApi.register.mockResolvedValue(undefined)
      mockedAuthApi.login.mockResolvedValue({ ephemeralToken: 'eph', method: 'email' } as never)

      const result = await strategy.signUp(input as never)

      expect(result.kind).toBe('mfa_required')
    })

    it('still succeeds, with no session, when the login after it fails', async () => {
      mockedAuthApi.register.mockResolvedValue(undefined)
      mockedAuthApi.login.mockRejectedValue(new Error('Network down'))

      const result = await strategy.signUp(input as never)

      expect(result.kind).toBe('success')
      expect(result).not.toHaveProperty('session')
    })

    it('rejects with the DRF body when registration fails', async () => {
      const body = { email: ['A user with that email already exists.'] }
      mockedAuthApi.register.mockRejectedValue(drfError(body))

      await expect(strategy.signUp(input as never)).rejects.toMatchObject({
        fieldErrors: body,
      })
      expect(mockedAuthApi.login).not.toHaveBeenCalled()
    })
  })

  it('logout ends nothing on the server', async () => {
    await expect(strategy.logout({ accessToken, sessionToken: null })).resolves.toBeUndefined()

    Object.values(mockedAuthApi).forEach((method) => {
      if (typeof method === 'function' && 'mock' in method) expect(method).not.toHaveBeenCalled()
    })
  })

  it('recoverPassword and resetPassword pass their input to the BaseApp endpoints', async () => {
    await strategy.recoverPassword({ email: 'a@b.c' })
    await strategy.resetPassword({
      newPassword: 'new-pw',
      confirmNewPassword: 'new-pw',
      token: 't',
    } as never)

    expect(mockedAuthApi.recoverPassword).toHaveBeenCalledWith({ email: 'a@b.c' })
    expect(mockedAuthApi.resetPassword).toHaveBeenCalledWith(
      expect.objectContaining({ newPassword: 'new-pw', token: 't' }),
    )
  })

  describe('changePassword', () => {
    it('changes the password and keeps the session, as master did', async () => {
      const result = await strategy.changePassword({
        currentPassword: 'old',
        newPassword: 'new',
      } as never)

      expect(mockedAuthApi.changePassword).toHaveBeenCalledWith(
        expect.objectContaining({ currentPassword: 'old', newPassword: 'new' }),
      )
      expect(result).toEqual({ sessionEnded: false })
    })

    it('changes an expired password with its emailed token', async () => {
      const result = await strategy.changePassword({
        currentPassword: 'old',
        newPassword: 'new',
        token: 't',
      } as never)

      expect(mockedAuthApi.changeExpiredPassword).toHaveBeenCalledWith({
        currentPassword: 'old',
        newPassword: 'new',
        token: 't',
      })
      expect(mockedAuthApi.changePassword).not.toHaveBeenCalled()
      expect(result).toEqual({ sessionEnded: false })
    })

    it('puts the backend field errors on the camelCase form fields', async () => {
      mockedAuthApi.changePassword.mockRejectedValueOnce(
        drfError({
          current_password: ['That is not your current password.'],
          new_password: ['This password is too short.'],
        }),
      )

      const error = (await strategy
        .changePassword({ currentPassword: 'old', newPassword: 'new' } as never)
        .catch((caught: unknown) => caught)) as AuthError

      expect(error.code).toBe('validation_error')
      expect(error.fieldErrors).toEqual({
        currentPassword: ['That is not your current password.'],
        newPassword: ['This password is too short.'],
      })
    })
  })

  it('preAuthenticate exchanges the token through the BaseApp endpoint', async () => {
    mockedAuthApi.preAuthenticate.mockResolvedValue({ access: 'a', refresh: 'r' })

    await expect(strategy.preAuthenticate?.('tok', { headers: {} } as never)).resolves.toEqual({
      access: 'a',
      refresh: 'r',
    })
    expect(mockedAuthApi.preAuthenticate).toHaveBeenCalledWith('tok', { headers: {} })
  })
})
