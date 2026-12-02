import { z } from "zod"

import type {
  InvitationRegistrationValues,
  LoginValues,
  PasswordResetValues,
  RecoveryRequestValues,
} from "@/features/auth/model/auth-schemas"
import { sessionSchema, type Session } from "@/features/auth/model/session"
import { apiRequest } from "@/shared/api/client"

const sessionResponseSchema = z.object({ data: sessionSchema })
const acceptedResponseSchema = z.object({
  data: z.object({ accepted: z.boolean() }),
})

export async function login(values: LoginValues): Promise<Session> {
  const payload = await apiRequest<unknown>({
    method: "POST",
    url: "/auth/login",
    data: values,
  })

  return sessionResponseSchema.parse(payload).data
}

export async function logout() {
  await apiRequest({ method: "POST", url: "/auth/logout" })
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
