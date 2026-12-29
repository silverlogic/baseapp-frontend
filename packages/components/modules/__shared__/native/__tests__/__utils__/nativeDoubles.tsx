import { PropsWithChildren, RefObject, useImperativeHandle, useRef, useState } from 'react'

import { act } from '@baseapp-frontend/test'

/**
 * DOM stand-ins for the React Native platform, so native components can be unit tested under
 * jsdom (the Vitest preset aliases `react-native` to a stub that only knows `Platform`).
 * They keep what a test observes (text, presses, a drawer opening and closing) and drop layout
 * and styling. Use them from `vi.mock` factories:
 *
 *   vi.mock('react-native', async () => (await import('<path>/nativeDoubles')).reactNative)
 */

interface PressableProps extends PropsWithChildren {
  onPress?: () => void
  disabled?: boolean
}

const Pressable = ({ onPress, disabled, children }: PressableProps) => (
  <button type="button" onClick={onPress} disabled={disabled}>
    {children}
  </button>
)

const Block = ({ children }: PropsWithChildren) => <div>{children}</div>

const Inline = ({ children }: PropsWithChildren) => <span>{children}</span>

const Nothing = () => null

/** An icon that only says which one it is: `<i data-icon="FlagIcon" />`. */
const icon = (name: string) => () => <i data-icon={name} />

interface TextInputProps {
  value?: string
  onChangeText?: (text: string) => void
  placeholder?: string
}

const TextInput = ({ value, onChangeText, placeholder }: TextInputProps) => (
  <textarea
    value={value}
    placeholder={placeholder}
    onChange={(event) => onChangeText?.(event.target.value)}
  />
)

interface DrawerHandle {
  present: () => void
  dismiss: () => void
  close: () => void
}

interface BottomDrawerProps extends PropsWithChildren {
  bottomDrawerRef: RefObject<DrawerHandle | undefined>
  handleSheetChanges: (index: number) => void
  onDismiss?: () => void
}

/**
 * Lets a test hold a drawer between `present()` and the sheet opening, the window in which
 * the bottom sheet modal has not mounted yet. Set `holdOpening` before presenting, then call
 * `finishOpening()`. Reset it in `beforeEach`.
 */
export const bottomDrawerControl = {
  holdOpening: false,
  finishOpening: () => {},
}

/**
 * Follows the bottom sheet modal's contract: nothing is shown until `present()`, which
 * reports index 0 once the sheet has opened. Closing (`dismiss()` / `close()`, or the user
 * swiping it down) reports index -1 and then `onDismiss`. Like the real modal, a `dismiss()`
 * while the sheet is still opening is lost.
 */
const BottomDrawer = ({
  bottomDrawerRef,
  handleSheetChanges,
  onDismiss,
  children,
}: BottomDrawerProps) => {
  const [isPresented, setIsPresented] = useState(false)
  const statusRef = useRef<'closed' | 'opening' | 'open'>('closed')

  const open = () => {
    statusRef.current = 'open'
    handleSheetChanges(0)
  }

  const present = () => {
    statusRef.current = 'opening'
    setIsPresented(true)
    if (bottomDrawerControl.holdOpening) {
      bottomDrawerControl.finishOpening = () => act(open)
    } else {
      open()
    }
  }

  const close = () => {
    if (statusRef.current !== 'open') return
    statusRef.current = 'closed'
    setIsPresented(false)
    handleSheetChanges(-1)
    onDismiss?.()
  }

  useImperativeHandle(bottomDrawerRef, () => ({ present, dismiss: close, close }))

  if (!isPresented) return null

  return (
    <div role="dialog">
      {children}
      <button type="button" onClick={close}>
        swipe down
      </button>
    </div>
  )
}

const themeColors = new Proxy({}, { get: () => new Proxy({}, { get: () => '#000000' }) })

export const reactNative = {
  Platform: { OS: 'ios' },
  StyleSheet: { create: <T,>(styles: T) => styles },
  Pressable,
}

export const reactNativePaper = { ActivityIndicator: () => <div role="progressbar" /> }

export const safeAreaContext = {
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}

export const bottomSheet = { BottomSheetTextInput: Nothing }

export const designSystemNative = {
  buttons: { Button: Pressable },
  drawers: { BottomDrawer },
  icons: {
    CheckMarkIcon: icon('CheckMarkIcon'),
    ChevronIcon: icon('ChevronIcon'),
    EditIcon: icon('EditIcon'),
    FlagIcon: icon('FlagIcon'),
    PinIcon: icon('PinIcon'),
    ShareIcon: icon('ShareIcon'),
    TrashIcon: icon('TrashIcon'),
  },
  inputs: { TextInput },
  typographies: { Text: Inline },
  views: { View: Block },
  providers: { useTheme: () => ({ colors: themeColors }) },
}
