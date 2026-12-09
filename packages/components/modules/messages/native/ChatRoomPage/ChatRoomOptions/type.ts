export type ChatRoomOptionsProps = {
  handleArchiveChat: () => void
  handleChatDetails: () => void
  handleGoToProfile: () => void
  handleDeleteChat: () => void
  isArchived: boolean
  isGroup?: boolean
  isArchiveMutationInFlight: boolean
  visible: boolean
  setVisible: (visible: boolean) => void
  /** Opens the report flow; the "Report" item is shown only when set. */
  handleReport?: () => void
  /** Whether the user already reported the room (`myReport` is set): the item is disabled. */
  isReported?: boolean
}
