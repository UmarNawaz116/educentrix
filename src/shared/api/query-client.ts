import { QueryClient } from "@tanstack/react-query"

import { isAppError } from "@/shared/api/app-error"

function shouldRetry(failureCount: number, error: Error): boolean {
  if (failureCount >= 2) {
    return false
  }

  if (!isAppError(error)) {
    return true
  }

  return error.kind === "offline" || error.kind === "server"
}

export function createAppQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        gcTime: 5 * 60 * 1_000,
        refetchOnWindowFocus: false,
        retry: shouldRetry,
        retryDelay: (attempt) => Math.min(1_000 * 2 ** attempt, 5_000),
        staleTime: 30_000,
      },
      mutations: {
        retry: false,
      },
    },
  })
}
