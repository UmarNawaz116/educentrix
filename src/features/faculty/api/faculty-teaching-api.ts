import { apiRequest } from "@/shared/api/client"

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
type Page<T> = { data: T[]; meta: { total: number } }

export const facultyTeachingKeys = {
  dashboard: ["faculty", "dashboard"] as const,
  courses: ["faculty", "courses"] as const,
  assessments: ["faculty", "assessments"] as const,
  gradebook: (courseId: string) => ["faculty", "gradebook", courseId] as const,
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
export const getTeachingCourses = () =>
  apiRequest<Page<TeachingCourse>>({ method: "get", url: "/courses" })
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
export const getRoster = (sectionId: string) =>
  apiRequest<{ data: RosterEntry[] }>({
    method: "get",
    url: `/sections/${sectionId}/roster`,
  })
export const getMaterials = (courseId: string) =>
  apiRequest<{ data: CourseMaterial[] }>({
    method: "get",
    url: `/courses/${courseId}/resources`,
  })
export const addMaterial = (
  courseId: string,
  data: { title: string; type: string },
) =>
  apiRequest<{ data: CourseMaterial }>({
    method: "post",
    url: `/courses/${courseId}/resources`,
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
  apiRequest<Page<TeachingAssessment>>({
    method: "get",
    url: "/assessments",
    params: { pageSize: 100 },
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
export const saveGradeDraft = (
  submissionId: string,
  score: number,
  feedback: string,
) =>
  apiRequest<{ data: TeachingSubmission }>({
    method: "patch",
    url: `/submissions/${submissionId}/grade`,
    data: { score, feedback },
  })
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
export const getSchedulerAdvice = () =>
  apiRequest<{
    data: {
      recommendations: { date: string; rationale: string; status: string }[]
    }
  }>({ method: "post", url: "/scheduler/recommendations" })
