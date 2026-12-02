import { baseAppFetch } from '@baseapp-frontend/utils/functions/fetch/baseAppFetch'

import { type Mock, vi } from 'vitest'

import AllAuthMfaApi, { ReauthRequiredError } from '../allauthMfa'

vi.mock('@baseapp-frontend/utils/functions/fetch/baseAppFetch', () => ({
  baseAppFetch: vi.fn().mockResolvedValue(undefined),
}))

const fetchMock = baseAppFetch as Mock
const B = '/_allauth/app/v1'
const httpError = (body: unknown) => new Error(JSON.stringify(body))

describe('AllAuthMfaApi', () => {
  afterEach(() => {
    vi.resetAllMocks()
    fetchMock.mockResolvedValue(undefined)
  })

  it('getTotpSetup maps 404 with meta.secret to active:false', async () => {
    fetchMock.mockRejectedValueOnce(
      httpError({ status: 404, meta: { secret: 'ABC', totp_url: 'otpauth://totp/x?secret=ABC' } }),
    )
    await expect(AllAuthMfaApi.getTotpSetup()).resolves.toEqual({
      active: false,
      secret: 'ABC',
      totpUrl: 'otpauth://totp/x?secret=ABC',
    })
    expect(fetchMock).toHaveBeenCalledWith(`${B}/account/authenticators/totp`, { method: 'GET' })
  })

  it('getTotpSetup returns active:true on 200', async () => {
    fetchMock.mockResolvedValueOnce({ status: 200 })
    await expect(AllAuthMfaApi.getTotpSetup()).resolves.toEqual({ active: true })
  })

  it('getTotpSetup rethrows other errors', async () => {
    fetchMock.mockRejectedValueOnce(httpError({ status: 500 }))
    await expect(AllAuthMfaApi.getTotpSetup()).rejects.toThrow()
  })

  it('activateTotp POSTs the code', async () => {
    await AllAuthMfaApi.activateTotp('123456')
    expect(fetchMock).toHaveBeenCalledWith(`${B}/account/authenticators/totp`, {
      method: 'POST',
      body: { code: '123456' },
    })
  })

  it('deactivateTotp DELETEs', async () => {
    await AllAuthMfaApi.deactivateTotp()
    expect(fetchMock).toHaveBeenCalledWith(`${B}/account/authenticators/totp`, {
      method: 'DELETE',
    })
  })

  it('getRecoveryCodes and regenerateRecoveryCodes map data', async () => {
    fetchMock.mockResolvedValueOnce({ data: { unusedCodes: ['a'], totalCodeCount: 8 } })
    await expect(AllAuthMfaApi.getRecoveryCodes()).resolves.toEqual({
      unusedCodes: ['a'],
      totalCodeCount: 8,
    })
    expect(fetchMock).toHaveBeenLastCalledWith(`${B}/account/authenticators/recovery-codes`, {
      method: 'GET',
    })
    fetchMock.mockResolvedValueOnce({ data: { unusedCodes: ['b'], totalCodeCount: 8 } })
    await expect(AllAuthMfaApi.regenerateRecoveryCodes()).resolves.toEqual({ unusedCodes: ['b'] })
    expect(fetchMock).toHaveBeenLastCalledWith(`${B}/account/authenticators/recovery-codes`, {
      method: 'POST',
    })
  })

  it('reauthenticate POSTs the password', async () => {
    await AllAuthMfaApi.reauthenticate('pw')
    expect(fetchMock).toHaveBeenCalledWith(`${B}/auth/reauthenticate`, {
      method: 'POST',
      body: { password: 'pw' },
    })
  })

  it('authenticate2fa sends X-Session-Token', async () => {
    await AllAuthMfaApi.authenticate2fa({ code: '123456', sessionToken: 'tok' })
    expect(fetchMock).toHaveBeenCalledWith(`${B}/auth/2fa/authenticate`, {
      method: 'POST',
      body: { code: '123456' },
      headers: { 'X-Session-Token': 'tok' },
      servicesWithoutToken: [/.*/],
    })
  })

  it('throws ReauthRequiredError on 401 with a reauthenticate flow', async () => {
    fetchMock.mockRejectedValueOnce(
      httpError({ status: 401, data: { flows: [{ id: 'reauthenticate' }] } }),
    )
    await expect(AllAuthMfaApi.activateTotp('123456')).rejects.toBeInstanceOf(ReauthRequiredError)
  })

  it('does not treat an expired-token 401 (login/signup flows) as reauth', async () => {
    fetchMock.mockRejectedValueOnce(
      httpError({ status: 401, data: { flows: [{ id: 'login' }, { id: 'signup' }] } }),
    )
    const result = AllAuthMfaApi.deactivateTotp()
    await expect(result).rejects.not.toBeInstanceOf(ReauthRequiredError)
  })

  it('passes a wrong-code 400 through unchanged', async () => {
    fetchMock.mockRejectedValueOnce(httpError({ status: 400, errors: [{ param: 'code' }] }))
    await expect(AllAuthMfaApi.activateTotp('000000')).rejects.not.toBeInstanceOf(
      ReauthRequiredError,
    )
  })
})
