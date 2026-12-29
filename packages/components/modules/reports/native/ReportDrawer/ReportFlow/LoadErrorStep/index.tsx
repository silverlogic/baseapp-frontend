import { FC } from 'react'

import { Button } from '@baseapp-frontend/design-system/components/native/buttons'
import { Text } from '@baseapp-frontend/design-system/components/native/typographies'
import { View } from '@baseapp-frontend/design-system/components/native/views'

import { FormattedMessage } from 'react-intl'

import { REPORT_MESSAGES } from '../../../../common'
import { styles } from './styles'
import { LoadErrorStepProps } from './types'

/** Shown when the report types could not be loaded; opening the drawer again retries. */
const LoadErrorStep: FC<LoadErrorStepProps> = ({ onClose }) => (
  <View style={styles.container}>
    <Text variant="body1" color="high" style={styles.centered}>
      <FormattedMessage {...REPORT_MESSAGES.loadError} />
    </Text>
    <Button mode="outlined" onPress={onClose}>
      <FormattedMessage id="common.close" defaultMessage="Close" />
    </Button>
  </View>
)

export default LoadErrorStep
