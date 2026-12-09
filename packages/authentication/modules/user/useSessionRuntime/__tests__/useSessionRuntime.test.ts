import { renderHook } from '@baseapp-frontend/test'
import { AUTH_UNAUTHORIZED_EVENT } from '@baseapp-frontend/utils/constants/events'
import { eventEmitter } from '@baseapp-frontend/utils/functions/events'

import * as sessionClient from '../../../../session/client'
import { useSessionRuntime } from '../index'

describe('useSessionRuntime', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('asks the session service to recover when a request comes back unauthorized', () => {
    const handleClientUnauthorized = vi
      .spyOn(sessionClient, 'handleClientUnauthorized')
      .mockResolvedValue({} as never)

    renderHook(() => useSessionRuntime())
    eventEmitter.emit(AUTH_UNAUTHORIZED_EVENT, { type: AUTH_UNAUTHORIZED_EVENT })

    expect(handleClientUnauthorized).toHaveBeenCalledTimes(1)
  })

  it('swallows a failed recovery, which the session events already report', async () => {
    const handleClientUnauthorized = vi
      .spyOn(sessionClient, 'handleClientUnauthorized')
      .mockRejectedValue(new Error('refresh failed'))

    renderHook(() => useSessionRuntime())

    expect(() =>
      eventEmitter.emit(AUTH_UNAUTHORIZED_EVENT, { type: AUTH_UNAUTHORIZED_EVENT }),
    ).not.toThrow()
    await expect(handleClientUnauthorized.mock.results[0]?.value).rejects.toThrow('refresh failed')
  })

  it('stops listening once unmounted', () => {
    const handleClientUnauthorized = vi
      .spyOn(sessionClient, 'handleClientUnauthorized')
      .mockResolvedValue({} as never)

    const { unmount } = renderHook(() => useSessionRuntime())
    unmount()
    eventEmitter.emit(AUTH_UNAUTHORIZED_EVENT, { type: AUTH_UNAUTHORIZED_EVENT })

    expect(handleClientUnauthorized).not.toHaveBeenCalled()
  })
})
