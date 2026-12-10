import { AndroidImportance } from 'expo-notifications'
import { defineMessages } from 'react-intl'

import type { AndroidChannelId } from '../common/types'
import type { AndroidChannel } from './types'

/** expo-secure-store key holding the device push token last registered with the backend. */
export const PUSH_TOKEN_KEY = 'PushToken'
/** expo-secure-store key holding the user that token was registered for. */
export const PUSH_TOKEN_USER_KEY = 'PushTokenUserId'
/** How long logout waits for the backend to drop the device before falling back to the OS. */
export const UNREGISTER_TIMEOUT_MS = 5000

/** AsyncStorage key of the permission pre-prompt state. */
export const PRE_PROMPT_STORAGE_KEY = 'push.prePrompt'

const channelMessages = defineMessages({
  chats: { id: 'pushChannels.chats', defaultMessage: 'Chat messages' },
  social: { id: 'pushChannels.social', defaultMessage: 'Comments and reactions' },
  default: { id: 'pushChannels.default', defaultMessage: 'General' },
})

/** The default channel set, mirroring the backend's `get_android_channel_id`. */
export const ANDROID_CHANNELS: ReadonlyArray<AndroidChannel & { id: AndroidChannelId }> = [
  { id: 'chats', name: channelMessages.chats, importance: AndroidImportance.HIGH },
  { id: 'social', name: channelMessages.social, importance: AndroidImportance.DEFAULT },
  { id: 'default', name: channelMessages.default, importance: AndroidImportance.DEFAULT },
]
