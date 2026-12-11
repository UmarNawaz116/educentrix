import { apiRequest, apiRequestParsed } from "@/shared/api/client"
import { z } from "zod"

export type TeachingCourse = {
  id: string
  code: string
  title: string
  credits: number
  termId: string
  facultyId: string
}
export type TeachingSection = {
  id: string
  courseId: string
  code: string
  facultyId: string
  capacity: number
  course?: {
    id: string
    code: string
    title: string
    credits: number
    termId: string
    facultyId: string
  }
}
export type CourseMaterial = {
  id: string
  courseId: string
  title: string
  type: string
  publishedAt: string
}
export type CourseAnnouncement = {
  id: string
  courseId: string
  title: string
  body: string
  publishedAt: string
  authorId: string
}
export type TeachingAssessment = {
  id: string
  courseId: string
  sectionId: string
  title: string
  kind: "assignment" | "quiz"
  dueAt: string
  totalMarks: number
  status: "draft" | "published" | "cancelled"
  description: string
  submissionRules: string
  attachments: string[]
  availableFrom?: string | null
  durationMinutes?: number | null
  attemptLimit?: number | null
  allowedFileTypes?: string[]
  maxFileSizeMb?: number | null
  allowLate?: boolean
  allowResubmission?: boolean
  rubric?: string | null
  questions?: {
    id: string
    prompt: string
    type: "single-choice" | "true-false"
    options: string[]
    correctOption: string
    marks: number
  }[]
}
export type TeachingSubmission = {
  id: string
  assessmentId: string
  studentId: string
  submittedAt: string
  status: "submitted" | "graded"
  text: string
  grade: number | null
  feedback: string | null
  publishedAt: string | null
  attachments?: {
    id: string
    submissionId: string | null
    assessmentId: string
    studentId: string | null
    name: string
    type: string
    size: number
    lastModified: number
    createdAt: string
  }[]
}
export type RosterEntry = {
  sectionId: string
  userId: string
  role: "student"
  status: string
  user?: {
    id: string
    displayName: string
    email: string
    programId: string | null
    status: string
  }
}
export type RiskLevel = "low" | "medium" | "high" | "unknown"
export type RiskStatus =
  "current" | "stale" | "pending" | "insufficient_data" | "unavailable"
export type RiskSnapshot = {
  studentId: string
  student: { id: string; displayName: string; email: string } | null
  sectionId?: string
  courseId?: string
  level: RiskLevel
  status: RiskStatus
  computedAt: string
  staleAfter?: string | null
  modelVersion: string
  evidence: {
    key: string
    label: string
    value: number | string | null
    unit: string | null
  }[]
  trend: { date: string; level: RiskLevel }[]
  guidance: string | null
}
type Page<T> = {
  data: T[]
  meta: { total: number; page?: number; limit?: number; totalPages?: number }
}
const schedulerEnvelopeSchema = z.object({ data: z.unknown() })
const riskEnvelopeSchema = z.object({
  success: z.boolean(),
  data: z.array(z.unknown()),
})

export const facultyTeachingKeys = {
  dashboard: ["faculty", "dashboard"] as const,
  courses: ["faculty", "courses"] as const,
  assessments: ["faculty", "assessments"] as const,
  gradebook: (courseId: string) => ["faculty", "gradebook", courseId] as const,
  risk: (sectionId: string) => ["faculty", "risk", sectionId] as const,
}

export const getFacultyDashboard = () =>
  apiRequest<{
    data: {
      asOf: string
      courses: TeachingCourse[]
      sections: TeachingSection[]
      gradingQueue: TeachingSubmission[]
    }
  }>({ method: "get", url: "/faculty/dashboard" })
export const getRiskSnapshots = (sectionId: string) =>
  apiRequestParsed(
    { method: "get", url: `/sections/${encodeURIComponent(sectionId)}/risk` },
    riskEnvelopeSchema,
  ).then((response) => ({
    data: response.data as RiskSnapshot[],
    meta: { total: response.data.length },
  }))
export const getTeachingCourses = () =>
  apiRequest<TeachingSection[]>({
    method: "get",
    url: "/teacher/sections",
  }).then((sections) => ({
    data: sections.map((section) => ({
      id: section.courseId,
      code: section.course?.code ?? section.code,
      title: section.course?.title ?? section.code,
      credits: section.course?.credits ?? 0,
      termId: section.course?.termId ?? "",
      facultyId: section.facultyId,
    })),
    meta: { total: sections.length },
  }))
export const getTeachingCourse = (courseId: string) =>
  apiRequest<{ data: TeachingCourse }>({
    method: "get",
    url: `/courses/${courseId}`,
  })
export const getCourseSections = (courseId: string) =>
  apiRequest<{ data: TeachingSection[] }>({
    method: "get",
    url: `/courses/${courseId}/sections`,
  })
export const getTeachingSections = () =>
  apiRequest<TeachingSection[]>({ method: "get", url: "/teacher/sections" })
export const getRoster = (sectionId: string) =>
  apiRequest<{ data: RosterEntry[] }>({
    method: "get",
    url: `/sections/${sectionId}/roster`,
  })
export const getMaterials = (courseId: string) =>
  apiRequest<{ data: CourseMaterial[] }>({
    method: "get",
    url: `/sections/${courseId}/materials`,
  })
export const addMaterial = (
  courseId: string,
  data: { title: string; type: string },
) =>
  apiRequest<{ data: CourseMaterial }>({
    method: "post",
    url: `/sections/${courseId}/materials`,
    data,
  })
