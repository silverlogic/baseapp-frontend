import { NotificationBellWithBadgeProps } from '../types'

export interface FailedBellProps extends NotificationBellWithBadgeProps {
  onRetry: VoidFunction
}
