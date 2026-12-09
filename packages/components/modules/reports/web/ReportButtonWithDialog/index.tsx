'use client'

import { FC, useState } from 'react'

import { FlagIcon } from '@baseapp-frontend/design-system/components/web/icons'

import { MenuItem, Typography } from '@mui/material'
import { FormattedMessage } from 'react-intl'

import { REPORT_MESSAGES } from '../../common'
import ReportDialog from '../ReportDialog'
import { ReportButtonWithDialogProps } from './types'

/** A "Report" menu item that opens the report flow for `targetId`. */
const ReportButtonWithDialog: FC<ReportButtonWithDialogProps> = ({
  targetId,
  handleClose,
  label,
  isReported = false,
}) => {
  const [isReportDialogOpen, setIsReportDialogOpen] = useState(false)

  const onClose = () => {
    setIsReportDialogOpen(false)
    handleClose()
  }

  if (isReported && !isReportDialogOpen) {
    return (
      <MenuItem disabled>
        <Typography variant="body2" noWrap>
          <FlagIcon sx={{ marginRight: '5px' }} />
          <FormattedMessage {...REPORT_MESSAGES.reported} />
        </Typography>
      </MenuItem>
    )
  }

  return (
    <>
      <MenuItem onClick={() => setIsReportDialogOpen(true)} disableRipple>
        <Typography variant="body2" color="error.main" noWrap>
          <FlagIcon sx={{ color: 'error.main', marginRight: '5px' }} />
          {label ?? <FormattedMessage {...REPORT_MESSAGES.title} />}
        </Typography>
      </MenuItem>
      <ReportDialog targetId={targetId} open={isReportDialogOpen} onClose={onClose} />
    </>
  )
}

export default ReportButtonWithDialog
