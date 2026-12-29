import { FC } from 'react'

import { useResponsive } from '@baseapp-frontend/design-system/hooks/web'

import { Button, Divider, TextField, Typography } from '@mui/material'
import { FormattedMessage, useIntl } from 'react-intl'

import { REPORT_MESSAGES, REPORT_STEPS } from '../../../common'
import { TextStepProps } from '../types'

const TextStep: FC<TextStepProps> = ({ reportText, setReportText, setCurrentStep }) => {
  const smDown = useResponsive('down', 'sm')
  const intl = useIntl()

  return (
    <>
      <Typography variant="h5" textAlign={smDown ? 'center' : 'left'}>
        <FormattedMessage {...REPORT_MESSAGES.textTitle} />
      </Typography>
      <Typography variant="body2" textAlign={smDown ? 'center' : 'left'}>
        <FormattedMessage {...REPORT_MESSAGES.textDescription} />
      </Typography>
      <Divider sx={{ marginX: '-32px' }} />
      <TextField
        fullWidth
        multiline
        rows={4}
        value={reportText}
        onChange={(e) => setReportText(e.target.value)}
        placeholder={intl.formatMessage(REPORT_MESSAGES.textPlaceholder)}
      />
      <Button onClick={() => setCurrentStep(REPORT_STEPS.summary)} disabled={!reportText}>
        <FormattedMessage id="common.confirm" defaultMessage="Confirm" />
      </Button>
    </>
  )
}

export default TextStep
