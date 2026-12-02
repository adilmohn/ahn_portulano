/* ATLAS — route level error boundary. Its message is written in Portuguese. */
import { Component, type ErrorInfo, type ReactNode } from 'react'
import { TEXTS } from '@/lib/atlas/constants'

type Props = { children: ReactNode }
type State = { hasError: boolean }

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('ATLAS route error', error, info.componentStack)
  }

  handleReload = (): void => {
    window.location.reload()
  }

  render(): ReactNode {
    if (!this.state.hasError) return this.props.children

    return (
      <div className="mx-auto flex min-h-[60vh] w-full max-w-xl flex-col items-start justify-center gap-4 px-4 py-16">
        <h1 className="font-serif text-2xl text-ink">{TEXTS.errors.boundaryTitle}</h1>
        <p className="text-sm leading-relaxed text-ink-soft">{TEXTS.errors.boundaryBody}</p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={this.handleReload}
            className="min-h-[44px] border border-line bg-paper-deep px-4 text-sm text-ink hover:border-brass"
          >
            {TEXTS.errors.boundaryRetry}
          </button>
          <a
            href="/"
            className="inline-flex min-h-[44px] items-center px-2 text-sm text-brass underline-offset-4 hover:underline"
          >
            {TEXTS.errors.boundaryHome}
          </a>
        </div>
      </div>
    )
  }
}
