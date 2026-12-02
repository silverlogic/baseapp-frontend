export interface TextStepProps {
  reportText: string
  onChangeReportText: (text: string) => void
  onSubmit: () => void
  isSubmitting: boolean
}
