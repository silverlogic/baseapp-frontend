import { FC } from 'react'

import { Button } from '@baseapp-frontend/design-system/components/native/buttons'
import { CheckMarkIcon } from '@baseapp-frontend/design-system/components/native/icons'
import { Text } from '@baseapp-frontend/design-system/components/native/typographies'
import { View } from '@baseapp-frontend/design-system/components/native/views'
import { useTheme } from '@baseapp-frontend/design-system/providers/native'

import { FormattedMessage } from 'react-intl'

import { REPORT_MESSAGES } from '../../../../common'
import { styles } from './styles'
import { ConfirmationStepProps } from './types'

const ConfirmationStep: FC<ConfirmationStepProps> = ({ reportTypeLabel, onClose }) => {
  const theme = useTheme()

  return (
    <View style={styles.container}>
      <CheckMarkIcon width={56} height={56} color={theme.colors.success.main} />
      <Text variant="h5" color="high" style={styles.centered}>
        <FormattedMessage
          {...REPORT_MESSAGES.confirmationTitle}
          values={{ reportType: reportTypeLabel }}
        />
      </Text>
      <Text variant="body2" color="low" style={styles.centered}>
        <FormattedMessage {...REPORT_MESSAGES.anonymousNotice} />
      </Text>
      <Button mode="contained" onPress={onClose} style={styles.closeButton}>
        <FormattedMessage id="common.close" defaultMessage="Close" />
      </Button>
    </View>
  )
}

export default ConfirmationStep
