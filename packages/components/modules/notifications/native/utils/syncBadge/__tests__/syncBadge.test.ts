import { setBadgeCountAsync } from 'expo-notifications'
import { type Mock, vi } from 'vitest'

import { syncBadge } from '..'

vi.mock('expo-notifications', () => ({ setBadgeCountAsync: vi.fn() }))

const mocked = <T>(fn: T) => fn as unknown as Mock

describe('syncBadge', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocked(setBadgeCountAsync).mockResolvedValue(true)
    vi.spyOn(console, 'warn').mockImplementation(() => {})
  })

  it.each([
    [5, 5],
    [0, 0],
    [null, 0],
    [undefined, 0],
    [-1, 0],
  ])('sets the badge for %s to %s', async (count, expected) => {
    await syncBadge(count)
    expect(setBadgeCountAsync).toHaveBeenCalledWith(expected)
  })

  it('swallows a rejection', async () => {
    mocked(setBadgeCountAsync).mockRejectedValue(new Error('nope'))
    await expect(syncBadge(2)).resolves.toBeUndefined()
  })
})
