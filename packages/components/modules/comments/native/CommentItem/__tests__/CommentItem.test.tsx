import { render, screen, userEvent } from '@baseapp-frontend/test'

import { IntlProvider } from 'react-intl'
import { vi } from 'vitest'

import { CommentItem_comment$key } from '../../../../../__generated__/CommentItem_comment.graphql'
import CommentItem from '../index'

const { push, useCommentItem, doubles } = vi.hoisted(() => ({
  push: vi.fn(),
  useCommentItem: vi.fn(),
  doubles: () => import('../../../../__shared__/native/__tests__/__utils__/nativeDoubles'),
}))

vi.mock('expo-router', () => ({ useRouter: () => ({ push }) }))
vi.mock('../../../common', () => ({ DEFAULT_MAX_THREAD_DEPTH: 3, useCommentItem }))
vi.mock('../../context/CommentActionsProvider', () => ({
  useCommentActionsContext: () => ({ openCommentActions: vi.fn() }),
}))

// The shared barrel pulls in Relay documents; the component only needs the path helper.
vi.mock('../../../../__shared__/common', () =>
  vi.importActual('../../../../__shared__/common/utils'),
)

// Children with their own Relay data
vi.mock('../../../../__shared__/native', () => ({ Timestamp: () => null }))
vi.mock('../../../../files/native', () => ({ AttachedFilesList: () => null }))
vi.mock('../../CommentShowRepliesButton', () => ({ default: () => null }))
vi.mock('../CommentPinBadge', () => ({ default: () => null }))
vi.mock('../CommentReactionButton', () => ({ default: () => null }))
vi.mock('../CommentReplyButton', () => ({ default: () => null }))

// The React Native platform, replaced by DOM stand-ins.
vi.mock('react-native', async () => (await doubles()).reactNative)
vi.mock('@baseapp-frontend/design-system/components/native/avatars', () => ({
  AvatarWithPlaceholder: () => null,
}))
vi.mock(
  '@baseapp-frontend/design-system/components/native/typographies',
  async () => (await doubles()).designSystemNative.typographies,
)
vi.mock(
  '@baseapp-frontend/design-system/components/native/views',
  async () => (await doubles()).designSystemNative.views,
)

const pressAuthor = async (path: string | null, hasUser = true) => {
  useCommentItem.mockReturnValue({
    comment: {
      id: 'comment-1',
      body: 'Hello',
      profile: { id: 'profile-1', name: 'Jane Doe', urlPath: path ? { path } : null },
    },
    hasUser,
  })
  render(
    <IntlProvider locale="en">
      <CommentItem comment={{} as CommentItem_comment$key} />
    </IntlProvider>,
  )
  await userEvent.click(screen.getByText('Jane Doe'))
}

describe('CommentItem', () => {
  beforeEach(() => push.mockClear())

  it("opens the author's own path", async () => {
    await pressAuthor('/jane-doe')
    expect(push).toHaveBeenCalledWith('/jane-doe')
  })

  it('opens the author by id when the profile has no path', async () => {
    await pressAuthor(null)
    expect(push).toHaveBeenCalledWith('/profile/profile-1')
  })

  it('does not navigate for a deleted user', async () => {
    await pressAuthor(null, false)
    expect(push).not.toHaveBeenCalled()
  })
})
