/* eslint-disable @typescript-eslint/prefer-nullish-coalescing, @typescript-eslint/prefer-optional-chain */
import { delay, http, HttpResponse } from "msw"

import { getActiveDemoSession } from "./auth"
import {
  getDemoData,
  notify,
  saveDemoData,
  studentIdsForSection,
  type DemoAssessment,
  type DemoHabit,
  type DemoSubmission,
  type DemoTask,
} from "@/mocks/demo-store"

const page = (
  items: unknown[],
  request: Request,
  extra: Record<string, unknown> = {},
) => {
  const url = new URL(request.url)
  const current = Math.max(1, Number(url.searchParams.get("page") ?? 1))
  const pageSize = Math.min(
    100,
    Math.max(1, Number(url.searchParams.get("pageSize") ?? 25)),
  )
  return {
    data: items.slice((current - 1) * pageSize, current * pageSize),
    meta: {
      page: current,
      pageSize,
      total: items.length,
      totalPages: Math.max(1, Math.ceil(items.length / pageSize)),
      ...extra,
    },
  }
}
const error = (
  status: number,
  code: string,
  message: string,
  fieldErrors?: Record<string, string[]>,
) =>
  HttpResponse.json(
    {
      error: {
        code,
        message,
        requestId: `mock-${code.toLowerCase()}`,
        ...(fieldErrors ? { fieldErrors } : {}),
      },
    },
    { status },
  )
const sessionOrError = () => getActiveDemoSession()
const has = (capability: string) =>
  sessionOrError()?.capabilities.includes(capability) ?? false
const id = (prefix: string) => `${prefix}-${crypto.randomUUID()}`
const facultySummary = (facultyId: string) => {
  const user = getDemoData().users.find(
    (item) => item.id === facultyId && item.role === "faculty",
  )
  return user
    ? { id: user.id, displayName: user.displayName, email: user.email }
    : null
}
const studentAssessmentView = (assessment: DemoAssessment): DemoAssessment =>
  assessment.kind !== "quiz"
    ? assessment
    : {
        ...assessment,
        questions: assessment.questions?.map(
          (question) =>
            Object.fromEntries(
              Object.entries(question).filter(([key]) => key !== "correctOption"),
            ) as never,
        ),
      }
const quizSubmission = (attempt: {
  id: string
  assessmentId: string
  studentId: string
  score: number | null
  submittedAt: string | null
  resultPublishedAt: string | null
}): DemoSubmission => ({
  id: `quiz-result-${attempt.id}`,
  assessmentId: attempt.assessmentId,
  studentId: attempt.studentId,
  submittedAt: attempt.submittedAt ?? attempt.resultPublishedAt ?? new Date().toISOString(),
  status: attempt.resultPublishedAt ? "graded" : "submitted",
  text: "Online quiz attempt",
  grade: attempt.score,
  feedback: null,
  publishedAt: attempt.resultPublishedAt,
})