export const getAnnouncements = (courseId: string) =>
  apiRequest<{ data: CourseAnnouncement[] }>({
    method: "get",
    url: `/courses/${courseId}/announcements`,
  })
export const addAnnouncement = (
  courseId: string,
  data: { title: string; body: string },
) =>
  apiRequest<{ data: CourseAnnouncement }>({
    method: "post",
    url: `/courses/${courseId}/announcements`,
    data,
  })
export const getTeachingAssessments = () =>
  apiRequest<TeachingSection[]>({
    method: "get",
    url: "/teacher/sections",
  }).then(async (sections) => {
    const pages = await Promise.all(
      sections.map((section) => getSectionAssessments(section.id)),
    )
    return {
      data: pages.flatMap((page) => page.data),
      meta: {
        total: pages.reduce((total, page) => total + page.data.length, 0),
      },
    }
  })
const getSectionAssessments = (sectionId: string) =>
  apiRequest<Page<TeachingAssessment>>({
    method: "get",
    url: `/sections/${sectionId}/assessments`,
    params: { page: 1, limit: 100 },
  })
export const getTeachingAssessment = (assessmentId: string) =>
  apiRequest<{ data: TeachingAssessment }>({
    method: "get",
    url: `/assessments/${assessmentId}`,
  })
export const createTeachingAssessment = (
  data: Omit<TeachingAssessment, "id" | "status">,
) =>
  apiRequest<{ data: TeachingAssessment }>({
    method: "post",
    url: "/assessments",
    data,
  })
export const updateTeachingAssessment = (
  assessmentId: string,
  data: Partial<TeachingAssessment>,
) =>
  apiRequest<{ data: TeachingAssessment }>({
    method: "patch",
    url: `/assessments/${assessmentId}`,
    data,
  })
export const publishTeachingAssessment = (assessmentId: string) =>
  apiRequest<{ data: TeachingAssessment }>({
    method: "post",
    url: `/assessments/${assessmentId}/publish`,
  })
export const getAssessmentSubmissions = (assessmentId: string) =>
  apiRequest<Page<TeachingSubmission>>({
    method: "get",
    url: `/assessments/${assessmentId}/submissions`,
    params: { pageSize: 100 },
  })
export type FacultyQuizAttempt = {
  id: string
  assessmentId: string
  studentId: string
  answers: Record<string, string>
  score: number | null
  startedAt: string
  deadlineAt: string | null
  submittedAt: string | null
  status: "in_progress" | "submitted"
  markedForReview: string[]
  resultPublishedAt: string | null
}
export const getFacultyQuizAttempts = (assessmentId: string) =>
  apiRequest<{ data: FacultyQuizAttempt[] }>({
    method: "get",
    url: `/assessments/${assessmentId}/quiz-attempts`,
  })
export const publishQuizResult = (assessmentId: string, attemptId: string) =>
  apiRequest<{ data: FacultyQuizAttempt }>({
    method: "post",
    url: `/assessments/${assessmentId}/quiz-attempts/${attemptId}/publish`,
  })
export const saveGradeDraft = (
  submissionId: string,
  score: number,
  feedback: string,
) =>
  apiRequest<TeachingSubmission>({
    method: "put",
    url: `/submissions/${submissionId}/grade`,
    data: { marks: score, feedback },
  }).then((data) => ({ data }))
export const publishGrade = (submissionId: string) =>
  apiRequest<{ data: TeachingSubmission }>({
    method: "post",
    url: `/submissions/${submissionId}/publish-grade`,
  })
export const getGradebook = (courseId: string) =>
  apiRequest<{ data: TeachingSubmission[] }>({
    method: "get",
    url: `/courses/${courseId}/gradebook`,
  })
export type SchedulerDay = {
  date: string
  dayOfWeek?: string
  loadScore: number | null
  loadUnit: string | null
  overloaded: boolean
  eligible: boolean
  reasons: string[]
  commitments?: string[]
}
export type SchedulerResult = {
  id: string
  generatedAt: string
  expiresAt: string
  timezone: string
  threshold: number
  thresholdUnit: string | null
  status: "ready" | "insufficient_data" | "unavailable"
  days: SchedulerDay[]
  recommendations: {
    date: string
    rank: number
    label: string
    reason: string
  }[]
  override: { allowed: boolean; reasonRequired: boolean }
}
export const getSchedulerAdvice = (input: {
  sectionIds: string[]
  assessmentKind: "assignment" | "quiz"
  candidateDate: string
  windowStart: string
  assessmentId?: string | null
}) =>
  apiRequestParsed(
    {
      method: "post",
      url: `/sections/${encodeURIComponent(input.sectionIds[0] ?? "")}/scheduler/recommendations`,
      data: {
        assessmentType: input.assessmentKind,
        startDate: input.windowStart,
        windowDays: 14,
      },
    },
    schedulerEnvelopeSchema,
  ).then((response) => response as { data: SchedulerResult })

export const chooseSchedulerDate = (
  sectionId: string,
  logId: string,
  chosenDate: string,
) =>
  apiRequest<{ data: SchedulerResult }>({
    method: "post",
    url: `/sections/${encodeURIComponent(sectionId)}/scheduler/${encodeURIComponent(logId)}/choose`,
    data: { chosenDate },
  })

export const getSchedulerHistory = (sectionId: string) =>
  apiRequest<{ data: SchedulerResult[] }>({
    method: "get",
    url: `/sections/${encodeURIComponent(sectionId)}/scheduler/history`,
  })
