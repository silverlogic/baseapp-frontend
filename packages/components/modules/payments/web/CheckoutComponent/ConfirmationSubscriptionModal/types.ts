export interface ConfirmationSubscriptionModalProps {
  open: boolean
  onClose: () => void
  orderNumber: string | null
  /**
   * Where "Plan Details" goes. Known at render, so it links rather than pushes. Without it the dialog
   * only closes.
   */
  planDetailsHref?: string
}
