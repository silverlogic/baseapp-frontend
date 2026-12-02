import { getNotificationProfileId, resolveNotificationHref } from '..'

describe('resolveNotificationHref', () => {
  it('returns app paths as-is', () => {
    expect(resolveNotificationHref('/posts/1')).toBe('/posts/1')
  })

  it('reduces absolute http(s) URLs to pathname + search', () => {
    expect(resolveNotificationHref('https://app.example.com/chat?roomId=x')).toBe(
      '/chat?roomId=x',
    )
    expect(resolveNotificationHref('http://app.example.com/a')).toBe('/a')
  })

  it.each([
    'https://a.com//evil.example/x',
    'https://a.com/\\evil.example',
    '/\\evil.example',
    '/\t/evil.example',
    '/\n/evil.example',
  ])('rejects open-redirect bypass %j', (value) => {
    expect(resolveNotificationHref(value)).toBeNull()
  })

  it.each([
    ['HTTPS://a.com/x', '/x'],
    ['https://a.com', '/'],
    ['https://a.com?x=1', '/?x=1'],
    ['https://a.com/p#frag', '/p'],
  ])('resolves %j to %j', (value, expected) => {
    expect(resolveNotificationHref(value)).toBe(expected)
  })

  it.each(['javascript:alert(1)', 'chat', '', '//evil.example/x', null, undefined, 42])(
    'returns null for %p',
    (value) => {
      expect(resolveNotificationHref(value)).toBeNull()
    },
  )
})

describe('getNotificationProfileId', () => {
  it('reads profile_id', () => {
    expect(getNotificationProfileId({ profile_id: 'P' })).toBe('P')
  })

  it('returns null when missing or invalid', () => {
    expect(getNotificationProfileId(null)).toBeNull()
    expect(getNotificationProfileId({})).toBeNull()
    expect(getNotificationProfileId({ profile_id: 3 })).toBeNull()
  })
})
