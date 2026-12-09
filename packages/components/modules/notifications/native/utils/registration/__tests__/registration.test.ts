import { waitFor } from '@testing-library/react'
import * as Notifications from 'expo-notifications'
import { deleteItemAsync, getItemAsync, setItemAsync } from 'expo-secure-store'
import { type Mock, vi } from 'vitest'

import {
  getLastPushUserId,
  registerCurrentDevice,
  subscribeToTokenRotation,
  unregisterCurrentDevice,
} from '..'
import PushDevicesApi from '../../../../common/services/pushDevices'
import { PUSH_TOKEN_KEY, PUSH_TOKEN_USER_KEY } from '../../../constants'

vi.mock('react-native', () => ({
  Platform: { OS: 'ios' },
  AppState: { addEventListener: vi.fn(() => ({ remove: vi.fn() })) },
}))

vi.mock('expo-device', () => ({ isDevice: true, deviceName: 'Test Phone' }))

vi.mock('expo-notifications', () => ({
  AndroidImportance: { DEFAULT: 3, HIGH: 4 },
  getPermissionsAsync: vi.fn(),
  getDevicePushTokenAsync: vi.fn(),
  setBadgeCountAsync: vi.fn(),
  unregisterForNotificationsAsync: vi.fn(),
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

const { registerDevice, unregisterDevice } = PushDevicesApi

const mocked = <T>(fn: T) => fn as unknown as Mock

describe('push token registration', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocked(Notifications.getPermissionsAsync).mockResolvedValue({ status: 'granted' })
    mocked(Notifications.getDevicePushTokenAsync).mockResolvedValue({ type: 'ios', data: 'tok:1' })
    mocked(registerDevice).mockResolvedValue(undefined)
    mocked(unregisterDevice).mockResolvedValue(undefined)
    vi.spyOn(console, 'warn').mockImplementation(() => {})
  })

  it('registerCurrentDevice skips when permission not granted', async () => {
    mocked(Notifications.getPermissionsAsync).mockResolvedValue({ status: 'undetermined' })
    await registerCurrentDevice('u1')
    expect(registerDevice).not.toHaveBeenCalled()
  })

  it('registerCurrentDevice posts ios token and stores user id', async () => {
    await registerCurrentDevice('u1')
    expect(registerDevice).toHaveBeenCalledWith({
      platform: 'ios',
      registrationId: 'tok:1',
      name: 'Test Phone',
    })
    expect(setItemAsync).toHaveBeenCalledWith(PUSH_TOKEN_KEY, 'tok:1')
    expect(setItemAsync).toHaveBeenCalledWith(PUSH_TOKEN_USER_KEY, 'u1')
  })

  it('registerCurrentDevice swallows API error', async () => {
    mocked(registerDevice).mockRejectedValue(new Error('500'))
    await expect(registerCurrentDevice('u1')).resolves.toBeUndefined()
    expect(setItemAsync).not.toHaveBeenCalled()
  })

  it('unregisterCurrentDevice swallows API failure and clears stored token', async () => {
    mocked(getItemAsync).mockResolvedValue('tok:1')
    mocked(unregisterDevice).mockRejectedValue({ response: { status: 401 } })
    await expect(unregisterCurrentDevice()).resolves.toBeUndefined()
    expect(unregisterDevice).toHaveBeenCalledWith('tok:1')
    expect(deleteItemAsync).toHaveBeenCalledWith(PUSH_TOKEN_KEY)
    expect(deleteItemAsync).toHaveBeenCalledWith(PUSH_TOKEN_USER_KEY)
    expect(Notifications.setBadgeCountAsync).toHaveBeenCalledWith(0)
  })

  it('unregisterCurrentDevice invalidates the OS token when the server DELETE fails', async () => {
    mocked(getItemAsync).mockResolvedValue('tok:1')
    mocked(unregisterDevice).mockRejectedValue({ response: { status: 401 } })
    await unregisterCurrentDevice()
    expect(Notifications.unregisterForNotificationsAsync).toHaveBeenCalledTimes(1)
  })

  it('unregisterCurrentDevice keeps the OS token when the server DELETE succeeds', async () => {
    mocked(getItemAsync).mockResolvedValue('tok:1')
    await unregisterCurrentDevice()
    expect(unregisterDevice).toHaveBeenCalledWith('tok:1')
    expect(Notifications.unregisterForNotificationsAsync).not.toHaveBeenCalled()
  })

  it('unregisterCurrentDevice swallows an OS unregister failure and still clears keys', async () => {
    mocked(getItemAsync).mockResolvedValue('tok:1')
    mocked(unregisterDevice).mockRejectedValue(new Error('401'))
    mocked(Notifications.unregisterForNotificationsAsync).mockRejectedValue(new Error('native'))
    await expect(unregisterCurrentDevice()).resolves.toBeUndefined()
    expect(deleteItemAsync).toHaveBeenCalledWith(PUSH_TOKEN_KEY)
    expect(deleteItemAsync).toHaveBeenCalledWith(PUSH_TOKEN_USER_KEY)
  })

  it('unregisterCurrentDevice without stored token does not call API', async () => {
    mocked(getItemAsync).mockResolvedValue(null)
    await unregisterCurrentDevice()
    expect(unregisterDevice).not.toHaveBeenCalled()
    expect(deleteItemAsync).toHaveBeenCalledTimes(2)
  })

  it('unregisterCurrentDevice still resolves and clears keys when the API never settles', async () => {
    vi.useFakeTimers()
    try {
      mocked(getItemAsync).mockResolvedValue('tok:1')
      mocked(unregisterDevice).mockReturnValue(new Promise(() => {}))
      const done = vi.fn()
      const promise = unregisterCurrentDevice().then(done)
      await vi.advanceTimersByTimeAsync(5000)
      await promise
      expect(done).toHaveBeenCalled()
      expect(Notifications.unregisterForNotificationsAsync).toHaveBeenCalledTimes(1)
      expect(deleteItemAsync).toHaveBeenCalledWith(PUSH_TOKEN_KEY)
      expect(deleteItemAsync).toHaveBeenCalledWith(PUSH_TOKEN_USER_KEY)
    } finally {
      vi.useRealTimers()
    }
  })

  it('getLastPushUserId reads stored user id', async () => {
    mocked(getItemAsync).mockResolvedValue('u9')
    await expect(getLastPushUserId()).resolves.toBe('u9')
  })

  it('token listener re-registers rotated token', async () => {
    let listener: (t: { type: string; data: string }) => void = () => {}
    mocked(Notifications.addPushTokenListener).mockImplementation((cb: typeof listener) => {
      listener = cb
      return { remove: vi.fn() }
    })
    subscribeToTokenRotation('u1')
    listener({ type: 'ios', data: 'tok:2' })
    await waitFor(() => expect(setItemAsync).toHaveBeenCalledWith(PUSH_TOKEN_KEY, 'tok:2'))
    expect(registerDevice).toHaveBeenCalledWith({
      platform: 'ios',
      registrationId: 'tok:2',
      name: 'Test Phone',
    })
  })
})
