import { baseAppFetch } from '@baseapp-frontend/utils/functions/fetch/baseAppFetch'

import AllAuthApi from '../../../services/allauth'
import { createAllauthStrategy } from '../allauth'

vi.mock('@baseapp-frontend/utils/functions/fetch/baseAppFetch', () => ({ baseAppFetch: vi.fn() }))
const mockedFetch = vi.mocked(baseAppFetch)

// Real allauth 401 body (snake_case, as thrown by baseAppFetch via JSON.stringify).
const pendingMfaBody = {
  status: 401,
  data: {
    flows: [
      { id: 'login' },
      { id: 'mfa_authenticate', is_pending: true, types: ['totp', 'recovery_codes'] },
    ],
  },
  meta: { is_authenticated: false, session_token: 'pending-token' },
}

describe('AllauthStrategy login with a pending MFA flow', () => {
  afterEach(() => vi.resetAllMocks())

  it('maps the 401 pending mfa body of login to mfa_required', async () => {
    mockedFetch.mockRejectedValue(new Error(JSON.stringify(pendingMfaBody)))
    const result = await createAllauthStrategy().login({ email: 'a@b.c', password: 'x' })
    expect(result).toMatchObject({
      kind: 'mfa_required',
      ephemeralToken: 'pending-token',
      method: 'mfa_authenticate',
    })
  })

  it('maps the 401 pending mfa body of the google provider login to a response mapLoginResponse accepts', async () => {
    mockedFetch.mockRejectedValue(new Error(JSON.stringify(pendingMfaBody)))
    const response = await AllAuthApi.googleLogin({ id_token: 't' })
    expect(response.meta.sessionToken).toBe('pending-token')
    expect(response.data?.flows?.find((f) => f.isPending)?.id).toBe('mfa_authenticate')
  })

  it('does not run session recovery for the google provider login', async () => {
    mockedFetch.mockResolvedValue({} as never)
    await AllAuthApi.googleLogin({ id_token: 't' })
    expect(mockedFetch.mock.calls[0][1]).toMatchObject({ servicesWithoutToken: [/.*/] })
  })

  it('keeps bad credentials as a field error', async () => {
    mockedFetch.mockRejectedValue(
      new Error(
        JSON.stringify({
          status: 400,
          errors: [{ message: 'Wrong.', code: 'email_password_mismatch', param: 'password' }],
        }),
      ),
    )
    await expect(
      createAllauthStrategy().login({ email: 'a@b.c', password: 'x' }),
    ).rejects.toMatchObject({ fieldErrors: expect.anything() })
  })

  it('keeps a non-mfa 401 as an error', async () => {
    mockedFetch.mockRejectedValue(
      new Error(JSON.stringify({ status: 401, data: { flows: [{ id: 'login' }] } })),
    )
    await expect(
      createAllauthStrategy().login({ email: 'a@b.c', password: 'x' }),
    ).rejects.toBeTruthy()
  })
})
