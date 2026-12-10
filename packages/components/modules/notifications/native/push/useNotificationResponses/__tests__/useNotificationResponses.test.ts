import { useCurrentProfile } from '@baseapp-frontend/authentication'
import { setProfileExpoStorage } from '@baseapp-frontend/authentication/modules/profile/utils'
import { reconnectWebSocket } from '@baseapp-frontend/graphql'

import { renderHook, waitFor } from '@testing-library/react'
import * as Notifications from 'expo-notifications'
import { useRouter } from 'expo-router'
import { commitLocalUpdate, fetchQuery } from 'react-relay'
import { type Mock, vi } from 'vitest'

import useNotificationResponses from '..'
import type { PushExtra } from '../../../../common'
import { setActiveChatRoomId } from '../../../utils/activeChatRoom'
import { setPendingOpen, takePendingOpen } from '../../../utils/pendingOpen'
import { getLastPushUserId } from '../../../utils/registration'

// The common barrel loads Relay documents that Vitest does not compile; keep the real
// href/profile/payload helpers and stub the GraphQL nodes.
const { commitMarkAsRead } = vi.hoisted(() => ({ commitMarkAsRead: vi.fn() }))
vi.mock('../../../../common', async () => ({
  ...(await vi.importActual('../../../../common/utils/resolveNotificationHref')),
  ...(await vi.importActual('../../../../common/utils/pushPayload')),
  PushTargetProfileQuery: {},
  useNotificationsMarkAsRead: () => [commitMarkAsRead, false],
}))

vi.mock('react-native', () => ({ Platform: { OS: 'ios' } }))

vi.mock('expo-notifications', () => ({
  DEFAULT_ACTION_IDENTIFIER: 'expo.modules.notifications.actions.DEFAULT',
  setNotificationHandler: vi.fn(),
  addNotificationResponseReceivedListener: vi.fn(),
  getLastNotificationResponseAsync: vi.fn(),
  clearLastNotificationResponse: vi.fn(),
}))

vi.mock('../../../utils/registration', () => ({ getLastPushUserId: vi.fn() }))

vi.mock('expo-router', () => ({ useRouter: vi.fn() }))

vi.mock('react-relay', async () => ({
  ...(await vi.importActual('react-relay')),
  useRelayEnvironment: vi.fn(() => ({})),
  fetchQuery: vi.fn(),
  commitLocalUpdate: vi.fn(),
}))

vi.mock('@baseapp-frontend/graphql', () => ({ reconnectWebSocket: vi.fn() }))

vi.mock('@baseapp-frontend/authentication', () => ({ useCurrentProfile: vi.fn() }))

const { sendToast } = vi.hoisted(() => ({ sendToast: vi.fn() }))
vi.mock('@baseapp-frontend/utils', () => ({ useNotification: () => ({ sendToast }) }))

vi.mock('react-intl', () => ({
  useIntl: () => ({
    formatMessage: (
      { defaultMessage }: { defaultMessage: string },
      values: Record<string, string> = {},
    ) => defaultMessage.replace(/\{(\w+)\}/g, (_: string, key: string) => values[key] ?? ''),
  }),
}))

vi.mock('@baseapp-frontend/authentication/modules/profile/utils', () => ({
  setProfileExpoStorage: vi.fn(),
}))

const mocked = <T>(fn: T) => fn as unknown as Mock

const extra = (overrides: Partial<PushExtra> = {}): PushExtra => ({
  notificationId: null,
  verb: null,
  url: null,
  profileId: null,
  ...overrides,
})

