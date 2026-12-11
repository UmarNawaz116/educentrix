import type { Role } from "@/features/auth/model/session"

/**
 * Fictional, browser-local demo data. This intentionally models the REST
 * contract rather than individual pages so role switches keep one academic
 * record of truth. It is never enabled in production API mode.
 */
export const demoStorageKey = "educentrix.demo-data.v1"

export type DemoUser = {
  id: string
  displayName: string
  email: string
  role: Role
  regNo?: string | null
  departmentId: string | null
  programId: string | null
  status: "active" | "invited" | "suspended"
  version: string
}
export type DemoCourse = {
  id: string
  code: string
  title: string
  credits: number
  departmentId: string
  termId: string
  facultyId: string
}
export type DemoSection = {
  id: string
  courseId: string
  code: string
  facultyId: string
  capacity: number
}
export type DemoQuizQuestion = {
  id: string
  prompt: string
  type: "single-choice" | "true-false"
  options: string[]
  correctOption: string
  marks: number
}
export type DemoAssessment = {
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
  availableFrom?: string | null | undefined
  durationMinutes?: number | null | undefined
  attemptLimit?: number | null | undefined
  allowedFileTypes?: string[] | undefined
  maxFileSizeMb?: number | null | undefined
  allowLate?: boolean | undefined
  allowResubmission?: boolean | undefined
  rubric?: string | null | undefined
  questions?: DemoQuizQuestion[] | undefined
}
export type DemoQuizAttempt = {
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
export type DemoAnnouncement = {
  id: string
  courseId: string
  title: string
  body: string
  publishedAt: string
  authorId: string
}
export type DemoSubmissionFile = {
  id: string
  submissionId: string | null
  assessmentId: string
  studentId: string | null
  name: string
  type: string
  size: number
  lastModified: number
  createdAt: string
}
export type DemoSubmission = {
  id: string
  assessmentId: string
  studentId: string
  submittedAt: string
  status: "submitted" | "graded"
  text: string
  grade: number | null
  feedback: string | null
  publishedAt: string | null
  attachments?: DemoSubmissionFile[]
}
export type DemoRiskSnapshot = {
  studentId: string
  sectionId: string
  courseId: string
  level: "low" | "medium" | "high" | "unknown"
  status: "current" | "stale" | "pending" | "insufficient_data" | "unavailable"
  computedAt: string
  staleAfter: string | null
  modelVersion: string
  evidence: {
    key: string
    label: string
    value: number | string | null
    unit: string | null
  }[]
  trend: { date: string; level: "low" | "medium" | "high" | "unknown" }[]
  guidance: string | null
}
export type DemoNotification = {
  id: string
  userId: string
  category: "academic" | "campus"
  type: string
  title: string
  body: string
  createdAt: string
  readAt: string | null
  target: { type: string; id: string; href: string; available: boolean }
}
export type DemoCampusEvent = {
  id: string
  title: string
  category: "Academic" | "Community" | "Career" | "Sports"
  description: string
  date: string
  time: string
  venue: string
  organizer: string
  imageUrl?: string
  status: "Published" | "Draft" | "Archived" | "Cancelled"
  audienceRoles: Role[]
}
export type DemoHabit = {
  id: string
  userId: string
  name: string
  schedule: number[]
  active: boolean
  createdAt: string
  currentStreak: number
  checkins: { date: string; completed: boolean }[]
}
export type DemoTask = {
  id: string
  userId: string
  title: string
  notes: string | null
  dueAt: string
  status: "todo" | "in_progress" | "completed"
  source: "personal" | "academic"
  sourceId: string | null
  readOnly: boolean
}
export type DemoGoal = {
  id: string
  userId: string
  title: string
  status: "active" | "completed" | "archived"
  targetDate: string | null
  progress: number
}
export type DemoSkill = {
  id: string
  userId: string
  name: string
  level: string
  progress: number
}
export type DemoPreferences = {
  userId: string
  appearance: "system" | "light" | "dark"
  accent: "indigo" | "ocean" | "forest" | "amethyst"
  reducedMotion: boolean
  highContrast: boolean
  fontScale: 90 | 100 | 112 | 125
  dashboardWidgets: Record<string, boolean>
}

export type DemoData = {
  users: DemoUser[]
  courses: DemoCourse[]
  sections: DemoSection[]
  enrollments: {
    sectionId: string
    userId: string
    role: "student" | "faculty"
    status: "active" | "withdrawn" | "completed"
  }[]
  riskSnapshots: DemoRiskSnapshot[]
  materials: {
    id: string
    courseId: string
    title: string
    type: string
    publishedAt: string
  }[]
  announcements: DemoAnnouncement[]
  assessments: DemoAssessment[]
  submissions: DemoSubmission[]
  quizAttempts: DemoQuizAttempt[]
  events: DemoCampusEvent[]
  notifications: DemoNotification[]
  timetable: {
    id: string
    sectionId: string
    dayOfWeek: number
    startsAt: string
    endsAt: string
    timezone: string
    location: string
  }[]
  habits: DemoHabit[]
  tasks: DemoTask[]
  goals: DemoGoal[]
  skills: DemoSkill[]
  preferences: DemoPreferences[]
}

const initialData = (): DemoData => ({
  users: [
    {
      id: "user-student-001",
      displayName: "Amina Rahman",
      email: "student.demo@northstar.edu",
      role: "student",
      regNo: "REG-2027-001",
      departmentId: "dept-computing",
      programId: "programme-cs",
      status: "active",
      version: "1",
    },
    {
      id: "user-student-002",
      displayName: "Omar Siddiqui",
      email: "omar.demo@northstar.edu",
      role: "student",
      regNo: "REG-2027-002",
      departmentId: "dept-computing",
      programId: "programme-cs",
      status: "active",
      version: "1",
    },
    {
      id: "user-faculty-001",
      displayName: "Dr. Hammad Iqbal",
      email: "faculty.demo@northstar.edu",
      role: "faculty",
      departmentId: "dept-computing",
      programId: null,
      status: "active",
      version: "1",
    },
    {
      id: "user-admin-001",
      displayName: "Sana Malik",
      email: "admin.demo@northstar.edu",
      role: "admin",
      departmentId: "dept-academic-affairs",
      programId: null,
      status: "active",
      version: "1",
    },
  ],
  courses: [
    {
      id: "course-cs301",
      code: "CS 301",
      title: "Human-centred computing",
      credits: 3,
      departmentId: "dept-computing",
      termId: "term-spring-2027",
      facultyId: "user-faculty-001",
    },
    {
      id: "course-ds210",
      code: "DS 210",
      title: "Applied statistics",
      credits: 3,
      departmentId: "dept-computing",
      termId: "term-spring-2027",
      facultyId: "user-faculty-001",
    },
    {
      id: "course-cs491",
      code: "CS 491",
      title: "Final Year Project I",
      credits: 3,
      departmentId: "dept-computing",
      termId: "term-spring-2027",
      facultyId: "user-faculty-001",
    },
    {
      id: "course-cs431",
      code: "CS 431",
      title: "Human–Computer Interaction",
      credits: 3,
      departmentId: "dept-computing",
      termId: "term-spring-2027",
      facultyId: "user-faculty-001",
    },
    {
      id: "course-cs423",
      code: "CS 423",
      title: "Cloud Application Development",
      credits: 3,
      departmentId: "dept-computing",
      termId: "term-spring-2027",
      facultyId: "user-faculty-001",
    },
    {
      id: "course-mgt302",
      code: "MGT 302",
      title: "Technology Entrepreneurship",
      credits: 3,
      departmentId: "dept-computing",
      termId: "term-spring-2027",
      facultyId: "user-faculty-001",
    },
  ],
  sections: [
    {
      id: "section-cs301-a",
      courseId: "course-cs301",
      code: "A",
      facultyId: "user-faculty-001",
      capacity: 40,
    },
    {
      id: "section-ds210-a",
      courseId: "course-ds210",
      code: "A",
      facultyId: "user-faculty-001",
      capacity: 40,
    },
    {
      id: "section-cs491-a",
      courseId: "course-cs491",
      code: "A",
      facultyId: "user-faculty-001",
      capacity: 40,
    },
    {
      id: "section-cs431-a",
      courseId: "course-cs431",
      code: "A",
      facultyId: "user-faculty-001",
      capacity: 40,
    },
    {
      id: "section-cs423-a",
      courseId: "course-cs423",
      code: "A",
      facultyId: "user-faculty-001",
      capacity: 40,
    },
    {
      id: "section-mgt302-a",
      courseId: "course-mgt302",
      code: "A",
      facultyId: "user-faculty-001",
      capacity: 40,
    },
  ],
  enrollments: [
    {
      sectionId: "section-cs301-a",
      userId: "user-student-001",
      role: "student",
      status: "active",
    },
    {
      sectionId: "section-ds210-a",
      userId: "user-student-001",
      role: "student",
      status: "active",
    },
    {
      sectionId: "section-cs491-a",
      userId: "user-student-001",
      role: "student",
      status: "active",
    },
    {
      sectionId: "section-cs431-a",
      userId: "user-student-001",
      role: "student",
      status: "active",
    },
    {
      sectionId: "section-cs423-a",
      userId: "user-student-001",
      role: "student",
      status: "active",
    },
    {
      sectionId: "section-mgt302-a",
      userId: "user-student-001",
      role: "student",
      status: "active",
    },
    {
      sectionId: "section-cs301-a",
      userId: "user-student-002",
      role: "student",
      status: "active",
    },
    {
      sectionId: "section-cs301-a",
      userId: "user-faculty-001",
      role: "faculty",
      status: "active",
    },
    {
      sectionId: "section-ds210-a",
      userId: "user-faculty-001",
      role: "faculty",
      status: "active",
    },
  ],
  riskSnapshots: [
    {
      studentId: "user-student-001",
      sectionId: "section-cs301-a",
      courseId: "course-cs301",
      level: "medium",
      status: "current",
      computedAt: "2027-03-16T06:00:00.000Z",
      staleAfter: null,
      modelVersion: "provided-demo-v1",
      evidence: [
        { key: "submissions", label: "Recent submissions", value: "Available", unit: null },
        { key: "attendance", label: "Attendance indicator", value: "Supplied", unit: null },
      ],
      trend: [{ date: "2027-03-09", level: "medium" }],
      guidance: "Review workload with the student and offer planning support. This is a supplied mock classification, not a frontend prediction.",
    },
    {
      studentId: "user-student-002",
      sectionId: "section-cs301-a",
      courseId: "course-cs301",
      level: "high",
      status: "current",
      computedAt: "2027-03-16T06:00:00.000Z",
      staleAfter: null,
      modelVersion: "provided-demo-v1",
      evidence: [
        { key: "missed-assessments", label: "Missed assessments", value: 2, unit: "items" },
        { key: "marks", label: "Recent marks", value: 48, unit: "%" },
      ],
      trend: [{ date: "2027-03-09", level: "high" }],
      guidance: "Invite the student to a supportive check-in and review available academic resources. This is not a diagnosis.",
    },
    {
      studentId: "user-student-001",
      sectionId: "section-ds210-a",
      courseId: "course-ds210",
      level: "low",
      status: "current",
      computedAt: "2027-03-16T06:00:00.000Z",
      staleAfter: null,
      modelVersion: "provided-demo-v1",
      evidence: [{ key: "engagement", label: "Engagement indicator", value: "Supplied", unit: null }],
      trend: [{ date: "2027-03-09", level: "low" }],
      guidance: "Continue regular feedback and maintain the student’s current support plan.",
    },
    {
      studentId: "user-student-001",
      sectionId: "section-cs491-a",
      courseId: "course-cs491",
      level: "unknown",
      status: "stale",
      computedAt: "2027-02-16T06:00:00.000Z",
      staleAfter: "2027-03-01T00:00:00.000Z",
      modelVersion: "provided-demo-v1",
      evidence: [],
      trend: [{ date: "2027-02-09", level: "medium" }],
      guidance: "Request a refreshed evaluation before using this record for follow-up.",
    },
    {
      studentId: "user-student-001",
      sectionId: "section-cs431-a",
      courseId: "course-cs431",
      level: "unknown",
      status: "pending",
      computedAt: "2027-03-16T06:00:00.000Z",
      staleAfter: null,
      modelVersion: "pending",
      evidence: [],
      trend: [],
      guidance: "The next evaluation has not completed yet.",
    },
    {
      studentId: "user-student-001",
      sectionId: "section-cs423-a",
      courseId: "course-cs423",
      level: "unknown",
      status: "unavailable",
      computedAt: "2027-03-16T06:00:00.000Z",
      staleAfter: null,
      modelVersion: "unavailable",
      evidence: [],
      trend: [],
      guidance: "The supplied evaluation service is unavailable. Retry later or use ordinary academic support workflows.",
    },
  ],
  materials: [
    {
      id: "resource-cs301-brief",
      courseId: "course-cs301",
      title: "Research brief guide",
      type: "PDF",
      publishedAt: "2027-03-08T09:00:00.000Z",
    },
    {
      id: "resource-cs301-week-06",
      courseId: "course-cs301",
      title: "Week 6 · Participatory research slides",
      type: "Slides",
      publishedAt: "2027-03-09T09:00:00.000Z",
    },
    {
      id: "resource-ds210-week-06",
      courseId: "course-ds210",
      title: "Week 6 · Sampling notebook",
      type: "Notebook",
      publishedAt: "2027-03-10T09:00:00.000Z",
    },
  ],
  announcements: [
    {
      id: "announcement-cs301-week-06",
      courseId: "course-cs301",
      title: "Research brief studio",
      body: "Bring one research question to Thursday's studio. The brief guide is available in course materials.",
      publishedAt: "2027-03-12T09:00:00.000Z",
      authorId: "user-faculty-001",
    },
  ],
  assessments: [
    {
      id: "assessment-research-brief",
      courseId: "course-cs301",
      sectionId: "section-cs301-a",
      title: "Research brief",
      kind: "assignment",
      dueAt: "2027-03-16T12:00:00.000Z",
      totalMarks: 30,
      status: "published",
      description: "Frame a concise, evidence-led research question.",
      submissionRules:
        "Submit a PDF or a concise submission note before the due time.",
      attachments: ["research-brief-rubric.pdf"],
    },
    {
      id: "assessment-stats-set-03",
      courseId: "course-ds210",
      sectionId: "section-ds210-a",
      title: "Problem set 03",
      kind: "assignment",
      dueAt: "2027-03-20T12:00:00.000Z",
      totalMarks: 20,
      status: "published",
      description: "Apply the methods from weeks four and five.",
      submissionRules: "Show your working and label each answer.",
      attachments: [],
    },
    {
      id: "assessment-cs301-quiz-02",
      courseId: "course-cs301",
      sectionId: "section-cs301-a",
      title: "Methods quiz 02",
      kind: "quiz",
      dueAt: "2027-03-18T05:00:00.000Z",
      totalMarks: 10,
      status: "published",
      description:
        "A timed course quiz covering participatory research methods.",
      submissionRules: "Choose one answer for each question.",
      attachments: [],
      durationMinutes: 20,
      attemptLimit: 1,
      questions: [
        {
          id: "q-methods-1",
          prompt: "Which method centers participant collaboration?",
          type: "single-choice",
          options: [
            "Participatory design",
            "Load testing",
            "Regression analysis",
          ],
          correctOption: "Participatory design",
          marks: 5,
        },
        {
          id: "q-methods-2",
          prompt: "A research question should be specific and answerable.",
          type: "true-false",
          options: ["True", "False"],
          correctOption: "True",
          marks: 5,
        },
      ],
    },
  ],
  submissions: [
    {
      id: "submission-stats-amina",
      assessmentId: "assessment-stats-set-03",
      studentId: "user-student-001",
      submittedAt: "2027-03-14T10:00:00.000Z",
      status: "graded",
      text: "My worked solutions are attached in this fictional demo submission.",
      grade: 17,
      feedback: "Clear reasoning and careful calculations.",
      publishedAt: "2027-03-15T08:00:00.000Z",
    },
  ],
  quizAttempts: [],
  events: [
    {
      id: "design-research-showcase",
      title: "Design research showcase",
      category: "Academic",
      description:
        "Student research, prototypes, and conversations with visiting reviewers.",
      date: "2027-03-13",
      time: "14:00",
      venue: "Innovation Hall",
      organizer: "Office of Academic Affairs",
      status: "Published",
      audienceRoles: ["student", "faculty"],
    },
  ],
  notifications: [
    {
      id: "notification-research-brief",
      userId: "user-student-001",
      category: "academic",
      type: "assignment_due",
      title: "Research brief due in five days",
      body: "CS 301 · due 16 Mar at 17:00",
      createdAt: "2027-03-11T08:00:00.000Z",
      readAt: null,
      target: {
        type: "assessment",
        id: "assessment-research-brief",
        href: "/student/assignments/research-brief",
        available: true,
      },
    },
    {
      id: "notification-grade-stats",
      userId: "user-student-001",
      category: "academic",
      type: "grade_published",
      title: "Grade published",
      body: "Applied statistics problem set 03 is ready to review.",
      createdAt: "2027-03-15T08:00:00.000Z",
      readAt: null,
      target: {
        type: "grade",
        id: "submission-stats-amina",
        href: "/student/grades",
        available: true,
      },
    },
  ],
  timetable: [
    {
      id: "time-cs301",
      sectionId: "section-cs301-a",
      dayOfWeek: 3,
      startsAt: "09:00",
      endsAt: "10:30",
      timezone: "Asia/Karachi",
      location: "Computing Lab 2",
    },
    {
      id: "time-ds210",
      sectionId: "section-ds210-a",
      dayOfWeek: 3,
      startsAt: "11:00",
      endsAt: "12:30",
      timezone: "Asia/Karachi",
      location: "Science Block 4",
    },
  ],
  habits: [
    {
      id: "habit-review",
      userId: "user-student-001",
      name: "Review lecture notes",
      schedule: [1, 2, 3, 4, 5],
      active: true,
      createdAt: "2027-02-01T09:00:00.000Z",
      currentStreak: 4,
      checkins: [{ date: "2027-03-16", completed: false }],
    },
  ],
  tasks: [
    {
      id: "task-study-block",
      userId: "user-student-001",
      title: "Plan Thursday study block",
      notes: null,
      dueAt: "2027-03-16T16:00:00.000Z",
      status: "todo",
      source: "personal",
      sourceId: null,
      readOnly: false,
    },
  ],
  goals: [
    {
      id: "goal-research",
      userId: "user-student-001",
      title: "Research confidence",
      status: "active",
      targetDate: "2027-04-30",
      progress: 68,
    },
  ],
  skills: [
    {
      id: "skill-research",
      userId: "user-student-001",
      name: "Research confidence",
      level: "Developing",
      progress: 68,
    },
  ],
  preferences: [
    {
      userId: "user-student-001",
      appearance: "system",
      accent: "indigo",
      reducedMotion: false,
      highContrast: false,
      fontScale: 100,
      dashboardWidgets: {
        today: true,
        courses: true,
        deadlines: true,
        timetable: true,
        progress: true,
        habits: true,
        achievements: true,
      },
    },
  ],
})

let data = initialData()

function canStore() {
  return (
    typeof window !== "undefined" && typeof window.localStorage !== "undefined"
  )
}
function persist() {
  if (canStore())
    window.localStorage.setItem(demoStorageKey, JSON.stringify(data))
}
function restore() {
  if (!canStore()) return
  const stored = window.localStorage.getItem(demoStorageKey)
  if (stored) {
    try {
      const parsed = JSON.parse(stored) as Partial<DemoData>
      data = {
        ...data,
        ...parsed,
        riskSnapshots: parsed.riskSnapshots ?? data.riskSnapshots,
        quizAttempts: (parsed.quizAttempts ?? []).map((attempt) => ({
          ...attempt,
          score: attempt.score ?? null,
          startedAt: attempt.startedAt ?? attempt.submittedAt ?? new Date().toISOString(),
          deadlineAt: attempt.deadlineAt ?? null,
          submittedAt: attempt.submittedAt ?? null,
          status: attempt.status ?? "submitted",
          markedForReview: attempt.markedForReview ?? [],
          resultPublishedAt: attempt.resultPublishedAt ?? null,
        })),
      }
    } catch {
      window.localStorage.removeItem(demoStorageKey)
    }
  }
}
restore()

export function getDemoData() {
  return data
}
export function saveDemoData() {
  persist()
}
export function resetDemoData() {
  data = initialData()
  if (canStore()) window.localStorage.removeItem(demoStorageKey)
}
export function notify(
  userId: string,
  notification: Omit<
    DemoNotification,
    "id" | "userId" | "createdAt" | "readAt"
  >,
) {
  const item: DemoNotification = {
    ...notification,
    id: `notification-${crypto.randomUUID()}`,
    userId,
    createdAt: "2027-03-16T09:00:00.000Z",
    readAt: null,
  }
  data.notifications.unshift(item)
  persist()
  return item
}
export function studentIdsForSection(sectionId: string) {
  return data.enrollments
    .filter(
      (entry) =>
        entry.sectionId === sectionId &&
        entry.role === "student" &&
        entry.status === "active",
    )
    .map((entry) => entry.userId)
}
