import { queryOptions } from "@tanstack/react-query"
import { z } from "zod"

import { sessionSchema } from "@/features/auth/model/session"
import { apiRequest } from "@/shared/api/client"

const sessionResponseSchema = z.object({ data: sessionSchema })

export const sessionQueryKey = ["auth", "session"] as const

async function getCurrentSession() {
  const payload = await apiRequest<unknown>({
    method: "GET",
    url: "/auth/me",
  })

  return sessionResponseSchema.parse(payload).data
}

export function sessionQueryOptions() {
  return queryOptions({
    queryKey: sessionQueryKey,
    queryFn: getCurrentSession,
    retry: false,
    staleTime: 60_000,
  })
}
