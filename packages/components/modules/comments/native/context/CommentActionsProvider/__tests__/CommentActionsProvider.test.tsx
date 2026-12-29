import { PropsWithChildren } from 'react'

import { render, screen, userEvent, within } from '@baseapp-frontend/test'

import { IntlProvider } from 'react-intl'
import { vi } from 'vitest'

import { CommentItem_comment$data } from '../../../../../../__generated__/CommentItem_comment.graphql'
import CommentActionsProvider, { useCommentActionsContext } from '../index'

const { currentProfile, doubles } = vi.hoisted(() => ({
  currentProfile: { id: 'profile-me' },
  doubles: () => import('../../../../../__shared__/native/__tests__/__utils__/nativeDoubles'),
}))

vi.mock('@baseapp-frontend/authentication', () => ({
  useCurrentProfile: () => ({ currentProfile }),
}))

// The comments barrel pulls in every Relay document; keep the real action descriptors and
// stand in for the rest of what the provider reads from it.
vi.mock('../../../../common/graphql/mutations/CommentPin', () => ({
  useCommentPinMutation: () => [vi.fn(), false],
}))
vi.mock('../../../../common', async () => ({
  useCommentActions: (await import('../../../../common/hooks/useCommentActions')).default,
  useCommentReply: () => ({
    inReplyToId: undefined,
    editingComment: undefined,
    resetCommentReply: vi.fn(),
    resetCommentEdit: vi.fn(),
    setCommentEdit: vi.fn(),
  }),
  toCommentEditTarget: vi.fn(),
}))

// Neighbours with their own tests: the delete dialog and the report flow.
vi.mock('../../../CommentDeleteDialog', () => ({ default: () => null }))
vi.mock('../../../../../reports/native', () => ({
  ReportDrawer: ({ targetId, visible }: { targetId?: string; visible: boolean }) =>
    visible ? <div role="dialog" aria-label={`Report flow for ${targetId}`} /> : null,
}))

// The React Native platform, replaced by DOM stand-ins.
vi.mock('react-native', async () => (await doubles()).reactNative)
vi.mock('react-native-safe-area-context', async () => (await doubles()).safeAreaContext)
vi.mock(
  '@baseapp-frontend/design-system/components/native/drawers',
  async () => (await doubles()).designSystemNative.drawers,
)
vi.mock(
  '@baseapp-frontend/design-system/components/native/icons',
  async () => (await doubles()).designSystemNative.icons,
)
vi.mock(
  '@baseapp-frontend/design-system/components/native/typographies',
  async () => (await doubles()).designSystemNative.typographies,
)
vi.mock(
  '@baseapp-frontend/design-system/components/native/views',
  async () => (await doubles()).designSystemNative.views,
)
vi.mock(
  '@baseapp-frontend/design-system/providers/native',
  async () => (await doubles()).designSystemNative.providers,
)

type Comment = Pick<
  CommentItem_comment$data,
  'id' | 'isPinned' | 'canPin' | 'canChange' | 'canDelete' | 'canReport' | 'profile'
>

const makeComment = (overrides: Partial<Comment> = {}) =>
  ({
    id: 'comment-jane',
    isPinned: false,
    canPin: false,
    canChange: false,
    canDelete: false,
    canReport: true,
    profile: { id: 'profile-jane', name: 'Jane Doe', image: null, urlPath: null },
    ...overrides,
  }) as CommentItem_comment$data

/** Stands in for a comment row: a long press there calls `openCommentActions(comment)`. */
const CommentRow = ({ comment }: { comment: CommentItem_comment$data }) => {
  const { openCommentActions } = useCommentActionsContext()

  return (
    <button type="button" onClick={() => openCommentActions(comment)}>
      long press {comment.id}
    </button>
  )
}

const IntlWrapper = ({ children }: PropsWithChildren) => (
  <IntlProvider locale="en">{children}</IntlProvider>
)

const openActionSheet = async (...comments: CommentItem_comment$data[]) => {
  render(
    <CommentActionsProvider>
      {comments.map((comment) => (
        <CommentRow key={comment.id} comment={comment} />
      ))}
    </CommentActionsProvider>,
    { wrapper: IntlWrapper },
  )
  await userEvent.click(screen.getByRole('button', { name: `long press ${comments[0].id}` }))
}

const reportAction = () => screen.queryByRole('button', { name: 'Report Comment' })

describe('CommentActionsProvider — report action', () => {
  it("offers Report, with the flag icon, on someone else's comment", async () => {
    await openActionSheet(makeComment())

    expect(reportAction()).toBeInTheDocument()
    expect(reportAction()!.querySelector('[data-icon="FlagIcon"]')).toBeInTheDocument()
  })

  it("does not offer Report on the user's own comment, even when every permission passes", async () => {
    await openActionSheet(
      makeComment({
        id: 'comment-mine',
        canChange: true,
        canDelete: true,
        canPin: true,
        profile: { id: 'profile-me', name: 'Me', image: null, urlPath: null },
      }),
    )

    expect(screen.getByRole('button', { name: 'Edit Comment' })).toBeInTheDocument()
    expect(reportAction()).not.toBeInTheDocument()
  })

  it('does not offer Report when the backend denies the report permission', async () => {
    await openActionSheet(makeComment({ canReport: false }))

    expect(screen.getByRole('button', { name: 'Share Comment' })).toBeInTheDocument()
    expect(reportAction()).not.toBeInTheDocument()
  })

  it('opens the report flow for the selected comment, in place of the action sheet', async () => {
    await openActionSheet(makeComment({ id: 'comment-jane' }), makeComment({ id: 'comment-john' }))
    expect(screen.queryByRole('dialog', { name: /Report flow/ })).not.toBeInTheDocument()

    await userEvent.click(reportAction()!)

    expect(screen.getByRole('dialog', { name: 'Report flow for comment-jane' })).toBeInTheDocument()
    expect(reportAction()).not.toBeInTheDocument()
  })

  it('keeps Report among the regular actions, apart from the destructive one', async () => {
    await openActionSheet(makeComment({ canDelete: true }))

    const [regularActions, destructiveActions] = [
      reportAction()!.parentElement!,
      screen.getByRole('button', { name: 'Delete Comment' }).parentElement!,
    ]

    expect(regularActions).not.toBe(destructiveActions)
    expect(
      within(regularActions).getByRole('button', { name: 'Share Comment' }),
    ).toBeInTheDocument()
  })
})
