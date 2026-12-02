import { isRouteErrorResponse, useRouteError } from "react-router-dom"

import { normalizeAppError, type AppError } from "@/shared/api/app-error"
import { PageError } from "@/shared/ui/page-state"

export function RouteErrorPage() {
  const routeError = useRouteError()

  const error: AppError = isRouteErrorResponse(routeError)
    ? {
        kind: routeError.status === 404 ? "notFound" : "server",
        code: `ROUTE_${String(routeError.status)}`,
        message:
          routeError.status === 404
            ? "The requested page could not be found."
            : "This route could not be loaded.",
      }
    : normalizeAppError(routeError)

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl items-center px-6 py-12">
      <PageError error={error} onRetry={() => window.location.reload()} />
    </main>
  )
}
