import { useJWTUser } from '@baseapp-frontend/authentication'
import { LOGOUT_EVENT, useEventSubscription } from '@baseapp-frontend/utils'

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { getPermissionsAsync } from 'expo-notifications'
import { useRootNavigationState } from 'expo-router'
import { AppState } from 'react-native'
import { useLazyLoadQuery } from 'react-relay'
import { type Mock, vi } from 'vitest'

import PushNotificationsManager from '..'
import { useNotificationsSubscription } from '../../../../common'
import { shouldShowPrePrompt } from '../../../../common/utils/shouldShowPrePrompt'
import { loadPrePromptState } from '../../../utils/prePromptStorage'
import { unregisterCurrentDevice } from '../../../utils/registration'
import { setupAndroidChannels } from '../../../utils/setupAndroidChannels'
import { syncBadge } from '../../../utils/syncBadge'
import useNotificationResponses from '../../useNotificationResponses'
import usePushTokenRegistration from '../../usePushTokenRegistration'

vi.mock('@baseapp-frontend/authentication', () => ({ useJWTUser: vi.fn() }))

vi.mock('../../../../common', () => ({ useNotificationsSubscription: vi.fn() }))
vi.mock('../../../../common/graphql/queries/UnreadNotificationsSync', () => ({
  UnreadNotificationsSyncQuery: {},
}))

vi.mock('@baseapp-frontend/utils', () => ({
  LOGOUT_EVENT: 'logout',
  useEventSubscription: vi.fn(),
}))

vi.mock('react-native', () => ({ AppState: { addEventListener: vi.fn() } }))

vi.mock('expo-notifications', () => ({ getPermissionsAsync: vi.fn() }))

vi.mock('expo-router', () => ({ useRootNavigationState: vi.fn() }))

vi.mock('react-intl', () => ({ useIntl: vi.fn(() => ({ formatMessage: vi.fn() })) }))

vi.mock('react-relay', () => ({ useLazyLoadQuery: vi.fn() }))

vi.mock('../../../utils/syncBadge', () => ({ syncBadge: vi.fn(() => Promise.resolve()) }))
vi.mock('../../../utils/setupAndroidChannels', () => ({ setupAndroidChannels: vi.fn() }))
vi.mock('../../useNotificationResponses', () => ({ default: vi.fn() }))
vi.mock('../../usePushTokenRegistration', () => ({ default: vi.fn() }))
vi.mock('../../../utils/prePromptStorage', () => ({ loadPrePromptState: vi.fn() }))
vi.mock('../../../../common/utils/shouldShowPrePrompt', () => ({ shouldShowPrePrompt: vi.fn() }))
vi.mock('../../../utils/registration', () => ({
  unregisterCurrentDevice: vi.fn(),
}))
vi.mock('../../PushPermissionPrePrompt', () => ({
  __esModule: true,
  default: ({
    visible,
    userId,
    onClose,
  }: {
    visible: boolean
    userId: string
    onClose: VoidFunction
  }) =>
    visible ? (
      <button type="button" onClick={onClose}>
        {`pre-prompt:${userId}`}
      </button>
    ) : null,
}))

const mocked = <T,>(fn: T) => fn as unknown as Mock

type TestUser = { id: number; emailVerificationRequired?: boolean; isEmailVerified?: boolean }

// What the template passes: no pre-prompt while the email is unverified.
const isEmailUnverified = (user?: TestUser | null) =>
  (user?.emailVerificationRequired && !user?.isEmailVerified) ?? false
const canOfferPrePrompt = (user: TestUser) => !isEmailUnverified(user)

const setAuth = (user: TestUser | undefined, isLoading = false) =>
  mocked(useJWTUser).mockReturnValue({ user, isLoading })

const lastCall = (fn: unknown) => mocked(fn).mock.calls.at(-1)

const me = (notificationsUnreadCount: number) => ({
  me: { id: 'VXNlcjo0Mg==', notificationsUnreadCount },
})

