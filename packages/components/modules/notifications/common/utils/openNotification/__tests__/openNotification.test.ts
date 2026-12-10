import { vi } from 'vitest'

import { openNotification } from '..'
import type { PushExtra } from '../../pushPayload/types'
import type { OpenNotificationDeps } from '../types'

const extra = (overrides: Partial<PushExtra> = {}): PushExtra => ({
  notificationId: null,
  verb: null,
  url: null,
  profileId: null,
  ...overrides,
})

const makeDeps = (overrides: Partial<OpenNotificationDeps> = {}) => {
  const calls: string[] = []
  const deps: OpenNotificationDeps = {
    currentProfileId: 'P1',
    fetchProfile: vi.fn(async (id: string) => ({
      id,
      name: 'Other',
      image: null,
      urlPath: null,
    })),
    switchProfile: vi.fn(async () => {
      calls.push('switchProfile')
    }),
    notifyProfileSwitched: vi.fn(() => {
      calls.push('notifyProfileSwitched')
    }),
    markRead: vi.fn(async () => {
      calls.push('markRead')
    }),
    navigate: vi.fn((href: string) => {
      calls.push(`navigate:${href}`)
    }),
    ...overrides,
  }
  return { deps, calls }
}

describe('openNotification', () => {
  it('falls back when profile fetch fails', async () => {
    const { deps } = makeDeps({ fetchProfile: vi.fn().mockRejectedValue(new Error('boom')) })
    await openNotification(extra({ profileId: 'P2', notificationId: 'N1', url: '/posts/1' }), deps)
    expect(deps.navigate).toHaveBeenCalledTimes(1)
    expect(deps.navigate).toHaveBeenCalledWith('/notifications')
    expect(deps.switchProfile).not.toHaveBeenCalled()
    expect(deps.markRead).not.toHaveBeenCalled()
    expect(deps.notifyProfileSwitched).not.toHaveBeenCalled()
  })

  it('does not announce a switch when switching fails', async () => {
    const { deps } = makeDeps({ switchProfile: vi.fn().mockRejectedValue(new Error('boom')) })
    await openNotification(extra({ profileId: 'P2', url: '/posts/1' }), deps)
    expect(deps.notifyProfileSwitched).not.toHaveBeenCalled()
    expect(deps.navigate).toHaveBeenCalledWith('/notifications')
  })

  it('falls back when the profile is not accessible (null)', async () => {
    const { deps } = makeDeps({ fetchProfile: vi.fn().mockResolvedValue(null) })
    await openNotification(extra({ profileId: 'P2', notificationId: 'N1', url: '/posts/1' }), deps)
    expect(deps.navigate).toHaveBeenCalledWith('/notifications')
    expect(deps.switchProfile).not.toHaveBeenCalled()
    expect(deps.markRead).not.toHaveBeenCalled()
  })

  it('happy path: switches profile, marks read, then navigates', async () => {
    const { deps, calls } = makeDeps()
    await openNotification(extra({ profileId: 'P2', notificationId: 'N1', url: '/posts/1' }), deps)
    expect(deps.fetchProfile).toHaveBeenCalledWith('P2')
    expect(calls).toEqual([
      'switchProfile',
      'notifyProfileSwitched',
      'markRead',
      'navigate:/posts/1',
    ])
    expect(deps.notifyProfileSwitched).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'P2', name: 'Other' }),
    )
  })

  it('skips the profile switch for the current profile and mark-read without an id', async () => {
    const { deps, calls } = makeDeps()
    await openNotification(extra({ profileId: 'P1', url: '/rooms/R1' }), deps)
    expect(deps.fetchProfile).not.toHaveBeenCalled()
    expect(deps.notifyProfileSwitched).not.toHaveBeenCalled()
    expect(calls).toEqual(['navigate:/rooms/R1'])
  })

  it('swallows mark-read errors', async () => {
    const { deps } = makeDeps({ markRead: vi.fn().mockRejectedValue(new Error('offline')) })
    await openNotification(extra({ notificationId: 'N1', url: '/posts/1' }), deps)
    expect(deps.navigate).toHaveBeenCalledWith('/posts/1')
  })
})
