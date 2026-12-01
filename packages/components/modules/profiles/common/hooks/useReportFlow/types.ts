import type { ValueOf } from '@baseapp-frontend/utils'

import type { ReportTypeListQuery$data } from '../../../../../__generated__/ReportTypeListQuery.graphql'
import type { REPORT_STEPS } from './constants'

export type ReportStep = ValueOf<typeof REPORT_STEPS>

type ReportTypeEdges = NonNullable<ReportTypeListQuery$data['allReportTypes']>['edges']

export type ReportTypeNode = NonNullable<NonNullable<ReportTypeEdges[number]>['node']>

export type ReportSubTypeNode = NonNullable<
  NonNullable<ReportTypeNode['subTypes']['edges'][number]>['node']
>

export interface UseReportFlowOptions {
  /** Relay id of the reported object (a `Profile` here). */
  targetId: string
  /** Called when the flow ends without a confirmation: a transport error, or back on the first step. */
  onClose: () => void
}

export interface UseReportFlowReturn {
  step: ReportStep
  /** Top-level reasons for this target, `other` sorted last. */
  reportTypes: ReadonlyArray<ReportTypeNode>
  reportType?: ReportTypeNode
  /** Sub-types of the selected reason; empty when it has none. */
  subTypes: ReadonlyArray<ReportSubTypeNode>
  reportSubType?: ReportSubTypeNode
  reportText: string
  setReportText: (text: string) => void
  /** False on the text step until something was typed, and while the mutation is in flight. */
  canSubmit: boolean
  isMutationInFlight: boolean
  selectReportType: (type: ReportTypeNode) => void
  selectReportSubType: (subType: ReportSubTypeNode) => void
  /** Previous step; on the first step it calls `onClose`. */
  goBack: () => void
  submit: () => void
}
