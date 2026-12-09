import { ComponentWithProviders, renderHook } from '@baseapp-frontend/test'

import { MFA_API_KEY } from '../../../../services/mfa'
import { USER_API_KEY } from '../../../../services/user'
import { withAuthenticationTestProviders } from '../../../tests/utils'
import { SESSION_QUERY_KEY } from '../../../user/useSession'
import useLogout from '../index'

const mockStrategyLogout = vi.fn().mockResolvedValue(undefined)
const mockClear = vi.fn().mockResolvedValue(undefined)
const STORED_SESSION = {
  accessToken: 'access-token',
  refreshToken: 'refresh-token',
  sessionToken: 'session-token',
  user: null,
}
const mockRead = vi.fn().mockReturnValue(STORED_SESSION)
const mockResetQueries = vi.fn()
vi.mock('@tanstack/react-query', async () => ({
  ...(await vi.importActual('@tanstack/react-query')),
  useQueryClient: () => ({
    resetQueries: mockResetQueries,
  }),
}))
vi.mock('../../../../session/client', async () => ({
  getSessionService: () => ({
    read: mockRead,
    clear: mockClear,
  }),
}))
vi.mock('../../../auth-strategy/factory', async () => ({
  getActiveAuthModule: () => ({
    strategy: { logout: mockStrategyLogout },
  }),
}))

describe('useLogout hook', () => {
  afterEach(() => {
    vi.clearAllMocks()
  })

  test('should call strategy logout and clear session', async () => {
    const { result } = renderHook(() => useLogout(), { wrapper: ComponentWithProviders })

    await result.current.logout()

    expect(mockStrategyLogout).toHaveBeenCalled()
    expect(mockClear).toHaveBeenCalledWith('logout')
    expect(mockResetQueries).toHaveBeenCalledWith({ queryKey: USER_API_KEY.getUser() })
    expect(mockResetQueries).toHaveBeenCalledWith({ queryKey: MFA_API_KEY.default })
  })

  test('should clear session even if strategy logout fails', async () => {
    mockStrategyLogout.mockRejectedValueOnce(new Error('network failure'))
    const { result } = renderHook(() => useLogout(), { wrapper: ComponentWithProviders })

    await result.current.logout()

    expect(mockStrategyLogout).toHaveBeenCalled()
    expect(mockClear).toHaveBeenCalledWith('logout')
  })

  test('should call the onLogout callback if provided', async () => {
    const mockOnLogout = vi.fn()
    const { result } = renderHook(() => useLogout({ onLogout: mockOnLogout }), {
      wrapper: withAuthenticationTestProviders(ComponentWithProviders),
    })

    await result.current.logout()

    expect(mockOnLogout).toHaveBeenCalled()
  })

  test('should clear session with logout reason when emitLogoutEvent is true', async () => {
    const { result } = renderHook(() => useLogout({ emitLogoutEvent: true }), {
      wrapper: withAuthenticationTestProviders(ComponentWithProviders),
    })

    await result.current.logout()

    expect(mockClear).toHaveBeenCalledWith('logout')
  })

  test('should clear session without an event reason when emitLogoutEvent is set to false', async () => {
    const { result } = renderHook(() => useLogout({ emitLogoutEvent: false }), {
      wrapper: withAuthenticationTestProviders(ComponentWithProviders),
    })

    await result.current.logout()

    expect(mockClear).toHaveBeenCalledWith(undefined)
  })

  test('drops the cached session state even when no logout event is emitted', async () => {
    // Without the event nothing else tells `useSession` the session is gone, so a guard reading
    // the cache would keep treating the visitor as logged in.
    const { result } = renderHook(() => useLogout({ emitLogoutEvent: false }), {
      wrapper: withAuthenticationTestProviders(ComponentWithProviders),
    })

    await result.current.logout()

    expect(mockResetQueries).toHaveBeenCalledWith({ queryKey: SESSION_QUERY_KEY })
  })

  test('endLocalSession drops the stored session and cached user without calling the server', async () => {
    const { result } = renderHook(() => useLogout(), { wrapper: ComponentWithProviders })

    await result.current.endLocalSession('password_changed')

    expect(mockStrategyLogout).not.toHaveBeenCalled()
    expect(mockClear).toHaveBeenCalledWith('password_changed')
    expect(mockResetQueries).toHaveBeenCalledWith({ queryKey: SESSION_QUERY_KEY })
    expect(mockResetQueries).toHaveBeenCalledWith({ queryKey: USER_API_KEY.getUser() })
    expect(mockResetQueries).toHaveBeenCalledWith({ queryKey: MFA_API_KEY.default })
  })

  test('ends the server session with the stored tokens, read before they are cleared', async () => {
    const { result } = renderHook(() => useLogout(), { wrapper: ComponentWithProviders })

    await result.current.logout()

    expect(mockStrategyLogout).toHaveBeenCalledWith(STORED_SESSION)
    expect(mockRead.mock.invocationCallOrder[0]).toBeLessThan(
      mockClear.mock.invocationCallOrder[0]!,
    )
  })
})
