import { z } from "zod"

export const loginSchema = z.object({
  email: z.email({ error: "Enter a valid university email address." }),
  password: z.string().min(8, "Password must contain at least 8 characters."),
})

export type LoginValues = z.infer<typeof loginSchema>

export const invitationRegistrationSchema = z
  .object({
    displayName: z.string().trim().min(2, "Enter your full name.").max(120),
    password: z
      .string()
      .min(12, "Use at least 12 characters for your password.")
      .max(128),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    error: "Passwords do not match.",
  })

export type InvitationRegistrationValues = z.infer<
  typeof invitationRegistrationSchema
>

export const recoveryRequestSchema = z.object({
  email: z.email({ error: "Enter a valid university email address." }),
})

export type RecoveryRequestValues = z.infer<typeof recoveryRequestSchema>

export const passwordResetSchema = z
  .object({
    password: z
      .string()
      .min(12, "Use at least 12 characters for your new password.")
      .max(128),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    error: "Passwords do not match.",
  })

export type PasswordResetValues = z.infer<typeof passwordResetSchema>
