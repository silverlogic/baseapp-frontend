import type { ReportTypeListQuery } from '../../../__generated__/ReportTypeListQuery.graphql'

export type AllReportTypes = NonNullable<ReportTypeListQuery['response']['allReportTypes']>

export type ReportType = NonNullable<AllReportTypes['edges'][number]>

export type ReportTypeNode = NonNullable<ReportType['node']>

export type ReportTypeSubType = NonNullable<ReportTypeNode['subTypes']['edges'][number]>

export type ReportTypeSubTypeNode = ReportTypeSubType['node']
