import { FC, useState } from 'react'

import { useCurrentProfile } from '@baseapp-frontend/authentication'
import { AvatarWithPlaceholder } from '@baseapp-frontend/design-system/components/web/avatars'
import { IconButton } from '@baseapp-frontend/design-system/components/web/buttons'
import { ThreeDotsIcon } from '@baseapp-frontend/design-system/components/web/icons'
import { Iconify } from '@baseapp-frontend/design-system/components/web/images'
import { Popover } from '@baseapp-frontend/design-system/components/web/popovers'
import { TypographyWithEllipsis } from '@baseapp-frontend/design-system/components/web/typographies'
import { usePopover } from '@baseapp-frontend/design-system/hooks/common'
import { useResponsive } from '@baseapp-frontend/design-system/hooks/web'

import { Box, Typography } from '@mui/material'
import { useIntl } from 'react-intl'
import { useFragment } from 'react-relay'

import { ChatRoomReportFragment$key } from '../../../../../__generated__/ChatRoomReportFragment.graphql'
import {
  ChatRoomReportFragment,
  useArchiveChatRoomMutation,
  useChatRoom,
  useSingleChatDetails,
} from '../../../common'
import LeaveGroupDialog from '../../__shared__/LeaveGroupDialog'
import { SHARED_MESSAGES } from '../../__shared__/constants'
import { getParticipantCountLabel } from '../../__shared__/utils'
import ChatRoomOptions from './ChatRoomOptions'
import { BackButtonContainer, ChatHeaderContainer, ChatTitleContainer } from './styled'
import { ChatRoomHeaderProps } from './types'

const ChatRoomHeader: FC<ChatRoomHeaderProps> = ({
  isArchived,
  participantsCount,
  roomTitleRef,
  roomReportRef,
  onDisplayGroupDetailsClicked,
  onDisplayProfileSummaryClicked,
  roomId,
}) => {
  const intl = useIntl()
  const [open, setOpen] = useState(false)
  const { currentProfile } = useCurrentProfile()

  const isUpToMd = useResponsive('up', 'md')
  const { resetChatRoom } = useChatRoom()

  const { isGroup, isSoleAdmin, title, image, isDeletedUser } = useSingleChatDetails(roomTitleRef)
  const report = useFragment<ChatRoomReportFragment$key>(ChatRoomReportFragment, roomReportRef)
  const members = getParticipantCountLabel(intl, participantsCount)
  const popover = usePopover()
  const [commit, isMutationInFlight] = useArchiveChatRoomMutation()

  const toggleArchiveChatroom = () => {
    popover.onClose()
    if (currentProfile?.id && roomId) {
      commit({
        variables: {
          input: {
            roomId,
            profileId: currentProfile.id,
            archive: !isArchived,
          },
        },
      })
    }
  }

  const onChatRoomOptionsClicked = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()
    popover.onOpen(e)
  }

  return (
    <>
      <LeaveGroupDialog
        open={open}
        onClose={() => setOpen(false)}
        profileId={currentProfile?.id ?? ''}
        roomId={roomId}
        isSoleAdmin={isSoleAdmin ?? false}
        participantsCount={participantsCount}
      />
      <ChatHeaderContainer>
        {isUpToMd ? (
          <div />
        ) : (
          <BackButtonContainer>
            <IconButton
              aria-label={intl.formatMessage({
                id: 'messages.chatRoom.header.backAriaLabel',
                defaultMessage: 'return to chat room list',
              })}
              onClick={resetChatRoom}
              sx={{ maxWidth: 'fit-content' }}
            >
              <Iconify icon="eva:arrow-ios-back-fill" width={24} />
            </IconButton>
          </BackButtonContainer>
        )}
        <ChatTitleContainer
          onClick={isGroup ? onDisplayGroupDetailsClicked : undefined}
          isClickable={isGroup}
        >
          <AvatarWithPlaceholder
            width={32}
            height={32}
            src={image}
            sx={{ border: 'none', alignSelf: 'center', justifySelf: 'center' }}
          />
          <Box>
            <TypographyWithEllipsis
              component="span"
              variant="subtitle2"
              maxWidth={isUpToMd ? '300px' : '200px'}
              sx={{
                float: 'left',
                clear: 'left',
              }}
            >
              {isDeletedUser ? intl.formatMessage(SHARED_MESSAGES.deletedUser) : title}
            </TypographyWithEllipsis>
            {isGroup && (
              <Typography component="span" variant="caption" sx={{ float: 'left', clear: 'left' }}>
                {members}
              </Typography>
            )}
          </Box>
          <Box>
            <IconButton
              onClick={onChatRoomOptionsClicked}
              aria-label={intl.formatMessage({
                id: 'messages.chatRoom.header.optionsAriaLabel',
                defaultMessage: 'Show chatroom options',
              })}
            >
              <ThreeDotsIcon sx={{ fontSize: '24px' }} />
            </IconButton>
            <Popover
              open={popover.open}
              onClose={popover.onClose}
              slotProps={{
                root: { onClick: (e: React.MouseEvent<HTMLDivElement>) => e.stopPropagation() },
              }}
            >
              <ChatRoomOptions
                isArchived={isArchived}
                isArchiveMutationInFlight={isMutationInFlight}
                isGroup={isGroup}
                onArchiveClicked={toggleArchiveChatroom}
                onDetailsClicked={() => {
                  popover.onClose()
                  onDisplayGroupDetailsClicked()
                }}
                onLeaveClicked={() => {
                  popover.onClose()
                  setOpen(true)
                }}
                onContactDetailsClicked={() => {
                  popover.onClose()
                  onDisplayProfileSummaryClicked()
                }}
                roomId={report?.id}
                canReport={!!report?.canReport}
                isReported={!!report?.myReport}
                onReportClosed={popover.onClose}
              />
            </Popover>
          </Box>
        </ChatTitleContainer>
      </ChatHeaderContainer>
    </>
  )
}

export default ChatRoomHeader
