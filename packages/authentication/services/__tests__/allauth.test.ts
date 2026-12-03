import { baseAppFetch } from '@baseapp-frontend/utils/functions/fetch/baseAppFetch'

import { type Mock, vi } from 'vitest'

import AllAuthApi from '../allauth'

vi.mock('@baseapp-frontend/utils/functions/fetch/baseAppFetch', () => ({
  baseAppFetch: vi.fn().mockResolvedValue(undefined),
}))

const baseAppFetchMock = baseAppFetch as Mock

describe('AllAuthApi.logout', () => {
  afterEach(() => {
    vi.clearAllMocks()
  })

  it('identifies the session with the session token and the Bearer access token', async () => {
    await AllAuthApi.logout({ sessionToken: 'session-token', accessToken: 'access-token' })

    expect(baseAppFetchMock).toHaveBeenCalledWith('/_allauth/app/v1/auth/session', {
      method: 'DELETE',
      headers: { 'X-Session-Token': 'session-token', Authorization: 'Bearer access-token' },
    })
  })

  it('sends no auth headers when no tokens are stored', async () => {
    await AllAuthApi.logout()

    expect(baseAppFetchMock).toHaveBeenCalledWith('/_allauth/app/v1/auth/session', {
      method: 'DELETE',
      headers: {},
    })
  })
})

describe('AllAuthApi.changePassword', () => {
  afterEach(() => {
    vi.clearAllMocks()
  })

  it('posts both passwords to the allauth password change endpoint', async () => {
    await AllAuthApi.changePassword({
      currentPassword: 'old', // NOSONAR
      newPassword: 'new', // NOSONAR
    })

    expect(baseAppFetchMock).toHaveBeenCalledWith('/_allauth/app/v1/account/password/change', {
      method: 'POST',
      body: { currentPassword: 'old', newPassword: 'new' }, // NOSONAR
    })
  })
})
