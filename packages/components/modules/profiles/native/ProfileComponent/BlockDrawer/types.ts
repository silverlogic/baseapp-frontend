import type { BottomDrawerProps } from '@baseapp-frontend/design-system/components/native/drawers'

export interface BlockDrawerProps {
  bottomDrawerRef: BottomDrawerProps['bottomDrawerRef']
  targetId: string
  targetName?: string | null
  targetImage?: string | null
  /** Called after a successful block; `report` is true when "Block and report" was tapped. */
  onBlocked: (options: { report: boolean }) => void
}