export const academicHandlers = [
  http.get("*/api/v1/me/profile", () => {
    const session = sessionOrError()
    if (!session) return error(401, "SESSION_REQUIRED", "Sign in is required.")
    const user = getDemoData().users.find((item) => item.id === session.user.id)
    return HttpResponse.json({ data: user })
  }),
  http.get("*/api/v1/me/dashboard", () => {
    const session = sessionOrError()
    if (!session) return error(401, "SESSION_REQUIRED", "Sign in is required.")
    const store = getDemoData()
    const sectionIds = store.enrollments
      .filter(
        (entry) =>
          entry.userId === session.user.id &&
          entry.role === "student" &&
          entry.status === "active",
      )
      .map((entry) => entry.sectionId)
    const assessments = store.assessments.filter(
      (item) =>
        sectionIds.includes(item.sectionId) && item.status === "published",
    )
    return HttpResponse.json({
      data: {
        asOf: "2027-03-16T09:00:00.000Z",
        courses: store.courses.filter((course) =>
          store.sections.some(
            (section) =>
              section.courseId === course.id && sectionIds.includes(section.id),
          ),
        ),
        assessments,
        metrics: {
          activeCourses: sectionIds.length,
          pendingAssessments: assessments.length,
          upcomingDeadlines: assessments.length,
          academicProgress: 72,
        },
      },
    })
  }),
  http.get("*/api/v1/faculty/dashboard", () => {
    const session = sessionOrError()
    if (session?.user.role !== "faculty")
      return error(403, "FORBIDDEN", "Faculty access is required.")
    const store = getDemoData()
    const sections = store.sections.filter(
      (section) => section.facultyId === session.user.id,
    )
    const sectionIds = sections.map((section) => section.id)
    return HttpResponse.json({
      data: {
        asOf: "2027-03-16T09:00:00.000Z",
        courses: store.courses.filter(
          (course) => course.facultyId === session.user.id,
        ),
        sections,
        gradingQueue: store.submissions.filter(
          (submission) =>
            sectionIds.includes(
              store.assessments.find(
                (assessment) => assessment.id === submission.assessmentId,
              )?.sectionId ?? "",
            ) && submission.grade === null,
        ),
      },
    })
  }),
  http.get("*/api/v1/admin/dashboard", () => {
    const session = sessionOrError()
    if (session?.user.role !== "admin")
      return error(403, "FORBIDDEN", "Administrator access is required.")
    const store = getDemoData()
    return HttpResponse.json({
      data: {
        asOf: "2027-03-16T09:00:00.000Z",
        metrics: {
          users: store.users.length,
          courses: store.courses.length,
          publishedEvents: store.events.filter(
            (event) => event.status === "Published",
          ).length,
        },
        notices: store.events.filter((event) => event.status === "Published"),
      },
    })
  }),
  http.get("*/api/v1/courses", async ({ request }) => {
    await delay(100)
    const session = sessionOrError()
    if (!session) return error(401, "SESSION_REQUIRED", "Sign in is required.")
    const store = getDemoData()
    const courses =
      session.user.role === "student"
        ? store.courses.filter((course) =>
            store.sections.some(
              (section) =>
                section.courseId === course.id &&
                store.enrollments.some(
                  (entry) =>
                    entry.sectionId === section.id &&
                    entry.userId === session.user.id &&
                    entry.status === "active",
                ),
            ),
          )
        : session.user.role === "faculty"
          ? store.courses.filter(
              (course) => course.facultyId === session.user.id,
            )
          : store.courses
    return HttpResponse.json(page(courses, request))
  }),
  http.get("*/api/v1/courses/:courseId", ({ params }) => {
    const session = sessionOrError()
    const store = getDemoData()
    const course = store.courses.find(
      (item) => item.id === String(params.courseId),
    )
    if (!course) return error(404, "NOT_FOUND", "Course not found.")
    if (
      session?.user.role === "student" &&
      !store.enrollments.some(
        (entry) =>
          entry.userId === session.user.id &&
          entry.role === "student" &&
          entry.status === "active" &&
          store.sections.some(
            (section) =>
              section.id === entry.sectionId && section.courseId === course.id,
          ),
      )
    )
      return error(
        403,
        "FORBIDDEN",
        "You are not actively enrolled in this course.",
      )
    return HttpResponse.json({
      data: { ...course, faculty: facultySummary(course.facultyId) },
    })
  }),
  http.get("*/api/v1/sections/:sectionId", ({ params }) => {
    const section = getDemoData().sections.find(
      (item) => item.id === String(params.sectionId),
    )
    return section
      ? HttpResponse.json({ data: section })
      : error(404, "NOT_FOUND", "Section not found.")
  }),
  http.get("*/api/v1/courses/:courseId/sections", ({ params }) => {
    const session = sessionOrError()
    const courseId = String(params.courseId)
    if (!session) return error(401, "SESSION_REQUIRED", "Sign in is required.")
    if (
      session.user.role === "faculty" &&
      !getDemoData().courses.some(
        (course) =>
          course.id === courseId && course.facultyId === session.user.id,
      )
    )
      return error(403, "FORBIDDEN", "You do not teach this course.")
    return HttpResponse.json({
      data: getDemoData().sections.filter(
        (section) => section.courseId === courseId,
      ),
    })
  }),
  http.get("*/api/v1/sections/:sectionId/roster", ({ params }) => {
    const session = sessionOrError()
    const store = getDemoData()
    const section = store.sections.find(
      (item) => item.id === String(params.sectionId),
    )
    if (!section) return error(404, "NOT_FOUND", "Section not found.")
    if (
      session?.user.role !== "faculty" ||
      section.facultyId !== session.user.id
    )
      return error(403, "FORBIDDEN", "Teaching access is required.")
    const entries = store.enrollments
      .filter(
        (item) =>
          item.sectionId === String(params.sectionId) &&
          item.role === "student" &&
          item.status === "active",
      )
      .map((entry) => ({
        ...entry,
        user: store.users.find((user) => user.id === entry.userId),
      }))
    return HttpResponse.json({ data: entries })
  }),
  http.get("*/api/v1/courses/:courseId/resources", ({ params }) => {
    const session = sessionOrError()
    const store = getDemoData()
    const courseId = String(params.courseId)
    const allowed =
      session?.user.role !== "student" ||
      store.enrollments.some(
        (entry) =>
          entry.userId === session.user.id &&
          entry.role === "student" &&
          entry.status === "active" &&
          store.sections.some(
            (section) =>
              section.id === entry.sectionId && section.courseId === courseId,
          ),
      )
    if (!session || !allowed)
      return error(403, "FORBIDDEN", "Course access is required.")
    return HttpResponse.json({
      data: store.materials.filter((item) => item.courseId === courseId),
    })
  }),
  http.post(
    "*/api/v1/courses/:courseId/resources",
    async ({ params, request }) => {
      const session = sessionOrError()
      const courseId = String(params.courseId)
      if (
        session?.user.role !== "faculty" ||
        !getDemoData().courses.some(
          (course) =>
            course.id === courseId && course.facultyId === session.user.id,
        )
      )
        return error(403, "FORBIDDEN", "Teaching access is required.")
      const body = (await request.json()) as { title?: string; type?: string }
      if (!body.title?.trim())
        return error(422, "VALIDATION_FAILED", "A material title is required.")
      const material = {
        id: id("resource"),
        courseId,
        title: body.title.trim(),
        type: body.type?.trim() || "Document",
        publishedAt: "2027-03-16T09:00:00.000Z",
      }
      getDemoData().materials.unshift(material)
      saveDemoData()
      return HttpResponse.json({ data: material }, { status: 201 })
    },
  ),
  http.get("*/api/v1/courses/:courseId/announcements", ({ params }) => {
    const session = sessionOrError()
    const store = getDemoData()
    const courseId = String(params.courseId)
    const allowed =
      session?.user.role !== "student" ||
      store.enrollments.some(
        (entry) =>
          entry.userId === session.user.id &&
          entry.role === "student" &&
          entry.status === "active" &&
          store.sections.some(
            (section) =>
              section.id === entry.sectionId && section.courseId === courseId,
          ),
      )
    if (!session || !allowed)
      return error(403, "FORBIDDEN", "Course access is required.")
    return HttpResponse.json({
      data: store.announcements.filter((item) => item.courseId === courseId),
    })
  }),
  http.post(
    "*/api/v1/courses/:courseId/announcements",
    async ({ params, request }) => {
      const session = sessionOrError()
      const courseId = String(params.courseId)
      if (
        session?.user.role !== "faculty" ||
        !getDemoData().courses.some(
          (course) =>
            course.id === courseId && course.facultyId === session.user.id,
        )
      )
        return error(403, "FORBIDDEN", "Teaching access is required.")
      const body = (await request.json()) as { title?: string; body?: string }
      if (!body.title?.trim() || !body.body?.trim())
        return error(
          422,
          "VALIDATION_FAILED",
          "An announcement title and message are required.",
        )
      const announcement = {
        id: id("announcement"),
        courseId,
        title: body.title.trim(),
        body: body.body.trim(),
        publishedAt: "2027-03-16T09:00:00.000Z",
        authorId: session.user.id,
      }
      getDemoData().announcements.unshift(announcement)
      saveDemoData()
      return HttpResponse.json({ data: announcement }, { status: 201 })
    },
  ),
  http.get("*/api/v1/assessments", ({ request }) => {
    const session = sessionOrError()
    if (!session) return error(401, "SESSION_REQUIRED", "Sign in is required.")
    const store = getDemoData()
    const requestedCourse = new URL(request.url).searchParams.get("courseId")
    let items = store.assessments
    if (session.user.role === "student")
      items = items.filter(
        (assessment) =>
          assessment.status === "published" &&
          store.enrollments.some(
            (entry) =>
              entry.sectionId === assessment.sectionId &&
              entry.userId === session.user.id &&
              entry.status === "active",
          ),
      )
    if (session.user.role === "faculty")
      items = items.filter(
        (assessment) =>
          assessment.sectionId &&
          store.sections.some(
            (section) =>
              section.id === assessment.sectionId &&
              section.facultyId === session.user.id,
          ),
      )
    if (requestedCourse)
      items = items.filter(
        (assessment) => assessment.courseId === requestedCourse,
      )
    return HttpResponse.json(
      page(
        session.user.role === "student"
          ? items.map(studentAssessmentView)
          : items,
        request,
      ),
    )
  }),
  http.post("*/api/v1/assessments", async ({ request }) => {
    const session = sessionOrError()
    if (!has("assessments:write") || !session)
      return error(403, "FORBIDDEN", "You cannot create assessments.")
    const input = (await request.json()) as Partial<DemoAssessment>
    const questions = input.questions ?? []
    const totalMarks = input.totalMarks ?? 0
    const durationMinutes = input.durationMinutes ?? 0
    const attemptLimit = input.attemptLimit ?? 0
    if (
      !input.courseId ||
      !input.sectionId ||
      !input.title?.trim() ||
      !input.description?.trim() ||
      !input.dueAt ||
      !Number.isFinite(totalMarks) ||
      totalMarks <= 0
    )
      return error(
        422,
        "VALIDATION_FAILED",
        "Course, section, title, instructions, due date, and positive total marks are required.",
      )
    if (!Number.isFinite(Date.parse(input.dueAt)))
      return error(422, "VALIDATION_FAILED", "Due date must be valid.")
    if (
      !getDemoData().sections.some(
        (section) =>
          section.id === input.sectionId &&
          section.courseId === input.courseId &&
          section.facultyId === session.user.id,
      )
    )
      return error(403, "FORBIDDEN", "Choose a section you teach.")
    const invalidQuiz =
      input.kind === "quiz" &&
      questions.length > 0 &&
      (!Number.isFinite(durationMinutes) ||
        durationMinutes <= 0 ||
        !Number.isFinite(attemptLimit) ||
        attemptLimit < 1 ||
        questions.some(
          (question) =>
            !question.prompt?.trim() ||
            question.options.length < 2 ||
            !question.correctOption ||
            question.marks <= 0,
        ) ||
        questions.reduce((total, question) => total + question.marks, 0) !==
          totalMarks)
    if (invalidQuiz)
      return error(
        422,
        "VALIDATION_FAILED",
        "Quiz duration, attempts, questions, answers, and question marks must be complete.",
      )
    const assessment: DemoAssessment = {
      id: id("assessment"),
      courseId: input.courseId,
      sectionId: input.sectionId,
      title: input.title.trim(),
      kind: input.kind === "quiz" ? "quiz" : "assignment",
      dueAt: input.dueAt,
      totalMarks,
      status: "draft",
      description: input.description.trim(),
      submissionRules: input.submissionRules?.trim() ?? "",
      attachments: input.attachments ?? [],
      availableFrom: input.availableFrom ?? null,
      durationMinutes: input.durationMinutes ?? null,
      attemptLimit: input.attemptLimit ?? null,
      allowedFileTypes: input.allowedFileTypes ?? [],
      maxFileSizeMb: input.maxFileSizeMb ?? null,
      allowLate: input.allowLate ?? false,
      allowResubmission: input.allowResubmission ?? false,
      rubric: input.rubric ?? null,
      questions: input.kind === "quiz" ? questions : undefined,
    }
    getDemoData().assessments.unshift(assessment)
    saveDemoData()
    return HttpResponse.json({ data: assessment }, { status: 201 })
  }),
  http.get("*/api/v1/assessments/:assessmentId", ({ params }) => {
    const session = sessionOrError()
    const store = getDemoData()
    const item = store.assessments.find(
      (assessment) => assessment.id === String(params.assessmentId),
    )
    if (!item) return error(404, "NOT_FOUND", "Assessment not found.")
    if (
      session?.user.role === "student" &&
      (item.status !== "published" ||
        !studentIdsForSection(item.sectionId).includes(session.user.id))
    )
      return error(404, "NOT_FOUND", "Assessment not found.")
    return HttpResponse.json({
      data: session?.user.role === "student" ? studentAssessmentView(item) : item,
    })
  }),
  http.patch(
    "*/api/v1/assessments/:assessmentId",
    async ({ params, request }) => {
      const session = sessionOrError()
      const store = getDemoData()
      const current = store.assessments.find(
        (item) => item.id === String(params.assessmentId),
      )
      if (
        !has("assessments:write") ||
        !session ||
        !current ||
        !store.sections.some(
          (section) =>
            section.id === current.sectionId &&
            section.facultyId === session.user.id,
        )
      )
        return error(403, "FORBIDDEN", "You cannot edit this assessment.")
      const input = (await request.json()) as Partial<DemoAssessment>
      if (input.dueAt && !Number.isFinite(Date.parse(input.dueAt)))
        return error(422, "VALIDATION_FAILED", "Due date must be valid.")
      const updated: DemoAssessment = {
        ...current,
        title: input.title?.trim() || current.title,
        description: input.description?.trim() ?? current.description,
        dueAt: input.dueAt ?? current.dueAt,
        totalMarks: input.totalMarks ?? current.totalMarks,
        kind:
          input.kind === "quiz"
            ? "quiz"
            : input.kind === "assignment"
              ? "assignment"
              : current.kind,
        submissionRules:
          input.submissionRules?.trim() ?? current.submissionRules,
        attachments: input.attachments ?? current.attachments,
        availableFrom: input.availableFrom ?? current.availableFrom,
        durationMinutes: input.durationMinutes ?? current.durationMinutes,
        attemptLimit: input.attemptLimit ?? current.attemptLimit,
        allowedFileTypes: input.allowedFileTypes ?? current.allowedFileTypes,
        maxFileSizeMb: input.maxFileSizeMb ?? current.maxFileSizeMb,
        allowLate: input.allowLate ?? current.allowLate,
        allowResubmission: input.allowResubmission ?? current.allowResubmission,
        rubric: input.rubric ?? current.rubric,
        questions: input.questions ?? current.questions,
        status: input.status === "cancelled" ? "cancelled" : current.status,
      }
      if (
        updated.kind === "quiz" &&
        (!updated.questions?.length ||
          updated.questions.reduce(
            (total, question) => total + question.marks,
            0,
          ) !== updated.totalMarks)
      )
        return error(
          422,
          "VALIDATION_FAILED",
          "Quiz question marks must equal total marks.",
        )
      store.assessments = store.assessments.map((item) =>
        item.id === updated.id ? updated : item,
      )
      saveDemoData()
      return HttpResponse.json({ data: updated })
    },
  ),
  http.post("*/api/v1/assessments/:assessmentId/publish", ({ params }) => {
    const session = sessionOrError()
    const store = getDemoData()
    const assessment = store.assessments.find(
      (item) => item.id === String(params.assessmentId),
    )
    if (
      !has("assessments:write") ||
      !session ||
      !assessment ||
      !store.sections.some(
        (section) =>
          section.id === assessment.sectionId &&
          section.facultyId === session.user.id,
      )
    )
      return error(403, "FORBIDDEN", "You cannot publish this assessment.")
    if (assessment.status === "cancelled")
      return error(
        422,
        "VALIDATION_FAILED",
        "Cancelled assessments cannot be published.",
      )
    assessment.status = "published"
    studentIdsForSection(assessment.sectionId).forEach((studentId) =>
      notify(studentId, {
        category: "academic",
        type: `${assessment.kind}_published`,
        title: `New ${assessment.kind} published`,
        body: `${assessment.title} is now available.`,
        target: {
          type: "assessment",
          id: assessment.id,
          href: "/student/assignments",
          available: true,
        },
      }),
    )
    saveDemoData()
    return HttpResponse.json({ data: assessment })
  }),
  http.get("*/api/v1/assessments/:assessmentId/quiz-attempts", ({ params }) => {
    const session = sessionOrError()
    const store = getDemoData()
    const assessment = store.assessments.find(
      (item) => item.id === String(params.assessmentId),
    )
    const allowedFaculty =
      session?.user.role === "faculty" &&
      !!assessment &&
      store.sections.some(
        (section) =>
          section.id === assessment.sectionId &&
          section.facultyId === session.user.id,
      )
    if (!session || (session.user.role !== "student" && !allowedFaculty))
      return error(403, "FORBIDDEN", "You cannot view these quiz attempts.")
    return HttpResponse.json({
      data: store.quizAttempts.filter(
        (attempt) =>
          attempt.assessmentId === String(params.assessmentId) &&
          (allowedFaculty || attempt.studentId === session.user.id),
      ),
    })
  }),
  http.post(
    "*/api/v1/assessments/:assessmentId/quiz-attempts/start",
    ({ params }) => {
      const session = sessionOrError()
      const store = getDemoData()
      const assessment = store.assessments.find(
        (item) => item.id === String(params.assessmentId),
      )
      if (
        session?.user.role !== "student" ||
        !assessment ||
        assessment.kind !== "quiz" ||
        assessment.status !== "published" ||
        !studentIdsForSection(assessment.sectionId).includes(session.user.id)
      )
        return error(403, "FORBIDDEN", "Only enrolled students can take this quiz.")
      const now = Date.now()
      if (assessment.availableFrom && Date.parse(assessment.availableFrom) > now)
        return error(409, "QUIZ_NOT_AVAILABLE", "This quiz is not available yet.")
      if (Date.parse(assessment.dueAt) < now)
        return error(409, "QUIZ_CLOSED", "This quiz is closed.")
      const existing = store.quizAttempts.filter(
        (attempt) =>
          attempt.assessmentId === assessment.id &&
          attempt.studentId === session.user.id,
      )
      const inProgress = existing.find((attempt) => attempt.status === "in_progress")
      if (inProgress) return HttpResponse.json({ data: inProgress })
      if (existing.length >= (assessment.attemptLimit ?? 1))
        return error(409, "ATTEMPT_LIMIT_REACHED", "The quiz attempt limit has been reached.")
      const startedAt = new Date(now).toISOString()
      const deadline = assessment.durationMinutes
        ? new Date(now + assessment.durationMinutes * 60_000).toISOString()
        : null
      const attempt = {
        id: id("quiz-attempt"),
        assessmentId: assessment.id,
        studentId: session.user.id,
        answers: {},
        score: null,
        startedAt,
        deadlineAt: deadline,
        submittedAt: null,
        status: "in_progress" as const,
        markedForReview: [],
        resultPublishedAt: null,
      }
      store.quizAttempts.push(attempt)
      saveDemoData()
      return HttpResponse.json({ data: attempt }, { status: 201 })
    },
  ),
  http.patch(
    "*/api/v1/assessments/:assessmentId/quiz-attempts/:attemptId",
    async ({ params, request }) => {
      const session = sessionOrError()
      const store = getDemoData()
      const attempt = store.quizAttempts.find(
        (item) =>
          item.id === String(params.attemptId) &&
          item.assessmentId === String(params.assessmentId) &&
          item.studentId === session?.user.id,
      )
      if (session?.user.role !== "student" || !attempt)
        return error(404, "NOT_FOUND", "Quiz attempt not found.")
      if (attempt.status !== "in_progress")
        return error(409, "ATTEMPT_CLOSED", "This quiz attempt is already closed.")
      if (attempt.deadlineAt && Date.parse(attempt.deadlineAt) <= Date.now())
        return error(409, "QUIZ_EXPIRED", "The quiz time has expired.")
      const body = (await request.json()) as {
        answers?: Record<string, string>
        markedForReview?: string[]
      }
      attempt.answers = body.answers ?? attempt.answers
      attempt.markedForReview = body.markedForReview ?? attempt.markedForReview
      saveDemoData()
      return HttpResponse.json({ data: attempt })
    },
  ),
  http.post(
    "*/api/v1/assessments/:assessmentId/quiz-attempts/:attemptId/submit",
    ({ params }) => {
      const session = sessionOrError()
      const store = getDemoData()
      const assessment = store.assessments.find(
        (item) => item.id === String(params.assessmentId),
      )
      const attempt = store.quizAttempts.find(
        (item) =>
          item.id === String(params.attemptId) &&
          item.assessmentId === String(params.assessmentId) &&
          item.studentId === session?.user.id,
      )
      if (session?.user.role !== "student" || !assessment || !attempt)
        return error(404, "NOT_FOUND", "Quiz attempt not found.")
      if (attempt.status === "submitted") return HttpResponse.json({ data: attempt })
      attempt.score = (assessment.questions ?? []).reduce(
        (total, question) =>
          total +
          (attempt.answers[question.id] === question.correctOption
            ? question.marks
            : 0),
        0,
      )
      attempt.status = "submitted"
      attempt.submittedAt = new Date().toISOString()
      store.submissions = store.submissions.filter(
        (submission) => submission.id !== `quiz-result-${attempt.id}`,
      )
      store.submissions.push(quizSubmission(attempt))
      saveDemoData()
      return HttpResponse.json({ data: attempt })
    },
  ),
  http.post(
    "*/api/v1/assessments/:assessmentId/quiz-attempts/:attemptId/publish",
    ({ params }) => {
      const session = sessionOrError()
      const store = getDemoData()
      const assessment = store.assessments.find(
        (item) => item.id === String(params.assessmentId),
      )
      const attempt = store.quizAttempts.find(
        (item) => item.id === String(params.attemptId),
      )
      if (
        session?.user.role !== "faculty" ||
        !assessment ||
        !attempt ||
        !store.sections.some(
          (section) => section.id === assessment.sectionId && section.facultyId === session.user.id,
        )
      )
        return error(403, "FORBIDDEN", "You cannot publish this quiz result.")
      attempt.resultPublishedAt = new Date().toISOString()
      const result = quizSubmission(attempt)
      store.submissions = store.submissions.map((submission) =>
        submission.id === result.id ? result : submission,
      )
      notify(attempt.studentId, {
        category: "academic",
        type: "grade_published",
        title: "Quiz result published",
        body: `${assessment.title} result is ready to review.`,
        target: { type: "grade", id: result.id, href: "/student/grades", available: true },
      })
      saveDemoData()
      return HttpResponse.json({ data: attempt })
    },
  ),
  http.get(
    "*/api/v1/assessments/:assessmentId/submissions",
    ({ params, request }) => {
      const session = sessionOrError()
      if (!session)
        return error(401, "SESSION_REQUIRED", "Sign in is required.")
      const submissions = getDemoData().submissions.filter(
        (submission) =>
          submission.assessmentId === String(params.assessmentId) &&
          (session.user.role !== "student" ||
            submission.studentId === session.user.id),
      )
      return HttpResponse.json(page(submissions, request))
    },
  ),
  http.post(
    "*/api/v1/assessments/:assessmentId/submissions",
    async ({ params, request }) => {
      const session = sessionOrError()
      const assessmentId = String(params.assessmentId)
      const assessment = getDemoData().assessments.find(
        (item) => item.id === assessmentId,
      )
      if (session?.user.role !== "student")
        return error(
          403,
          "FORBIDDEN",
          "Only enrolled students can submit work.",
        )
      if (
        !assessment ||
        assessment.status !== "published" ||
        !studentIdsForSection(assessment.sectionId).includes(session.user.id)
      )
        return error(404, "NOT_FOUND", "Assessment not found.")
      const body = (await request.json()) as {
        text?: string
        attachments?: DemoSubmission["attachments"]
      }
      if (!body.text?.trim() && !body.attachments?.length)
        return error(
          422,
          "VALIDATION_FAILED",
          "Add a submission note or at least one stored file.",
        )
      const store = getDemoData()
      const existing = store.submissions.find(
        (item) =>
          item.assessmentId === assessmentId &&
          item.studentId === session.user.id,
      )
      if (existing && !assessment.allowResubmission)
        return error(
          409,
          "SUBMISSION_EXISTS",
          "This assignment does not allow another submission.",
        )
      if (
        Date.parse(assessment.dueAt) < Date.parse("2027-03-16T09:00:00.000Z") &&
        !assessment.allowLate
      )
        return error(
          422,
          "LATE_SUBMISSION_NOT_ALLOWED",
          "The due date has passed and late submissions are disabled.",
        )
      const submissionId = existing?.id ?? id("submission")
      const submission = {
        id: submissionId,
        assessmentId,
        studentId: session.user.id,
        submittedAt: "2027-03-16T09:00:00.000Z",
        status: "submitted" as const,
        text: body.text?.trim() ?? "",
        grade: existing?.grade ?? null,
        feedback: existing?.feedback ?? null,
        publishedAt: existing?.publishedAt ?? null,
        attachments: (body.attachments ?? existing?.attachments ?? []).map(
          (file) => ({ ...file, submissionId, studentId: session.user.id }),
        ),
      }
      store.submissions = existing
        ? store.submissions.map((item) =>
            item.id === existing.id ? submission : item,
          )
        : [submission, ...store.submissions]
      notify(
        getDemoData().sections.find(
          (section) => section.id === assessment.sectionId,
        )?.facultyId ?? "user-faculty-001",
        {
          category: "academic",
          type: "submission_received",
          title: "Submission received",
          body: `${session.user.displayName} submitted ${assessment.title}.`,
          target: {
            type: "submission",
            id: submission.id,
            href: "/faculty/gradebook",
            available: true,
          },
        },
      )
      saveDemoData()
      return HttpResponse.json(
        { data: submission },
        { status: existing ? 200 : 201 },
      )
    },
  ),
  http.all(
    "*/api/v1/submissions/:submissionId/grade",
    async ({ params, request }) => {
      if (!has("grades:write"))
        return error(403, "FORBIDDEN", "You cannot grade submissions.")
      const body = (await request.json()) as {
        score?: number
        marks?: number
        feedback?: string
      }
      const store = getDemoData()
      const current = store.submissions.find(
        (item) => item.id === String(params.submissionId),
      )
      if (!current) return error(404, "NOT_FOUND", "Submission not found.")
      const score = typeof body.score === "number" ? body.score : body.marks
      if (typeof score !== "number" || score < 0)
        return error(422, "VALIDATION_FAILED", "A valid score is required.")
      const submission = {
        ...current,
        status: "graded" as const,
        grade: score,
        feedback: body.feedback?.trim() ?? null,
      }
      store.submissions = store.submissions.map((item) =>
        item.id === submission.id ? submission : item,
      )
      saveDemoData()
      return HttpResponse.json({ data: submission })
    },
  ),
  http.post(
    "*/api/v1/submissions/:submissionId/publish-grade",
    ({ params }) => {
      if (!has("grades:write"))
        return error(403, "FORBIDDEN", "You cannot publish grades.")
      const store = getDemoData()
      const current = store.submissions.find(
        (item) => item.id === String(params.submissionId),
      )
      if (!current) return error(404, "NOT_FOUND", "Submission not found.")
      if (current.grade === null)
        return error(
          422,
          "VALIDATION_FAILED",
          "Grade the submission before publishing.",
        )
      const submission = { ...current, publishedAt: "2027-03-16T09:00:00.000Z" }
      store.submissions = store.submissions.map((item) =>
        item.id === submission.id ? submission : item,
      )
      notify(submission.studentId, {
        category: "academic",
        type: "grade_published",
        title: "Grade published",
        body: "New feedback is ready to review.",
        target: {
          type: "grade",
          id: submission.id,
          href: "/student/grades",
          available: true,
        },
      })
      saveDemoData()
      return HttpResponse.json({ data: submission })
    },
  ),
  http.get("*/api/v1/me/grades", ({ request }) => {
    const session = sessionOrError()
    if (!session) return error(401, "SESSION_REQUIRED", "Sign in is required.")
    return HttpResponse.json(
      page(
        getDemoData().submissions.filter(
          (item) => item.studentId === session.user.id && item.publishedAt,
        ),
        request,
      ),
    )
  }),
  http.get("*/api/v1/courses/:courseId/gradebook", ({ params }) => {
    const assessmentIds = getDemoData()
      .assessments.filter((item) => item.courseId === String(params.courseId))
      .map((item) => item.id)
    return HttpResponse.json({
      data: getDemoData().submissions.filter((item) =>
        assessmentIds.includes(item.assessmentId),
      ),
    })
  }),
  http.get("*/api/v1/calendar", () => {
    const session = sessionOrError()
    if (!session) return error(401, "SESSION_REQUIRED", "Sign in is required.")
    const store = getDemoData()
    const sectionIds = store.enrollments
      .filter(
        (entry) =>
          entry.userId === session.user.id && entry.status === "active",
      )
      .map((entry) => entry.sectionId)
    return HttpResponse.json({
      data: {
        timetable: store.timetable.filter((item) =>
          sectionIds.includes(item.sectionId),
        ),
        assessments: store.assessments.filter(
          (item) =>
            sectionIds.includes(item.sectionId) && item.status === "published",
        ),
        events: store.events.filter(
          (item) =>
            item.status === "Published" &&
            item.audienceRoles.includes(session.user.role),
        ),
      },
    })
  }),
  http.get("*/api/v1/risk", ({ request }) => {
    const session = sessionOrError()
    if (session?.user.role !== "faculty")
      return error(403, "FORBIDDEN", "Faculty access is required.")
    const store = getDemoData()
    const sectionId = new URL(request.url).searchParams.get("sectionId")
    const section = store.sections.find(
      (item) => item.id === sectionId && item.facultyId === session.user.id,
    )
    if (!section) return error(403, "FORBIDDEN", "Choose an assigned section.")
    const snapshots = store.riskSnapshots
      .filter((item) => item.sectionId === section.id)
      .map((item) => ({
        ...item,
        student: store.users.find((user) => user.id === item.studentId)
          ? { id: item.studentId, displayName: store.users.find((user) => user.id === item.studentId)?.displayName ?? "Authorized student", email: store.users.find((user) => user.id === item.studentId)?.email ?? "" }
          : null,
      }))
    return HttpResponse.json(page(snapshots, request))
  }),
  http.post("*/api/v1/scheduler/recommendations", async ({ request }) => {
    const session = sessionOrError()
    if (session?.user.role !== "faculty")
      return error(403, "FORBIDDEN", "Faculty access is required.")
    const body = (await request.json()) as {
      sectionIds?: string[]
      windowStart?: string
    }
    const store = getDemoData()
    const sectionIds = body.sectionIds ?? []
    if (
      !sectionIds.length ||
      sectionIds.some(
        (sectionId) =>
          !store.sections.some(
            (section) =>
              section.id === sectionId && section.facultyId === session.user.id,
          ),
      )
    )
      return error(403, "FORBIDDEN", "Choose assigned sections.")
    const start = new Date(`${body.windowStart ?? "2027-03-16"}T00:00:00Z`)
    const days = Array.from({ length: 14 }, (_, index) => {
      const date = new Date(start)
      date.setUTCDate(date.getUTCDate() + index)
      const iso = date.toISOString().slice(0, 10)
      const commitments = store.assessments.filter(
        (assessment) =>
          sectionIds.includes(assessment.sectionId) &&
          assessment.status === "published" &&
          assessment.dueAt.slice(0, 10) === iso,
      ).length
      const reason =
        commitments === 0
          ? "No published assessment commitment in the supplied fixture"
          : String(commitments) +
            ` existing assessment commitment${commitments === 1 ? "" : "s"}`
      return {
        date: iso,
        loadScore: commitments * 35,
        loadUnit: "load points",
        overloaded: commitments > 1,
        eligible: commitments < 2,
        reasons: [reason],
      }
    })
    const recommendations = days
      .filter((day) => day.eligible)
      .slice(0, 3)
      .map((day, index) => ({
        date: day.date,
        rank: index + 1,
        label: index === 0 ? "Best fit" : "Alternative",
        reason: "Lowest supplied workload in this fourteen-day window.",
      }))
    return HttpResponse.json({
      data: {
        id: "scheduler-demo-2027-03-16",
        generatedAt: "2027-03-16T09:00:00.000Z",
        expiresAt: "2027-03-17T09:00:00.000Z",
        timezone: "Asia/Karachi",
        threshold: 70,
        thresholdUnit: "load points",
        status: "ready",
        days,
        recommendations,
        override: { allowed: true, reasonRequired: true },
      },
    })
  }),
  http.get("*/api/v1/me/habits", () => {
    const session = sessionOrError()
    return !session
      ? error(401, "SESSION_REQUIRED", "Sign in is required.")
      : HttpResponse.json({
          data: getDemoData().habits.filter(
            (habit) => habit.userId === session.user.id,
          ),
        })
  }),
  http.post("*/api/v1/me/habits", async ({ request }) => {
    const session = sessionOrError()
    if (!session) return error(401, "SESSION_REQUIRED", "Sign in is required.")
    const body = (await request.json()) as Partial<DemoHabit>
    if (!body.name?.trim() || !body.schedule?.length)
      return error(
        422,
        "VALIDATION_FAILED",
        "Habit name and schedule are required.",
      )
    const habit: DemoHabit = {
      id: id("habit"),
      userId: session.user.id,
      name: body.name.trim(),
      schedule: body.schedule,
      active: true,
      createdAt: "2027-03-16T09:00:00.000Z",
      currentStreak: 0,
      checkins: [],
    }
    getDemoData().habits.push(habit)
    saveDemoData()
    return HttpResponse.json({ data: habit }, { status: 201 })
  }),
  http.put(
    "*/api/v1/me/habits/:habitId/checkins/:date",
    async ({ params, request }) => {
      const body = (await request.json()) as { completed?: boolean }
      const store = getDemoData()
      const habit = store.habits.find(
        (item) => item.id === String(params.habitId),
      )
      if (!habit) return error(404, "NOT_FOUND", "Habit not found.")
      habit.checkins = [
        ...habit.checkins.filter((item) => item.date !== String(params.date)),
        { date: String(params.date), completed: Boolean(body.completed) },
      ]
      habit.currentStreak = body.completed
        ? habit.currentStreak + 1
        : Math.max(0, habit.currentStreak - 1)
      saveDemoData()
      return HttpResponse.json({ data: { habit, rewardEvents: [] } })
    },
  ),
  http.get("*/api/v1/me/tasks", () => {
    const session = sessionOrError()
    return !session
      ? error(401, "SESSION_REQUIRED", "Sign in is required.")
      : HttpResponse.json({
          data: getDemoData().tasks.filter(
            (task) => task.userId === session.user.id,
          ),
        })
  }),
  http.post("*/api/v1/me/tasks", async ({ request }) => {
    const session = sessionOrError()
    if (!session) return error(401, "SESSION_REQUIRED", "Sign in is required.")
    const body = (await request.json()) as Partial<DemoTask>
    if (!body.title?.trim() || !body.dueAt)
      return error(
        422,
        "VALIDATION_FAILED",
        "Task title and due date are required.",
      )
    const task: DemoTask = {
      id: id("task"),
      userId: session.user.id,
      title: body.title.trim(),
      notes: body.notes ?? null,
      dueAt: body.dueAt,
      status: body.status ?? "todo",
      source: "personal",
      sourceId: null,
      readOnly: false,
    }
    getDemoData().tasks.push(task)
    saveDemoData()
    return HttpResponse.json({ data: task }, { status: 201 })
  }),
  http.patch("*/api/v1/me/tasks/:taskId", async ({ params, request }) => {
    const body = (await request.json()) as Partial<DemoTask>
    const store = getDemoData()
    const task = store.tasks.find((item) => item.id === String(params.taskId))
    if (!task) return error(404, "NOT_FOUND", "Task not found.")
    Object.assign(task, body)
    saveDemoData()
    return HttpResponse.json({ data: task })
  }),
  http.get("*/api/v1/me/goals", () => {
    const session = sessionOrError()
    return !session
      ? error(401, "SESSION_REQUIRED", "Sign in is required.")
      : HttpResponse.json({
          data: getDemoData().goals.filter(
            (goal) => goal.userId === session.user.id,
          ),
        })
  }),
  http.get("*/api/v1/me/skills", () => {
    const session = sessionOrError()
    return !session
      ? error(401, "SESSION_REQUIRED", "Sign in is required.")
      : HttpResponse.json({
          data: getDemoData().skills.filter(
            (skill) => skill.userId === session.user.id,
          ),
        })
  }),
  http.get("*/api/v1/me/rewards", () =>
    HttpResponse.json({
      data: {
        xp: 1240,
        level: 8,
        currentLevelXp: 740,
        nextLevelXp: 1000,
        streakCount: 4,
        updatedAt: "2027-03-16T09:00:00.000Z",
        recentEvents: [],
      },
    }),
  ),
  http.get("*/api/v1/me/achievements", () =>
    HttpResponse.json({
      data: [
        {
          id: "achievement-submit",
          key: "first-submission",
          title: "First submitted brief",
          description: "Academic milestone",
          earned: true,
          earnedAt: "2027-03-10T09:00:00.000Z",
        },
      ],
    }),
  ),
  http.get("*/api/v1/me/insights", () =>
    HttpResponse.json({
      data: {
        asOf: "2027-03-16T06:00:00.000Z",
        status: "current",
        metrics: [{ key: "submitted", label: "Submitted work", value: 1 }],
        risk: null,
      },
    }),
  ),
  http.get("*/api/v1/me/notifications", ({ request }) => {
    const session = sessionOrError()
    if (!session) return error(401, "SESSION_REQUIRED", "Sign in is required.")
    const items = getDemoData().notifications.filter(
      (item) => item.userId === session.user.id,
    )
    return HttpResponse.json(
      page(items, request, {
        unreadCount: items.filter((item) => !item.readAt).length,
      }),
    )
  }),
  http.patch(
    "*/api/v1/me/notifications/:notificationId",
    async ({ params, request }) => {
      const body = (await request.json()) as { read?: boolean }
      const session = sessionOrError()
      const notification = getDemoData().notifications.find(
        (item) =>
          item.id === String(params.notificationId) &&
          item.userId === session?.user.id,
      )
      if (!notification)
        return error(404, "NOT_FOUND", "Notification not found.")
      notification.readAt =
        body.read === false ? null : "2027-03-16T09:00:00.000Z"
      saveDemoData()
      return HttpResponse.json({ data: notification })
    },
  ),
  http.post("*/api/v1/me/notifications/read-all", () => {
    const session = sessionOrError()
    if (!session) return error(401, "SESSION_REQUIRED", "Sign in is required.")
    getDemoData()
      .notifications.filter((item) => item.userId === session.user.id)
      .forEach((item) => {
        item.readAt = "2027-03-16T09:00:00.000Z"
      })
    saveDemoData()
    return HttpResponse.json({ data: { updated: true } })
  }),
  http.get("*/api/v1/me/preferences", () => {
    const session = sessionOrError()
    if (!session) return error(401, "SESSION_REQUIRED", "Sign in is required.")
    return HttpResponse.json({
      data:
        getDemoData().preferences.find(
          (item) => item.userId === session.user.id,
        ) ?? null,
    })
  }),
  http.patch("*/api/v1/me/preferences", async ({ request }) => {
    const session = sessionOrError()
    if (!session) return error(401, "SESSION_REQUIRED", "Sign in is required.")
    const updates = (await request.json()) as Record<string, unknown>
    const store = getDemoData()
    let preferences = store.preferences.find(
      (item) => item.userId === session.user.id,
    )
    if (!preferences) {
      preferences = {
        userId: session.user.id,
        appearance: "system",
        accent: "indigo",
        reducedMotion: false,
        highContrast: false,
        fontScale: 100,
        dashboardWidgets: {},
      }
      store.preferences.push(preferences)
    }
    Object.assign(preferences, updates)
    saveDemoData()
    return HttpResponse.json({ data: preferences })
  }),
  http.get("*/api/v1/admin/users", ({ request }) => {
    if (sessionOrError()?.user.role !== "admin")
      return error(403, "FORBIDDEN", "Administrator access is required.")
    const url = new URL(request.url)
    const search = url.searchParams.get("search")?.trim().toLowerCase() ?? ""
    const requestedRole = url.searchParams.get("role")
    const requestedActive = url.searchParams.get("isActive")
    const items = getDemoData()
      .users.map((user) => ({
        id: user.id,
        name: user.displayName,
        email: user.email,
        role: user.role === "faculty" ? "teacher" : user.role,
        regNo: user.regNo ?? null,
        isActive: user.status !== "suspended",
      }))
      .filter(
        (user) =>
          !search ||
          `${user.name} ${user.email} ${user.regNo ?? ""}`
            .toLowerCase()
            .includes(search),
      )
      .filter((user) => !requestedRole || user.role === requestedRole)
      .filter(
        (user) =>
          requestedActive === null || String(user.isActive) === requestedActive,
      )
    return HttpResponse.json(page(items, request))
  }),
  http.get("*/api/v1/admin/timetable", () => {
    if (sessionOrError()?.user.role !== "admin")
      return error(403, "FORBIDDEN", "Administrator access is required.")
    return HttpResponse.json({
      data: { termId: "term-spring-2027", entries: getDemoData().timetable },
    })
  }),
  http.get("*/api/v1/search", ({ request }) => {
    const query =
      new URL(request.url).searchParams.get("q")?.toLowerCase().trim() ?? ""
    const store = getDemoData()
    const results = [
      ...store.courses.map((course) => ({
        id: course.id,
        type: "course",
        title: `${course.code} · ${course.title}`,
        subtitle: null,
        href: "/student/courses",
      })),
      ...store.events.map((event) => ({
        id: event.id,
        type: "campus_event",
        title: event.title,
        subtitle: event.category,
        href: "/student/campus",
      })),
    ].filter((item) => !query || item.title.toLowerCase().includes(query))
    return HttpResponse.json(page(results, request))
  }),
  http.get("*/api/v1/student/sections", () => {
    const session = sessionOrError()
    if (!session || session.user.role !== "student")
      return error(403, "FORBIDDEN", "Student access is required.")
    const store = getDemoData()
    return HttpResponse.json(
      store.sections
        .filter((section) =>
          store.enrollments.some(
            (entry) =>
              entry.sectionId === section.id &&
              entry.userId === session.user.id &&
              entry.status === "active",
          ),
        )
        .map((section) => ({
          ...section,
          course: store.courses.find((course) => course.id === section.courseId)
            ? {
                ...store.courses.find(
                  (course) => course.id === section.courseId,
                ),
                faculty: facultySummary(section.facultyId),
              }
            : undefined,
        })),
    )
  }),
  http.get("*/api/v1/teacher/sections", () => {
    const session = sessionOrError()
    if (!session || session.user.role !== "faculty")
      return error(403, "FORBIDDEN", "Faculty access is required.")
    const store = getDemoData()
    return HttpResponse.json(
      store.sections
        .filter((section) => section.facultyId === session.user.id)
        .map((section) => ({
          ...section,
          course: store.courses.find(
            (course) => course.id === section.courseId,
          ),
          studentCount: studentIdsForSection(section.id).length,
        })),
    )
  }),
  http.post("*/api/v1/admin/users", async ({ request }) => {
    const session = sessionOrError()
    if (!session || session.user.role !== "admin")
      return error(403, "FORBIDDEN", "Administrator access is required.")
    const body = (await request.json()) as {
      name?: string
      email?: string
      role?: "admin" | "teacher" | "student"
      regNo?: string
    }
    const store = getDemoData()
    const email = body.email?.trim().toLowerCase() ?? ""
    const regNo = body.regNo?.trim().toUpperCase() || undefined
    if (email === "network.demo@northstar.edu") return HttpResponse.error()
    if (
      !body.name?.trim() ||
      !email ||
      !body.role ||
      (body.role === "student" && !regNo)
    )
      return error(422, "VALIDATION_ERROR", "Review the required fields.", {
        ...(!body.name?.trim() ? { name: ["Full name is required."] } : {}),
        ...(!email ? { email: ["Institutional email is required."] } : {}),
        ...(!body.role ? { role: ["Select an account role."] } : {}),
        ...(body.role === "student" && !regNo
          ? { regNo: ["Registration number is required for students."] }
          : {}),
      })
    const duplicateEmail = store.users.some(
      (user) => user.email.trim().toLowerCase() === email,
    )
    const duplicateRegNo = Boolean(
      regNo &&
      store.users.some((user) => user.regNo?.trim().toUpperCase() === regNo),
    )
    if (duplicateEmail || duplicateRegNo)
      return error(
        409,
        "CONFLICT",
        "A user with this email or institutional identifier already exists.",
        {
          ...(duplicateEmail
            ? { email: ["This email is already registered."] }
            : {}),
          ...(duplicateRegNo
            ? {
                regNo: ["This institutional identifier is already registered."],
              }
            : {}),
        },
      )
    const user = {
      id: id("user"),
      displayName: body.name.trim(),
      email,
      role: body.role === "teacher" ? ("faculty" as const) : body.role,
      regNo: regNo ?? null,
      departmentId: null,
      programId: null,
      status: "active" as const,
      version: "1",
    }
    store.users.push(user)
    saveDemoData()
    return HttpResponse.json(
      {
        user: {
          id: user.id,
          name: user.displayName,
          email: user.email,
          role: body.role,
          regNo: regNo ?? null,
          isActive: true,
        },
      },
      { status: 201 },
    )
  }),
  http.get("*/api/v1/admin/users/:userId", ({ params }) => {
    if (sessionOrError()?.user.role !== "admin")
      return error(403, "FORBIDDEN", "Administrator access is required.")
    const user = getDemoData().users.find(
      (item) => item.id === String(params.userId),
    )
    return user
      ? HttpResponse.json({
          id: user.id,
          name: user.displayName,
          email: user.email,
          role: user.role === "faculty" ? "teacher" : user.role,
          regNo: user.regNo ?? null,
          isActive: user.status !== "suspended",
        })
      : error(404, "NOT_FOUND", "User not found.")
  }),
  http.patch("*/api/v1/admin/users/:userId", async ({ params, request }) => {
    if (sessionOrError()?.user.role !== "admin")
      return error(403, "FORBIDDEN", "Administrator access is required.")
    const store = getDemoData()
    const user = store.users.find((item) => item.id === String(params.userId))
    if (!user) return error(404, "NOT_FOUND", "User not found.")
    const body = (await request.json()) as {
      name?: string
      email?: string
      isActive?: boolean
    }
    if (
      body.email &&
      store.users.some(
        (item) => item.email === body.email && item.id !== user.id,
      )
    )
      return error(409, "CONFLICT", "A user with this email already exists.")
    if (body.name) user.displayName = body.name
    if (body.email) user.email = body.email
    if (body.isActive !== undefined)
      user.status = body.isActive ? "active" : "suspended"
    saveDemoData()
    return HttpResponse.json({
      id: user.id,
      name: user.displayName,
      email: user.email,
      role: user.role === "faculty" ? "teacher" : user.role,
      regNo: null,
      isActive: user.status !== "suspended",
    })
  }),
  http.get("*/api/v1/admin/enrollments", () => {
    const session = sessionOrError()
    if (session?.user.role !== "admin")
      return error(403, "FORBIDDEN", "Administrator access is required.")
    const store = getDemoData()
    const students = store.users.filter((user) => user.role === "student")
    const courses = store.courses
    const sections = store.sections
      .map((section) => ({
        ...section,
        course: store.courses.find((course) => course.id === section.courseId),
      }))
      .filter(
        (
          section,
        ): section is typeof section & {
          course: NonNullable<typeof section.course>
        } => Boolean(section.course),
      )
    const enrollments = store.enrollments
      .filter((entry) => entry.role === "student")
      .map((entry) => ({
        id: `enrollment-${entry.sectionId}-${entry.userId}`,
        ...entry,
        student: store.users.find((user) => user.id === entry.userId),
        section: sections.find((section) => section.id === entry.sectionId),
      }))
      .filter(
        (
          entry,
        ): entry is typeof entry & {
          student: NonNullable<typeof entry.student>
          section: (typeof sections)[number]
        } => Boolean(entry.student && entry.section),
      )
    return HttpResponse.json({
      data: {
        termId: "term-spring-2027",
        terms: [{ id: "term-spring-2027", label: "Spring 2027" }],
        students,
        courses,
        sections,
        enrollments,
      },
    })
  }),
  http.post("*/api/v1/admin/enrollments", async ({ request }) => {
    const session = sessionOrError()
    if (session?.user.role !== "admin")
      return error(403, "FORBIDDEN", "Administrator access is required.")
    const input = (await request.json()) as {
      studentId?: string
      sectionId?: string
      status?: "active" | "completed"
    }
    const store = getDemoData()
    const student = store.users.find(
      (user) =>
        user.id === input.studentId &&
        user.role === "student" &&
        user.status === "active",
    )
    const section = store.sections.find((item) => item.id === input.sectionId)
    const course = section
      ? store.courses.find((item) => item.id === section.courseId)
      : undefined
    if (!student || !section || !course)
      return error(
        422,
        "INVALID_REFERENCE",
        "Choose an existing active student and section.",
      )
    if (
      store.enrollments.some(
        (entry) =>
          entry.sectionId === section.id &&
          entry.userId === student.id &&
          entry.role === "student" &&
          entry.status === "active",
      )
    )
      return error(
        409,
        "DUPLICATE_ENROLLMENT",
        "This student is already actively enrolled in the selected section.",
      )
    const activeCount = store.enrollments.filter(
      (entry) =>
        entry.sectionId === section.id &&
        entry.role === "student" &&
        entry.status === "active",
    ).length
    if (input.status !== "completed" && activeCount >= section.capacity)
      return error(
        409,
        "SECTION_CAPACITY",
        "This section has reached its represented demo capacity.",
      )
    const previous = store.enrollments.find(
      (entry) =>
        entry.sectionId === section.id &&
        entry.userId === student.id &&
        entry.role === "student",
    )
    const next = {
      sectionId: section.id,
      userId: student.id,
      role: "student" as const,
      status: input.status ?? ("active" as const),
    }
    store.enrollments = previous
      ? store.enrollments.map((entry) => (entry === previous ? next : entry))
      : [next, ...store.enrollments]
    saveDemoData()
    return HttpResponse.json(
      {
        data: {
          id: `enrollment-${next.sectionId}-${next.userId}`,
          ...next,
          student,
          section: { ...section, course },
        },
      },
      { status: previous ? 200 : 201 },
    )
  }),
  http.patch(
    "*/api/v1/admin/enrollments/:enrollmentId",
    async ({ params, request }) => {
      const session = sessionOrError()
      if (session?.user.role !== "admin")
        return error(403, "FORBIDDEN", "Administrator access is required.")
      const input = (await request.json()) as {
        sectionId?: string
        status?: "active" | "withdrawn" | "completed"
      }
      const store = getDemoData()
      const current = store.enrollments.find(
        (entry) =>
          entry.role === "student" &&
          `enrollment-${entry.sectionId}-${entry.userId}` ===
            String(params.enrollmentId),
      )
      if (!current) return error(404, "NOT_FOUND", "Enrollment not found.")
      const student = store.users.find(
        (user) => user.id === current.userId && user.role === "student",
      )
      const nextSection = input.sectionId
        ? store.sections.find((section) => section.id === input.sectionId)
        : store.sections.find((section) => section.id === current.sectionId)
      const course = nextSection
        ? store.courses.find((item) => item.id === nextSection.courseId)
        : undefined
      if (!student || !nextSection || !course)
        return error(422, "INVALID_REFERENCE", "Choose an existing section.")
      if (
        input.sectionId &&
        input.sectionId !== current.sectionId &&
        store.enrollments.some(
          (entry) =>
            entry.sectionId === input.sectionId &&
            entry.userId === current.userId &&
            entry.role === "student" &&
            entry.status === "active",
        )
      )
        return error(
          409,
          "DUPLICATE_ENROLLMENT",
          "This student is already actively enrolled in the selected section.",
        )
      if (
        input.sectionId &&
        input.sectionId !== current.sectionId &&
        store.enrollments.filter(
          (entry) =>
            entry.sectionId === input.sectionId &&
            entry.role === "student" &&
            entry.status === "active",
        ).length >= nextSection.capacity
      )
        return error(
          409,
          "SECTION_CAPACITY",
          "This section has reached its represented demo capacity.",
        )
      const updated = {
        ...current,
        sectionId: nextSection.id,
        status: input.status ?? current.status,
      }
      store.enrollments = store.enrollments.map((entry) =>
        entry === current ? updated : entry,
      )
      saveDemoData()
      return HttpResponse.json({
        data: {
          id: `enrollment-${updated.sectionId}-${updated.userId}`,
          ...updated,
          student,
          section: { ...nextSection, course },
        },
      })
    },
  ),
  http.get(
    "*/api/v1/sections/:sectionId/assessments",
    ({ params, request }) => {
      const session = sessionOrError()
      const store = getDemoData()
      if (!session)
        return error(401, "SESSION_REQUIRED", "Sign in is required.")
      if (
        session.user.role === "student" &&
        !store.enrollments.some(
          (entry) =>
            entry.sectionId === String(params.sectionId) &&
            entry.userId === session.user.id &&
            entry.role === "student" &&
            entry.status === "active",
        )
      )
        return error(
          403,
          "FORBIDDEN",
          "You are not actively enrolled in this section.",
        )
      const items = store.assessments.filter(
        (assessment) =>
          assessment.sectionId === String(params.sectionId) &&
          (session.user.role !== "student" ||
            assessment.status === "published"),
      )
      return HttpResponse.json(page(items, request))
    },
  ),
  http.get("*/api/v1/sections/:sectionId/risk", ({ params }) => {
    const session = sessionOrError()
    if (
      !session ||
      (session.user.role !== "faculty" && session.user.role !== "admin")
    )
      return error(403, "FORBIDDEN", "Teaching access is required.")
    const store = getDemoData()
    const sectionId = String(params.sectionId)
    const section = store.sections.find((item) => item.id === sectionId)
    if (!section) return error(404, "SECTION_NOT_FOUND", "Section was not found.")
    if (session.user.role === "faculty" && section.facultyId !== session.user.id)
      return error(403, "FORBIDDEN", "Choose a section you teach.")
    const students = studentIdsForSection(sectionId)
    return HttpResponse.json({
      success: true,
      message: "Section risk summary retrieved successfully.",
      data: students.map((studentId) => {
        const supplied = store.riskSnapshots.find((item) => item.sectionId === sectionId && item.studentId === studentId)
        return supplied
          ? { ...supplied, student: { id: studentId, displayName: store.users.find((user) => user.id === studentId)?.displayName ?? "Authorized student", email: store.users.find((user) => user.id === studentId)?.email ?? "" } }
          : {
              studentId,
              student: { id: studentId, displayName: store.users.find((user) => user.id === studentId)?.displayName ?? "Authorized student", email: store.users.find((user) => user.id === studentId)?.email ?? "" },
              sectionId,
              courseId: section.courseId,
              level: "unknown" as const,
              status: "insufficient_data" as const,
              computedAt: "2027-03-16T09:00:00.000Z",
              staleAfter: null,
              modelVersion: "not-evaluated",
              evidence: [],
              trend: [],
              guidance: "No supplied evaluation is available for this student and section. This is not a low-risk result.",
            }
      }),
    })
  }),
  http.post(
    "*/api/v1/sections/:sectionId/scheduler/recommendations",
    async ({ params, request }) => {
      const session = sessionOrError()
      if (!session || session.user.role !== "faculty")
        return error(403, "FORBIDDEN", "Faculty access is required.")
      const sectionId = String(params.sectionId)
      const store = getDemoData()
      if (!store.sections.some((section) => section.id === sectionId && section.facultyId === session.user.id))
        return error(403, "FORBIDDEN", "Choose a section you teach.")
      const body = (await request.json()) as { startDate?: string }
      const start = body.startDate ?? "2027-03-16"
      const days = Array.from({ length: 14 }, (_, index) => {
        const date = new Date(`${start}T00:00:00.000Z`)
        date.setUTCDate(date.getUTCDate() + index)
        const iso = date.toISOString().slice(0, 10)
        const commitments = store.assessments
          .filter(
            (assessment) =>
              assessment.sectionId === sectionId &&
              assessment.status === "published" &&
              assessment.dueAt.slice(0, 10) === iso,
          )
          .map((assessment) => assessment.title)
        return {
          date: iso,
          dayOfWeek: new Intl.DateTimeFormat("en", { weekday: "short", timeZone: "Asia/Karachi" }).format(date),
          loadScore: commitments.length * 35,
          loadUnit: "points",
          overloaded: commitments.length > 1,
          eligible: commitments.length < 2,
          reasons: commitments.length
            ? [`${String(commitments.length)} existing assessment commitment${commitments.length === 1 ? "" : "s"}`]
            : ["No published assessment commitment in the supplied fixture"],
          commitments,
        }
      })
      return HttpResponse.json(
        {
          success: true,
          message: "Scheduler recommendations generated successfully.",
          data: {
            id: "scheduler-demo-1",
            generatedAt: "2027-03-16T09:00:00.000Z",
            expiresAt: "2027-03-17T09:00:00.000Z",
            timezone: "Asia/Karachi",
            threshold: 5,
            thresholdUnit: "points",
            status: "ready",
            days,
            recommendations: days.slice(0, 3).map((day, index) => ({
              date: day.date,
              rank: index + 1,
              label: index === 0 ? "Best fit" : "Good fit",
              reason: "Fictional demo workload window.",
            })),
            override: { allowed: true, reasonRequired: false },
          },
        },
        { status: 201 },
      )
    },
  ),
  http.get("*/api/v1/admin/allocations", () => {
    const session = sessionOrError()
    if (session?.user.role !== "admin")
      return error(403, "FORBIDDEN", "Administrator access is required.")
    const store = getDemoData()
    const faculty = store.users
      .filter((user) => user.role === "faculty" && user.status === "active")
      .map(({ id, displayName, email, departmentId, status }) => ({
        id,
        displayName,
        email,
        departmentId,
        status,
      }))
    const sections = store.sections.map((section) => ({
      ...section,
      course: store.courses.find((course) => course.id === section.courseId),
      faculty:
        store.users.find(
          (user) => user.id === section.facultyId && user.role === "faculty",
        ) ?? null,
    }))
    return HttpResponse.json({
      data: {
        termId: "term-spring-2027",
        terms: [{ id: "term-spring-2027", label: "Spring 2027" }],
        courses: store.courses,
        sections,
        faculty,
      },
    })
  }),
  http.post("*/api/v1/admin/allocations", async ({ request }) => {
    const session = sessionOrError()
    if (session?.user.role !== "admin")
      return error(403, "FORBIDDEN", "Administrator access is required.")
    const body = (await request.json()) as {
      sectionId?: string
      facultyId?: string
    }
    const store = getDemoData()
    const section = store.sections.find((item) => item.id === body.sectionId)
    const faculty = store.users.find(
      (item) =>
        item.id === body.facultyId &&
        item.role === "faculty" &&
        item.status === "active",
    )
    if (!section || !faculty)
      return error(
        422,
        "INVALID_REFERENCE",
        "Choose an existing section and active faculty member.",
      )
    if (section.facultyId === faculty.id)
      return error(
        409,
        "DUPLICATE_ALLOCATION",
        "This faculty member is already assigned to the selected section.",
      )
    const course = store.courses.find((item) => item.id === section.courseId)
    if (!course)
      return error(404, "NOT_FOUND", "Course not found for this section.")
    const formerFacultyId = section.facultyId
    store.sections = store.sections.map((item) =>
      item.id === section.id ? { ...item, facultyId: faculty.id } : item,
    )
    store.courses = store.courses.map((item) =>
      item.id === course.id ? { ...item, facultyId: faculty.id } : item,
    )
    store.enrollments = store.enrollments.filter(
      (entry) => !(entry.sectionId === section.id && entry.role === "faculty"),
    )
    store.enrollments.push({
      sectionId: section.id,
      userId: faculty.id,
      role: "faculty",
      status: "active",
    })
    saveDemoData()
    return HttpResponse.json(
      {
        data: {
          ...section,
          facultyId: faculty.id,
          course: { ...course, facultyId: faculty.id },
          faculty,
          formerFacultyId,
        },
      },
      { status: 201 },
    )
  }),
  http.delete("*/api/v1/admin/allocations/:sectionId", ({ params }) => {
    const session = sessionOrError()
    if (session?.user.role !== "admin")
      return error(403, "FORBIDDEN", "Administrator access is required.")
    const store = getDemoData()
    const section = store.sections.find(
      (item) => item.id === String(params.sectionId),
    )
    const course = section
      ? store.courses.find((item) => item.id === section.courseId)
      : undefined
    if (!section || !course)
      return error(404, "NOT_FOUND", "Section not found.")
    const formerFacultyId = section.facultyId
    store.sections = store.sections.map((item) =>
      item.id === section.id ? { ...item, facultyId: "" } : item,
    )
    if (
      !store.sections.some(
        (item) => item.courseId === course.id && item.facultyId,
      )
    )
      store.courses = store.courses.map((item) =>
        item.id === course.id ? { ...item, facultyId: "" } : item,
      )
    store.enrollments = store.enrollments.filter(
      (entry) => !(entry.sectionId === section.id && entry.role === "faculty"),
    )
    saveDemoData()
    return HttpResponse.json({
      data: {
        ...section,
        facultyId: "",
        course: {
          ...course,
          facultyId:
            store.courses.find((item) => item.id === course.id)?.facultyId ??
            "",
        },
        faculty: null,
        formerFacultyId,
      },
    })
  }),
]
