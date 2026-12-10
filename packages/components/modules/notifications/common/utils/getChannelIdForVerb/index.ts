import type { AndroidChannelId } from '../../types'

/**
 * Keep identical to the backend `get_android_channel_id(verb)`.
 */
export const getChannelIdForVerb = (verb: string | null | undefined): AndroidChannelId => {
  if (verb?.startsWith('CHATS.')) return 'chats'
  if (verb?.startsWith('COMMENTS.') || verb?.startsWith('REACTIONS.')) return 'social'
  return 'default'
}
