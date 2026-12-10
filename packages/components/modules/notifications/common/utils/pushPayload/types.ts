/** The custom data a push carries (the backend's `extra`), camel-cased. */
export type PushExtra = {
  notificationId: string | null
  verb: string | null
  url: string | null
  profileId: string | null
}

/** What opening a tapped push does: where to go, which profile to switch to, what to mark read. */
export type NotificationOpenPlan = {
  href: string
  switchProfileTo: string | null
  markReadId: string | null
}
