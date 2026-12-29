import { PropsWithChildren, ReactNode } from 'react'

export interface ErrorBoundaryProps extends PropsWithChildren {
  /** Rendered in place of the children once rendering them has thrown. */
  fallback: ReactNode
}

export interface ErrorBoundaryState {
  hasError: boolean
}
