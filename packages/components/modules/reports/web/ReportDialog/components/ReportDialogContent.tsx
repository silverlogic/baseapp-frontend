'use client'

import { FC, Suspense } from 'react'

import {
  NegativeCheckMarkIcon,
  OutlinedCheckMarkIcon,
} from '@baseapp-frontend/design-system/components/web/icons'
import { useResponsive } from '@baseapp-frontend/design-system/hooks/web'

import { Box, CircularProgress, Typography } from '@mui/material'
import { FormattedMessage } from 'react-intl'

import { REPORT_MESSAGES, REPORT_STEPS, useReportFlow } from '../../../common'
import { ReportDialogContentProps } from '../types'
import ConfirmationStep from './ConfirmationStep'
import SelectReportTypeStep from './SelectReportTypeStep'
import SummaryStep from './SummaryStep'
import TextStep from './TextStep'

const ReportDialogContent: FC<ReportDialogContentProps> = ({ targetId, onClose: handleClose }) => {
  const {
    currentStep,
    setCurrentStep,
    reportTypes,
    subTypes,
    reportType,
    reportSubType,
    reportText,
    setReportText,
    selectReportType,
    selectReportSubType,
    submitReport,
    isMutationInFlight,
    close: onClose,
  } = useReportFlow({ targetId, onClose: handleClose })
  const smDown = useResponsive('down', 'sm')

  const steps = [
    {
      name: REPORT_STEPS.report,
      content: (
        <SelectReportTypeStep
          reportTypes={reportTypes}
          reportType={reportType}
          onSelectReportType={selectReportType}
          onSelectReportSubType={selectReportSubType}
        />
      ),
    },
    {
      name: REPORT_STEPS.subTypes,
      content: (
        <SelectReportTypeStep
          reportTypes={subTypes}
          reportType={reportType}
          onSelectReportType={selectReportType}
          onSelectReportSubType={selectReportSubType}
          subType
        />
      ),
    },
    {
      name: REPORT_STEPS.text,
      content: (
        <TextStep
          reportText={reportText}
          setReportText={setReportText}
          setCurrentStep={setCurrentStep}
        />
      ),
    },
    {
      name: REPORT_STEPS.summary,
      content: (
        <SummaryStep
          reportType={reportType}
          reportSubType={reportSubType}
          reportText={reportText}
          isMutationInFlight={isMutationInFlight}
          handleReport={submitReport}
        />
      ),
    },
    {
      name: REPORT_STEPS.confirmation,
      content: <ConfirmationStep reportType={reportType} onClose={onClose} />,
    },
  ]

  return (
    <Box display="flex" flexDirection="column" padding={smDown ? 2 : 4} gap={2}>
      {currentStep === REPORT_STEPS.confirmation ? (
        <Box
          display="flex"
          alignItems="center"
          gap={2}
          justifyContent={smDown ? 'center' : 'flex-start'}
        >
          {smDown ? (
            <OutlinedCheckMarkIcon sx={{ color: 'success.main', width: 55, height: 55 }} />
          ) : (
            <>
              <NegativeCheckMarkIcon sx={{ color: 'success.main', width: 35, height: 35 }} />
              <Typography variant="subtitle1">
                <FormattedMessage {...REPORT_MESSAGES.title} />
              </Typography>
            </>
          )}
        </Box>
      ) : (
        <Box display="flex" justifyContent={smDown ? 'center' : 'flex-start'}>
          <Typography variant={smDown ? 'caption' : 'subtitle1'}>
            <FormattedMessage {...REPORT_MESSAGES.title} />
          </Typography>
        </Box>
      )}
      {steps?.find((step) => step.name === currentStep)?.content}
    </Box>
  )
}

const ReportDialogContentSuspended: FC<ReportDialogContentProps> = (props) => (
  <Suspense
    fallback={
      <Box display="flex" alignItems="center" justifyContent="center" height="100%" padding={4}>
        <CircularProgress />
      </Box>
    }
  >
    <ReportDialogContent {...props} />
  </Suspense>
)

export default ReportDialogContentSuspended
