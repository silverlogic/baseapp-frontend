import { ComponentWithProviders, renderHook, waitFor } from '@baseapp-frontend/test'

import type { AuthResult } from '../../auth-strategy/types'
import { withAuthenticationTestProviders } from '../../tests/utils'
import { useVerifyMfa } from '../index'

const mockVerifyMfa = vi.fn()
const mockWriteSession = vi.fn().mockResolvedValue(undefined)

vi.mock('../../auth-strategy/factory', () => ({
  getActiveAuthModule: () => ({ strategy: { verifyMfa: mockVerifyMfa } }),
}))
vi.mock('../../../session/client', () => ({
  getSessionService: () => ({ write: mockWriteSession }),
}))

const success: AuthResult = {
  kind: 'success',
  session: { accessToken: 'a', refreshToken: 'r', sessionToken: 's' },
}

describe('useVerifyMfa', () => {
  afterEach(() => {
    mockVerifyMfa.mockReset()
    mockWriteSession.mockClear()
  })

  it('calls strategy.verifyMfa and persists the session', async () => {
    mockVerifyMfa.mockResolvedValueOnce(success)
    const { result } = renderHook(() => useVerifyMfa(), {
      wrapper: withAuthenticationTestProviders(ComponentWithProviders),
    })
    result.current.mutate({ ephemeralToken: 'pending', code: '123456' })
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(mockVerifyMfa).toHaveBeenCalledWith({ ephemeralToken: 'pending', code: '123456' })
    expect(mockWriteSession).toHaveBeenCalledWith(success.kind === 'success' && success.session)
  })

  it('does not persist a session on error', async () => {
    mockVerifyMfa.mockRejectedValueOnce(Object.assign(new Error('x'), { code: 'c', message: 'x' }))
    const { result } = renderHook(() => useVerifyMfa(), {
      wrapper: withAuthenticationTestProviders(ComponentWithProviders),
    })
    result.current.mutate({ ephemeralToken: 'pending', code: '000000' })
    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(mockWriteSession).not.toHaveBeenCalled()
  })
})
