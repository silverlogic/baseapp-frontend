import { ReactNode } from 'react'

import { renderHook } from '@testing-library/react'
import { IntlProvider } from 'react-intl'
import { vi } from 'vitest'

import useCommentActions from '../index'
import { UseCommentActionsOptions } from '../types'

const currentProfile = vi.hoisted(() => ({ id: 'profile-me' as string | undefined }))

vi.mock('@baseapp-frontend/authentication', () => ({
  useCurrentProfile: () => ({
    currentProfile: currentProfile.id ? { id: currentProfile.id } : null,
  }),
}))

vi.mock('../../../graphql/mutations/CommentPin', () => ({
  useCommentPinMutation: () => [vi.fn(), false],
}))

type Comment = NonNullable<UseCommentActionsOptions['comment']>

const makeComment = (overrides: Partial<Comment> = {}): Comment => ({
  id: 'comment-1',
  isPinned: false,
  canPin: false,
  canChange: false,
  canDelete: false,
  canReport: true,
  profile: { id: 'profile-someone-else', name: 'Someone', image: null, urlPath: null },
  ...overrides,
})

const wrapper = ({ children }: { children: ReactNode }) => (
  <IntlProvider locale="en">{children}</IntlProvider>
)

const renderActions = (options: Partial<UseCommentActionsOptions>) =>
  renderHook(() => useCommentActions({ comment: makeComment(), onEdit: vi.fn(), ...options }), {
    wrapper,
  }).result.current

const reportAction = (actions: ReturnType<typeof useCommentActions>) =>
  actions.find((action) => action.id === 'report')

describe('useCommentActions — report', () => {
  beforeEach(() => {
    currentProfile.id = 'profile-me'
  })

  it('offers no report action when the platform passes no onReport', () => {
    expect(reportAction(renderActions({}))).toBeUndefined()
  })

  it("offers reporting someone else's comment and calls onReport", () => {
    const onReport = vi.fn()
    const action = reportAction(renderActions({ onReport }))

    expect(action).toMatchObject({ label: 'Report Comment', hasPermission: true })
    action?.onSelect()
    expect(onReport).toHaveBeenCalledTimes(1)
  })

  it('hides the report action without the report permission', () => {
    const action = reportAction(
      renderActions({ onReport: vi.fn(), comment: makeComment({ canReport: false }) }),
    )

    expect(action?.hasPermission).toBe(false)
  })

  it('hides the report action on a comment posted as the current profile', () => {
    const action = reportAction(
      renderActions({
        onReport: vi.fn(),
        comment: makeComment({
          profile: { id: 'profile-me', name: 'Me', image: null, urlPath: null },
        }),
      }),
    )

    expect(action?.hasPermission).toBe(false)
  })

  it('keeps the report action when no profile is selected', () => {
    currentProfile.id = undefined
    const action = reportAction(renderActions({ onReport: vi.fn() }))

    expect(action?.hasPermission).toBe(true)
  })
})
