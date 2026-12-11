import { apiRequest } from "@/shared/api/client"

export type Course = { id: string; code: string; title: string; credits: number; departmentId: string; termId: string; facultyId: string }
export type Material = { id: string; courseId: string; title: string; type: string; publishedAt: string }
export type Assessment = { id: string; courseId: string; sectionId: string; title: string; kind: "assignment" | "quiz"; dueAt: string; totalMarks: number; status: "draft" | "published" | "cancelled"; description: string; submissionRules: string; attachments: string[] }
export type Submission = { id: string; assessmentId: string; studentId: string; submittedAt: string; status: "submitted" | "graded"; text: string; grade: number | null; feedback: string | null; publishedAt: string | null }
export type TimetableEntry = { id: string; sectionId: string; dayOfWeek: number; startsAt: string; endsAt: string; timezone: string; location: string }
export type CalendarEvent = { id: string; title: string; category: "Academic" | "Community" | "Career" | "Sports"; description: string; date: string; time: string; venue: string; organizer: string; status: "Published" | "Draft" }
export type Profile = { id: string; displayName: string; email: string; role: "student"; departmentId: string | null; programId: string | null; status: string; version: string }
export type RiskSnapshot = { studentId: string; sectionId?: string; level: "low" | "medium" | "high" | "unknown"; status: string; computedAt: string }
export type Announcement = { id: string; courseId: string; title: string; body: string; publishedAt: string; authorId: string }
type Page<T> = { data: T[]; meta: { total: number } }
export type StudentProgress = {
  overall: { submissions: { dueSoFar: number; submitted: number; late: number; missing: number; averageMarksPct: number | null }; quizzes: { attended: number; missed: number; averageQuizPct: number | null } }
  sections: { sectionId: string; sectionName: string; semester: string; course: { id: string; code: string; title: string }; submissions: { dueSoFar: number; submitted: number; late: number; missing: number; averageMarksPct: number | null }; quizzes: { attended: number; missed: number; averageQuizPct: number | null } }[]
  upcoming: { id: string; sectionId: string; courseCode: string; courseTitle: string; sectionName: string; type: string; title: string; dueDate: string; maxMarks: number; status: "pending" | "submitted" | "late" | "graded" }[]
}

export const studentAcademicKeys = { courses: ["student", "courses"] as const, assessments: ["student", "assessments"] as const, calendar: ["student", "calendar"] as const, grades: ["student", "grades"] as const, profile: ["student", "profile"] as const }
export const getCourses = () => apiRequest<{ id: string; course?: Course; code?: string; name?: string }[]>({ method: "get", url: "/student/sections" }).then((sections) => ({ data: sections.map((section) => section.course ?? { id: section.id, code: section.code ?? "", title: section.name ?? "", credits: 0, departmentId: "", termId: "", facultyId: "" }), meta: { total: sections.length } }))
export const getCourse = (id: string) => apiRequest<Course>({ method: "get", url: `/courses/${id}` }).then((data) => ({ data }))
export const getMaterials = (sectionId: string) => apiRequest<{ data: Material[] }>({ method: "get", url: `/sections/${sectionId}/materials`, params: { page: 1, limit: 100 } })
export const getAnnouncements = (courseId: string) => apiRequest<{ data: Announcement[] }>({ method: "get", url: `/courses/${courseId}/announcements` })
export const getAssessments = () => apiRequest<{ id: string }[]>({ method: "get", url: "/student/sections" }).then(async (sections) => { const pages = await Promise.all(sections.map((section) => apiRequest<Page<Assessment>>({ method: "get", url: `/sections/${section.id}/assessments`, params: { page: 1, limit: 100 } }))); return { data: pages.flatMap((page) => page.data), meta: { total: pages.reduce((total, page) => total + page.data.length, 0) } } })
export const getAssessment = (id: string) => apiRequest<Assessment>({ method: "get", url: `/assessments/${id}` }).then((data) => ({ data }))
export const submitAssessment = (id: string, text: string, file?: File) => { const data = new FormData(); if (file) data.append("file", file); else data.append("file", new Blob([text], { type: "text/plain" }), "submission.txt"); return apiRequest<Submission>({ method: "post", url: `/assessments/${id}/submission`, data }).then((data) => ({ data })) }
export const getSubmissions = (id: string) => apiRequest<Submission>({ method: "get", url: `/assessments/${id}/submission/me` }).then((submission) => ({ data: [submission], meta: { total: 1 } }))
export const getGrades = () => apiRequest<Page<Submission>>({ method: "get", url: "/me/grades" })
export const getProgress = () => apiRequest<StudentProgress>({ method: "get", url: "/student/progress" })
export const getCalendar = (): Promise<{ data: { timetable: TimetableEntry[]; assessments: Assessment[]; events: CalendarEvent[] } }> => Promise.reject(new Error("Calendar is unavailable in the verified backend contract."))
export const getStudentRisk = () => apiRequest<{ success: boolean; data: RiskSnapshot | null }>({ method: "get", url: "/student/risk" })
export const getProfile = () => apiRequest<{ data: Profile }>({ method: "get", url: "/me/profile" })
export const getInsights = () => apiRequest<{ data: { asOf: string; status: string; metrics: { key: string; label: string; value: number }[]; risk: null } }>({ method: "get", url: "/me/insights" })