describe('useNotificationResponses', () => {
  const push = vi.fn()
  let listener: ((response: Notifications.NotificationResponse) => void) | undefined

  const response = (identifier: string, data: Record<string, unknown>) =>
    ({
      actionIdentifier: 'expo.modules.notifications.actions.DEFAULT',
      notification: { request: { identifier, content: { data } } },
    }) as unknown as Notifications.NotificationResponse

  // iOS remote push: expo-notifications only fills content.data from userInfo.body.
  const iosResponse = (identifier: string, data: Record<string, unknown>) =>
    ({
      actionIdentifier: 'expo.modules.notifications.actions.DEFAULT',
      notification: {
        request: {
          identifier,
          content: { data: null },
          trigger: { type: 'push', payload: { aps: { alert: 'hi' }, ...data } },
        },
      },
    }) as unknown as Notifications.NotificationResponse

  beforeEach(() => {
    vi.clearAllMocks()
    listener = undefined
    mocked(useRouter).mockReturnValue({ push })
    mocked(useCurrentProfile).mockReturnValue({
      currentProfile: { id: 'P1', name: 'Me', image: null, urlPath: null },
      setCurrentProfile: vi.fn(),
    })
    mocked(Notifications.addNotificationResponseReceivedListener).mockImplementation((cb) => {
      listener = cb
      return { remove: vi.fn() }
    })
  })

  it('dedupes same identifier', async () => {
    const data = { notification_id: 'N1', verb: 'COMMENTS.X', url: '/posts/1', profile_id: 'P1' }
    mocked(Notifications.getLastNotificationResponseAsync).mockResolvedValue(response('X', data))

    renderHook(() => useNotificationResponses({ userId: 'u1', isHydrated: true }))
    await waitFor(() => expect(listener).toBeDefined())
    listener!(response('X', data))

    await waitFor(() => expect(push).toHaveBeenCalledWith('/posts/1'))
    await new Promise((resolve) => {
      setTimeout(resolve, 0)
    })
    expect(push).toHaveBeenCalledTimes(1)
  })

  it('opens an iOS tap from the push trigger payload and marks it read', async () => {
    mocked(commitMarkAsRead).mockImplementation((config) => {
      config.onCompleted({}, null)
      return { dispose: vi.fn() }
    })
    mocked(Notifications.getLastNotificationResponseAsync).mockResolvedValue(
      iosResponse('I', { notification_id: 'N1', verb: 'V', url: '/posts/7', profile_id: 'P1' }),
    )

    renderHook(() => useNotificationResponses({ userId: 'u1', isHydrated: true }))

    await waitFor(() => expect(push).toHaveBeenCalledWith('/posts/7'))
    expect(mocked(commitMarkAsRead).mock.calls[0][0].variables).toEqual({
      input: { read: true, notificationIds: ['N1'] },
    })
  })

  it('opens a pending tap once the matching user is hydrated', async () => {
    mocked(Notifications.getLastNotificationResponseAsync).mockResolvedValue(null)
    setPendingOpen(extra({ url: '/posts/9' }), 'u1')

    const { rerender } = renderHook(
      ({ hydrated }: { hydrated: boolean }) =>
        useNotificationResponses({ userId: 'u1', isHydrated: hydrated }),
      { initialProps: { hydrated: false } },
    )
    expect(push).not.toHaveBeenCalled()
    rerender({ hydrated: true })
    await waitFor(() => expect(push).toHaveBeenCalledWith('/posts/9'))
  })

  it('parks a tap for the last push user when logged out', async () => {
    mocked(getLastPushUserId).mockResolvedValue('u1')
    mocked(Notifications.getLastNotificationResponseAsync).mockResolvedValue(
      response('Y', { url: '/posts/2' }),
    )

    renderHook(() => useNotificationResponses({ userId: null, isHydrated: true }))
    await waitFor(() => expect(getLastPushUserId).toHaveBeenCalled())
    await new Promise((resolve) => {
      setTimeout(resolve, 0)
    })
    expect(push).not.toHaveBeenCalled()
    expect(takePendingOpen('u1')).toEqual(
      expect.objectContaining({ url: '/posts/2', notificationId: null }),
    )
  })

  it('opens a tap whose user hydrates while the last push user is being read', async () => {
    let resolveLastUser: (id: string | null) => void = () => {}
    mocked(getLastPushUserId).mockReturnValue(
      new Promise((resolve) => {
        resolveLastUser = resolve
      }),
    )
    mocked(Notifications.getLastNotificationResponseAsync).mockResolvedValue(
      response('Z', { url: '/posts/3' }),
    )

    const { rerender } = renderHook(
      ({ userId }: { userId: string | null }) =>
        useNotificationResponses({ userId, isHydrated: true }),
      { initialProps: { userId: null as string | null } },
    )
    await waitFor(() => expect(getLastPushUserId).toHaveBeenCalled())
    rerender({ userId: 'u1' })
    resolveLastUser('u1')

    await waitFor(() => expect(push).toHaveBeenCalledWith('/posts/3'))
  })

  describe('profile switch adapters', () => {
    const tapOtherProfile = { notification_id: 'N1', url: '/posts/1', profile_id: 'P2' }

    const profileResult = (canUse: boolean) => ({
      toPromise: () =>
        Promise.resolve({
          profile: { id: 'P2', name: 'Org', image: null, urlPath: { path: '/org' }, canUse },
        }),
    })

    beforeEach(() => {
      mocked(commitMarkAsRead).mockImplementation((config) => {
        config.onCompleted({}, null)
        return { dispose: vi.fn() }
      })
    })

    it('falls back without switching when the profile cannot be used', async () => {
      mocked(fetchQuery).mockReturnValue(profileResult(false))
      mocked(Notifications.getLastNotificationResponseAsync).mockResolvedValue(
        response('P', tapOtherProfile),
      )

      renderHook(() => useNotificationResponses({ userId: 'u1', isHydrated: true }))

      await waitFor(() => expect(push).toHaveBeenCalledWith('/notifications'))
      expect(setProfileExpoStorage).not.toHaveBeenCalled()
      expect(commitMarkAsRead).not.toHaveBeenCalled()
      expect(reconnectWebSocket).not.toHaveBeenCalled()
      expect(sendToast).not.toHaveBeenCalled()
    })

    it('writes storage, invalidates the store and reconnects the socket before navigating', async () => {
      const calls: string[] = []
      mocked(fetchQuery).mockReturnValue(profileResult(true))
      mocked(setProfileExpoStorage).mockImplementation(async () => {
        calls.push('storage')
      })
      mocked(commitLocalUpdate).mockImplementation(() => {
        calls.push('invalidate')
      })
      mocked(reconnectWebSocket).mockImplementation(() => {
        calls.push('reconnect')
      })
      push.mockImplementation((href: string) => {
        calls.push(`navigate:${href}`)
      })
      mocked(Notifications.getLastNotificationResponseAsync).mockResolvedValue(
        response('Q', tapOtherProfile),
      )

      renderHook(() => useNotificationResponses({ userId: 'u1', isHydrated: true }))

      await waitFor(() => expect(push).toHaveBeenCalled())
      expect(calls).toEqual(['storage', 'invalidate', 'reconnect', 'navigate:/posts/1'])
      expect(sendToast).toHaveBeenCalledWith('Switched to Org')
      expect(setProfileExpoStorage).toHaveBeenCalledWith({
        id: 'P2',
        name: 'Org',
        image: null,
        urlPath: '/org',
      })
    })

    it('uses a custom profile-switched message when given', async () => {
      mocked(fetchQuery).mockReturnValue(profileResult(true))
      mocked(Notifications.getLastNotificationResponseAsync).mockResolvedValue(
        response('R', tapOtherProfile),
      )

      renderHook(() =>
        useNotificationResponses({
          userId: 'u1',
          isHydrated: true,
          formatProfileSwitchedMessage: (profile) => `Now acting as ${profile.name}`,
        }),
      )

      await waitFor(() => expect(push).toHaveBeenCalledWith('/posts/1'))
      expect(sendToast).toHaveBeenCalledWith('Now acting as Org')
    })
  })

  it('installs a foreground handler that never sets the badge', async () => {
    mocked(Notifications.getLastNotificationResponseAsync).mockResolvedValue(null)
    renderHook(() => useNotificationResponses({ userId: null, isHydrated: true }))
    const handler = mocked(Notifications.setNotificationHandler).mock.calls[0][0]
    const behavior = await handler.handleNotification({
      request: { content: { data: { verb: 'COMMENTS.X', url: '/posts/1' } } },
    })
    expect(behavior).toEqual(
      expect.objectContaining({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldSetBadge: false,
      }),
    )
  })

  it('suppresses an iOS chat push (data only in the trigger payload) for the open room', async () => {
    setActiveChatRoomId('R1')
    try {
      mocked(Notifications.getLastNotificationResponseAsync).mockResolvedValue(null)
      renderHook(() => useNotificationResponses({ userId: null, isHydrated: true }))
      const handler = mocked(Notifications.setNotificationHandler).mock.calls[0][0]
      const behavior = await handler.handleNotification({
        request: {
          content: { data: null },
          trigger: {
            type: 'push',
            payload: { aps: {}, verb: 'CHATS.NEW_CHAT_MESSAGE', url: '/rooms/R1' },
          },
        },
      })
      expect(behavior).toEqual(
        expect.objectContaining({ shouldShowBanner: false, shouldShowList: false }),
      )
    } finally {
      setActiveChatRoomId(null)
    }
  })
})
