import { describe, expect, it } from "vitest"

import { login, logout } from "@/features/auth/api/auth-api"
import { apiRequest } from "@/shared/api/client"

type Assessment = { id: string; title: string }
type Submission = { id: string; status: string; grade: number | null; publishedAt: string | null }

describe("connected fictional demo workflows", () => {
  it("carries one assignment from faculty authoring to student gradebook", async () => {
    await login({ email: "faculty.demo@northstar.edu", password: "faculty-demo" })
    const created = await apiRequest<{ data: Assessment }>({ method: "post", url: "/assessments", data: { courseId: "course-cs301", sectionId: "section-cs301-a", title: "Connected workflow brief", kind: "assignment", dueAt: "2027-03-27T12:00:00.000Z", totalMarks: 25, description: "Fictional end-to-end workflow fixture." } })
    await apiRequest({ method: "post", url: `/assessments/${created.data.id}/publish` })
    await logout()

    await login({ email: "student.demo@northstar.edu", password: "student-demo" })
    const studentAssessments = await apiRequest<{ data: Assessment[] }>({ method: "get", url: "/assessments" })
    expect(studentAssessments.data.some((assessment) => assessment.id === created.data.id)).toBe(true)
    const submitted = await apiRequest<{ data: Submission }>({ method: "post", url: `/assessments/${created.data.id}/submissions`, data: { text: "My fictional submission" } })
    await logout()

    await login({ email: "faculty.demo@northstar.edu", password: "faculty-demo" })
    const queue = await apiRequest<{ data: Submission[] }>({ method: "get", url: `/assessments/${created.data.id}/submissions` })
    expect(queue.data.some((submission) => submission.id === submitted.data.id)).toBe(true)
    await apiRequest({ method: "patch", url: `/submissions/${submitted.data.id}/grade`, data: { score: 22, feedback: "Specific, fictional feedback." } })
    await apiRequest({ method: "post", url: `/submissions/${submitted.data.id}/publish-grade` })
    await logout()

    await login({ email: "student.demo@northstar.edu", password: "student-demo" })
    const grades = await apiRequest<{ data: Submission[] }>({ method: "get", url: "/me/grades" })
    expect(grades.data).toContainEqual(expect.objectContaining({ id: submitted.data.id, grade: 22 }))
    const notifications = await apiRequest<{ data: { type: string }[] }>({ method: "get", url: "/me/notifications" })
    expect(notifications.data.some((item) => item.type === "grade_published")).toBe(true)
  })

  it("creates student campus notifications from an administrator publication", async () => {
    await login({ email: "admin.demo@northstar.edu", password: "admin-demo" })
    await apiRequest({ method: "post", url: "/admin/campus/events", data: { title: "Library methods clinic", category: "Academic", description: "A fictional campus session.", date: "2027-03-24", time: "14:00", venue: "Library studio", organizer: "Academic Affairs", status: "Published" } })
    await logout()
    await login({ email: "student.demo@northstar.edu", password: "student-demo" })
    const notifications = await apiRequest<{ data: { title: string }[] }>({ method: "get", url: "/me/notifications" })
    expect(notifications.data).toContainEqual(expect.objectContaining({ title: "New campus event" }))
  })
})
