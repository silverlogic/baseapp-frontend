export interface PushPermissionPrePromptProps {
  /** Whether the dialog is open; the parent owns it. */
  visible: boolean
  /** User the device is registered for once the OS permission is granted. */
  userId: string
  /** Called when the dialog closes, whichever button closed it. */
  onClose: VoidFunction
}
