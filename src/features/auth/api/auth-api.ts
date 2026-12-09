import { z } from "zod"

import type {
  InvitationRegistrationValues,
  LoginValues,
  PasswordResetValues,
  RecoveryRequestValues,
} from "@/features/auth/model/auth-schemas"
import { sessionSchema, type Session } from "@/features/auth/model/session"
import { apiRequest } from "@/shared/api/client"
import { env } from "@/shared/config/env"

const sessionResponseSchema = z.object({ data: sessionSchema })
const acceptedResponseSchema = z.object({
  data: z.object({ accepted: z.boolean() }),
})

const backendLoginResponseSchema = z.object({
  token: z.string().min(1),
  user: z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    email: z.email(),
    role: z.enum(["admin", "teacher", "student"]),
  }),
})

function toFrontendSession(payload: unknown) {
  const response = backendLoginResponseSchema.parse(payload)
  const role = response.user.role === "teacher" ? "faculty" : response.user.role
  const session = sessionSchema.parse({
    user: {
      id: response.user.id,
      displayName: response.user.name,
      role,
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

  if (typeof window !== "undefined") {
    window.localStorage.setItem("educentrix.api.token", response.token)
  }

  return session
}

export async function login(values: LoginValues): Promise<Session> {
  const payload = await apiRequest<unknown>({
    method: "POST",
    url: "/auth/login",
    data: values,
  })

  return env.appMode === "api"
    ? toFrontendSession(payload)
    : sessionResponseSchema.parse(payload).data
}

export async function logout() {
  if (env.appMode !== "api") {
    await apiRequest({ method: "POST", url: "/auth/logout" })
  }

  if (typeof window !== "undefined") {
    window.localStorage.removeItem("educentrix.api.token")
  }
}

export async function requestPasswordRecovery(values: RecoveryRequestValues) {
  const payload = await apiRequest<unknown>({
    method: "POST",
    url: "/auth/password-recovery",
    data: values,
  })

  return acceptedResponseSchema.parse(payload).data
}

export async function resetPassword(
  token: string,
  values: PasswordResetValues,
) {
  const payload = await apiRequest<unknown>({
    method: "POST",
    url: "/auth/password-reset",
    data: { token, password: values.password },
  })

  return acceptedResponseSchema.parse(payload).data
}

export async function registerFromInvitation(
  token: string,
  values: InvitationRegistrationValues,
) {
  const payload = await apiRequest<unknown>({
    method: "POST",
    url: "/auth/invitations/register",
    data: { token, displayName: values.displayName, password: values.password },
  })

  return sessionResponseSchema.parse(payload).data
}
