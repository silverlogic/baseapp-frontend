export interface UnreadNotificationsSyncProps {
  /** Changing it refetches with a fresh cache entry, so a retry does not rethrow a cached error. */
  fetchKey: number
}
