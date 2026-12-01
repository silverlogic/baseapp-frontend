import { FC } from 'react'

import { Button } from '@baseapp-frontend/design-system/components/native/buttons'
import { Divider } from '@baseapp-frontend/design-system/components/native/displays'
import { BottomDrawerHeader } from '@baseapp-frontend/design-system/components/native/drawers'
import { Text } from '@baseapp-frontend/design-system/components/native/typographies'
import { View } from '@baseapp-frontend/design-system/components/native/views'

import { FormattedMessage, useIntl } from 'react-intl'

import { REPORT_FLOW_MESSAGES } from '../../../../common'
import { PROFILE_TEST_IDS } from '../../constants'
import { styles } from '../styles'
import { ReportStepProps } from '../types'

/** Step 4: "You're about to submit a report" with the chosen reason and sub-type. */
const SummaryStep: FC<ReportStepProps> = ({ flow }) => {
  const intl = useIntl()

  return (
    <>
      <BottomDrawerHeader
        title={intl.formatMessage(REPORT_FLOW_MESSAGES.title)}
        onBack={flow.goBack}
      />
      <View style={styles.info}>
        <Text variant="subtitle1" color="high" style={styles.centered} numberOfLines={1}>
          <FormattedMessage {...REPORT_FLOW_MESSAGES.summaryTitle} />
        </Text>
        <Text variant="caption" color="high" style={styles.notice}>
          <FormattedMessage {...REPORT_FLOW_MESSAGES.anonymousNotice} />
        </Text>
      </View>
      <Divider />
      <View style={styles.list}>
        <View style={styles.summaryRow}>
          <Text variant="body2" color="high" numberOfLines={1}>
            <FormattedMessage {...REPORT_FLOW_MESSAGES.whyReporting} />
          </Text>
          <Text variant="caption" color="low" numberOfLines={1}>
            {flow.reportType?.label}
          </Text>
        </View>
        {flow.reportSubType && (
          <View style={styles.summaryRow}>
            <Text variant="body2" color="high" numberOfLines={1}>
              <FormattedMessage
                {...REPORT_FLOW_MESSAGES.subTypeQuestion}
                values={{ reportType: flow.reportType?.label?.toLowerCase() ?? '' }}
              />
            </Text>
            <Text variant="caption" color="low" numberOfLines={1}>
              {flow.reportSubType.label}
            </Text>
          </View>
        )}
      </View>
      <Divider />
      <View style={styles.buttons}>
        <Button
          size="medium"
          mode="contained"
          color="primary"
          disabled={!flow.canSubmit}
          onPress={flow.submit}
          style={styles.fullWidth}
          testID={PROFILE_TEST_IDS.reportSubmit}
        >
          <FormattedMessage {...REPORT_FLOW_MESSAGES.submit} />
        </Button>
      </View>
    </>
  )
}

export default SummaryStep
