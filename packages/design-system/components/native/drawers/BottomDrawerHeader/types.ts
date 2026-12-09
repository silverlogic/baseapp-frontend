export interface BottomDrawerHeaderProps {
  /** Centred caption shown at the top of the sheet. */
  title: string
  /** Renders a back chevron on the leading edge when provided. */
  onBack?: () => void
  testID?: string
}
