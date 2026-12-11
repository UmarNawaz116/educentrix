import { z } from "zod"

import { apiRequestParsed } from "@/shared/api/client"

const facultySchema = z.object({ id: z.string(), displayName: z.string(), email: z.email(), departmentId: z.string().nullable(), status: z.string() })
const courseSchema = z.object({ id: z.string(), code: z.string(), title: z.string(), credits: z.number(), departmentId: z.string(), termId: z.string(), facultyId: z.string() })
const sectionSchema = z.object({ id: z.string(), courseId: z.string(), code: z.string(), facultyId: z.string(), capacity: z.number(), faculty: facultySchema.nullable(), course: courseSchema })
const allocationEnvelopeSchema = z.object({ data: z.object({ termId: z.string(), terms: z.array(z.object({ id: z.string(), label: z.string() })), courses: z.array(courseSchema), sections: z.array(sectionSchema), faculty: z.array(facultySchema) }) })
const allocationSchema = z.object({ data: sectionSchema })

export type AdminAllocationSection = z.infer<typeof sectionSchema>
export type AdminAllocationFaculty = z.infer<typeof facultySchema>
export type AdminAllocationData = z.infer<typeof allocationEnvelopeSchema>["data"]

export const adminAllocationKeys = { all: ["admin", "allocations"] as const }

export const getAdminAllocations = () => apiRequestParsed({ method: "get", url: "/admin/allocations" }, allocationEnvelopeSchema)
export const saveAdminAllocation = (sectionId: string, facultyId: string) => apiRequestParsed({ method: "post", url: "/admin/allocations", data: { sectionId, facultyId } }, allocationSchema)
export const removeAdminAllocation = (sectionId: string) => apiRequestParsed({ method: "delete", url: `/admin/allocations/${encodeURIComponent(sectionId)}` }, allocationSchema)
