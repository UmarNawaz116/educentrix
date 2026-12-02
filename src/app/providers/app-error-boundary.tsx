import { Component, type ErrorInfo, type ReactNode } from "react"

import { PageError } from "@/shared/ui/page-state"

type AppErrorBoundaryProps = {
  children: ReactNode
}

type AppErrorBoundaryState = {
  hasError: boolean
}

export class AppErrorBoundary extends Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  public override state: AppErrorBoundaryState = { hasError: false }

  public static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true }
  }

  public override componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error("Uncaught application error", error, info.componentStack)
    }
  }

  public override render() {
    if (this.state.hasError) {
      return (
        <main className="mx-auto flex min-h-screen max-w-5xl items-center px-6 py-12">
          <PageError
            title="EduCentrix needs to reload"
            error={{
              kind: "server",
              code: "UNCAUGHT_RENDER_ERROR",
              message:
                "An unexpected interface error occurred. Reload the page to continue.",
            }}
            onRetry={() => window.location.reload()}
          />
        </main>
      )
    }

    return this.props.children
  }
}
