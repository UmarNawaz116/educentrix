import { z } from "zod"

import { apiRequestParsed } from "@/shared/api/client"

export const adminUserSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  email: z.email(),
  role: z.enum(["admin", "teacher", "student"]),
  regNo: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
})
export type AdminUser = z.infer<typeof adminUserSchema>

const userListSchema = z.union([
  z.object({ items: z.array(adminUserSchema), total: z.number(), page: z.number(), limit: z.number() }),
  z.object({ data: z.array(adminUserSchema), meta: z.object({ total: z.number(), page: z.number().optional(), pageSize: z.number().optional() }) }),
])

export type UserRole = AdminUser["role"]
export type UserListQuery = { page: number; limit: number; role?: UserRole; isActive?: boolean; search?: string }
export type CreateAdminUserInput = { name: string; email: string; role: UserRole; regNo?: string; password?: string }

export const adminUserKeys = {
  all: ["admin", "users"] as const,
  list: (query: UserListQuery) => ["admin", "users", query] as const,
  detail: (id: string) => ["admin", "user", id] as const,
}

export async function listAdminUsers(query: UserListQuery) {
  const response = await apiRequestParsed({ method: "get", url: "/admin/users", params: { ...query, isActive: query.isActive === undefined ? undefined : String(query.isActive) } }, userListSchema)
  if ("items" in response) return response
  return { items: response.data, total: response.meta.total, page: response.meta.page ?? query.page, limit: response.meta.pageSize ?? query.limit }
}

export const getAdminUser = (id: string) => apiRequestParsed({ method: "get", url: `/admin/users/${encodeURIComponent(id)}` }, adminUserSchema)

export const createAdminUser = (input: CreateAdminUserInput) => apiRequestParsed({ method: "post", url: "/admin/users", data: input }, z.object({ user: adminUserSchema, generatedPassword: z.string().optional() }).or(adminUserSchema))

export const updateAdminUser = (id: string, input: Partial<Pick<AdminUser, "name" | "email" | "role" | "regNo" | "isActive">>) => apiRequestParsed({ method: "patch", url: `/admin/users/${encodeURIComponent(id)}`, data: input }, adminUserSchema)
