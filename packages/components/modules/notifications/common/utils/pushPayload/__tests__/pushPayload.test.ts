import { type PushExtra, parsePushExtra, planNotificationOpen, shouldPresentForeground } from '..'

const extra = (overrides: Partial<PushExtra> = {}): PushExtra => ({
  notificationId: null,
  verb: null,
  url: null,
  profileId: null,
  ...overrides,
})

describe('parsePushExtra', () => {
  it('maps snake_case keys to camelCase values', () => {
    expect(parsePushExtra({ notification_id: 'N', verb: 'V', url: '/a', profile_id: 'P' })).toEqual(
      { notificationId: 'N', verb: 'V', url: '/a', profileId: 'P' },
    )
  })

  it('returns all nulls for null data', () => {
    expect(parsePushExtra(null)).toEqual(extra())
  })

  it('treats missing keys (Android omits null values) and non-strings as null', () => {
    expect(parsePushExtra({ verb: 'CHATS.NEW_CHAT_MESSAGE', notification_id: 5 })).toEqual(
      extra({ verb: 'CHATS.NEW_CHAT_MESSAGE' }),
    )
  })
})

describe('shouldPresentForeground', () => {
  const chatPush = extra({ verb: 'CHATS.NEW_CHAT_MESSAGE', url: '/rooms/Um9vbTox' })

  it('suppresses a chat push for the room that is open', () => {
    expect(shouldPresentForeground(chatPush, 'Um9vbTox')).toBe(false)
  })

  it('suppresses when the room id is url-encoded', () => {
    expect(
      shouldPresentForeground(
        extra({ verb: 'CHATS.NEW_CHAT_MESSAGE', url: '/rooms/Um9vbTox%3D%3D' }),
        'Um9vbTox==',
      ),
    ).toBe(false)
  })

  it('presents a chat push for another room', () => {
    expect(shouldPresentForeground(chatPush, 'Um9vbToy')).toBe(true)
  })

  it('suppresses when the url is absolute or has a trailing slash or query', () => {
    for (const url of [
      'https://app.example.com/rooms/Um9vbTox',
      '/rooms/Um9vbTox/',
      '/rooms/Um9vbTox?ref=push',
    ]) {
      expect(
        shouldPresentForeground(extra({ verb: 'CHATS.NEW_CHAT_MESSAGE', url }), 'Um9vbTox'),
      ).toBe(false)
    }
  })

  it('presents a chat push whose url is not a room path', () => {
    for (const url of ['/rooms', '/rooms/Um9vbTox/details', '/messages/Um9vbTox']) {
      expect(
        shouldPresentForeground(extra({ verb: 'CHATS.NEW_CHAT_MESSAGE', url }), 'Um9vbTox'),
      ).toBe(true)
    }
  })

  it('presents a chat push when no room is open', () => {
    expect(shouldPresentForeground(chatPush, null)).toBe(true)
  })

  it('presents a comment push', () => {
    expect(
      shouldPresentForeground(
        extra({ verb: 'COMMENTS.COMMENT_CREATED', url: '/rooms/Um9vbTox' }),
        'Um9vbTox',
      ),
    ).toBe(true)
  })
})

describe('planNotificationOpen', () => {
  it('falls back to /notifications when there is no url', () => {
    expect(planNotificationOpen(extra(), null).href).toBe('/notifications')
  })

  it('uses the resolved url as href', () => {
    expect(planNotificationOpen(extra({ url: '/posts/1' }), null).href).toBe('/posts/1')
  })

  it('does not switch when the profile is the current one', () => {
    expect(planNotificationOpen(extra({ profileId: 'P1' }), 'P1').switchProfileTo).toBeNull()
  })

  it('switches to a different profile', () => {
    expect(planNotificationOpen(extra({ profileId: 'P2' }), 'P1').switchProfileTo).toBe('P2')
  })

  it('marks the notification id as read', () => {
    expect(planNotificationOpen(extra({ notificationId: 'N1' }), null).markReadId).toBe('N1')
  })
})
