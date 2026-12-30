export type NotificationBellWithBadgeProps = {
  isActive?: boolean
}

export interface BellWithBadgeProps extends NotificationBellWithBadgeProps {
  /** A new one makes a new request. */
  fetchKey: number
}
