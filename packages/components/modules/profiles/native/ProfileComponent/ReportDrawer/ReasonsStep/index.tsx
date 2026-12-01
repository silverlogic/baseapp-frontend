import { FC } from 'react'

import { Divider } from '@baseapp-frontend/design-system/components/native/displays'
import { BottomDrawerHeader } from '@baseapp-frontend/design-system/components/native/drawers'
import { ChevronIcon } from '@baseapp-frontend/design-system/components/native/icons'
import { Text } from '@baseapp-frontend/design-system/components/native/typographies'
import { View } from '@baseapp-frontend/design-system/components/native/views'
import { useTheme } from '@baseapp-frontend/design-system/providers/native'

import { FormattedMessage, useIntl } from 'react-intl'
import { Pressable } from 'react-native'

import { REPORT_FLOW_MESSAGES } from '../../../../common'
import { PROFILE_TEST_IDS } from '../../constants'
import { styles } from '../styles'
import { ReportStepProps } from '../types'

/** Step 1: "Why are you reporting this?" with the top-level reasons. */
const ReasonsStep: FC<ReportStepProps> = ({ flow }) => {
  const theme = useTheme()
  const intl = useIntl()

  return (
    <>
      <BottomDrawerHeader title={intl.formatMessage(REPORT_FLOW_MESSAGES.title)} />
      <View style={styles.info}>
        <Text variant="subtitle1" color="high" style={styles.centered} numberOfLines={1}>
          <FormattedMessage {...REPORT_FLOW_MESSAGES.whyReporting} />
        </Text>
        <Text variant="caption" color="high" style={styles.notice}>
          <FormattedMessage {...REPORT_FLOW_MESSAGES.anonymousNotice} />
        </Text>
      </View>
      <Divider />
      <View style={styles.list}>
        {flow.reportTypes.map((reportType) => (
          <Pressable
            key={reportType.id}
            onPress={() => flow.selectReportType(reportType)}
            style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
            accessibilityRole="button"
            testID={`${PROFILE_TEST_IDS.reportReasonPrefix}${reportType.key}`}
          >
            <Text variant="body2" color="high" style={styles.rowLabel} numberOfLines={1}>
              {reportType.label}
            </Text>
            <ChevronIcon
              direction="right"
              width={20}
              height={20}
              color={theme.colors.object.high}
            />
          </Pressable>
        ))}
      </View>
      <Divider />
    </>
  )
}

export default ReasonsStep
