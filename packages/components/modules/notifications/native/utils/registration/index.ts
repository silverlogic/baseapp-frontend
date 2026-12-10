import * as Device from 'expo-device'
import {
  addPushTokenListener,
  getDevicePushTokenAsync,
  getPermissionsAsync,
  setBadgeCountAsync,
  unregisterForNotificationsAsync,
} from 'expo-notifications'
import { deleteItemAsync, getItemAsync, setItemAsync } from 'expo-secure-store'
import { Platform } from 'react-native'

import PushDevicesApi from '../../../common/services/pushDevices'
import { PUSH_TOKEN_KEY, PUSH_TOKEN_USER_KEY, UNREGISTER_TIMEOUT_MS } from '../../constants'

const getPlatform = (): 'ios' | 'android' => (Platform.OS === 'ios' ? 'ios' : 'android')

const registerToken = async (token: string, userId: string) => {
  await PushDevicesApi.registerDevice({
    platform: getPlatform(),
    registrationId: token,
    name: Device.deviceName ?? undefined,
  })
  await setItemAsync(PUSH_TOKEN_KEY, token)
  await setItemAsync(PUSH_TOKEN_USER_KEY, userId)
}

/**
 * Registers this device's native push token for `userId` when the OS permission is
 * granted. No-op on simulators. Never throws.
 */
export const registerCurrentDevice = async (userId: string): Promise<void> => {
  try {
    if (!Device.isDevice) return
    const { status } = await getPermissionsAsync()
    if (status !== 'granted') return
    const { data } = await getDevicePushTokenAsync()
    await registerToken(String(data), userId)
  } catch (error) {
    console.warn('[push] failed to register device', error)
  }
}

/**
 * Unregisters this device from the backend and clears the local push state. Call it
 * before clearing the auth tokens on logout. Never throws.
 */
export const unregisterCurrentDevice = async (): Promise<void> => {
  try {
    const token = await getItemAsync(PUSH_TOKEN_KEY)
    if (token) {
      let timer: ReturnType<typeof setTimeout> | undefined
      const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('unregister timed out')), UNREGISTER_TIMEOUT_MS)
      })
      try {
        await Promise.race([PushDevicesApi.unregisterDevice(token), timeout])
      } finally {
        clearTimeout(timer)
      }
    }
  } catch (error) {
    console.warn('[push] failed to unregister device', error)
    // The session is often gone already (forced logout), so the server row may stay
    // active. Invalidating the OS token stops pushes; the backend deactivates the row
    // when APNs/FCM next reports it unregistered. The next login gets a fresh token.
    try {
      await unregisterForNotificationsAsync()
    } catch (osError) {
      console.warn('[push] failed to unregister from the OS', osError)
    }
  }
  try {
    await deleteItemAsync(PUSH_TOKEN_KEY)
    await deleteItemAsync(PUSH_TOKEN_USER_KEY)
    await setBadgeCountAsync(0)
  } catch (error) {
    console.warn('[push] failed to clear local push state', error)
  }
}

export const getLastPushUserId = (): Promise<string | null> => getItemAsync(PUSH_TOKEN_USER_KEY)

export const subscribeToTokenRotation = (userId: string) =>
  addPushTokenListener((token) => {
    registerToken(String(token.data), userId).catch((error) =>
      console.warn('[push] failed to register rotated token', error),
    )
  })
