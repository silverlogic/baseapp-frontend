import type { Meta, StoryObj } from '@storybook/react'

import CommentItem from '..'
import { withMutationResolver } from '../../../../../.storybook/decorators'
import { mockResolvers as reportMockResolvers } from '../../../../reports/web/ReportDialog/__storybook__/mockResolvers'
import CommentItemWithQuery from './CommentItemWithQuery'
import { mockResolvers } from './mockResolvers'

const meta: Meta<typeof CommentItem> = {
  title: '@baseapp-frontend | components/Comments/CommentItem',
  component: CommentItemWithQuery,
  decorators: [withMutationResolver],
}

export default meta

type Story = StoryObj<typeof CommentItem>

export const DefaultCommentItem: Story = {
  name: 'Default CommentItem',
  parameters: {
    mockResolvers,
  },
}

/** Someone else's comment: hover it and pick "Report Comment" to run the report flow. */
export const ReportableCommentItem: Story = {
  name: 'CommentItem reported by another user',
  parameters: {
    mockResolvers: {
      ...reportMockResolvers,
      Node: () => ({
        ...mockResolvers.Node(),
        isPinned: false,
        canChange: false,
        canDelete: false,
        canPin: false,
        canReport: true,
      }),
    },
  },
}
