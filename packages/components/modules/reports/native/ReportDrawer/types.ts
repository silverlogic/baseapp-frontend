export interface ReportDrawerProps {
  /** Relay id of the node being reported (any type implementing `ReportsInterface`). */
  targetId?: string
  visible: boolean
  /** Called once the drawer is closed, however that happened (button, swipe, backdrop). */
  onClose: () => void
}
