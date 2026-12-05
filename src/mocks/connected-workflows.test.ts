import { describe, expect, it } from "vitest"

import { login, logout } from "@/features/auth/api/auth-api"
import { apiRequest } from "@/shared/api/client"

type Assessment = { id: string; title: string; status?: string }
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

  it("keeps an un published faculty grade out of the student gradebook", async () => {
    await login({ email: "faculty.demo@northstar.edu", password: "faculty-demo" })
    const created = await apiRequest<{ data: Assessment }>({ method: "post", url: "/assessments", data: { courseId: "course-cs301", sectionId: "section-cs301-a", title: "Publication visibility regression", kind: "quiz", dueAt: "2027-04-02T12:00:00.000Z", totalMarks: 10, description: "Fictional visibility fixture." } })
    await apiRequest({ method: "post", url: `/assessments/${created.data.id}/publish` })
    await logout()

    await login({ email: "student.demo@northstar.edu", password: "student-demo" })
    const submitted = await apiRequest<{ data: Submission }>({ method: "post", url: `/assessments/${created.data.id}/submissions`, data: { text: "Quiz record response" } })
    await logout()

    await login({ email: "faculty.demo@northstar.edu", password: "faculty-demo" })
    await apiRequest({ method: "patch", url: `/submissions/${submitted.data.id}/grade`, data: { score: 9, feedback: "Unpublished fictional feedback." } })
    await logout()

    await login({ email: "student.demo@northstar.edu", password: "student-demo" })
    const grades = await apiRequest<{ data: Submission[] }>({ method: "get", url: "/me/grades" })
    expect(grades.data.some((grade) => grade.id === submitted.data.id)).toBe(false)
  })

  it("publishes faculty course resources and announcements to enrolled students", async () => {
    await login({ email: "faculty.demo@northstar.edu", password: "faculty-demo" })
    await apiRequest({ method: "post", url: "/courses/course-cs301/resources", data: { title: "Teaching workspace handout", type: "PDF" } })
    await apiRequest({ method: "post", url: "/courses/course-cs301/announcements", data: { title: "Connected teaching update", body: "A fictional update published through the shared course contract." } })
    await logout()

    await login({ email: "student.demo@northstar.edu", password: "student-demo" })
    const resources = await apiRequest<{ data: { title: string }[] }>({ method: "get", url: "/courses/course-cs301/resources" })
    const announcements = await apiRequest<{ data: { title: string }[] }>({ method: "get", url: "/courses/course-cs301/announcements" })
    expect(resources.data).toContainEqual(expect.objectContaining({ title: "Teaching workspace handout" }))
    expect(announcements.data).toContainEqual(expect.objectContaining({ title: "Connected teaching update" }))
  })

  it("keeps faculty assessment drafts private until publication and supports editing", async () => {
    await login({ email: "faculty.demo@northstar.edu", password: "faculty-demo" })
    const created = await apiRequest<{ data: Assessment }>({ method: "post", url: "/assessments", data: { courseId: "course-cs301", sectionId: "section-cs301-a", title: "Private draft assessment", kind: "assignment", dueAt: "2027-04-05T12:00:00.000Z", totalMarks: 20, description: "Initial instructions." } })
    const edited = await apiRequest<{ data: Assessment }>({ method: "patch", url: `/assessments/${created.data.id}`, data: { title: "Edited private draft", description: "Updated instructions." } })
    expect(edited.data.status).toBe("draft")
    expect(edited.data.title).toBe("Edited private draft")
    await logout()

    await login({ email: "student.demo@northstar.edu", password: "student-demo" })
    const hidden = await apiRequest<{ data: Assessment[] }>({ method: "get", url: "/assessments" })
    expect(hidden.data.some((item) => item.id === created.data.id)).toBe(false)
    await logout()

    await login({ email: "faculty.demo@northstar.edu", password: "faculty-demo" })
    await apiRequest({ method: "post", url: `/assessments/${created.data.id}/publish` })
    await logout()
    await login({ email: "student.demo@northstar.edu", password: "student-demo" })
    const visible = await apiRequest<{ data: Assessment[] }>({ method: "get", url: "/assessments" })
    expect(visible.data).toContainEqual(expect.objectContaining({ id: created.data.id, title: "Edited private draft", status: "published" }))
  })

  it("rejects invalid marks before a grading draft is saved", async () => {
    await login({ email: "faculty.demo@northstar.edu", password: "faculty-demo" })
    await expect(apiRequest({ method: "patch", url: "/submissions/submission-stats-amina/grade", data: { score: -1, feedback: "Invalid" } })).rejects.toBeTruthy()
  })

  it("keeps supplied risk snapshots faculty-only and never exposes unavailable data as low risk", async () => {
    await login({ email: "faculty.demo@northstar.edu", password: "faculty-demo" })
    const snapshots = await apiRequest<{ data: { level: string; status: string; studentId: string }[] }>({ method: "get", url: "/risk?sectionId=section-cs301-a" })
    expect(snapshots.data).toContainEqual(expect.objectContaining({ level: "medium", status: "current", studentId: "user-student-001" }))
    await logout()
    await login({ email: "student.demo@northstar.edu", password: "student-demo" })
    await expect(apiRequest({ method: "get", url: "/risk?sectionId=section-cs301-a" })).rejects.toBeTruthy()
  })
})
