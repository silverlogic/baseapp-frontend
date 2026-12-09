import { getChannelIdForVerb } from '..'

describe('getChannelIdForVerb', () => {
  it.each([
    ['CHATS.NEW_CHAT_MESSAGE', 'chats'],
    ['COMMENTS.COMMENT_CREATED', 'social'],
    ['REACTIONS.REACTION_CREATED', 'social'],
    [undefined, 'default'],
    [null, 'default'],
    ['X', 'default'],
  ])('maps %s to %s', (verb, expected) => {
    expect(getChannelIdForVerb(verb)).toBe(expected)
  })
})
