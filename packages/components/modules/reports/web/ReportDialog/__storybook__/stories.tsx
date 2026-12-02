import { useState } from 'react'

import { Button } from '@mui/material'
import type { Meta, StoryObj } from '@storybook/react'

import ReportDialog from '..'
import { withMutationResolver } from '../../../../../.storybook/decorators'
import { ReportDialogProps } from '../types'
import { mockResolvers } from './mockResolvers'

const ReportDialogStory = (props: Pick<ReportDialogProps, 'targetId'>) => {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button onClick={() => setOpen(true)}>Report</Button>
      <ReportDialog {...props} open={open} onClose={() => setOpen(false)} />
    </>
  )
}

const meta: Meta<typeof ReportDialogStory> = {
  title: '@baseapp-frontend | components/Reports/ReportDialog',
  component: ReportDialogStory,
  decorators: [withMutationResolver],
  args: {
    targetId: 'comment-1',
  },
}

export default meta

type Story = StoryObj<typeof ReportDialogStory>

export const Default: Story = {
  name: 'ReportDialog',
  parameters: {
    mockResolvers,
  },
}

export const WithMutationError: Story = {
  name: 'ReportDialog with a failed report',
  parameters: {
    mockResolvers,
    mutationError: 'You cannot report yourself',
  },
}
