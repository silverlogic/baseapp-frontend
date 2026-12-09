import type { Notification } from 'expo-notifications'

const isNonEmptyRecord = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && Object.keys(value).length > 0

/**
 * Returns a push's custom data. Android exposes it as `content.data`; on iOS
 * expo-notifications only fills `content.data` from `userInfo.body`, so the backend's
 * root-level keys are read from the push trigger's `payload` (the full `userInfo`)
 * minus `aps`.
 */
export const getPushData = (notification: Notification): unknown => {
  const { content, trigger } = notification.request
  if (isNonEmptyRecord(content.data)) return content.data
  if (trigger && 'type' in trigger && trigger.type === 'push' && trigger.payload) {
    return Object.fromEntries(Object.entries(trigger.payload).filter(([key]) => key !== 'aps'))
  }
  return null
}
