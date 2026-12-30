import { Component } from 'react'

import { ErrorBoundaryProps, ErrorBoundaryState } from './types'

/**
 * A suspending query throws while rendering when its request fails. This keeps that failure to a
 * part of the screen, showing `fallback` there instead of letting the error take the whole app down.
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
