import { NotificationsListFragment$data } from '../../../__generated__/NotificationsListFragment.graphql'

export type Notifications = NonNullable<NotificationsListFragment$data['notifications']>
export type NotificationsEdges = Notifications['edges']
export type NotificationsNode = NonNullable<NotificationsEdges[number]>['node']

/** Stored outcome of the push permission pre-prompt. */
export type PrePromptState = { dismissCount: number; lastDismissedAt: number | null }

/** The OS push permission status, as `expo-notifications` reports it. */
export type OsPermissionStatus = 'granted' | 'denied' | 'undetermined'

/** How often the permission pre-prompt may be re-offered after "Not now". */
export type PrePromptCadence = {
  /** Never offer again after this many dismissals. */
  maxDismissals: number
  /** Minimum time between a dismissal and the next offer, in milliseconds. */
  reOfferAfterMs: number
}

/** Android notification channel ids, matching the backend's `get_android_channel_id`. */
export type AndroidChannelId = 'chats' | 'social' | 'default'

/** Body of `POST /push-notifications/devices`. */
export type RegisterDeviceParams = {
  platform: 'ios' | 'android'
  registrationId: string
  name?: string
}
