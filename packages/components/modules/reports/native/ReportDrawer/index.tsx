import { FC, useCallback, useEffect, useRef } from 'react'

import { BottomDrawer } from '@baseapp-frontend/design-system/components/native/drawers'

import { BottomSheetModal } from '@gorhom/bottom-sheet'

import ReportFlow from './ReportFlow'
import { REPORT_DRAWER_SNAP_POINTS } from './constants'
import { ReportDrawerProps } from './types'

type DrawerState = 'closed' | 'opening' | 'open' | 'closing'

/**
 * The report flow (type → sub-type → optional description → confirmation) for any node
 * implementing `ReportsInterface`, in a bottom drawer. Keep it mounted and drive it with
 * `visible`: the content mounts only while visible, so the report types are fetched on open
 * and the steps start over every time.
 */
const ReportDrawer: FC<ReportDrawerProps> = ({ targetId, visible, onClose }) => {
  const bottomDrawerRef = useRef<BottomSheetModal | undefined>(undefined)
  const drawerStateRef = useRef<DrawerState>('closed')
  const isCloseRequestedRef = useRef(false)

  // The bottom sheet modal mounts on the frame after `present()`. A `dismiss()` before that
  // is lost and leaves the sheet open, and one after it is gone leaves the modal waiting for
  // a close that never comes. So close only a sheet that has opened, and hold a request made
  // while it is still opening until it has.
  const dismiss = useCallback(() => {
    if (drawerStateRef.current === 'opening') {
      isCloseRequestedRef.current = true
      return
    }
    if (drawerStateRef.current !== 'open') return
    drawerStateRef.current = 'closing'
    bottomDrawerRef.current?.dismiss()
  }, [])

  useEffect(() => {
    if (!visible) return undefined

    drawerStateRef.current = 'opening'
    isCloseRequestedRef.current = false
    bottomDrawerRef.current?.present()
    return dismiss
  }, [visible, dismiss])

  const handleSheetChanges = (index: number) => {
    if (index < 0 || drawerStateRef.current !== 'opening') return
    drawerStateRef.current = 'open'
    if (isCloseRequestedRef.current) {
      isCloseRequestedRef.current = false
      dismiss()
    }
  }

  const handleDismiss = () => {
    drawerStateRef.current = 'closed'
    isCloseRequestedRef.current = false
    onClose()
  }

  return (
    <BottomDrawer
      bottomDrawerRef={bottomDrawerRef}
      handleSheetChanges={handleSheetChanges}
      // `onDismiss`, not a closed index: a drawer swiped away before it finished opening
      // never reports one.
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
