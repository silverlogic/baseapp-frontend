import { FC } from 'react'

import { Button } from '@baseapp-frontend/design-system/components/native/buttons'
import { CheckMarkIcon } from '@baseapp-frontend/design-system/components/native/icons'
import { Text } from '@baseapp-frontend/design-system/components/native/typographies'
import { View } from '@baseapp-frontend/design-system/components/native/views'
import { useTheme } from '@baseapp-frontend/design-system/providers/native'

import { FormattedMessage } from 'react-intl'

import { REPORT_FLOW_MESSAGES } from '../../../../common'
import { PROFILE_TEST_IDS } from '../../constants'
import { styles } from '../styles'
import { ConfirmationStepProps } from '../types'

/** Step 5: "Thank you for reporting {reason}" with a Close button. */
const ConfirmationStep: FC<ConfirmationStepProps> = ({ flow, onClose }) => {
  const theme = useTheme()

  return (
    <>
      <View style={[styles.info, styles.confirmationIcon]}>
        <CheckMarkIcon width={54} height={54} color={theme.colors.success.main} />
        <Text variant="subtitle1" color="high" style={styles.centered} numberOfLines={1}>
          <FormattedMessage
            {...REPORT_FLOW_MESSAGES.confirmationTitle}
            values={{ reportType: flow.reportType?.label?.toLowerCase() ?? '' }}
          />
        </Text>
        <Text variant="caption" color="high" style={styles.notice}>
          <FormattedMessage {...REPORT_FLOW_MESSAGES.anonymousNotice} />
        </Text>
      </View>
      <View style={styles.buttons}>
        <Button
          size="medium"
          mode="contained"
          color="primary"
          onPress={onClose}
          style={styles.fullWidth}
          testID={PROFILE_TEST_IDS.reportClose}
        >
          <FormattedMessage id="common.close" defaultMessage="Close" />
        </Button>
      </View>
    </>
  )
}

export default ConfirmationStep
