import { DEFAULT_PRE_PROMPT_CADENCE } from '../../constants'
import type { OsPermissionStatus, PrePromptCadence, PrePromptState } from '../../types'

/**
 * Whether the push permission pre-prompt may be offered: only while the OS has not been
 * asked yet, under `cadence.maxDismissals` "Not now"s and at least `cadence.reOfferAfterMs`
 * after the last one.
 */
export const shouldShowPrePrompt = (
  state: PrePromptState,
  osStatus: OsPermissionStatus,
  now: number,
  cadence: PrePromptCadence = DEFAULT_PRE_PROMPT_CADENCE,
): boolean =>
  osStatus === 'undetermined' &&
  state.dismissCount < cadence.maxDismissals &&
  (state.lastDismissedAt === null || now - state.lastDismissedAt >= cadence.reOfferAfterMs)
