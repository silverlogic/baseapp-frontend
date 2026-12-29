import {
  ACCESS_KEY_NAME,
  REFRESH_KEY_NAME,
  SESSION_TOKEN_KEY_NAME,
} from '@baseapp-frontend/utils/constants/jwt'
import { baseAppFetch } from '@baseapp-frontend/utils/functions/fetch/baseAppFetch'
import { setTokenAsync } from '@baseapp-frontend/utils/functions/token/setTokenAsync'

import type { ChangePasswordRequest } from '../../../types/auth'
import { createAllauthStrategy } from '../allauth'
import type { AuthError } from '../types'

vi.mock('@baseapp-frontend/utils/functions/fetch/baseAppFetch', () => ({ baseAppFetch: vi.fn() }))
vi.mock('@baseapp-frontend/utils/functions/token/setTokenAsync', () => ({
  setTokenAsync: vi.fn(),
}))
vi.mock('@baseapp-frontend/utils/functions/token/removeTokenAsync', () => ({
  removeTokenAsync: vi.fn(),
}))
vi.mock('@baseapp-frontend/utils/functions/token/getToken', () => ({ getToken: vi.fn() }))

const mockedFetch = vi.mocked(baseAppFetch)
const mockedSetToken = vi.mocked(setTokenAsync)

const input = { currentPassword: 'old-pass', newPassword: 'new-pass' } // NOSONAR

const rejectWith = (body: unknown) => new Error(JSON.stringify(body))

const catchAuthError = async (promise: Promise<unknown>) => {
  try {
    await promise
  } catch (error) {
    return error as AuthError
  }
  throw new Error('Expected an error to be thrown')
}

describe('changePassword', () => {
  afterEach(() => vi.resetAllMocks())

  it('allauth changePassword posts to allauth endpoint', async () => {
    mockedFetch.mockResolvedValue({ status: 200, meta: {} } as never)
    await createAllauthStrategy().changePassword(input)
    expect(mockedFetch).toHaveBeenCalledTimes(1)
    expect(mockedFetch).toHaveBeenCalledWith('/_allauth/app/v1/account/password/change', {
      method: 'POST',
      body: { currentPassword: 'old-pass', newPassword: 'new-pass' }, // NOSONAR
    })
  })

  it('allauth changePassword with token uses change-expired-password', async () => {
    mockedFetch.mockResolvedValue(undefined as never)
    const request: ChangePasswordRequest = { ...input, token: 'expired-tok' }
    await createAllauthStrategy().changePassword(request)
    expect(mockedFetch).toHaveBeenCalledWith('/change-expired-password', {
      method: 'POST',
      body: { currentPassword: 'old-pass', newPassword: 'new-pass', token: 'expired-tok' }, // NOSONAR
    })
  })

  it('allauth changePassword stores the fresh token pair and keeps the session', async () => {
    mockedFetch.mockResolvedValue({
      status: 200,
      meta: { accessToken: 'new-access', refreshToken: 'new-refresh', sessionToken: 'new-session' },
    } as never)
    const result = await createAllauthStrategy().changePassword(input)
    expect(result).toEqual({ sessionEnded: false })
    expect(mockedSetToken).toHaveBeenCalledWith(ACCESS_KEY_NAME, 'new-access', expect.anything())
    expect(mockedSetToken).toHaveBeenCalledWith(REFRESH_KEY_NAME, 'new-refresh', expect.anything())
    expect(mockedSetToken).toHaveBeenCalledWith(
      SESSION_TOKEN_KEY_NAME,
      'new-session',
      expect.anything(),
    )
    expect(mockedFetch).toHaveBeenCalledTimes(1)
  })

  it('allauth changePassword without a fresh pair stores nothing and ends the session', async () => {
    mockedFetch.mockResolvedValue({ status: 200, meta: { sessionToken: 'only-session' } } as never)
    const result = await createAllauthStrategy().changePassword(input)
    expect(result).toEqual({ sessionEnded: true })
    expect(mockedSetToken).not.toHaveBeenCalled()
    expect(mockedFetch).toHaveBeenCalledTimes(2) // the change, then the logout of the rotated session
  })

  it('allauth changePassword with token maps DRF detail errors from the legacy endpoint', async () => {
    mockedFetch.mockRejectedValue(rejectWith({ detail: 'Not allowed' }))
    const error = await catchAuthError(
      createAllauthStrategy().changePassword({ ...input, token: 'expired-tok' }),
    )
    expect(error.message).toBe('Not allowed')
    expect(error.fieldErrors).toEqual({})
  })

  it('maps allauth wrong current password', async () => {
    mockedFetch.mockRejectedValue(
      rejectWith({
        status: 400,
        errors: [
          {
            param: 'current_password',
            code: 'enter_current_password',
            message: 'Please type your current password.',
          },
        ],
      }),
    )
    const error = await catchAuthError(createAllauthStrategy().changePassword(input))
    expect(error.fieldErrors?.currentPassword?.[0]).toBe('Please type your current password.')
  })

  it('maps DRF field dict', async () => {
    mockedFetch.mockRejectedValueOnce(
      rejectWith({ current_password: ['That is not your current password.'] }),
    )
    const first = await catchAuthError(createAllauthStrategy().changePassword(input))
    expect(first.fieldErrors?.currentPassword).toEqual(['That is not your current password.'])

    mockedFetch.mockRejectedValueOnce(rejectWith({ new_password: ['Too weak'] }))
    const second = await catchAuthError(createAllauthStrategy().changePassword(input))
    expect(second.fieldErrors?.newPassword).toEqual(['Too weak'])
  })

  it('non-JSON / 500 -> unknown_error with message', async () => {
    mockedFetch.mockRejectedValue(new Error('Internal Server Error'))
    const error = await catchAuthError(createAllauthStrategy().changePassword(input))
    expect(error.code).toBe('unknown_error')
    expect(error.message).toBe('Internal Server Error')
  })
})
