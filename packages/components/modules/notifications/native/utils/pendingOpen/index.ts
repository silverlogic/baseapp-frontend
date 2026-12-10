import type { PushExtra } from '../../../common'

type PendingOpen = { extra: PushExtra; forUserId: string | null }

/**
 * A tapped push that could not be opened yet (logged out or not hydrated).
 * Only handed back to the user it was addressed to.
 */
// Deliberate exception to frontend-patterns state-management.md ("no module-level `let`"): that
// rule guards against SSR leaking state between requests, and this native-only leg never runs on a server.
let pendingOpen: PendingOpen | null = null

export const setPendingOpen = (extra: PushExtra, forUserId: string | null): void => {
  pendingOpen = { extra, forUserId }
}

export const takePendingOpen = (currentUserId: string): PushExtra | null => {
  const pending = pendingOpen
  pendingOpen = null
  // Covers no pending tap and a tap parked while logged out (`forUserId` null).
  if (pending?.forUserId !== currentUserId) return null
  return pending.extra
}
