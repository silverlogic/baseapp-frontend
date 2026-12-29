export interface ReportTypeOption {
  id: string
  label: string
}

export interface SelectReportTypeStepProps<TReportType extends ReportTypeOption> {
  /** Shown in place of the "why are you reporting" intro, e.g. the parent type on the sub-type step. */
  title?: string
  reportTypes: ReadonlyArray<TReportType>
  onSelect: (reportType: TReportType) => void
}
