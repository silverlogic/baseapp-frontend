import { setNotificationChannelAsync } from 'expo-notifications'
import type { IntlShape } from 'react-intl'
import { Platform } from 'react-native'

import { ANDROID_CHANNELS } from '../../constants'
import type { AndroidChannel } from '../../types'

/** Creates (or updates) the Android notification channels. No-op on iOS. */
export const setupAndroidChannels = async (
  intl: IntlShape,
  channels: ReadonlyArray<AndroidChannel> = ANDROID_CHANNELS,
): Promise<void> => {
  if (Platform.OS !== 'android') return
  await Promise.all(
    channels.map(({ id, name, importance }) =>
      setNotificationChannelAsync(id, { name: intl.formatMessage(name), importance }),
    ),
  )
}
