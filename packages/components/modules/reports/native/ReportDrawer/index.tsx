import { FC, useCallback, useEffect, useRef } from 'react'

import { BottomDrawer } from '@baseapp-frontend/design-system/components/native/drawers'

import { BottomSheetModal } from '@gorhom/bottom-sheet'

import ReportFlow from './ReportFlow'
import { REPORT_DRAWER_SNAP_POINTS } from './constants'
import { ReportDrawerProps } from './types'

/**
 * The report flow (type → sub-type → optional description → confirmation) for any node
 * implementing `ReportsInterface`, in a bottom drawer. Keep it mounted and drive it with
 * `visible`: the content mounts only while visible, so the report types are fetched on open
 * and the steps start over every time.
 */
const ReportDrawer: FC<ReportDrawerProps> = ({ targetId, visible, onClose }) => {
  const bottomDrawerRef = useRef<BottomSheetModal | undefined>(undefined)
  const isPresentedRef = useRef(false)

  // Dismissing a drawer that is already gone leaves the bottom sheet modal waiting for a
  // close that never comes, and it then ignores the next `present()`.
  const dismiss = useCallback(() => {
    if (!isPresentedRef.current) return
    bottomDrawerRef.current?.dismiss()
  }, [])

  useEffect(() => {
    if (!visible) return undefined

    bottomDrawerRef.current?.present()
    isPresentedRef.current = true
    return dismiss
  }, [visible, dismiss])

  const handleDismiss = () => {
    isPresentedRef.current = false
    onClose()
  }

  return (
    <BottomDrawer
      bottomDrawerRef={bottomDrawerRef}
      handleSheetChanges={() => {}}
      // `onDismiss`, not `handleSheetChanges`: a drawer closed before it finished opening
      // never reports a closed index.
      onDismiss={handleDismiss}
      snapPoints={REPORT_DRAWER_SNAP_POINTS}
      enableDynamicSizing={false}
      scrollable
      keyboardBehavior="interactive"
      keyboardBlurBehavior="restore"
      // Opened from another drawer (e.g. the comment action sheet): take its place instead
      // of minimizing it, or it would come back when this one closes.
      stackBehavior="replace"
    >
      {/* The flow only asks the drawer to close; `onClose` is reported once it has, so the
          content stays in place while the drawer slides away. */}
      {visible && <ReportFlow targetId={targetId} onClose={dismiss} />}
    </BottomDrawer>
  )
}

export default ReportDrawer
