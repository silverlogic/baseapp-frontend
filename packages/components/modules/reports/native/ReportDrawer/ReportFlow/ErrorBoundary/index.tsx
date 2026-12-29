import { Component } from 'react'

import { ErrorBoundaryProps, ErrorBoundaryState } from './types'

/**
 * The report types are read with a suspending query, which throws while rendering when the
 * request fails. This keeps that failure inside the drawer, showing `fallback` instead of
 * letting the error take the whole screen down.
 */
class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  override render() {
    const { children, fallback } = this.props
    const { hasError } = this.state

    return hasError ? fallback : children
  }
}

export default ErrorBoundary
