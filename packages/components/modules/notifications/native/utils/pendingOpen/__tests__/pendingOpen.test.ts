import { setPendingOpen, takePendingOpen } from '..'
import type { PushExtra } from '../../../../common/utils/pushPayload/types'

const extra = (overrides: Partial<PushExtra> = {}): PushExtra => ({
  notificationId: null,
  verb: null,
  url: null,
  profileId: null,
  ...overrides,
})

describe('takePendingOpen', () => {
  it('returns the extra for the same user and then clears it', () => {
    const pending = extra({ url: '/posts/1' })
    setPendingOpen(pending, 'u1')
    expect(takePendingOpen('u1')).toEqual(pending)
    expect(takePendingOpen('u1')).toBeNull()
  })

  it('returns null for a different user, and null on a second call', () => {
    setPendingOpen(extra({ url: '/posts/1' }), 'u1')
    expect(takePendingOpen('u2')).toBeNull()
    expect(takePendingOpen('u1')).toBeNull()
  })

  it('returns null when the pending open had no known user', () => {
    setPendingOpen(extra({ url: '/posts/1' }), null)
    expect(takePendingOpen('u1')).toBeNull()
  })
})
