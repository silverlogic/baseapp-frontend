import { FC } from 'react'

import { Button } from '@baseapp-frontend/design-system/components/native/buttons'
import { CheckMarkIcon, AddIcon } from '@baseapp-frontend/design-system/components/native/icons'

import { FormattedMessage } from 'react-intl'

import { useFollowToggle } from '../../../common'
import { PROFILE_ACTION_MESSAGES, PROFILE_TEST_IDS } from '../constants'
import { styles } from './styles'
import { FollowToggleButtonProps } from './types'

/** "Follow" (contained primary) or, once following, "Following" (soft inherit) — web parity. */
const FollowToggleButton: FC<FollowToggleButtonProps> = ({ targetId, isFollowedByMe }) => {
  const { toggleFollow, isMutationInFlight } = useFollowToggle({ targetId })

  return (
    <Button
      size="medium"
      mode={isFollowedByMe ? 'soft' : 'contained'}
      color={isFollowedByMe ? 'inherit' : 'primary'}
      icon={isFollowedByMe ? CheckMarkIcon : AddIcon}
      disabled={isMutationInFlight}
      onPress={toggleFollow}
      style={styles.button}
      testID={PROFILE_TEST_IDS.followButton}
    >
      <FormattedMessage
        {...(isFollowedByMe ? PROFILE_ACTION_MESSAGES.following : PROFILE_ACTION_MESSAGES.follow)}
      />
    </Button>
  )
}

export default FollowToggleButton
