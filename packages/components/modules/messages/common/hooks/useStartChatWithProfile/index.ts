import { useContext, useEffect, useRef } from 'react'

import { useCurrentProfile } from '@baseapp-frontend/authentication'
import { useNotification } from '@baseapp-frontend/utils'

import { ConnectionHandler, Disposable, useMutation, useRelayEnvironment } from 'react-relay'

import { CreateChatRoomMutation } from '../../../../../__generated__/CreateChatRoomMutation.graphql'
import { ChatRoomContext } from '../../context/ChatRoomProvider'
import { CreateChatRoomMutationQuery } from '../../graphql/mutations/CreateChatRoom'
import { UseStartChatWithProfileOptions, UseStartChatWithProfileReturn } from './types'

/**
 * Starts a 1:1 chat with another profile from anywhere (profile screen, contact list). The backend
 * returns the existing room when one already exists for the pair, so this is safe to call twice.
 * Navigation stays with the caller through `onRoomReady`, which keeps this hook platform-neutral.
 * Unlike `useCreateChatRoomMutation`, it does not require `ChatRoomProvider`: when the provider is
 * mounted (messages screens) the new room is synced into its store, otherwise it is skipped.
 * A request still pending when the caller unmounts is disposed, so nothing navigates afterwards.
 */
const useStartChatWithProfile = ({
  onRoomReady,
}: UseStartChatWithProfileOptions): UseStartChatWithProfileReturn => {
  const { currentProfile } = useCurrentProfile()
  const chatRoomStore = useContext(ChatRoomContext)
  const environment = useRelayEnvironment()
  const { sendMutationErrorToast, sendToast } = useNotification()
  const [commitMutation, isMutationInFlight] = useMutation<CreateChatRoomMutation>(
    CreateChatRoomMutationQuery,
  )
  const isActiveRef = useRef(true)
  const disposableRef = useRef<Disposable | null>(null)

  useEffect(() => {
    isActiveRef.current = true
    return () => {
      isActiveRef.current = false
      disposableRef.current?.dispose()
      disposableRef.current = null
    }
  }, [])

  const startChat = (profileId: string) => {
    if (isMutationInFlight || !currentProfile?.id || !profileId) return

    // Only prepend into the rooms list when that connection is already in the store (the user
    // visited Messages); otherwise Relay logs a missing-connection warning for nothing.
    const connectionId = ConnectionHandler.getConnectionID(
      currentProfile.id,
      'roomsList_chatRooms',
      { unreadMessages: false, archived: false, q: '' },
    )
    const hasRoomsListConnection = Boolean(environment.getStore().getSource().get(connectionId))

    disposableRef.current = commitMutation({
      variables: {
        input: { profileId: currentProfile.id, participants: [profileId] },
        connections: hasRoomsListConnection ? [connectionId] : [],
      },
      onCompleted: (response, errors) => {
        if (!isActiveRef.current) return
        const errorMessage = sendMutationErrorToast(response?.chatRoomCreate?.errors, errors)
        const roomId = response?.chatRoomCreate?.room?.node?.id
        if (errorMessage || !roomId) return

        chatRoomStore?.getState().setChatRoom({ id: roomId })
        onRoomReady(roomId)
      },
      onError: (error) => {
        if (!isActiveRef.current) return
        sendToast(error.message, { type: 'error' })
      },
    })
  }

  return { startChat, isMutationInFlight }
}

export default useStartChatWithProfile
