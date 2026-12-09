import { BoxProps } from '@mui/material'

import { ChatRoomReportFragment$key } from '../../../../../__generated__/ChatRoomReportFragment.graphql'
import { SingleChatDetailsFragment$key } from '../../../../../__generated__/SingleChatDetailsFragment.graphql'

export interface ChatRoomHeaderProps {
  isArchived: boolean
  participantsCount: number
  roomTitleRef: SingleChatDetailsFragment$key
  /** Room data for the "Report" option; it is hidden when omitted. */
  roomReportRef?: ChatRoomReportFragment$key | null
  onDisplayGroupDetailsClicked: VoidFunction
  onDisplayProfileSummaryClicked: VoidFunction
  roomId?: string
}

export interface ChatTitleContainerProps extends BoxProps {
  isClickable: boolean
}
