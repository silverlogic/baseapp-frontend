import { renderHook, waitFor } from '@testing-library/react'
import * as Notifications from 'expo-notifications'
import { AppState } from 'react-native'
import { type Mock, vi } from 'vitest'

import usePushTokenRegistration from '..'
import PushDevicesApi from '../../../../common/services/pushDevices'

vi.mock('react-native', () => ({
  Platform: { OS: 'ios' },
  AppState: { addEventListener: vi.fn() },
}))

vi.mock('expo-device', () => ({ isDevice: true, deviceName: 'Test Phone' }))

vi.mock('expo-notifications', () => ({
  AndroidImportance: { DEFAULT: 3, HIGH: 4 },
  getPermissionsAsync: vi.fn(),
  getDevicePushTokenAsync: vi.fn(),
  setBadgeCountAsync: vi.fn(),
  addPushTokenListener: vi.fn(),
}))

vi.mock('expo-secure-store', () => ({
  getItemAsync: vi.fn(),
  setItemAsync: vi.fn(),
  deleteItemAsync: vi.fn(),
}))

vi.mock('../../../../common/services/pushDevices', () => ({
  default: { registerDevice: vi.fn(), unregisterDevice: vi.fn() },
}))

const { registerDevice } = PushDevicesApi

const mocked = <T,>(fn: T) => fn as unknown as Mock

describe('usePushTokenRegistration', () => {
  let appStateRemovers: Mock[]
  let tokenRemovers: Mock[]
  let appStateHandlers: ((state: string) => void)[]

  beforeEach(() => {
    vi.clearAllMocks()
    appStateRemovers = []
    tokenRemovers = []
    appStateHandlers = []
    mocked(Notifications.getPermissionsAsync).mockResolvedValue({ status: 'granted' })
    mocked(Notifications.getDevicePushTokenAsync).mockResolvedValue({ type: 'ios', data: 'tok:1' })
    mocked(registerDevice).mockResolvedValue(undefined)
    mocked(AppState.addEventListener).mockImplementation((_: string, cb: (s: string) => void) => {
      const remove = vi.fn()
      appStateRemovers.push(remove)
      appStateHandlers.push(cb)
      return { remove }
    })
    mocked(Notifications.addPushTokenListener).mockImplementation(() => {
      const remove = vi.fn()
      tokenRemovers.push(remove)
      return { remove }
    })
    vi.spyOn(console, 'warn').mockImplementation(() => {})
  })

  it('registers on mount', async () => {
    renderHook(() => usePushTokenRegistration({ userId: 'u1' }))
    await waitFor(() => expect(registerDevice).toHaveBeenCalledTimes(1))
  })

  it('re-registers when the app becomes active', async () => {
    renderHook(() => usePushTokenRegistration({ userId: 'u1' }))
    await waitFor(() => expect(registerDevice).toHaveBeenCalledTimes(1))
    appStateHandlers[0]!('background')
    appStateHandlers[0]!('active')
    await waitFor(() => expect(registerDevice).toHaveBeenCalledTimes(2))
  })

  it('removes subscriptions on unmount', () => {
    const { unmount } = renderHook(() => usePushTokenRegistration({ userId: 'u1' }))
    unmount()
    expect(appStateRemovers[0]).toHaveBeenCalledTimes(1)
    expect(tokenRemovers[0]).toHaveBeenCalledTimes(1)
  })

  it('swaps subscriptions when the user changes', async () => {
    const { rerender } = renderHook(
      ({ id }: { id: string | null }) => usePushTokenRegistration({ userId: id }),
      { initialProps: { id: 'A' as string | null } },
    )
    rerender({ id: 'B' })
    expect(appStateRemovers[0]).toHaveBeenCalledTimes(1)
    expect(tokenRemovers[0]).toHaveBeenCalledTimes(1)
    expect(appStateRemovers).toHaveLength(2)
    expect(tokenRemovers).toHaveLength(2)
    expect(appStateRemovers[1]).not.toHaveBeenCalled()
    expect(tokenRemovers[1]).not.toHaveBeenCalled()
    await waitFor(() => expect(registerDevice).toHaveBeenCalledTimes(2))
  })

  it.each([null, undefined])('does nothing when userId is %s', async (id) => {
    renderHook(() => usePushTokenRegistration({ userId: id }))
    await Promise.resolve()
    expect(registerDevice).not.toHaveBeenCalled()
    expect(AppState.addEventListener).not.toHaveBeenCalled()
    expect(Notifications.addPushTokenListener).not.toHaveBeenCalled()
  })
})
