import { Component } from 'react'

import type { SilentErrorBoundaryProps, SilentErrorBoundaryState } from './types'

/**
 * A failed unread-count query must not take the whole app down with it. Renders nothing
 * after an error until `resetKey` changes (the app returning to the foreground).
 */
class SilentErrorBoundary extends Component<SilentErrorBoundaryProps, SilentErrorBoundaryState> {
  constructor(props: SilentErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  override componentDidUpdate(prevProps: SilentErrorBoundaryProps) {
    const { hasError } = this.state
    const { resetKey } = this.props
    if (hasError && prevProps.resetKey !== resetKey) {
      this.setState({ hasError: false })
    }
  }

  override componentDidCatch(error: unknown) {
    console.warn('[push] failed to load unread notifications count', error)
  }

  override render() {
    const { hasError } = this.state
    const { children } = this.props
    return hasError ? null : children
  }
}

export default SilentErrorBoundary
