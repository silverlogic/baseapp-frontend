export interface UnblockDialogProps {
  visible: boolean
  onClose: () => void
  targetId: string
  targetName?: string | null
}