describe('PushNotificationsManager', () => {
  let appStateHandlers: ((state: string) => void)[]

  beforeEach(() => {
    vi.clearAllMocks()
    appStateHandlers = []
    mocked(AppState.addEventListener).mockImplementation((_: string, cb: (s: string) => void) => {
      appStateHandlers.push(cb)
      return { remove: vi.fn() }
    })
    setAuth(undefined)
    mocked(useRootNavigationState).mockReturnValue({ key: 'root' })
    mocked(useLazyLoadQuery).mockReturnValue(me(3))
    mocked(setupAndroidChannels).mockResolvedValue(undefined)
    mocked(loadPrePromptState).mockResolvedValue({ dismissCount: 0, lastDismissedAt: null })
    mocked(getPermissionsAsync).mockResolvedValue({ status: 'undetermined' })
    mocked(shouldShowPrePrompt).mockReturnValue(false)
  })

  it('does not register a device or load the badge without a user', async () => {
    render(<PushNotificationsManager />)
    await act(async () => {})
    expect(lastCall(usePushTokenRegistration)).toEqual([{ userId: null }])
    expect(setupAndroidChannels).not.toHaveBeenCalled()
    expect(useLazyLoadQuery).not.toHaveBeenCalled()
    expect(useNotificationsSubscription).not.toHaveBeenCalled()
    expect(loadPrePromptState).not.toHaveBeenCalled()
  })

  it('registers the logged-in user and sets up channels once', async () => {
    setAuth({ id: 42 })
    const { rerender } = render(<PushNotificationsManager />)
    rerender(<PushNotificationsManager />)
    await act(async () => {})
    expect(lastCall(usePushTokenRegistration)).toEqual([{ userId: '42' }])
    expect(setupAndroidChannels).toHaveBeenCalledTimes(1)
  })

  it('subscribes to live notifications and syncs the badge with the unread count', async () => {
    setAuth({ id: 42 })
    render(<PushNotificationsManager />)
    await waitFor(() => expect(syncBadge).toHaveBeenCalledWith(3))
    expect(useLazyLoadQuery).toHaveBeenCalledWith(
      expect.anything(),
      {},
      { fetchPolicy: 'store-and-network', fetchKey: 0 },
    )
    expect(useNotificationsSubscription).toHaveBeenCalledWith('VXNlcjo0Mg==')
  })

  it('re-syncs the badge when the unread count changes', async () => {
    setAuth({ id: 42 })
    const { rerender } = render(<PushNotificationsManager />)
    await waitFor(() => expect(syncBadge).toHaveBeenCalledWith(3))
    mocked(useLazyLoadQuery).mockReturnValue(me(0))
    rerender(<PushNotificationsManager />)
    await waitFor(() => expect(syncBadge).toHaveBeenLastCalledWith(0))
  })

  describe('unread sync recovery', () => {
    // React retries a failed render once, so the query keeps failing until "back online".
    let offline: boolean
    const failOnce = () => {
      offline = true
      mocked(useLazyLoadQuery).mockImplementation(() => {
        if (offline) throw new Error('offline')
        return me(3)
      })
    }
    const goOnline = () => {
      offline = false
    }

    beforeEach(() => {
      vi.spyOn(console, 'error').mockImplementation(() => {})
      vi.spyOn(console, 'warn').mockImplementation(() => {})
    })

    it('retries a failed unread query when the app returns to the foreground', async () => {
      setAuth({ id: 42 })
      failOnce()
      render(<PushNotificationsManager />)
      await act(async () => {})
      expect(syncBadge).not.toHaveBeenCalled()
      const calls = mocked(useLazyLoadQuery).mock.calls.length

      goOnline()
      act(() => appStateHandlers.forEach((handler) => handler('active')))
      await waitFor(() => expect(syncBadge).toHaveBeenCalledWith(3))
      expect(mocked(useLazyLoadQuery).mock.calls.length).toBeGreaterThan(calls)
    })

    it('retries with a new fetchKey so Relay does not rethrow the cached error', async () => {
      setAuth({ id: 42 })
      failOnce()
      render(<PushNotificationsManager />)
      await act(async () => {})
      expect(lastCall(useLazyLoadQuery)?.[2]).toEqual({
        fetchPolicy: 'store-and-network',
        fetchKey: 0,
      })

      goOnline()
      act(() => appStateHandlers.forEach((handler) => handler('active')))
      await waitFor(() => expect(syncBadge).toHaveBeenCalledWith(3))
      expect(lastCall(useLazyLoadQuery)?.[2]).toEqual({
        fetchPolicy: 'store-and-network',
        fetchKey: 1,
      })
    })

    it('does not retry on background transitions', async () => {
      setAuth({ id: 42 })
      failOnce()
      render(<PushNotificationsManager />)
      await act(async () => {})
      goOnline()
      act(() => appStateHandlers.forEach((handler) => handler('background')))
      await act(async () => {})
      expect(syncBadge).not.toHaveBeenCalled()
    })

    it('retries a failed unread query when the user changes', async () => {
      setAuth({ id: 42 })
      failOnce()
      const { rerender } = render(<PushNotificationsManager />)
      await act(async () => {})
      expect(syncBadge).not.toHaveBeenCalled()

      goOnline()
      setAuth({ id: 7 })
      rerender(<PushNotificationsManager />)
      await waitFor(() => expect(syncBadge).toHaveBeenCalledWith(3))
    })
  })

  it('unregisters the device on LOGOUT_EVENT', () => {
    render(<PushNotificationsManager />)
    const [event, callback] = lastCall(useEventSubscription)!
    expect(event).toBe(LOGOUT_EVENT)
    callback()
    expect(unregisterCurrentDevice).toHaveBeenCalledTimes(1)
  })

  describe('notification responses', () => {
    it('is hydrated once auth is resolved and the root navigator is ready', () => {
      setAuth({ id: 42 })
      render(<PushNotificationsManager />)
      expect(lastCall(useNotificationResponses)).toEqual([{ userId: '42', isHydrated: true }])
    })

    it('is not hydrated before the root navigator is ready', () => {
      setAuth({ id: 42 })
      mocked(useRootNavigationState).mockReturnValue(undefined)
      render(<PushNotificationsManager />)
      expect(lastCall(useNotificationResponses)).toEqual([{ userId: '42', isHydrated: false }])
    })

    it('is not hydrated while auth is loading', () => {
      setAuth({ id: 42 }, true)
      render(<PushNotificationsManager />)
      expect(lastCall(useNotificationResponses)).toEqual([{ userId: '42', isHydrated: false }])
    })

    it('keeps the last resolved user while auth reloads without data', () => {
      setAuth({ id: 42 })
      const { rerender } = render(<PushNotificationsManager />)
      setAuth(undefined, true)
      rerender(<PushNotificationsManager />)
      expect(lastCall(useNotificationResponses)).toEqual([{ userId: '42', isHydrated: false }])
    })

    it('passes null once auth resolves to logged out', () => {
      render(<PushNotificationsManager />)
      expect(lastCall(useNotificationResponses)).toEqual([{ userId: null, isHydrated: true }])
    })
  })

  describe('pre-prompt', () => {
    it('shows when logged in, hydrated and allowed', async () => {
      setAuth({ id: 42 })
      mocked(shouldShowPrePrompt).mockReturnValue(true)
      render(<PushNotificationsManager />)
      expect(await screen.findByText('pre-prompt:42')).toBeTruthy()
      expect(shouldShowPrePrompt).toHaveBeenCalledWith(
        { dismissCount: 0, lastDismissedAt: null },
        'undetermined',
        expect.any(Number),
        undefined,
      )
    })

    it('stays hidden when not allowed', async () => {
      setAuth({ id: 42 })
      render(<PushNotificationsManager />)
      await waitFor(() => expect(shouldShowPrePrompt).toHaveBeenCalled())
      expect(screen.queryByText('pre-prompt:42')).toBeNull()
    })

    it('is not evaluated before hydration', async () => {
      setAuth({ id: 42 })
      mocked(useRootNavigationState).mockReturnValue(undefined)
      mocked(shouldShowPrePrompt).mockReturnValue(true)
      render(<PushNotificationsManager />)
      await act(async () => {})
      expect(loadPrePromptState).not.toHaveBeenCalled()
      expect(screen.queryByText('pre-prompt:42')).toBeNull()
    })

    it('is re-evaluated for a different user', async () => {
      setAuth({ id: 42 })
      mocked(shouldShowPrePrompt).mockReturnValue(true)
      const { rerender } = render(<PushNotificationsManager />)
      fireEvent.click(await screen.findByText('pre-prompt:42'))

      setAuth({ id: 7 })
      rerender(<PushNotificationsManager />)
      expect(await screen.findByText('pre-prompt:7')).toBeTruthy()
      expect(loadPrePromptState).toHaveBeenCalledTimes(2)
    })

    it('is not offered to a user with an unverified email', async () => {
      setAuth({ id: 42, emailVerificationRequired: true, isEmailVerified: false })
      mocked(shouldShowPrePrompt).mockReturnValue(true)
      render(<PushNotificationsManager canOfferPrePrompt={canOfferPrePrompt} />)
      await act(async () => {})
      expect(loadPrePromptState).not.toHaveBeenCalled()
      expect(screen.queryByText('pre-prompt:42')).toBeNull()
      expect(lastCall(usePushTokenRegistration)).toEqual([{ userId: '42' }])
    })

    it('is offered once the email is verified', async () => {
      setAuth({ id: 42, emailVerificationRequired: true, isEmailVerified: false })
      mocked(shouldShowPrePrompt).mockReturnValue(true)
      const { rerender } = render(
        <PushNotificationsManager canOfferPrePrompt={canOfferPrePrompt} />,
      )
      await act(async () => {})
      setAuth({ id: 42, emailVerificationRequired: true, isEmailVerified: true })
      rerender(<PushNotificationsManager canOfferPrePrompt={canOfferPrePrompt} />)
      expect(await screen.findByText('pre-prompt:42')).toBeTruthy()
    })

    it('hides for the rest of the session once closed', async () => {
      setAuth({ id: 42 })
      mocked(shouldShowPrePrompt).mockReturnValue(true)
      const { rerender } = render(<PushNotificationsManager />)
      fireEvent.click(await screen.findByText('pre-prompt:42'))
      expect(screen.queryByText('pre-prompt:42')).toBeNull()

      // Logging out and back in must not re-offer it in the same session.
      setAuth(undefined)
      rerender(<PushNotificationsManager />)
      setAuth({ id: 42 })
      rerender(<PushNotificationsManager />)
      await act(async () => {})
      expect(loadPrePromptState).toHaveBeenCalledTimes(1)
      expect(screen.queryByText('pre-prompt:42')).toBeNull()
    })

    it('is offered to every user when no canOfferPrePrompt is given', async () => {
      setAuth({ id: 42, emailVerificationRequired: true, isEmailVerified: false })
      mocked(shouldShowPrePrompt).mockReturnValue(true)
      render(<PushNotificationsManager />)
      expect(await screen.findByText('pre-prompt:42')).toBeTruthy()
    })

    it('evaluates with a custom cadence when one is given', async () => {
      setAuth({ id: 42 })
      const cadence = { maxDismissals: 1, reOfferAfterMs: 1000 }
      render(<PushNotificationsManager prePromptCadence={cadence} />)
      await waitFor(() =>
        expect(shouldShowPrePrompt).toHaveBeenCalledWith(
          { dismissCount: 0, lastDismissedAt: null },
          'undetermined',
          expect.any(Number),
          cadence,
        ),
      )
    })
  })

  it('passes custom android channels and profile-switched message through', async () => {
    setAuth({ id: 42 })
    const channels = [{ id: 'alerts', name: { id: 'x', defaultMessage: 'Alerts' }, importance: 4 }]
    const format = () => 'switched'
    render(
      <PushNotificationsManager androidChannels={channels} formatProfileSwitchedMessage={format} />,
    )
    await act(async () => {})
    expect(lastCall(setupAndroidChannels)).toEqual([expect.anything(), channels])
    expect(lastCall(useNotificationResponses)).toEqual([
      { userId: '42', isHydrated: true, formatProfileSwitchedMessage: format },
    ])
  })
})
