import { useEffect } from "react"
import { Navigate } from "react-router-dom"

import { getRoleHome } from "@/features/auth/model/role-routes"
import { useAuth } from "@/features/auth/model/auth-context"
import { PageError, PageLoading } from "@/shared/ui/page-state"

export function EntryPage() {
  const { status, session, error, ensureSession, retrySession } = useAuth()

  useEffect(() => {
    void ensureSession()
  }, [ensureSession])

  if (status === "unknown" || status === "loading") {
    return <PageLoading label="Opening EduCentrix" />
  }

  if (status === "error" && error) {
    return <PageError error={error} onRetry={() => void retrySession()} />
  }

  return (
    <Navigate
      to={session ? getRoleHome(session.user.role) : "/login"}
      replace
    />
  )
}
