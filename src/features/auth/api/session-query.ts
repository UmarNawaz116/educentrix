import { queryOptions } from "@tanstack/react-query"
import { z } from "zod"

import { sessionSchema } from "@/features/auth/model/session"
import { apiRequest } from "@/shared/api/client"
import { env } from "@/shared/config/env"

const sessionResponseSchema = z.object({ data: sessionSchema })

const backendUserSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  email: z.email(),
  role: z.enum(["admin", "teacher", "student"]),
})

export const sessionQueryKey = ["auth", "session"] as const

async function getCurrentSession() {
  const payload = await apiRequest<unknown>({
    method: "GET",
    url: "/auth/me",
  })

  if (env.appMode !== "api") return sessionResponseSchema.parse(payload).data

  const user = backendUserSchema.parse(payload)
  return sessionSchema.parse({
    user: {
      id: user.id,
      displayName: user.name,
      role: user.role === "teacher" ? "faculty" : user.role,
      avatarUrl: null,
    },
    institution: {
      id: "educentrix",
      name: "EduCentrix University",
      timezone: "Asia/Karachi",
      locale: "en-PK",
      weekStartsOn: 1,
    },
    capabilities: [],
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  })
}

export function sessionQueryOptions() {
  return queryOptions({
    queryKey: sessionQueryKey,
    queryFn: getCurrentSession,
    retry: false,
    staleTime: 60_000,
  })
}
