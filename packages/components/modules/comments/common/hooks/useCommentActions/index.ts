import { useCurrentProfile } from '@baseapp-frontend/authentication'

import { useIntl } from 'react-intl'

import { useCommentPinMutation } from '../../graphql/mutations/CommentPin'
import { CommentAction, UseCommentActionsOptions } from './types'

/**
 * Headless comment action descriptors (share / pin / edit / report / delete): labels, permission
 * gating, and the pin mutation live here; platforms map the descriptors to their own menu
 * UI and icons (web `useCommentOptions` → ActionsOverlay; native `CommentActionSheet`).
 */
const useCommentActions = ({
  comment,
  onEdit,
  onReport,
  onDelete,
  onPinToggled,
  enableShare = true,
  shareDisabled = true,
}: UseCommentActionsOptions): CommentAction[] => {
  const intl = useIntl()
  const [pinComment, isPinningComment] = useCommentPinMutation()
  const { currentProfile } = useCurrentProfile()
  // The backend already denies `report` on the user's own comments; this also covers
  // superusers, for whom every permission check passes.
  const isOwnComment = !!comment?.profile?.id && comment.profile.id === currentProfile?.id

  const handlePinComment = () => {
    if (!comment) return
    pinComment({
      variables: { id: comment.id },
      onCompleted: (_response, errors) => {
        if (!errors) onPinToggled?.()
      },
    })
  }

  const pinMessage = intl.formatMessage({
    id: 'comments.actions.pin',
    defaultMessage: 'Pin Comment',
  })
  const unpinMessage = intl.formatMessage({
    id: 'comments.actions.unpin',
    defaultMessage: 'Unpin Comment',
  })

  return [
    {
      id: 'share',
      label: intl.formatMessage({
        id: 'comments.actions.share',
        defaultMessage: 'Share Comment',
      }),
      hasPermission: enableShare,
      disabled: shareDisabled,
      closeOnSelect: true,
      onSelect: () => {},
    },
    {
      id: 'pin',
      label: comment?.isPinned ? unpinMessage : pinMessage,
      hasPermission: comment?.canPin,
      disabled: isPinningComment,
      closeOnSelect: true,
      onSelect: handlePinComment,
    },
    {
      id: 'edit',
      label: intl.formatMessage({
        id: 'comments.actions.edit',
        defaultMessage: 'Edit Comment',
      }),
      hasPermission: comment?.canChange,
      disabled: false,
      closeOnSelect: true,
      onSelect: onEdit,
    },
    ...(onReport
      ? [
          {
            id: 'report' as const,
            label: intl.formatMessage({
              id: 'comments.actions.report',
              defaultMessage: 'Report Comment',
            }),
            hasPermission: !!comment?.canReport && !isOwnComment,
            disabled: false,
            closeOnSelect: true,
            onSelect: onReport,
          },
        ]
      : []),
    ...(onDelete
      ? [
          {
            id: 'delete' as const,
            label: intl.formatMessage({
              id: 'comments.actions.delete',
              defaultMessage: 'Delete Comment',
            }),
            hasPermission: comment?.canDelete,
            disabled: false,
            isDestructive: true,
            closeOnSelect: true,
            onSelect: onDelete,
          },
        ]
      : []),
  ]
}

export default useCommentActions
