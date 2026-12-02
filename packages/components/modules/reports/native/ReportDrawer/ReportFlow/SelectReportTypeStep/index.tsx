import { ChevronIcon } from '@baseapp-frontend/design-system/components/native/icons'
import { Text } from '@baseapp-frontend/design-system/components/native/typographies'
import { View } from '@baseapp-frontend/design-system/components/native/views'
import { useTheme } from '@baseapp-frontend/design-system/providers/native'

import { FormattedMessage } from 'react-intl'
import { Pressable } from 'react-native'

import { REPORT_MESSAGES } from '../../../../common'
import { createStyles } from './styles'
import { ReportTypeOption, SelectReportTypeStepProps } from './types'

const SelectReportTypeStep = <TReportType extends ReportTypeOption>({
  title,
  reportTypes,
  onSelect,
}: SelectReportTypeStepProps<TReportType>) => {
  const theme = useTheme()
  const styles = createStyles(theme)

  return (
    <>
      <View style={styles.intro}>
        {title ? (
          <Text variant="h5" color="high" style={styles.centered}>
            {title}
          </Text>
        ) : (
          <>
            <Text variant="h5" color="high" style={styles.centered}>
              <FormattedMessage {...REPORT_MESSAGES.whyReporting} />
            </Text>
            <Text variant="body2" color="low" style={styles.centered}>
              <FormattedMessage {...REPORT_MESSAGES.anonymousNotice} />
            </Text>
          </>
        )}
      </View>
      <View style={styles.list}>
        {reportTypes.map((reportType) => (
          <Pressable
            key={reportType.id}
            accessibilityRole="button"
            onPress={() => onSelect(reportType)}
            style={styles.option}
          >
            <Text variant="body2" color="high" style={styles.optionLabel}>
              {reportType.label}
            </Text>
            <ChevronIcon direction="right" width={20} height={20} />
          </Pressable>
        ))}
      </View>
    </>
  )
}

export default SelectReportTypeStep
