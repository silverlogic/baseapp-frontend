import type { ReportStep, ReportTypeNode, ReportTypeSubTypeNode } from '../../types'

export interface UseReportFlowOptions {
  /** Relay id of the node being reported (any type implementing `ReportsInterface`). */
  targetId?: string
  /** Closes the platform's container (dialog, drawer); the steps start over. */
  onClose: () => void
}

export interface UseReportFlowResult {
  currentStep: ReportStep
  setCurrentStep: (step: ReportStep) => void
  /** Top-level report types for the target, sorted by key with the catch-all one last. */
  reportTypes: ReportTypeNode[]
  /** Sub-types of the selected report type; empty when it has none. */
  subTypes: NonNullable<ReportTypeSubTypeNode>[]
  reportType?: ReportTypeNode
  reportSubType?: ReportTypeSubTypeNode
  reportText: string
  setReportText: (text: string) => void
  /** Selects a top-level type and moves on: to its sub-types when it has any, else to the text step. */
  selectReportType: (reportType: ReportTypeNode) => void
  /** Selects a sub-type and moves on to the text step. */
  selectReportSubType: (reportSubType: ReportTypeSubTypeNode) => void
  /** Creates the report. Success moves to the confirmation step; a failure closes the flow. */
  submitReport: () => void
  isMutationInFlight: boolean
  close: () => void
}
