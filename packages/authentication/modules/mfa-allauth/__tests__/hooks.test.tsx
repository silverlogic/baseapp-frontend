import { ComponentWithProviders, renderHook, waitFor } from '@baseapp-frontend/test'

import AllAuthMfaApi, { ReauthRequiredError } from '../../../services/allauthMfa'
import { withAuthenticationTestProviders } from '../../tests/utils'
import {
  useActivateTotp,
  useDeactivateTotp,
  useReauthenticate,
  useRecoveryCodes,
  useRegenerateRecoveryCodes,
  useTotpSetup,
} from '../index'
import { retryUnlessReauth } from '../retryUnlessReauth'

vi.mock('../../../services/allauthMfa')
const api = vi.mocked(AllAuthMfaApi)
const wrapper = withAuthenticationTestProviders(ComponentWithProviders)

describe('mfa-allauth hooks', () => {
  afterEach(() => vi.resetAllMocks())

  it('does not retry ReauthRequiredError on the queries', async () => {
    api.getTotpSetup.mockRejectedValue(new ReauthRequiredError())
    api.getRecoveryCodes.mockRejectedValue(new ReauthRequiredError())
    const setup = renderHook(() => useTotpSetup(), { wrapper })
    const codes = renderHook(() => useRecoveryCodes(), { wrapper })
    await waitFor(() => expect(setup.result.current.isError).toBe(true))
    await waitFor(() => expect(codes.result.current.isError).toBe(true))
    expect(api.getTotpSetup).toHaveBeenCalledTimes(1)
    expect(api.getRecoveryCodes).toHaveBeenCalledTimes(1)
  })

  it('retryUnlessReauth keeps default retries for other errors', () => {
    expect(retryUnlessReauth(0, new Error('boom'))).toBe(true)
    expect(retryUnlessReauth(3, new Error('boom'))).toBe(false)
    expect(retryUnlessReauth(0, new ReauthRequiredError())).toBe(false)
  })

  it('useTotpSetup queries the setup', async () => {
    api.getTotpSetup.mockResolvedValue({ active: false, secret: 's', totpUrl: 'u' })
    const { result } = renderHook(() => useTotpSetup(), { wrapper })
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.data).toEqual({ active: false, secret: 's', totpUrl: 'u' })
  })

  it('useTotpSetup does not refetch on window focus (secret changes on every GET)', async () => {
    api.getTotpSetup.mockResolvedValue({ active: false, secret: 's', totpUrl: 'u' })
    const { result } = renderHook(() => useTotpSetup(), { wrapper })
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    window.dispatchEvent(new Event('focus'))
    document.dispatchEvent(new Event('visibilitychange'))
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(api.getTotpSetup).toHaveBeenCalledTimes(1)
  })

  it('useRecoveryCodes queries codes', async () => {
    api.getRecoveryCodes.mockResolvedValue({ unusedCodes: ['a'], totalCodeCount: 1 })
    const { result } = renderHook(() => useRecoveryCodes(), { wrapper })
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
  })

  it('useActivateTotp calls the api with the code', async () => {
    api.activateTotp.mockResolvedValue(undefined)
    const { result } = renderHook(() => useActivateTotp(), { wrapper })
    result.current.mutate({ code: '123456' })
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(api.activateTotp).toHaveBeenCalledWith('123456')
  })

  it('useDeactivateTotp calls the api', async () => {
    api.deactivateTotp.mockResolvedValue(undefined)
    const { result } = renderHook(() => useDeactivateTotp(), { wrapper })
    result.current.mutate()
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
  })

  it('useRegenerateRecoveryCodes calls the api', async () => {
    api.regenerateRecoveryCodes.mockResolvedValue({ unusedCodes: ['x'] })
    const { result } = renderHook(() => useRegenerateRecoveryCodes(), { wrapper })
    result.current.mutate()
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
  })

  it('useReauthenticate calls the api with the password', async () => {
    api.reauthenticate.mockResolvedValue(undefined)
    const { result } = renderHook(() => useReauthenticate(), { wrapper })
    result.current.mutate({ password: 'pw' })
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(api.reauthenticate).toHaveBeenCalledWith('pw')
  })
})
