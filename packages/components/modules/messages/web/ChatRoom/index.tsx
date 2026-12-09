'use client'

import { FC, Suspense } from 'react'

import { LoadingState } from '@baseapp-frontend/design-system/components/web/displays'

import { FormattedMessage } from 'react-intl'
import { useLazyLoadQuery } from 'react-relay'

import { ChatRoomQuery as ChatRoomQueryType } from '../../../../__generated__/ChatRoomQuery.graphql'
import { ChatRoomQuery } from '../../common'
import DefaultMessagesList from '../MessagesList'
import DefaultSendMessage from '../SendMessage'
import ChatRoomHeader from './ChatRoomHeader'
import { ChatBodyContainer, ChatRoomContainer } from './styled'
import { ChatRoomProps } from './types'

const ChatRoom: FC<ChatRoomProps> = ({
  roomId,
  MessagesList = DefaultMessagesList,
  MessagesListProps = {},
  SendMessage = DefaultSendMessage,
  SendMessageProps = {},
  onDisplayGroupDetailsClicked,
  onDisplayProfileSummaryClicked,
}) => {
  // TODO: pre load this query and instead of lazyload
  const { chatRoom } = useLazyLoadQuery<ChatRoomQueryType>(
    ChatRoomQuery,
    {
      roomId,
    },
    {
      fetchPolicy: 'store-and-network',
      fetchKey: roomId,
    },
  )

  // TODO: handle error for chatRoom
  if (!chatRoom) {
    return (
      <div>
        <FormattedMessage id="messages.chatRoom.notFound" defaultMessage="Chat room not found" />
      </div>
    )
  }

  return (
    <ChatRoomContainer>
      <ChatRoomHeader
        isArchived={!!chatRoom.isArchived}
        participantsCount={chatRoom.participantsCount}
        roomTitleRef={chatRoom}
        roomReportRef={chatRoom}
        onDisplayGroupDetailsClicked={onDisplayGroupDetailsClicked}
        onDisplayProfileSummaryClicked={onDisplayProfileSummaryClicked}
        roomId={roomId}
      />
      <ChatBodyContainer>
        <MessagesList roomRef={chatRoom} {...MessagesListProps} />
        {/* keyed by room so each conversation loads its own saved draft instead of the previous room's text */}
        <SendMessage key={roomId} roomId={roomId} {...SendMessageProps} />
      </ChatBodyContainer>
    </ChatRoomContainer>
  )
}

const SuspendedChatRoom: FC<ChatRoomProps> = (props) => (
  <Suspense fallback={<LoadingState />}>
    <ChatRoom {...props} />
  </Suspense>
)

export default SuspendedChatRoom
