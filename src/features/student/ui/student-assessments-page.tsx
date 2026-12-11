/* eslint-disable @typescript-eslint/restrict-template-expressions, @typescript-eslint/no-misused-promises, react-hooks/set-state-in-effect */
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"
import {
  AlertCircleIcon,
  ArrowUpRightIcon,
  CheckCircle2Icon,
  Clock3Icon,
  FileUpIcon,
  FilterIcon,
  SearchIcon,
  SparklesIcon,
  UploadCloudIcon,
} from "lucide-react"
import { Link, useNavigate, useParams } from "react-router-dom"

import {
  getAssessment,
  getAssessments,
  getCourses,
  getGrades,
  getQuizAttempts,
  finalizeQuizAttempt,
  saveQuizAttempt,
  startQuizAttempt,
  submitQuizAttempt,
  getSubmissions,
  studentAcademicKeys,
  submitAssessment,
  type Assessment,
  type Course,
} from "@/features/student/api/student-academic-api"
import {
  getDemoFile,
  putDemoFile,
  updateDemoFileLink,
  type DemoStoredFile,
} from "@/shared/storage/demo-file-storage"
import { useAuth } from "@/features/auth/model/auth-context"
import { Badge } from "@/shared/ui/badge"
import { Button } from "@/shared/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card"
import { Input } from "@/shared/ui/input"
import { PageEmpty, PageError, PageLoading } from "@/shared/ui/page-state"

function statusFor(item: Assessment, graded: Set<string>) {
  if (graded.has(item.id)) return "Graded"
  return "Upcoming"
}
function AssessmentRow({
  item,
  course,
  status = statusFor(item, new Set()),
}: {
  item: Assessment
  course?: Course | undefined
  status?: string
}) {
  return (
    <Link
      to={`/student/assignments/${item.id}`}
      className={`assignment-row assignment-row-${status.toLowerCase()} glass-surface`}
    >
      <div className="assignment-row-rail" aria-hidden="true" />
      <div className="assignment-row-main">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{status}</Badge>
          <span className="assignment-course">{course?.code ?? "Course"}</span>
        </div>
        <h2>{item.title}</h2>
        <p>
          {item.kind === "quiz" ? "Quiz record" : "Assignment"} ·{" "}
          {item.totalMarks} marks
        </p>
      </div>
      <div className="assignment-row-due">
        <Clock3Icon aria-hidden="true" />
        <span>Due</span>
        <strong>
          {new Intl.DateTimeFormat("en", {
            dateStyle: "medium",
            timeStyle: "short",
          }).format(new Date(item.dueAt))}
        </strong>
        <ArrowUpRightIcon aria-hidden="true" />
      </div>
    </Link>
  )
}

