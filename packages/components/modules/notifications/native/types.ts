import type { MinimalProfile } from '@baseapp-frontend/authentication'

import type { AndroidImportance } from 'expo-notifications'
import type { IntlShape, MessageDescriptor } from 'react-intl'

/** An Android notification channel; `id` must match the backend's `get_android_channel_id`. */
export type AndroidChannel = {
  id: string
  name: MessageDescriptor
  importance: AndroidImportance
}

/** Builds the toast shown after opening a push switched the current profile. */
export type FormatProfileSwitchedMessage = (profile: MinimalProfile, intl: IntlShape) => string
