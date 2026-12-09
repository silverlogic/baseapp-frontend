import { AndroidImportance, setNotificationChannelAsync } from 'expo-notifications'
import { createIntl } from 'react-intl'
import { Platform } from 'react-native'
import { vi } from 'vitest'

import { setupAndroidChannels } from '..'
import { ANDROID_CHANNELS } from '../../../constants'

vi.mock('react-native', () => ({ Platform: { OS: 'android' } }))

vi.mock('expo-notifications', () => ({
  AndroidImportance: { DEFAULT: 3, HIGH: 4 },
  setNotificationChannelAsync: vi.fn(),
}))

const intl = createIntl({ locale: 'en', messages: {} })

describe('setupAndroidChannels', () => {
  const originalOS = Platform.OS

  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    Platform.OS = originalOS
  })

  it('creates the three channels on android', async () => {
    Platform.OS = 'android'
    await setupAndroidChannels(intl)

    expect(setNotificationChannelAsync).toHaveBeenCalledTimes(3)
    expect(setNotificationChannelAsync).toHaveBeenCalledWith(
      'chats',
      expect.objectContaining({ name: 'Chat messages', importance: AndroidImportance.HIGH }),
    )
    expect(setNotificationChannelAsync).toHaveBeenCalledWith(
      'social',
      expect.objectContaining({ name: 'Comments and reactions' }),
    )
    expect(setNotificationChannelAsync).toHaveBeenCalledWith(
      'default',
      expect.objectContaining({ name: 'General' }),
    )
  })

  it('is a no-op on ios', async () => {
    Platform.OS = 'ios'
    await setupAndroidChannels(intl)
    expect(setNotificationChannelAsync).not.toHaveBeenCalled()
  })

  it('declares channel ids chats, social, default', () => {
    expect(ANDROID_CHANNELS.map((c) => c.id)).toEqual(['chats', 'social', 'default'])
  })

  it('creates a custom channel set when one is given', async () => {
    Platform.OS = 'android'
    await setupAndroidChannels(intl, [
      {
        id: 'alerts',
        name: { id: 'x.alerts', defaultMessage: 'Alerts' },
        importance: AndroidImportance.HIGH,
      },
    ])
    expect(setNotificationChannelAsync).toHaveBeenCalledTimes(1)
    expect(setNotificationChannelAsync).toHaveBeenCalledWith(
      'alerts',
      expect.objectContaining({ name: 'Alerts', importance: AndroidImportance.HIGH }),
    )
  })
})
