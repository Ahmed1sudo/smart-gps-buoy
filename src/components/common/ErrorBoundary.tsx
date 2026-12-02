import { Component, type ErrorInfo, type ReactNode } from 'react'

interface ErrorBoundaryProps {
  /** Rendered instead of the children if they throw. */
  fallback: ReactNode
  /** Optional hook for logging. */
  onError?: (error: Error) => void
  children: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
}

/**
 * Keeps a failure in one feature (3D scene, map) from taking down the
 * rest of the website.
 */
export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    this.props.onError?.(error)
    if (import.meta.env.DEV) {
      console.warn('Feature failed and was replaced by its fallback:', error, info.componentStack)
    }
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children
  }
}
