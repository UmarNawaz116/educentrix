import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react"
import { useQueryClient } from "@tanstack/react-query"

import {
  sessionQueryKey,
  sessionQueryOptions,
} from "@/features/auth/api/session-query"
import { logout } from "@/features/auth/api/auth-api"
import type { Session } from "@/features/auth/model/session"
import {
  isAppError,
  normalizeAppError,
  type AppError,
} from "@/shared/api/app-error"

type AuthStatus =
  "unknown" | "loading" | "authenticated" | "anonymous" | "error"

type AuthState = {
  status: AuthStatus
  session: Session | null
  error: AppError | null
  unauthenticatedReason: "expired" | null
}

type AuthContextValue = AuthState & {
  ensureSession: () => Promise<void>
  retrySession: () => Promise<void>
  establishSession: (session: Session) => void
  signOut: () => Promise<void>
  clearSession: () => void
}

const initialState: AuthState = {
  status: "unknown",
  session: null,
  error: null,
  unauthenticatedReason: null,
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [state, setState] = useState<AuthState>(initialState)
  const requestRef = useRef<Promise<void> | null>(null)

  const loadSession = useCallback(
    (force: boolean) => {
      if (!force) {
        const currentStatus = state.status
        if (
          currentStatus === "authenticated" ||
          currentStatus === "anonymous"
        ) {
          return Promise.resolve()
        }

        if (requestRef.current) {
          return requestRef.current
        }
      }

      setState({
        status: "loading",
        session: null,
        error: null,
        unauthenticatedReason: null,
      })

      const request = (
        force
          ? queryClient.query({
              ...sessionQueryOptions(),
              staleTime: 0,
            })
          : queryClient.query(sessionQueryOptions())
      )
        .then((session) => {
          setState({
            status: "authenticated",
            session,
            error: null,
            unauthenticatedReason: null,
          })
        })
        .catch((error: unknown) => {
          const normalizedError = isAppError(error)
            ? error
            : normalizeAppError(error)

          if (normalizedError.kind === "unauthenticated") {
            setState({
              status: "anonymous",
              session: null,
              error: null,
              unauthenticatedReason:
                normalizedError.code === "SESSION_EXPIRED" ? "expired" : null,
            })
            return
          }

          setState({
            status: "error",
            session: null,
            error: normalizedError,
            unauthenticatedReason: null,
          })
        })
        .finally(() => {
          requestRef.current = null
        })

      requestRef.current = request
      return request
    },
    [queryClient, state.status],
  )

  const ensureSession = useCallback(() => loadSession(false), [loadSession])

  const retrySession = useCallback(async () => {
    await queryClient.cancelQueries({ queryKey: sessionQueryKey })
    queryClient.removeQueries({ queryKey: sessionQueryKey })
    await loadSession(true)
  }, [loadSession, queryClient])

  const clearSession = useCallback(() => {
    void queryClient.cancelQueries()
    queryClient.clear()
    setState({
      status: "anonymous",
      session: null,
      error: null,
      unauthenticatedReason: null,
    })
  }, [queryClient])

  const establishSession = useCallback(
    (session: Session) => {
      queryClient.setQueryData(sessionQueryKey, session)
      setState({
        status: "authenticated",
        session,
        error: null,
        unauthenticatedReason: null,
      })
    },
    [queryClient],
  )

  const signOut = useCallback(async () => {
    try {
      await logout()
    } finally {
      clearSession()
    }
  }, [clearSession])

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      clearSession,
      establishSession,
      ensureSession,
      retrySession,
      signOut,
    }),
    [
      clearSession,
      ensureSession,
      establishSession,
      retrySession,
      signOut,
      state,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider.")
  }

  return context
}
