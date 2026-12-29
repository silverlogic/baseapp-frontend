import { FC, useEffect, useState } from 'react'

import { useCurrentProfile } from '@baseapp-frontend/authentication'
import { AppBar } from '@baseapp-frontend/design-system/components/native/appbars'
import { View } from '@baseapp-frontend/design-system/components/native/views'
import { useNotification } from '@baseapp-frontend/utils'
import { useAppStateSubscription } from '@baseapp-frontend/utils/hooks/useAppStateSubscription'

import { type Href, useRouter } from 'expo-router'
import { useIntl } from 'react-intl'
import { useFragment, useLazyLoadQuery, useRefetchableFragment } from 'react-relay'

import { ChatRoomFragment$key } from '../../../../../__generated__/ChatRoomFragment.graphql'
import { ChatRoomFragmentRefetchQuery } from '../../../../../__generated__/ChatRoomFragmentRefetchQuery.graphql'
import { ChatRoomQuery as ChatRoomQueryType } from '../../../../../__generated__/ChatRoomQuery.graphql'
import { ChatRoomReportFragment$key } from '../../../../../__generated__/ChatRoomReportFragment.graphql'
import { RoomTitleFragment$key } from '../../../../../__generated__/RoomTitleFragment.graphql'
import { TitleFragment$key } from '../../../../../__generated__/TitleFragment.graphql'
import { getProfilePath } from '../../../../__shared__/common'
import { ReportDrawer } from '../../../../reports/native'
import {
  ChatRoomQuery,
  ChatRoomReportFragment,
  TitleFragment,
  useArchiveChatRoomMutation,
} from '../../../common'
import { ChatRoomFragment } from '../../../common/graphql/fragments/ChatRoom'
import { RoomTitleFragment } from '../../../common/graphql/fragments/RoomTitle'
import { LeaveGroupDialog } from '../../__shared__/LeaveGroupDialog'
import ChatRoomHeader from '../ChatRoomHeader'
import ChatRoomOptions from '../ChatRoomOptions'
import MessagesList from '../MessagesList'
import { ChatRoomPageComponentProps } from './type'

const ChatRoomPageComponent: FC<ChatRoomPageComponentProps> = ({ roomId }) => {
  const router = useRouter()
  const [visible, setVisible] = useState(false)
  const [openConfirmLeaveGroupDialog, setOpenConfirmLeaveGroupDialog] = useState(false)
  const [isReporting, setIsReporting] = useState(false)
  const [commit, isMutationInFlight] = useArchiveChatRoomMutation()
  const { currentProfile } = useCurrentProfile()
  const { sendToast } = useNotification()
  const intl = useIntl()

  const chatRoomRef = useLazyLoadQuery<ChatRoomQueryType>(
    ChatRoomQuery,
    { roomId },
    {
      fetchPolicy: 'store-and-network',
      fetchKey: roomId,
    },
  )

  const [data, refetch] = useRefetchableFragment<
    ChatRoomFragmentRefetchQuery,
    ChatRoomFragment$key
  >(ChatRoomFragment, chatRoomRef.chatRoom)

  useAppStateSubscription(() => {
    refetch({ id: roomId }, { fetchPolicy: 'store-and-network' })
  })

  useEffect(() => {
    if (!data) {
      router.back()
      sendToast(
        intl.formatMessage({
          id: 'messages.chatRoom.loadError',
          defaultMessage: 'Error loading chat room',
        }),
        { type: 'error' },
      )
    }
  }, [data, router, sendToast, intl])
  const roomHeader = useFragment(TitleFragment, data as TitleFragment$key)
  const roomTitle = useFragment<RoomTitleFragment$key>(RoomTitleFragment, roomHeader)
  const report = useFragment<ChatRoomReportFragment$key>(
    ChatRoomReportFragment,
    chatRoomRef.chatRoom,
  )
  const isSoleAdmin = roomTitle?.isSoleAdmin
  const participantsCount = roomTitle?.participantsCount

  if (!data) {
    return null
  }

  const handleChatDetails = () => {
    if (data.isGroup) {
      router.push(`/group-details/${roomId}`)
      return
    }
    router.push(`/single-chat-details/${roomId}`)
  }

  const handleGoToProfile = () => {
    const profilePath = getProfilePath(
      roomTitle?.otherParticipant?.profile?.urlPath?.path,
      roomTitle?.otherParticipant?.profile?.id,
    )
    if (profilePath) router.push(profilePath as Href)
  }

  const renderTitleComponent = () => (
    <ChatRoomHeader roomHeader={roomHeader} onChatDetailsClicked={handleChatDetails} />
  )

  const handleArchiveChat = () => {
    if (currentProfile?.id && roomId) {
      commit({
        variables: {
          input: {
            roomId,
            profileId: currentProfile.id,
            archive: !data.isArchived,
          },
        },
      })
    }
  }

  const handleDeleteChat = () => {
    if (data.isGroup) {
      setOpenConfirmLeaveGroupDialog(true)
      return
    }
    console.log('Not implemented yet.')
  }

  const renderRightAction = (
    <>
      {currentProfile?.id && (
        <LeaveGroupDialog
          open={openConfirmLeaveGroupDialog}
          onClose={() => setOpenConfirmLeaveGroupDialog(false)}
          profileId={currentProfile?.id}
          roomId={roomId}
          removingParticipantId={currentProfile?.id}
          isSoleAdmin={isSoleAdmin ?? false}
          participantsCount={participantsCount}
        />
      )}
      <ChatRoomOptions
        visible={visible}
        setVisible={setVisible}
        isArchived={!!data?.isArchived}
        isGroup={!!data?.isGroup}
        handleArchiveChat={handleArchiveChat}
        isArchiveMutationInFlight={isMutationInFlight}
        handleChatDetails={handleChatDetails}
        handleGoToProfile={handleGoToProfile}
        handleDeleteChat={handleDeleteChat}
        handleReport={report?.canReport ? () => setIsReporting(true) : undefined}
        isReported={!!report?.myReport}
      />
      {/* Kept mounted; its content mounts only while reporting. */}
      <ReportDrawer
        targetId={report?.id}
        visible={isReporting}
        onClose={() => setIsReporting(false)}
      />
    </>
  )

  return (
    <View style={{ flexGrow: 1, flex: 1 }}>
      <AppBar
        titleComponent={renderTitleComponent()}
        onBack={() => router.back()}
        closeComponent={renderRightAction}
      />
      <MessagesList roomRef={data} />
    </View>
  )
}

export default ChatRoomPageComponent
