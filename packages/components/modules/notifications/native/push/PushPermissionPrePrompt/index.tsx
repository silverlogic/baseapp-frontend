import { FC } from 'react'

import { Button } from '@baseapp-frontend/design-system/components/native/buttons'
import { ConfirmDialog } from '@baseapp-frontend/design-system/components/native/dialogs'
import { Text } from '@baseapp-frontend/design-system/components/native/typographies'

import { requestPermissionsAsync } from 'expo-notifications'
import { FormattedMessage, useIntl } from 'react-intl'

import { recordPrePromptDismissed } from '../../utils/prePromptStorage'
import { registerCurrentDevice } from '../../utils/registration'
import type { PushPermissionPrePromptProps } from './types'

const PushPermissionPrePrompt: FC<PushPermissionPrePromptProps> = ({
  visible,
  userId,
  onClose,
}) => {
  const intl = useIntl()

  const handleEnable = async () => {
    onClose()
    try {
      await requestPermissionsAsync()
      await registerCurrentDevice(userId)
    } catch (error) {
      console.warn('[push] failed to enable notifications', error)
    }
  }

  // Cancel button, backdrop tap and the X all count as "Not now".
  const handleNotNow = () => {
    onClose()
    // recordPrePromptDismissed logs its own failures and never rejects.
    recordPrePromptDismissed(Date.now()).catch(() => undefined)
  }

  return (
    <ConfirmDialog
      visible={visible}
      onClose={handleNotNow}
      title={intl.formatMessage({ id: 'pushPrePrompt.title', defaultMessage: 'Stay in the loop' })}
      content={
        <Text variant="body1" color="low">
          <FormattedMessage
            id="pushPrePrompt.body"
            defaultMessage="Get notified about new messages, comments and reactions, even when the app is closed."
          />
        </Text>
      }
      cancelText={intl.formatMessage({ id: 'pushPrePrompt.notNow', defaultMessage: 'Not now' })}
      action={
        <Button mode="contained" size="medium" onPress={handleEnable}>
          <FormattedMessage id="pushPrePrompt.enable" defaultMessage="Enable notifications" />
        </Button>
      }
    />
  )
}

export default PushPermissionPrePrompt
