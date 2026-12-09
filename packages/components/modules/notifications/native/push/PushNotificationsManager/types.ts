import type { PrePromptCadence } from '../../../common/types'
import type { AndroidChannel, FormatProfileSwitchedMessage } from '../../types'

export interface PushNotificationsManagerProps<TUser> {
  /**
   * Whether the logged-in user may be offered the permission pre-prompt (e.g. not while
   * their email is unverified). Device registration does not depend on it. Default: always.
   */
  canOfferPrePrompt?: (user: TUser) => boolean
  /** How often "Not now" may be re-offered. Default: `DEFAULT_PRE_PROMPT_CADENCE` (7 days, 3 times). */
  prePromptCadence?: PrePromptCadence
  /** Android channels created at startup. Default: `ANDROID_CHANNELS` (chats, social, default). */
  androidChannels?: ReadonlyArray<AndroidChannel>
  /** Toast after a push switched the current profile. Default: "Switched to {name}". */
  formatProfileSwitchedMessage?: FormatProfileSwitchedMessage
}
