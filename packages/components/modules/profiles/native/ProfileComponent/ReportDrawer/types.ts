import type { BottomDrawerProps } from '@baseapp-frontend/design-system/components/native/drawers'

import type { UseReportFlowReturn } from '../../../common'

export interface ReportDrawerProps {
  bottomDrawerRef: BottomDrawerProps['bottomDrawerRef']
  targetId: string
}

export interface ReportDrawerContentProps {
  targetId: string
  onClose: () => void
}

/** Every step receives the whole flow so the drawer stays a thin switch. */
export interface ReportStepProps {
  flow: UseReportFlowReturn
}

export interface ConfirmationStepProps extends ReportStepProps {
  onClose: () => void
}
