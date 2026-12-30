import { act, render, screen } from '@baseapp-frontend/test'

import { vi } from 'vitest'

import NotificationBellWithBadge from '../index'

const { useLazyLoadQuery, resume, doubles } = vi.hoisted(() => ({
  useLazyLoadQuery: vi.fn(),
  resume: { app: () => {} },
  doubles: () => import('../../../../__shared__/native/__tests__/__utils__/nativeDoubles'),
}))

vi.mock('react-relay', () => ({ useLazyLoadQuery, useFragment: (_: unknown, ref: unknown) => ref }))
vi.mock('../../../common', () => ({
  NotificationUserMenuFragment: {},
  NotificationsPopoverQuery: {},
  useNotificationsSubscription: vi.fn(),
}))
vi.mock('@baseapp-frontend/utils/hooks/useAppStateSubscription', () => ({
  useAppStateSubscription: (onAppResume: () => void) => {
    resume.app = onAppResume
  },
}))
vi.mock('@baseapp-frontend/design-system/components/native/badges', () => ({
  Badge: ({ children }: { children: string }) => <span>{children}</span>,
}))
vi.mock('@baseapp-frontend/design-system/components/native/icons', () => ({
  BellIcon: () => <span>Bell</span>,
}))
vi.mock(
  '@baseapp-frontend/design-system/components/native/views',
  async () => (await doubles()).designSystemNative.views,
)

const getFetchKey = () => useLazyLoadQuery.mock.lastCall?.[2].fetchKey

describe('NotificationBellWithBadge', () => {
  beforeEach(() => {
    useLazyLoadQuery.mockReset().mockReturnValue({ me: { id: 'me', notificationsUnreadCount: 3 } })
  })

  it('shows the unread count', () => {
    render(<NotificationBellWithBadge />)

    expect(screen.getByText('3')).toBeInTheDocument()
  })

  it('stays without the count when it cannot be loaded, and loads it when the app is resumed', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const now = vi.spyOn(Date, 'now').mockReturnValue(1)
    useLazyLoadQuery.mockImplementation(() => {
      throw new Error('no network')
    })
    render(<NotificationBellWithBadge />)

    expect(screen.getByText('Bell')).toBeInTheDocument()
    const failedFetchKey = getFetchKey()

    useLazyLoadQuery.mockReturnValue({ me: { id: 'me', notificationsUnreadCount: 3 } })
    now.mockReturnValue(2)
    act(() => resume.app())

    expect(screen.getByText('3')).toBeInTheDocument()
    // or Relay would repeat the error
    expect(getFetchKey()).not.toBe(failedFetchKey)
    vi.restoreAllMocks()
  })
})
