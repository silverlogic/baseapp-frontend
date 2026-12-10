import type { PropsWithChildren } from 'react'

export interface SilentErrorBoundaryProps extends PropsWithChildren {
  /** Clears a caught error when it changes. */
  resetKey: number
}

export type SilentErrorBoundaryState = { hasError: boolean }
