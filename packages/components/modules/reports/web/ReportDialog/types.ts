import type { ReportTypeNode, ReportTypeSubTypeNode } from '../../common'

export type ReportStep = string

export interface ReportDialogProps {
  /** Relay id of the node being reported (any type implementing `ReportsInterface`). */
  targetId?: string
  open: boolean
  onClose: () => void
}

export interface ReportDialogContentProps {
  targetId?: string
  onClose: () => void
}

export interface SelectReportTypeStepProps {
  reportTypes?:
    | ReadonlyArray<ReportTypeNode | null | undefined>
    | ReadonlyArray<ReportTypeSubTypeNode | null | undefined>
  reportType?: ReportTypeNode | ReportTypeSubTypeNode
  subType?: boolean
  setReportType: (reportType: ReportTypeNode) => void
  setCurrentStep: (step: ReportStep) => void
  setReportSubType: (reportSubType: ReportTypeSubTypeNode) => void
}

export interface TextStepProps {
  reportText: string
  setReportText: (text: string) => void
  setCurrentStep: (step: ReportStep) => void
}

export interface SummaryStepProps {
  reportType?: ReportTypeNode
  reportSubType?: ReportTypeSubTypeNode
  reportText: string
  isMutationInFlight: boolean
  handleReport: () => void
}

export interface ConfirmationStepProps {
  reportType?: ReportTypeNode
  onClose: () => void
}
