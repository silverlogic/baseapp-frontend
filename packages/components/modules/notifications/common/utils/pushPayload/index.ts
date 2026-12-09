import { getNotificationProfileId, resolveNotificationHref } from '../resolveNotificationHref'
import type { NotificationOpenPlan, PushExtra } from './types'

export const NOTIFICATIONS_FALLBACK_HREF = '/notifications'

const CHAT_ROOMS_SEGMENT = 'rooms'

const asString = (value: unknown): string | null =>
  typeof value === 'string' && value ? value : null

/**
 * Parses a push's custom data (see `getPushData` in the native leg). Android omits keys
 * whose value is null, so missing keys (and non-string values) become `null`.
 */
export const parsePushExtra = (data: unknown): PushExtra => {
  const record = data && typeof data === 'object' ? (data as Record<string, unknown>) : {}
  return {
    notificationId: asString(record.notification_id),
    verb: asString(record.verb),
    url: asString(record.url),
    profileId: getNotificationProfileId(record),
  }
}

/** Returns X for an href of the form `/rooms/X` (query and trailing slash ignored), else `null`. */
export const getChatRoomIdFromHref = (href: string | null): string | null => {
  if (!href) return null
  const [path = ''] = href.split('?', 1)
  const [segment, roomId, ...rest] = path.split('/').filter(Boolean)
  if (segment !== CHAT_ROOMS_SEGMENT || !roomId || rest.length > 0) return null
  try {
    return decodeURIComponent(roomId) || null
  } catch {
    return null
  }
}

/** Whether a push received in the foreground is shown; chat pushes for the open room are not. */
export const shouldPresentForeground = (extra: PushExtra, activeRoomId: string | null): boolean => {
  if (!activeRoomId || !extra.verb?.startsWith('CHATS.')) return true
  return getChatRoomIdFromHref(resolveNotificationHref(extra.url)) !== activeRoomId
}

export const planNotificationOpen = (
  extra: PushExtra,
  currentProfileId: string | null,
): NotificationOpenPlan => ({
  href: resolveNotificationHref(extra.url) ?? NOTIFICATIONS_FALLBACK_HREF,
  switchProfileTo: extra.profileId && extra.profileId !== currentProfileId ? extra.profileId : null,
  markReadId: extra.notificationId,
})
