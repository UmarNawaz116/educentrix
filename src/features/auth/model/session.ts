import { z } from "zod"

export const roleSchema = z.enum(["student", "faculty", "admin"])
export type Role = z.infer<typeof roleSchema>

export const sessionSchema = z.object({
  user: z.object({
    id: z.string().min(1),
    displayName: z.string().min(1),
    role: roleSchema,
    avatarUrl: z.url().nullable().optional(),
  }),
  institution: z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    timezone: z.string().min(1),
    locale: z.string().min(1),
    weekStartsOn: z.number().int().min(0).max(6).optional(),
  }),
  capabilities: z.array(z.string()),
  expiresAt: z.iso.datetime(),
})

export type Session = z.infer<typeof sessionSchema>
