import { useEffect, type ReactNode } from "react"
import { Navigate, useLocation } from "react-router-dom"

import type { Role } from "@/features/auth/model/session"
import { useAuth } from "@/features/auth/model/auth-context"
import { PageError, PageLoading } from "@/shared/ui/page-state"

type RequireAuthProps = {
  allowedRoles?: readonly Role[]
  children: ReactNode
}

export function RequireAuth({ allowedRoles, children }: RequireAuthProps) {
  const location = useLocation()
  const {
    status,
    session,
    error,
    ensureSession,
    retrySession,
    unauthenticatedReason,
  } = useAuth()

  useEffect(() => {
    void ensureSession()
  }, [ensureSession])

  if (status === "unknown" || status === "loading") {
    return <PageLoading label="Checking your session" />
  }

  if (status === "error" && error) {
    return <PageError error={error} onRetry={() => void retrySession()} />
  }

  if (status === "anonymous" || !session) {
    return (
      <Navigate
        to={
          unauthenticatedReason === "expired"
            ? "/login?reason=session-expired"
            : "/login"
        }
        replace
        state={{ from: location }}
      />
    )
  }

  if (allowedRoles && !allowedRoles.includes(session.user.role)) {
    return <Navigate to="/forbidden" replace />
  }

  return children
}
