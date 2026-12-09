import type { ReactNode } from 'react'

export interface ReportButtonWithDialogProps {
  /** Relay id of the node being reported (any type implementing `ReportsInterface`). */
  targetId?: string
  /** Closes the menu the item lives in; called when the report dialog closes. */
  handleClose: () => void
  /** Menu item text. Defaults to "Report". */
  label?: ReactNode
  /** The user already reported the target (`myReport` is set): shows a disabled "Reported" item. */
  isReported?: boolean
}
