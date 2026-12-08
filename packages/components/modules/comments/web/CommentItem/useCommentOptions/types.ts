import { CommentItem_comment$data } from '../../../../../__generated__/CommentItem_comment.graphql'

export interface UseCommentOptionsParams {
  comment?: CommentItem_comment$data
  onEdit: () => void
  onReport?: () => void
  enableShare?: boolean
}
