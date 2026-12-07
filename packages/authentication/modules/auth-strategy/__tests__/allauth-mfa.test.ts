import AllAuthMfaApi from '../../../services/allauthMfa'
import { createAllauthStrategy } from '../allauth'
import { BaseAuthStrategy } from '../base/base-auth-strategy'
import type { AuthError } from '../types'

vi.mock('../../../services/allauthMfa')
const mockedApi = vi.mocked(AllAuthMfaApi)

class DummyStrategy extends BaseAuthStrategy {
  readonly id = 'allauth' as const
  login = vi.fn()
  signUp = vi.fn()
  logout = vi.fn()
  recoverPassword = vi.fn()
  resetPassword = vi.fn()
  override changePassword = vi.fn()
  // eslint-disable-next-line class-methods-use-this
  protected toCanonicalAuthError(error: unknown): AuthError {
    return this.toUnknownError(error)
  }
}

describe('AuthStrategy MFA capability', () => {
  afterEach(() => vi.resetAllMocks())

  it('AllauthStrategy reports mfa capability', () => {
    expect(createAllauthStrategy().capabilities.mfa).toBe(true)
  })

  it('BaseAuthStrategy defaults mfa capability to false', () => {
    expect(new DummyStrategy().capabilities.mfa).toBe(false)
    expect(new DummyStrategy().verifyMfa).toBeUndefined()
  })

  it('verifyMfa maps a success response to AuthResult success', async () => {
    mockedApi.authenticate2fa.mockResolvedValue({
      status: 200,
      meta: { accessToken: 'a', refreshToken: 'r', sessionToken: 's' },
      data: { user: { id: 1, email: 'x@y.z' } },
    } as never)
    const result = await createAllauthStrategy().verifyMfa({
      ephemeralToken: 'pending',
      code: '123456',
    })
    expect(mockedApi.authenticate2fa).toHaveBeenCalledWith({
      code: '123456',
      sessionToken: 'pending',
    })
    expect(result.kind).toBe('success')
    if (result.kind === 'success') expect(result.session?.accessToken).toBe('a')
  })

  it('maps a 400 to an AuthError with fieldErrors.code', async () => {
    mockedApi.authenticate2fa.mockRejectedValue(
      new Error(
        JSON.stringify({
          status: 400,
          errors: [{ param: 'code', message: 'Incorrect code.', code: 'incorrect_code' }],
        }),
      ),
    )
    await expect(
      createAllauthStrategy().verifyMfa({ ephemeralToken: 'pending', code: '000000' }),
    ).rejects.toMatchObject({ status: 400, fieldErrors: { code: ['Incorrect code.'] } })
  })

  it('maps an expired pending flow (401) to mfa_session_expired', async () => {
    mockedApi.authenticate2fa.mockRejectedValue(
      new Error(JSON.stringify({ status: 401, data: { flows: [{ id: 'login' }] } })),
    )
    await expect(
      createAllauthStrategy().verifyMfa({ ephemeralToken: 'pending', code: '000000' }),
    ).rejects.toMatchObject({ code: 'mfa_session_expired', status: 401 })
  })
})
