import type { BottomSheetModal, BottomSheetModalProps } from '@gorhom/bottom-sheet'

export type BottomDrawerProps = {
  bottomDrawerRef: React.RefObject<BottomSheetModal | undefined>
  handleSheetChanges: (index: number) => void
  snapPoints?: Array<string | number>
  /** Render the body in a sheet-aware scroll view so long content scrolls instead of overflowing. */
  scrollable?: boolean
  /** Size the sheet to its content below the snap point; turn off to keep a fixed height while the content changes. */
  enableDynamicSizing?: BottomSheetModalProps['enableDynamicSizing']
  keyboardBehavior?: BottomSheetModalProps['keyboardBehavior']
  keyboardBlurBehavior?: BottomSheetModalProps['keyboardBlurBehavior']
  /**
   * What presenting this drawer does to a drawer that is already open. The library default
   * (`switch`) minimizes it and brings it back when this one closes; use `replace` when this
   * drawer takes over from the open one for good.
   */
  stackBehavior?: BottomSheetModalProps['stackBehavior']
  /**
   * Called once the drawer has closed and unmounted, however it was closed. Unlike
   * `handleSheetChanges`, it also fires when the drawer is dismissed before it finished opening.
   */
  onDismiss?: BottomSheetModalProps['onDismiss']
  children?: React.ReactNode
}
