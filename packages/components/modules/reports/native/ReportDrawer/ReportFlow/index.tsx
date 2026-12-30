import { FC, Suspense } from 'react'

import { Text } from '@baseapp-frontend/design-system/components/native/typographies'
import { View } from '@baseapp-frontend/design-system/components/native/views'

import { FormattedMessage } from 'react-intl'
import { ActivityIndicator } from 'react-native-paper'

import ErrorBoundary from '../../../../__shared__/native/ErrorBoundary'
import { REPORT_MESSAGES, REPORT_STEPS, useReportFlow } from '../../../common'
import ConfirmationStep from './ConfirmationStep'
import LoadErrorStep from './LoadErrorStep'
import SelectReportTypeStep from './SelectReportTypeStep'
import TextStep from './TextStep'
import { styles } from './styles'
import { ReportFlowProps } from './types'

/**
 * Native presentation of the shared `useReportFlow`. Unlike web it has no summary step:
 * the description is optional and the report is submitted from the text step.
 */
const ReportFlow: FC<ReportFlowProps> = ({ targetId, onClose }) => {
  const {
    currentStep,
    reportTypes,
    subTypes,
    reportType,
    reportText,
    setReportText,
    selectReportType,
    selectReportSubType,
    submitReport,
    isMutationInFlight,
    close,
  } = useReportFlow({ targetId, onClose })

  const renderStep = () => {
    switch (currentStep) {
      case REPORT_STEPS.subTypes:
        return (
          <SelectReportTypeStep
            title={reportType?.label}
            reportTypes={subTypes}
            onSelect={selectReportSubType}
          />
        )
      case REPORT_STEPS.text:
        return (
          <TextStep
            reportText={reportText}
            onChangeReportText={setReportText}
            onSubmit={submitReport}
            isSubmitting={isMutationInFlight}
          />
        )
      case REPORT_STEPS.confirmation:
        return <ConfirmationStep reportTypeLabel={reportType?.label} onClose={close} />
      default:
        return <SelectReportTypeStep reportTypes={reportTypes} onSelect={selectReportType} />
    }
  }

  return (
    <View style={styles.container}>
      {currentStep !== REPORT_STEPS.confirmation && (
        <View style={styles.header}>
          <Text variant="caption" color="low">
            <FormattedMessage {...REPORT_MESSAGES.title} />
          </Text>
        </View>
      )}
      {renderStep()}
    </View>
  )
}

const GuardedReportFlow: FC<ReportFlowProps> = (props) => {
  const { onClose } = props

  return (
    <ErrorBoundary fallback={<LoadErrorStep onClose={onClose} />}>
      <Suspense
        fallback={
          <View style={styles.loading}>
            <ActivityIndicator animating size="large" />
          </View>
        }
      >
        <ReportFlow {...props} />
      </Suspense>
    </ErrorBoundary>
  )
}

export default GuardedReportFlow
