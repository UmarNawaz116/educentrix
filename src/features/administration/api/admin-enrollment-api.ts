import { z } from "zod"

import { apiRequestParsed } from "@/shared/api/client"

const studentSchema = z.object({ id: z.string(), displayName: z.string(), email: z.string(), regNo: z.string().nullable(), departmentId: z.string().nullable(), programId: z.string().nullable(), status: z.string() })
const courseSchema = z.object({ id: z.string(), code: z.string(), title: z.string(), credits: z.number(), departmentId: z.string(), termId: z.string(), facultyId: z.string() })
const sectionSchema = z.object({ id: z.string(), courseId: z.string(), code: z.string(), facultyId: z.string(), capacity: z.number(), course: courseSchema })
const enrollmentSchema = z.object({ id: z.string(), sectionId: z.string(), userId: z.string(), role: z.literal("student"), status: z.enum(["active", "withdrawn", "completed"]), student: studentSchema, section: sectionSchema })
const dataSchema = z.object({ termId: z.string(), terms: z.array(z.object({ id: z.string(), label: z.string() })), students: z.array(studentSchema), courses: z.array(courseSchema), sections: z.array(sectionSchema), enrollments: z.array(enrollmentSchema) })

export type AdminEnrollmentData = z.infer<typeof dataSchema>
export type AdminEnrollment = AdminEnrollmentData["enrollments"][number]
export const adminEnrollmentKeys = { all: ["admin", "enrollments"] as const }

export const getAdminEnrollments = () => apiRequestParsed({ method: "get", url: "/admin/enrollments" }, z.object({ data: dataSchema }))
export const saveAdminEnrollment = (input: { studentId: string; sectionId: string; status?: "active" | "completed" }) => apiRequestParsed({ method: "post", url: "/admin/enrollments", data: input }, z.object({ data: enrollmentSchema }))
export const changeAdminEnrollment = (enrollmentId: string, sectionId: string) => apiRequestParsed({ method: "patch", url: `/admin/enrollments/${encodeURIComponent(enrollmentId)}`, data: { sectionId } }, z.object({ data: enrollmentSchema }))
export const updateAdminEnrollmentStatus = (enrollmentId: string, status: "active" | "withdrawn" | "completed") => apiRequestParsed({ method: "patch", url: `/admin/enrollments/${encodeURIComponent(enrollmentId)}`, data: { status } }, z.object({ data: enrollmentSchema }))
