/* PORTULANO — route level error boundary. Its message is written in Portuguese. */
import { Component, type ErrorInfo, type ReactNode } from 'react'
import { TEXTS } from '@/lib/portulano/constants'
import { Button } from '@/components/ui/button'

type ErrorBoundaryProps = { children: ReactNode }
type ErrorBoundaryState = { error: Error | null }

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Portulano route error', error, info.componentStack)
  }

  render(): ReactNode {
    const { error } = this.state
    if (!error) return this.props.children

    return (
      <div className="mx-auto w-full max-w-[720px] px-4 py-16">
        <h1 className="font-serif text-2xl text-ink">{TEXTS.errors.boundaryTitle}</h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">{TEXTS.errors.boundaryBody}</p>
        <div className="mt-6 flex gap-3">
          <Button type="button" variant="outline" onClick={() => window.location.reload()}>
            {TEXTS.errors.boundaryRetry}
          </Button>
          <Button type="button" variant="ghost" onClick={() => window.location.assign('/')}>
            {TEXTS.errors.boundaryHome}
          </Button>
        </div>
      </div>
    )
  }
}

export default ErrorBoundary
