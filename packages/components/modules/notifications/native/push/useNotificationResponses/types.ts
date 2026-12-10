import type { FormatProfileSwitchedMessage } from '../../types'

export interface UseNotificationResponsesOptions {
  /** Logged-in user; null when logged out, which parks taps for the last registered user. */
  userId: string | null
  /** Auth resolved and the root navigator mounted, so a tap can navigate. */
  isHydrated: boolean
  /** Overrides the "Switched to {name}" toast. */
  formatProfileSwitchedMessage?: FormatProfileSwitchedMessage
}
