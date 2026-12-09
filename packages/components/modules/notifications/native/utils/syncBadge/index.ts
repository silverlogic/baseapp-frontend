import { setBadgeCountAsync } from 'expo-notifications'

/**
 * Mirrors the unread notifications count on the app icon badge. Never throws.
 */
export const syncBadge = async (count: number | null | undefined): Promise<void> => {
  try {
    await setBadgeCountAsync(Math.max(0, count ?? 0))
  } catch (error) {
    console.warn('[push] failed to set badge count', error)
  }
}
