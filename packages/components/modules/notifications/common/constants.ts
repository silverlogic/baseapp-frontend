import type { PrePromptCadence } from './types'

export const NOTIFICATION_VERB = {
  commentCreated: 'COMMENTS.COMMENT_CREATED',
  commentReplyCreated: 'COMMENTS.COMMENT_REPLY_CREATED',
  reactionCreated: 'REACTIONS.REACTION_CREATED',
}

export const USER_NOTIFICATIONS_KEY = 'user_notifications'

export const NUMBER_OF_NOTIFICATIONS_TO_LOAD_NEXT = 5

/** Re-offer at most 3 times in total, and not within 7 days of the last "Not now". */
export const DEFAULT_PRE_PROMPT_CADENCE: PrePromptCadence = {
  maxDismissals: 3,
  reOfferAfterMs: 7 * 24 * 60 * 60 * 1000,
}

/** Timeout for the push-devices REST calls, so a dead network never blocks login or logout. */
export const PUSH_DEVICES_REQUEST_TIMEOUT_MS = 5000
