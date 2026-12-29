import { FC } from 'react'

import { useCurrentProfile } from '@baseapp-frontend/authentication'
import { Button } from '@baseapp-frontend/design-system/components/native/buttons'
import { ConfirmDialog } from '@baseapp-frontend/design-system/components/native/dialogs'

import { FormattedMessage, useIntl } from 'react-intl'

import { useBlockToggleMutation } from '../../../common'
import { PROFILE_TEST_IDS, UNBLOCK_DIALOG_MESSAGES } from '../constants'
import { UnblockDialogProps } from './types'

/** "Unblock {name}?" confirm dialog, same copy as web. */
const UnblockDialog: FC<UnblockDialogProps> = ({ visible, onClose, targetId, targetName }) => {
  const intl = useIntl()
  const { currentProfile } = useCurrentProfile()
  const [commit, isMutationInFlight] = useBlockToggleMutation({ targetName })

  const handleUnblock = () => {
    if (isMutationInFlight || !currentProfile?.id) return

    commit({
      variables: {
        input: {
          targetObjectId: targetId,
          actorObjectId: currentProfile.id,
        },
      },
      onCompleted: (response, errors) => {
        if (errors || response?.blockToggle?.errors?.length) return
        if (response?.blockToggle?.target?.isBlockedByMe === false) onClose()
      },
    })
  }

  return (
    <ConfirmDialog
      visible={visible}
      onClose={onClose}
      title={intl.formatMessage(UNBLOCK_DIALOG_MESSAGES.title, { name: targetName ?? '' })}
      content={intl.formatMessage(UNBLOCK_DIALOG_MESSAGES.content)}
      action={
        <Button
          size="medium"
          mode="contained"
          color="inherit"
          disabled={isMutationInFlight}
          onPress={handleUnblock}
          testID={PROFILE_TEST_IDS.unblockConfirm}
        >
          <FormattedMessage {...UNBLOCK_DIALOG_MESSAGES.action} />
        </Button>
      }
    />
  )
}

export default UnblockDialog
