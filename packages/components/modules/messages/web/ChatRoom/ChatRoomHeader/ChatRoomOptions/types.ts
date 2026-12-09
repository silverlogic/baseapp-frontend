export interface ChatRoomOptionsProps {
  isArchived: boolean
  isArchiveMutationInFlight: boolean
  isGroup: boolean
  onArchiveClicked: () => void
  onDetailsClicked: () => void
  onLeaveClicked: () => void
  onContactDetailsClicked: () => void
  /** Relay id of the room; the "Report" item is shown only when set and `canReport` is true. */
  roomId?: string
  /** Whether the user may report the room (`hasPerm(perm: "report")`). */
  canReport?: boolean
  /** Whether the user already reported the room (`myReport` is set). */
  isReported?: boolean
  /** Closes the options popover; called when the report dialog closes. */
  onReportClosed?: () => void
}
