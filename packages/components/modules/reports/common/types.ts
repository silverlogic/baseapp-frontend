import type { ReportTypeListQuery } from '../../../__generated__/ReportTypeListQuery.graphql'
import type { REPORT_STEPS } from './constants'

export type ReportStep = (typeof REPORT_STEPS)[keyof typeof REPORT_STEPS]

export type AllReportTypes = NonNullable<ReportTypeListQuery['response']['allReportTypes']>

export type ReportType = NonNullable<AllReportTypes['edges'][number]>

export type ReportTypeNode = NonNullable<ReportType['node']>

export type ReportTypeSubType = NonNullable<ReportTypeNode['subTypes']['edges'][number]>

export type ReportTypeSubTypeNode = ReportTypeSubType['node']
