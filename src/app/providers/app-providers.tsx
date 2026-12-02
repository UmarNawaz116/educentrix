import { useState, type ReactNode } from "react"
import { QueryClientProvider } from "@tanstack/react-query"

import { AuthProvider } from "@/features/auth/model/auth-context"
import { createAppQueryClient } from "@/shared/api/query-client"
import { Toaster } from "@/shared/ui/toast"
import { TooltipProvider } from "@/shared/ui/tooltip"

import { AppErrorBoundary } from "./app-error-boundary"
import { AppearanceProvider } from "./appearance-provider"

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createAppQueryClient)

  return (
    <AppErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AppearanceProvider>
          <TooltipProvider>
            <AuthProvider>{children}</AuthProvider>
            <Toaster />
          </TooltipProvider>
        </AppearanceProvider>
      </QueryClientProvider>
    </AppErrorBoundary>
  )
}
