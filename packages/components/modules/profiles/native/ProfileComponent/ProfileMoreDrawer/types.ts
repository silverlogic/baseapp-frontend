import type { BottomDrawerProps } from '@baseapp-frontend/design-system/components/native/drawers'

export interface ProfileMoreDrawerProps {
  bottomDrawerRef: BottomDrawerProps['bottomDrawerRef']
  isBlockedByMe?: boolean | null
  onShare: () => void
  onBlock: () => void
  onUnblock: () => void
  onReport: () => void
}
