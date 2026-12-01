'use client'

import { FC } from 'react'

import { Dialog } from '@baseapp-frontend/design-system/components/web/dialogs'
import { useResponsive } from '@baseapp-frontend/design-system/hooks/web'

import ReportDialogContent from './components/ReportDialogContent'
import { StyledSwipeableDrawer } from './styled'
import { ReportDialogProps } from './types'

/**
 * The report flow (type → sub-type → description → summary → confirmation) for any node
 * implementing `ReportsInterface`: a bottom drawer on phones, a dialog otherwise. The
 * content mounts only while open, so the report types are fetched on open and the steps
 * start over every time.
 */
const ReportDialog: FC<ReportDialogProps> = ({ targetId, open, onClose }) => {
  const smDown = useResponsive('down', 'sm')
  const content = open && <ReportDialogContent targetId={targetId} onClose={onClose} />

  if (smDown) {
    return (
      <StyledSwipeableDrawer anchor="bottom" open={open} onClose={onClose}>
        {content}
      </StyledSwipeableDrawer>
    )
  }

  return (
    <Dialog open={open} onClose={onClose}>
      {content}
    </Dialog>
  )
}

export default ReportDialog
