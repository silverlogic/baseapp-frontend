import { FC } from 'react'

import { Button } from '@baseapp-frontend/design-system/components/native/buttons'
import { MessageIcon } from '@baseapp-frontend/design-system/components/native/icons'

import { useRouter } from 'expo-router'
import { FormattedMessage } from 'react-intl'

import { useStartChatWithProfile } from '../../../../messages/common'
import { PROFILE_ACTION_MESSAGES, PROFILE_TEST_IDS } from '../constants'
import { styles } from './styles'
import { MessageButtonProps } from './types'

/** Opens (or creates) the 1:1 room with this profile and navigates into it. */
const MessageButton: FC<MessageButtonProps> = ({ targetId }) => {
  const router = useRouter()
  const { startChat, isMutationInFlight } = useStartChatWithProfile({
    onRoomReady: (roomId) => {
      router.replace('/messages') // keeps the rooms list behind the room
      router.push(`/messages/${encodeURIComponent(roomId)}`)
    },
  })

  return (
    <Button
      size="medium"
      mode="soft"
      color="inherit"
      icon={MessageIcon}
      disabled={isMutationInFlight}
      onPress={() => startChat(targetId)}
      style={styles.button}
      testID={PROFILE_TEST_IDS.messageButton}
    >
      <FormattedMessage {...PROFILE_ACTION_MESSAGES.message} />
    </Button>
  )
}

export default MessageButton