export function LegacyStudentAssessmentsPage() {
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState("All")
  const [courseFilter, setCourseFilter] = useState("All")
  const assessments = useQuery({
    queryKey: studentAcademicKeys.assessments,
    queryFn: getAssessments,
  })
  const courses = useQuery({
    queryKey: studentAcademicKeys.courses,
    queryFn: getCourses,
  })
  const grades = useQuery({
    queryKey: studentAcademicKeys.grades,
    queryFn: getGrades,
  })
  const graded = useMemo(
    () => new Set((grades.data?.data ?? []).map((item) => item.assessmentId)),
    [grades.data?.data],
  )
  const shown = useMemo(
    () =>
      (assessments.data?.data ?? [])
        .filter((item) => item.kind === "assignment" || item.kind === "quiz")
        .filter(
          (item) => courseFilter === "All" || item.courseId === courseFilter,
        )
        .filter(
          (item) =>
            filter === "All" ||
            (filter === "Graded" && graded.has(item.id)) ||
            (filter === "Upcoming" && !graded.has(item.id)),
        )
        .filter((item) =>
          item.title.toLowerCase().includes(query.toLowerCase()),
        )
        .sort(
          (a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime(),
        ),
    [assessments.data?.data, courseFilter, filter, graded, query],
  )
  if (assessments.isLoading || courses.isLoading || grades.isLoading)
    return <PageLoading />
  if (assessments.isError || courses.isError || grades.isError || !courses.data)
    return (
      <PageError
        error={{
          kind: "server",
          code: "ASSESSMENTS_UNAVAILABLE",
          message: "Assignments could not be loaded right now.",
        }}
        onRetry={() => {
          void assessments.refetch()
          void courses.refetch()
          void grades.refetch()
        }}
      />
    )
  return (
    <section className="flex flex-col gap-6">
      <header>
        <p className="type-eyebrow">Academic work · Spring 2027</p>
        <h1 className="mt-2 type-page-title">Assignment center</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Prioritize upcoming work, review submission state, and open a
          connected submission workspace.
        </p>
      </header>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="surface-panel p-4">
          <p className="text-xs text-muted-foreground">Upcoming</p>
          <p className="mt-1 text-2xl font-semibold">
            {
              (assessments.data?.data ?? []).filter(
                (item) => (item.kind === "assignment" || item.kind === "quiz") && !graded.has(item.id),
              ).length
            }
          </p>
        </div>
        <div className="surface-panel p-4">
          <p className="text-xs text-muted-foreground">Submitted or graded</p>
          <p className="mt-1 text-2xl font-semibold">{graded.size}</p>
        </div>
        <div className="surface-panel p-4">
          <p className="text-xs text-muted-foreground">Courses represented</p>
          <p className="mt-1 text-2xl font-semibold">
            {
              new Set(
                (assessments.data?.data ?? []).map((item) => item.courseId),
              ).size
            }
          </p>
        </div>
      </div>
      <div className="surface-panel flex flex-wrap gap-3 p-3">
        <div className="relative min-w-56 flex-1">
          <SearchIcon
            className="absolute top-3 left-3 size-4 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            className="pl-9"
            aria-label="Search assignments"
            placeholder="Search assignments"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <select
          aria-label="Filter assignment status"
          className="h-10 rounded-lg border bg-background px-3 text-sm"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        >
          <option>All</option>
          <option>Upcoming</option>
          <option>Graded</option>
        </select>
        <select
          aria-label="Filter assignment course"
          className="h-10 rounded-lg border bg-background px-3 text-sm"
          value={courseFilter}
          onChange={(event) => setCourseFilter(event.target.value)}
        >
          <option value="All">All courses</option>
          {courses.data.data.map((course) => (
            <option key={course.id} value={course.id}>
              {course.code}
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-3">
        {shown.map((item) => (
          <AssessmentRow
            key={item.id}
            item={item}
            course={courses.data.data.find(
              (course) => course.id === item.courseId,
            )}
          />
        ))}
      </div>
      {!shown.length ? (
        <PageEmpty
          title="No assignments in this view"
          description="Try clearing a filter or search term."
        />
      ) : null}
    </section>
  )
}

export function StudentAssessmentsPage() {
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState("All")
  const [courseFilter, setCourseFilter] = useState("All")
  const assessments = useQuery({
    queryKey: studentAcademicKeys.assessments,
    queryFn: getAssessments,
  })
  const courses = useQuery({
    queryKey: studentAcademicKeys.courses,
    queryFn: getCourses,
  })
  const grades = useQuery({
    queryKey: studentAcademicKeys.grades,
    queryFn: getGrades,
  })
  const records = useQueries({
    queries: (assessments.data?.data ?? []).map((item) => ({
      queryKey: ["student", "submissions", item.id],
      queryFn: () => getSubmissions(item.id),
      enabled: Boolean(assessments.data),
    })),
  })
  const graded = useMemo(
    () => new Set((grades.data?.data ?? []).map((item) => item.assessmentId)),
    [grades.data?.data],
  )
  const submitted = useMemo(
    () =>
      new Set(
        records
          .flatMap((record) => record.data?.data ?? [])
          .map((item) => item.assessmentId),
      ),
    [records],
  )
  const assignments = useMemo(
    () =>
      (assessments.data?.data ?? []).filter(
        (item) => item.kind === "assignment" || item.kind === "quiz",
      ),
    [assessments.data?.data],
  )
  const now = new Date("2027-03-16T09:00:00.000Z").getTime()
  const statusFor = useCallback(
    (item: Assessment) => {
      if (graded.has(item.id)) return "Graded"
      if (submitted.has(item.id)) return "Submitted"
      if (new Date(item.dueAt).getTime() < now) return "Overdue"
      return "Upcoming"
    },
    [graded, now, submitted],
  )
  const shown = useMemo(
    () =>
      assignments
        .filter(
          (item) => courseFilter === "All" || item.courseId === courseFilter,
        )
        .filter((item) => filter === "All" || statusFor(item) === filter)
        .filter((item) =>
          `${item.title} ${item.description}`
            .toLowerCase()
            .includes(query.toLowerCase()),
        )
        .sort(
          (a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime(),
        ),
    [assignments, courseFilter, filter, query, statusFor],
  )
  if (assessments.isLoading || courses.isLoading || grades.isLoading)
    return <PageLoading label="Loading assignment center" />
  if (assessments.isError || courses.isError || grades.isError || !courses.data)
    return (
      <PageError
        error={{
          kind: "server",
          code: "ASSESSMENTS_UNAVAILABLE",
          message: "Assignments could not be loaded right now.",
        }}
        onRetry={() => {
          void assessments.refetch()
          void courses.refetch()
          void grades.refetch()
        }}
      />
    )
  const statusCounts = ["Upcoming", "Submitted", "Graded", "Overdue"].map(
    (status) => ({
      status,
      count: assignments.filter((item) => statusFor(item) === status).length,
    }),
  )
  const next = assignments.find((item) => statusFor(item) === "Upcoming")
  return (
    <section className="assignment-center-page">
      <div className="assignment-center-ambient" aria-hidden="true">
        <span />
        <span />
      </div>
      <header className="assignment-center-hero glass-surface">
        <div>
          <p className="type-eyebrow">Academic work · Spring 2027</p>
          <h1>Assignment center</h1>
          <p>
            Make the next submission visible, then give it your full attention.
          </p>
        </div>
        <div className="assignment-center-hero-art" aria-hidden="true">
          <SparklesIcon />
          <span>
            FOCUS
            <br />
            01
          </span>
        </div>
      </header>
      <div className="assignment-center-metrics">
        <div className="assignment-metric assignment-metric-violet">
          <span>Next due</span>
          <strong>
            {next
              ? new Intl.DateTimeFormat("en", {
                  day: "2-digit",
                  month: "short",
                }).format(new Date(next.dueAt))
              : "—"}
          </strong>
          <small>{next?.title ?? "No upcoming assignment"}</small>
        </div>
        <div className="assignment-metric assignment-metric-cyan">
          <span>Submitted or graded</span>
          <strong>{String(submitted.size)}</strong>
          <small>Connected submission records</small>
        </div>
        <div className="assignment-metric assignment-metric-jade">
          <span>Courses represented</span>
          <strong>
            {String(new Set(assignments.map((item) => item.courseId)).size)}
          </strong>
          <small>Across your active term</small>
        </div>
      </div>
      <div className="assignment-center-toolbar glass-surface">
        <div className="assignment-center-search">
          <SearchIcon aria-hidden="true" />
          <Input
            aria-label="Search assignments"
            placeholder="Search assignments or instructions"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <label className="assignment-center-select">
          <FilterIcon aria-hidden="true" />
          <span className="sr-only">Filter assignment course</span>
          <select
            aria-label="Filter assignment course"
            value={courseFilter}
            onChange={(event) => setCourseFilter(event.target.value)}
          >
            <option value="All">All courses</option>
            {courses.data.data.map((course) => (
              <option key={course.id} value={course.id}>
                {course.code}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="assignment-center-content">
        <div className="assignment-center-main">
          <div
            className="assignment-status-tabs"
            role="tablist"
            aria-label="Assignment status"
          >
            {[
              { status: "All", count: assignments.length },
              ...statusCounts,
            ].map((item) => (
              <button
                key={item.status}
                role="tab"
                aria-selected={filter === item.status}
                onClick={() => setFilter(item.status)}
              >
                <span>{item.status}</span>
                <strong>{String(item.count)}</strong>
              </button>
            ))}
          </div>
          <div className="assignment-list-heading">
            <div>
              <p className="type-eyebrow">Assessment list</p>
              <h2>Due-date rails</h2>
            </div>
            <span>{String(shown.length)} visible</span>
          </div>
          <div className="assignment-list">
            {shown.map((item) => (
              <AssessmentRow
                key={item.id}
                item={item}
                course={courses.data.data.find(
                  (course) => course.id === item.courseId,
                )}
                status={statusFor(item)}
              />
            ))}
            {!shown.length ? (
              <PageEmpty
                title="No assignments in this view"
                description="Try another status, course, or search term."
              />
            ) : null}
          </div>
        </div>
        <aside className="assignment-center-side">
          <div className="assignment-timeline glass-surface">
            <div className="assignment-side-heading">
              <div>
                <p className="type-eyebrow">Upcoming timeline</p>
                <h2>Keep the thread</h2>
              </div>
              <ArrowUpRightIcon aria-hidden="true" />
            </div>
            {assignments.slice(0, 3).map((item) => (
              <Link
                key={item.id}
                to={`/student/assignments/${item.id}`}
                className="assignment-timeline-item"
              >
                <span className="assignment-timeline-dot" />
                <span>
                  <strong>{item.title}</strong>
                  <small>
                    {new Intl.DateTimeFormat("en", {
                      month: "short",
                      day: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    }).format(new Date(item.dueAt))}
                  </small>
                </span>
              </Link>
            ))}
          </div>
          <div className="assignment-focus glass-surface">
            <p className="type-eyebrow">Working rhythm</p>
            <h2>One clear next step</h2>
            <p>
              Open an assignment to review its rules, save a local draft, or
              submit connected work.
            </p>
            <Link
              to={
                next
                  ? `/student/assignments/${next.id}`
                  : "/student/assignments"
              }
            >
              Open next assignment <ArrowUpRightIcon aria-hidden="true" />
            </Link>
          </div>
        </aside>
      </div>
    </section>
  )
}

export function LegacyStudentAssessmentDetailPage() {
  const { assessmentId = "" } = useParams()
  const navigate = useNavigate()
  const client = useQueryClient()
  const [file, setFile] = useState<File | null>(null)
  const [note, setNote] = useState(() => {
    try {
      const saved = window.localStorage.getItem(
        `educentrix.assignment-draft.${assessmentId}`,
      )
      return saved ? ((JSON.parse(saved) as { note?: string }).note ?? "") : ""
    } catch {
      return ""
    }
  })
  const [draftSaved, setDraftSaved] = useState(false)
  const [progress, setProgress] = useState(0)
  const assessment = useQuery({
    queryKey: ["student", "assessment", assessmentId],
    queryFn: () => getAssessment(assessmentId),
    enabled: Boolean(assessmentId),
  })
  const history = useQuery({
    queryKey: ["student", "submissions", assessmentId],
    queryFn: () => getSubmissions(assessmentId),
    enabled: Boolean(assessmentId),
  })
  const courses = useQuery({
    queryKey: studentAcademicKeys.courses,
    queryFn: getCourses,
  })
  const submission = useMutation({
    mutationFn: () =>
      submitAssessment(
        assessmentId,
        `${note.trim() || "Submission attachment"}${file ? ` · Attachment: ${file.name} (${String(Math.ceil(file.size / 1024))} KB)` : ""}`,
      ),
    onSuccess: () => {
      setProgress(100)
      void client.invalidateQueries({
        queryKey: ["student", "submissions", assessmentId],
      })
      void client.invalidateQueries({
        queryKey: studentAcademicKeys.assessments,
      })
      void client.invalidateQueries({ queryKey: studentAcademicKeys.grades })
    },
  })
  if (assessment.isLoading || history.isLoading || courses.isLoading)
    return <PageLoading />
  if (
    assessment.isError ||
    history.isError ||
    courses.isError ||
    !assessment.data ||
    !courses.data
  )
    return (
      <PageError
        error={{
          kind: "server",
          code: "ASSESSMENT_UNAVAILABLE",
          message: "This assessment could not be loaded.",
        }}
        onRetry={() => {
          void assessment.refetch()
          void history.refetch()
          void courses.refetch()
        }}
      />
    )
  const item = assessment.data.data
  const course = courses.data.data.find((entry) => entry.id === item.courseId)
  const validFile =
    !file ||
    (file.size <= 8 * 1024 * 1024 &&
      [
        "application/pdf",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "text/plain",
      ].includes(file.type))
  const current = submission.data?.data ?? history.data?.data[0]
  const submit = () => {
    if (!validFile || (!file && !note.trim())) return
    setProgress(35)
    window.setTimeout(() => {
      setProgress(70)
      void submission.mutateAsync()
    }, 180)
  }
  return (
    <section className="flex max-w-5xl flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="type-eyebrow">
            {course?.code ?? "Course"} ·{" "}
            {item.kind === "quiz" ? "Quiz record" : "Assignment"}
          </p>
          <h1 className="mt-2 type-page-title">{item.title}</h1>
          <p className="mt-2 text-muted-foreground">
            {item.totalMarks} marks · Due{" "}
            {new Intl.DateTimeFormat("en", {
              dateStyle: "full",
              timeStyle: "short",
            }).format(new Date(item.dueAt))}
          </p>
        </div>
        <Button variant="ghost" onClick={() => navigate(-1)}>
          Back to assignments
        </Button>
      </header>
      <div className="grid gap-5 lg:grid-cols-[1.1fr_.9fr]">
        <Card>
          <CardHeader>
            <CardTitle>Instructions and rules</CardTitle>
            <CardDescription>
              {course?.title ?? "Enrolled course"} · Teaching team submission
              workspace
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5 text-sm leading-6">
            <p>{item.description}</p>
            <div className="rounded-xl bg-muted/50 p-4">
              <p className="font-medium">Submission rules</p>
              <p className="mt-1 text-muted-foreground">
                {item.submissionRules}
              </p>
              <p className="mt-3 text-muted-foreground">
                Accepted files: PDF, DOCX, or TXT · Maximum size: 8 MB
              </p>
            </div>
            {item.attachments.length ? (
              <div>
                <p className="font-medium">Attachments and rubric</p>
                <ul className="mt-2 space-y-2">
                  {item.attachments.map((attachment) => (
                    <li
                      key={attachment}
                      className="flex items-center gap-2 text-muted-foreground"
                    >
                      <FileUpIcon className="size-4" aria-hidden="true" />
                      {attachment}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Submission workspace</CardTitle>
            <CardDescription>
              Demo mode records file metadata; it does not upload private blobs.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <label className="block cursor-pointer rounded-xl border border-dashed p-6 text-center hover:bg-muted/35">
              <UploadCloudIcon
                className="mx-auto size-7 text-primary"
                aria-hidden="true"
              />
              <span className="mt-2 block font-medium">
                Choose or drop a file
              </span>
              <span className="mt-1 block text-xs text-muted-foreground">
                PDF, DOCX, or TXT · 8 MB maximum
              </span>
              <input
                className="sr-only"
                type="file"
                accept=".pdf,.docx,.txt"
                onChange={(event) => {
                  setFile(event.target.files?.[0] ?? null)
                  setDraftSaved(false)
                }}
              />
            </label>
            {file ? (
              <div className="flex items-center justify-between gap-3 rounded-lg bg-muted/50 p-3 text-sm">
                <span
                  className={validFile ? "text-success" : "text-destructive"}
                >
                  {validFile
                    ? `Ready: ${file.name}`
                    : "Invalid file type or size."}
                </span>
                <Button size="sm" variant="ghost" onClick={() => setFile(null)}>
                  Remove
                </Button>
              </div>
            ) : null}
            <label className="block text-sm font-medium">
              Submission note
              <textarea
                className="mt-2 min-h-24 w-full rounded-lg border bg-background p-3 font-normal"
                value={note}
                onChange={(event) => {
                  setNote(event.target.value)
                  setDraftSaved(false)
                }}
                placeholder="Optional context for your teaching team"
              />
            </label>
            {progress > 0 && progress < 100 ? (
              <div aria-live="polite">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Saving submission metadata</span>
                  <span>{progress}%</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full bg-primary transition-[width]"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            ) : null}
            <div className="flex flex-wrap gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  window.localStorage.setItem(
                    `educentrix.assignment-draft.${assessmentId}`,
                    JSON.stringify({ note, fileName: file?.name ?? null }),
                  )
                  setDraftSaved(true)
                }}
              >
                Save draft
              </Button>
              <Button
                disabled={
                  submission.isPending || !validFile || (!file && !note.trim())
                }
                onClick={submit}
              >
                <FileUpIcon data-icon="inline-start" aria-hidden="true" />
                {submission.isPending ? "Submitting…" : "Submit work"}
              </Button>
            </div>
            {draftSaved ? (
              <p className="text-sm text-success">
                Draft saved locally. It is not a submission.
              </p>
            ) : null}
            {submission.isError ? (
              <p
                role="alert"
                className="flex items-center gap-2 text-sm text-destructive"
              >
                <AlertCircleIcon className="size-4" aria-hidden="true" />
                Submission failed. Your draft remains available; retry when the
                connection is restored.
              </p>
            ) : null}
            {current ? (
              <div className="rounded-xl border border-success/40 bg-success/10 p-4 text-sm">
                <p className="flex items-center gap-2 font-medium text-success">
                  <CheckCircle2Icon className="size-4" aria-hidden="true" />
                  Submission receipt {current.id}
                </p>
                <p className="mt-1 text-muted-foreground">
                  Recorded{" "}
                  {new Intl.DateTimeFormat("en", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  }).format(new Date(current.submittedAt))}
                </p>
                {current.grade !== null && current.publishedAt ? (
                  <p className="mt-2 text-muted-foreground">
                    Published result: {current.grade}/{item.totalMarks}
                    {current.feedback ? ` · ${current.feedback}` : ""}
                  </p>
                ) : null}
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </section>
  )
}

export function StudentAssessmentDetailPage() {
  const { session } = useAuth()
  const { assessmentId = "" } = useParams()
  const navigate = useNavigate()
  const client = useQueryClient()
  const [file, setFile] = useState<File | null>(null)
  const [note, setNote] = useState("")
  const [storedAttachment, setStoredAttachment] =
    useState<DemoStoredFile | null>(null)
  const [storageError, setStorageError] = useState<string | null>(null)
  const [draftSaved, setDraftSaved] = useState(false)
  const [progress, setProgress] = useState(0)
  const assessment = useQuery({
    queryKey: ["student", "assessment", assessmentId],
    queryFn: () => getAssessment(assessmentId),
    enabled: Boolean(assessmentId),
  })
  const history = useQuery({
    queryKey: ["student", "submissions", assessmentId],
    queryFn: () => getSubmissions(assessmentId),
    enabled: Boolean(assessmentId),
  })
  const courses = useQuery({
    queryKey: studentAcademicKeys.courses,
    queryFn: getCourses,
  })
  useEffect(() => {
    const saved = window.localStorage.getItem(
      `educentrix.assignment-draft.${assessmentId}`,
    )
    if (!saved) return
    try {
      const draft = JSON.parse(saved) as { note?: string; fileId?: string }
      setNote(draft.note ?? "")
      if (draft.fileId)
        void getDemoFile(draft.fileId).then((stored) => {
          if (stored) {
            setStoredAttachment(stored.metadata)
            setFile(
              new File([stored.content], stored.metadata.name, {
                type: stored.metadata.type,
                lastModified: stored.metadata.lastModified,
              }),
            )
          }
        })
    } catch {
      setStorageError("The saved draft could not be restored.")
    }
  }, [assessmentId])
  const submission = useMutation({
    mutationFn: () =>
      submitAssessment(
        assessmentId,
        note.trim(),
        storedAttachment ? [storedAttachment] : [],
      ),
    onSuccess: async (result) => {
      if (storedAttachment)
        await updateDemoFileLink(storedAttachment.id, result.data.id)
      setProgress(100)
      window.localStorage.removeItem(
        `educentrix.assignment-draft.${assessmentId}`,
      )
      void client.invalidateQueries({
        queryKey: ["student", "submissions", assessmentId],
      })
      void client.invalidateQueries({
        queryKey: studentAcademicKeys.assessments,
      })
      void client.invalidateQueries({ queryKey: studentAcademicKeys.grades })
    },
  })
  if (assessment.isLoading || history.isLoading || courses.isLoading)
    return <PageLoading label="Loading submission workspace" />
  if (
    assessment.isError ||
    history.isError ||
    courses.isError ||
    !assessment.data ||
    !courses.data
  )
    return (
      <PageError
        error={{
          kind: "server",
          code: "ASSESSMENT_UNAVAILABLE",
          message: "This assessment could not be loaded.",
        }}
        onRetry={() => {
          void assessment.refetch()
          void history.refetch()
          void courses.refetch()
        }}
      />
    )
  const item = { ...assessment.data.data }
  if ((item.kind as string) === "quiz")
    return <QuizAttemptV2 assessment={item} onBack={() => navigate(-1)} />
  const course = courses.data.data.find((entry) => entry.id === item.courseId)
  const allowedTypes = item.allowedFileTypes?.length
    ? item.allowedFileTypes
    : ["application/pdf", "image/png", "image/jpeg", "text/plain"]
  const validFile =
    !file ||
    (file.size > 0 &&
      file.size <= (item.maxFileSizeMb ?? 8) * 1024 * 1024 &&
      allowedTypes.includes(file.type))
  const current = submission.data?.data ?? history.data?.data[0]
  const submit = () => {
    if (
      !validFile ||
      Boolean(file && !storedAttachment) ||
      Boolean(storageError) ||
      (!file && !note.trim()) ||
      submission.isPending ||
      (current && !item.allowResubmission)
    )
      return
    setProgress(35)
    window.setTimeout(() => {
      setProgress(70)
      void submission.mutateAsync()
    }, 180)
  }
  return (
    <section className="submission-studio-page">
      <div className="submission-studio-ambient" aria-hidden="true">
        <span />
        <span />
      </div>
      <header className="submission-studio-hero glass-surface">
        <div>
          <button
            type="button"
            className="submission-back"
            onClick={() => navigate(-1)}
          >
            ← Back to assignments
          </button>
          <p className="type-eyebrow">
            {course?.code ?? "Course"} ·{" "}
            {item.kind === "quiz" ? "Quiz record" : "Assignment"}
          </p>
          <h1>{item.title}</h1>
          <p>
            {course?.title ?? "Enrolled course"} · Review the brief, prepare
            your work, and leave a clear submission receipt.
          </p>
        </div>
        <div className="submission-hero-mark" aria-hidden="true">
          <FileUpIcon />
          <span>
            SUBMIT
            <br />
            {item.totalMarks} MARKS
          </span>
        </div>
      </header>
      <div className="submission-studio-grid">
        <main className="submission-instructions">
          <div className="submission-panel glass-surface">
            <div className="submission-panel-heading">
              <div>
                <p className="type-eyebrow">Primary context</p>
                <h2>Instructions and rubric</h2>
              </div>
              <span>{item.totalMarks} marks</span>
            </div>
            <p className="submission-description">{item.description}</p>
            <div className="submission-rule-block">
              <p>Submission rules</p>
              <span>{item.submissionRules}</span>
              <small>Accepted: PDF, DOCX, or TXT · Maximum size: 8 MB</small>
            </div>
            {item.attachments.length ? (
              <div className="submission-attachments">
                <p className="type-eyebrow">Attachments and rubric</p>
                {item.attachments.map((attachment) => (
                  <div key={attachment}>
                    <FileUpIcon aria-hidden="true" />
                    <span>{attachment}</span>
                    <span>Reference</span>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
          <div className="submission-deadline glass-surface">
            <div>
              <p className="type-eyebrow">Deadline</p>
              <h2>
                {new Intl.DateTimeFormat("en", {
                  dateStyle: "full",
                  timeStyle: "short",
                }).format(new Date(item.dueAt))}
              </h2>
            </div>
            <span className="submission-deadline-orbit">
              <Clock3Icon aria-hidden="true" />
            </span>
          </div>
        </main>
        <aside className="submission-uploader glass-surface">
          <div className="submission-panel-heading">
            <div>
              <p className="type-eyebrow">Upload zone</p>
              <h2>Draft and receipt</h2>
            </div>
            <span
              className={
                current
                  ? "submission-state submission-state-success"
                  : "submission-state"
              }
            >
              {current ? "Submitted" : "Ready"}
            </span>
          </div>
          {current ? (
            <div className="submission-receipt">
              <CheckCircle2Icon aria-hidden="true" />
              <strong>Submission received</strong>
              <span>Receipt {current.id}</span>
              <small>
                {new Intl.DateTimeFormat("en", {
                  dateStyle: "medium",
                  timeStyle: "short",
                }).format(new Date(current.submittedAt))}
              </small>
            </div>
          ) : null}
          <label className="submission-dropzone">
            <UploadCloudIcon aria-hidden="true" />
            <strong>
              {file ? "Replace selected file" : "Choose or drop a file"}
            </strong>
            <span>PDF, DOCX, or TXT · 8 MB maximum</span>
            <input
              className="sr-only"
              type="file"
              accept={allowedTypes.join(",")}
              onChange={(event) => {
                const next = event.target.files?.[0] ?? null
                setFile(next)
                setDraftSaved(false)
                setStorageError(null)
                const nextValid =
                  !next ||
                  (next.size > 0 &&
                    next.size <= (item.maxFileSizeMb ?? 8) * 1024 * 1024 &&
                    allowedTypes.includes(next.type))
                if (next && nextValid)
                  void putDemoFile(next, {
                    assessmentId,
                    submissionId: null,
                    studentId: session?.user.id ?? null,
                    ...(storedAttachment?.id
                      ? { id: storedAttachment.id }
                      : {}),
                  })
                    .then(setStoredAttachment)
                    .catch(() =>
                      setStorageError(
                        "The file could not be stored in browser demo storage. No submission was created.",
                      ),
                    )
              }}
            />
          </label>
          {file ? (
            <div className="submission-file-row">
              <span
                className={
                  validFile
                    ? "submission-file-valid"
                    : "submission-file-invalid"
                }
              >
                {validFile
                  ? `Ready: ${file.name}`
                  : "Invalid file type or size."}
              </span>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setFile(null)
                  setStoredAttachment(null)
                }}
              >
                Remove
              </Button>
            </div>
          ) : null}
          <label className="submission-note">
            Submission note
            <textarea
              value={note}
              onChange={(event) => {
                setNote(event.target.value)
                setDraftSaved(false)
              }}
              placeholder="Optional context for your teaching team"
            />
          </label>
          {progress > 0 && progress < 100 ? (
            <div className="submission-progress" aria-live="polite">
              <div>
                <span>Saving submission metadata</span>
                <strong>{String(progress)}%</strong>
              </div>
              <i style={{ width: `${String(progress)}%` }} />
            </div>
          ) : null}
          <div className="submission-actions">
            <Button
              variant="outline"
              onClick={() => {
                if (file && !storedAttachment) {
                  setStorageError(
                    "Store the selected file before saving this draft.",
                  )
                  return
                }
                window.localStorage.setItem(
                  `educentrix.assignment-draft.${assessmentId}`,
                  JSON.stringify({
                    note,
                    fileId: storedAttachment?.id ?? null,
                  }),
                )
                setDraftSaved(true)
              }}
            >
              Save draft
            </Button>
            <Button
              disabled={
                submission.isPending ||
                !validFile ||
                Boolean(file && !storedAttachment) ||
                Boolean(storageError) ||
                (!file && !note.trim())
              }
              onClick={submit}
            >
              <FileUpIcon data-icon="inline-start" aria-hidden="true" />
              {submission.isPending ? "Submitting…" : "Submit work"}
            </Button>
          </div>
          {draftSaved ? (
            <p className="submission-success-copy">
              Draft saved locally. It is not a submission.
            </p>
          ) : null}
          {submission.isError ? (
            <p role="alert" className="submission-error-copy">
              <AlertCircleIcon aria-hidden="true" />
              Submission failed. Your draft remains available; retry when the
              connection is restored.
            </p>
          ) : null}
          {storageError ? (
            <p role="alert" className="submission-error-copy">
              <AlertCircleIcon aria-hidden="true" />
              {storageError}
            </p>
          ) : null}
        </aside>
      </div>
    </section>
  )
}

export function LegacyQuizAttempt({
  assessment,
  onBack,
}: {
  assessment: Assessment
  onBack: () => void
}) {
  const client = useQueryClient()
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const attempt = useQuery({
    queryKey: ["student", "quiz-attempts", assessment.id],
    queryFn: () => getQuizAttempts(assessment.id),
  })
  const submit = useMutation({
    mutationFn: () => submitQuizAttempt(assessment.id, answers),
    onSuccess: () => {
      void client.invalidateQueries({
        queryKey: ["student", "quiz-attempts", assessment.id],
      })
    },
  })
  const previous = submit.data?.data ?? attempt.data?.data[0]
  return (
    <section className="submission-studio-page">
      <header className="submission-studio-hero glass-surface">
        <div>
          <button type="button" className="submission-back" onClick={onBack}>
            ← Back to assessments
          </button>
          <p className="type-eyebrow">
            Online quiz · {assessment.totalMarks} marks
          </p>
          <h1>{assessment.title}</h1>
          <p>{assessment.description}</p>
        </div>
      </header>
      <Card>
        <CardHeader>
          <CardTitle>
            {previous ? "Quiz result" : "Answer the questions"}
          </CardTitle>
          <CardDescription>
            {assessment.durationMinutes ?? "No"} minute window ·{" "}
            {assessment.attemptLimit ?? 1} attempt
            {(assessment.attemptLimit ?? 1) === 1 ? "" : "s"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {previous ? (
            <div className="rounded-xl border border-success/40 bg-success/10 p-4">
              <p className="font-medium text-success">Attempt submitted</p>
              <p className="mt-1 text-2xl font-semibold">
                {previous.score}/{assessment.totalMarks}
              </p>
              <p className="text-sm text-muted-foreground">
                Submitted{" "}
                {new Intl.DateTimeFormat("en", {
                  dateStyle: "medium",
                  timeStyle: "short",
                }).format(new Date(previous.submittedAt ?? ""))}
              </p>
            </div>
          ) : (
            <>
              {(assessment.questions ?? []).map((question, index) => (
                <fieldset
                  key={question.id}
                  className="space-y-3 rounded-xl border p-4"
                >
                  <legend className="px-1 font-medium">
                    {index + 1}. {question.prompt}{" "}
                    <span className="text-sm text-muted-foreground">
                      ({question.marks} marks)
                    </span>
                  </legend>
                  {question.options.map((option) => (
                    <label
                      key={option}
                      className="flex items-center gap-3 rounded-lg border p-3 has-[:checked]:border-primary"
                    >
                      <input
                        type="radio"
                        name={question.id}
                        value={option}
                        checked={answers[question.id] === option}
                        onChange={() =>
                          setAnswers((current) => ({
                            ...current,
                            [question.id]: option,
                          }))
                        }
                      />
                      {option}
                    </label>
                  ))}
                </fieldset>
              ))}
              <Button
                disabled={
                  submit.isPending ||
                  (assessment.questions ?? []).some(
                    (question) => !answers[question.id],
                  )
                }
                onClick={() => submit.mutate()}
              >
                {submit.isPending ? "Submitting…" : "Submit quiz"}
              </Button>
              {submit.isError ? (
                <p role="alert" className="text-sm text-destructive">
                  The quiz could not be submitted. Review the attempt limit and
                  retry.
                </p>
              ) : null}
            </>
          )}
        </CardContent>
      </Card>
    </section>
  )
}

function QuizAttemptV2({
  assessment,
  onBack,
}: {
  assessment: Assessment
  onBack: () => void
}) {
  const client = useQueryClient()
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [review, setReview] = useState<string[]>([])
  const [index, setIndex] = useState(0)
  const [confirm, setConfirm] = useState(false)
  const [remaining, setRemaining] = useState<number | null>(null)
  const expirySubmitted = useRef(false)
  const attempts = useQuery({
    queryKey: ["student", "quiz-attempts", assessment.id],
    queryFn: () => getQuizAttempts(assessment.id),
  })
  const active = attempts.data?.data.find((item) => item.status === "in_progress")
  const submitted = attempts.data?.data.find((item) => item.status === "submitted")
  const questions = assessment.questions ?? []
  const start = useMutation({
    mutationFn: () => startQuizAttempt(assessment.id),
    onSuccess: ({ data }) => {
      setAnswers(data.answers)
      setReview(data.markedForReview)
      void client.invalidateQueries({ queryKey: ["student", "quiz-attempts", assessment.id] })
    },
  })
  const save = useMutation({
    mutationFn: () => saveQuizAttempt(assessment.id, active?.id ?? "", { answers, markedForReview: review }),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["student", "quiz-attempts", assessment.id] }),
  })
  const submit = useMutation({
    mutationFn: () => finalizeQuizAttempt(assessment.id, active?.id ?? ""),
    onSuccess: () => {
      setConfirm(false)
      void client.invalidateQueries({ queryKey: ["student", "quiz-attempts", assessment.id] })
    },
  })
  useEffect(() => {
    if (!active) return
    setAnswers(active.answers)
    setReview(active.markedForReview)
    const tick = () => setRemaining(active.deadlineAt ? Math.max(0, Date.parse(active.deadlineAt) - Date.now()) : null)
    tick()
    const timer = window.setInterval(tick, 1000)
    return () => window.clearInterval(timer)
  }, [active])
  useEffect(() => {
    if (remaining !== 0 || !active || expirySubmitted.current) return
    expirySubmitted.current = true
    submit.mutate()
  }, [active, remaining, submit])
  const current = questions[index]
  const unanswered = questions.filter((question) => !answers[question.id]).length
  const timeLabel = remaining === null ? "No time limit" : `${Math.floor(remaining / 60000)}:${String(Math.floor((remaining % 60000) / 1000)).padStart(2, "0")}`
  return (
    <section className="submission-studio-page">
      <header className="submission-studio-hero glass-surface">
        <div>
          <button type="button" className="submission-back" onClick={onBack}>← Back to assessments</button>
          <p className="type-eyebrow">Online quiz · {assessment.totalMarks} marks</p>
          <h1>{assessment.title}</h1>
          <p>{assessment.description}</p>
        </div>
      </header>
      <Card>
        <CardHeader>
          <CardTitle>{submitted ? "Attempt receipt" : active ? "Quiz attempt" : "Quiz instructions"}</CardTitle>
          <CardDescription>{assessment.durationMinutes ?? "No"} minute window · {assessment.attemptLimit ?? 1} attempt{(assessment.attemptLimit ?? 1) === 1 ? "" : "s"}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {submitted ? (
            <div className="rounded-xl border border-success/40 bg-success/10 p-4">
              <p className="font-medium text-success">Quiz submitted successfully</p>
              <p className="mt-1 text-2xl font-semibold">{submitted.resultPublishedAt ? `${submitted.score}/${assessment.totalMarks}` : "Result pending"}</p>
              <p className="text-sm text-muted-foreground">Your submission receipt is saved in the shared demo record.</p>
              {!submitted.resultPublishedAt ? <p className="mt-2 text-sm">Faculty has not published the result yet.</p> : null}
            </div>
          ) : active && current ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-muted/20 p-4"><p className="font-medium">Question {index + 1} of {questions.length} · {questions.length - unanswered}/{questions.length} answered</p><p className="font-mono text-lg" aria-label="Time remaining">{timeLabel}</p></div>
              <div className="flex flex-wrap gap-2" aria-label="Question navigation">{questions.map((question, questionIndex) => <Button key={question.id} size="sm" variant={questionIndex === index ? "default" : "outline"} onClick={() => setIndex(questionIndex)} aria-label={`Question ${questionIndex + 1}`}>{questionIndex + 1}{answers[question.id] ? " ✓" : ""}</Button>)}</div>
              <fieldset className="space-y-3 rounded-xl border p-4"><legend className="px-1 font-medium">{index + 1}. {current.prompt} <span className="text-sm text-muted-foreground">({current.marks} marks)</span></legend>{current.options.map((option) => <label key={option} className="flex items-center gap-3 rounded-lg border p-3 has-[:checked]:border-primary"><input type="radio" name={current.id} value={option} checked={answers[current.id] === option} onChange={() => setAnswers((value) => ({ ...value, [current.id]: option }))} />{option}</label>)}</fieldset>
              <div className="flex flex-wrap items-center justify-between gap-2"><Button variant="outline" disabled={index === 0} onClick={() => setIndex((value) => value - 1)}>Previous</Button><Button variant="ghost" onClick={() => setReview((value) => value.includes(current.id) ? value.filter((id) => id !== current.id) : [...value, current.id])}>{review.includes(current.id) ? "Remove review mark" : "Mark for review"}</Button><Button variant="outline" disabled={index === questions.length - 1} onClick={() => setIndex((value) => value + 1)}>Next</Button></div>
              <div className="flex flex-wrap items-center gap-2 border-t pt-4"><Button variant="outline" disabled={save.isPending} onClick={() => save.mutate()}>{save.isPending ? "Saving…" : "Save progress"}</Button><Button disabled={submit.isPending} onClick={() => setConfirm(true)}>Submit quiz</Button><span className="text-sm text-muted-foreground">{unanswered} unanswered</span></div>
              {confirm ? <div role="alertdialog" aria-label="Confirm quiz submission" className="rounded-xl border border-primary/40 bg-primary/5 p-4"><p className="font-medium">Submit this quiz now?</p><p className="mt-1 text-sm text-muted-foreground">{unanswered ? `${unanswered} question${unanswered === 1 ? "" : "s"} remain unanswered.` : "Your answers will be final."}</p><div className="mt-3 flex gap-2"><Button disabled={submit.isPending} onClick={() => submit.mutate()}>Confirm submission</Button><Button variant="outline" onClick={() => setConfirm(false)}>Keep working</Button></div></div> : null}
              {save.isError || submit.isError ? <p role="alert" className="text-sm text-destructive">The attempt could not be saved. Retry while the demo connection is available.</p> : null}
            </>
          ) : (
            <><div className="space-y-2 text-sm leading-6"><p>{assessment.description || "Read each question carefully and submit before the time limit."}</p><p>{questions.length} questions · {assessment.totalMarks} marks · {assessment.durationMinutes ? `${assessment.durationMinutes} minutes` : "No time limit"} · {assessment.attemptLimit ?? 1} attempt{(assessment.attemptLimit ?? 1) === 1 ? "" : "s"}</p></div><Button disabled={start.isPending} onClick={() => start.mutate()}>{start.isPending ? "Starting…" : "Start quiz"}</Button>{start.isError ? <p role="alert" className="text-sm text-destructive">This quiz cannot be started. It may be unavailable, closed, or at its attempt limit.</p> : null}</>
          )}
        </CardContent>
      </Card>
    </section>
  )
}
