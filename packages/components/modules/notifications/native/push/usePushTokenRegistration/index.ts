import { useEffect } from 'react'

import { AppState } from 'react-native'

import { registerCurrentDevice, subscribeToTokenRotation } from '../../utils/registration'
import type { UsePushTokenRegistrationOptions } from './types'

/**
 * Registers the device for `userId` on mount, whenever the app returns to the
 * foreground, and when the OS rotates the token. Does nothing without a user.
 */
const usePushTokenRegistration = ({ userId }: UsePushTokenRegistrationOptions): void => {
  useEffect(() => {
    if (!userId) return undefined
    // registerCurrentDevice logs its own failures and never rejects.
    registerCurrentDevice(userId).catch(() => undefined)
    const appStateSub = AppState.addEventListener('change', (state) => {
      if (state === 'active') registerCurrentDevice(userId).catch(() => undefined)
    })
    const tokenSub = subscribeToTokenRotation(userId)
    return () => {
      appStateSub.remove()
      tokenSub.remove()
    }
  }, [userId])
}

export default usePushTokenRegistration
