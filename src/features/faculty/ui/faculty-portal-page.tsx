/* eslint-disable @typescript-eslint/no-floating-promises, @typescript-eslint/no-misused-promises, @typescript-eslint/no-deprecated, @typescript-eslint/restrict-template-expressions, jsx-a11y/label-has-associated-control, react-hooks/set-state-in-effect */
import { useEffect, useMemo, useState, type ReactNode } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  BookOpenIcon,
  CalendarClockIcon,
  CheckCircle2Icon,
  ChevronRightIcon,
  ClipboardCheckIcon,
  FilePlus2Icon,
  FileTextIcon,
  GraduationCapIcon,
  MegaphoneIcon,
  SearchIcon,
  SendIcon,
  UsersRoundIcon,
} from "lucide-react"
import { Link, useLocation, useNavigate } from "react-router-dom"

import {
  addAnnouncement,
  addMaterial,
  createTeachingAssessment,
  facultyTeachingKeys,
  getAnnouncements,
  getAssessmentSubmissions,
  getFacultyQuizAttempts,
  getCourseSections,
  getFacultyDashboard,
  getGradebook,
  getMaterials,
  getRoster,
  getSchedulerAdvice,
  getTeachingAssessment,
  getTeachingAssessments,
  getTeachingCourse,
  getTeachingCourses,
  getTeachingSections,
  publishGrade,
  publishQuizResult,
  publishTeachingAssessment,
  saveGradeDraft,
  updateTeachingAssessment,
  type SchedulerResult,
  type TeachingSubmission,
} from "@/features/faculty/api/faculty-teaching-api"
import {
  canApplySchedulerDay,
  displayedRecommendations,
  schedulerDayState,
  schedulerIsStale,
  schedulerStatusMessage,
} from "@/features/faculty/model/scheduler-utils"
import { FacultyRiskPage } from "@/features/faculty/ui/faculty-risk-page"
import { Badge } from "@/shared/ui/badge"
import { Button } from "@/shared/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card"
import {
  DashboardHeader,
  DashboardWidget,
  MetricBand,
} from "@/shared/ui/dashboard"
import { Input } from "@/shared/ui/input"
import { PageEmpty, PageError, PageLoading } from "@/shared/ui/page-state"
import { Progress, ProgressLabel, ProgressValue } from "@/shared/ui/progress"
import {
  getDemoFile,
  revokeDemoObjectUrl,
} from "@/shared/storage/demo-file-storage"

const formatDate = (value: string) =>
  new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value))
const inputClass =
  "mt-1.5 h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25"
const areaClass =
  "mt-1.5 min-h-28 w-full rounded-lg border bg-background p-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25"
function Header({
  title,
  description,
  action,
}: {
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <DashboardHeader
      eyebrow="Spring 2027 · Teaching workspace"
      title={title}
      description={description}
      action={action}
    />
  )
}
function Problem({ retry }: { retry: () => void }) {
  return (
    <PageError
      error={{
        kind: "server",
        code: "TEACHING_DATA_UNAVAILABLE",
        message: "Teaching records could not be loaded right now.",
      }}
      onRetry={retry}
    />
  )
}
function invalidate(client: ReturnType<typeof useQueryClient>) {
  void client.invalidateQueries({ queryKey: facultyTeachingKeys.assessments })
  void client.invalidateQueries({ queryKey: facultyTeachingKeys.dashboard })
  void client.invalidateQueries({ queryKey: facultyTeachingKeys.courses })
}

function FacultyDashboard() {
  const dashboard = useQuery({
    queryKey: facultyTeachingKeys.dashboard,
    queryFn: getFacultyDashboard,
  })
  const assessments = useQuery({
    queryKey: facultyTeachingKeys.assessments,
    queryFn: getTeachingAssessments,
  })
  const navigate = useNavigate()
  if (dashboard.isLoading || assessments.isLoading)
    return <PageLoading label="Loading teaching overview" />
  if (
    dashboard.isError ||
    assessments.isError ||
    !dashboard.data ||
    !assessments.data
  )
    return (
      <Problem
        retry={() => {
          void dashboard.refetch()
          void assessments.refetch()
        }}
      />
    )
  const courses = dashboard.data.data.courses
  const sections = dashboard.data.data.sections
  const queue = dashboard.data.data.gradingQueue
  const work = assessments.data.data
  return (
    <section className="faculty-dashboard-page">
      <div className="faculty-dashboard-ambient" aria-hidden="true" />
      <Header
        title="Teaching overview, Dr. Hammad"
        description="A focused view of section activity, assessment work, and the decisions that need your academic judgment."
        action={
          <Button
            nativeButton={false}
            render={<Link to="/faculty/assessments/new" />}
          >
            <FilePlus2Icon data-icon="inline-start" aria-hidden="true" />
            Create assessment
          </Button>
        }
      />
      <MetricBand
        metrics={[
          {
            value: String(courses.length),
            label: "Assigned courses",
            detail: "Current teaching load",
            icon: BookOpenIcon,
          },
          {
            value: String(sections.length),
            label: "Active sections",
            detail: "Across this term",
            icon: UsersRoundIcon,
          },
          {
            value: String(queue.length),
            label: "Awaiting review",
            detail: "Submitted work",
            icon: ClipboardCheckIcon,
          },
          {
            value: String(
              work.filter((item) => item.status === "published").length,
            ),
            label: "Published work",
            detail: "Assessments and quiz records",
            icon: CalendarClockIcon,
          },
        ]}
      />
      <div className="grid items-start gap-5 xl:grid-cols-12">
        <DashboardWidget
          className="faculty-panel faculty-panel--priorities xl:col-span-7"
          title="Teaching priorities"
          description="Move the next piece of learning work forward."
          contentClassName="p-0"
        >
          {queue.length ? (
            <div className="divide-y">
              {queue.slice(0, 4).map((submission) => {
                const assessment = work.find(
                  (item) => item.id === submission.assessmentId,
                )
                return (
                  <Link
                    key={submission.id}
                    to={`/faculty/grading/${submission.assessmentId}/${submission.id}`}
                    className="group flex items-center justify-between gap-4 px-5 py-4 hover:bg-muted/45"
                  >
                    <span>
                      <b className="text-sm group-hover:text-primary">
                        {assessment?.title ?? "Assessment submission"}
                      </b>
                      <small className="mt-1 block text-muted-foreground">
                        Submitted {formatDate(submission.submittedAt)} · ready
                        for review
                      </small>
                    </span>
                    <ChevronRightIcon className="size-4 text-muted-foreground" />
                  </Link>
                )
              })}
            </div>
          ) : (
            <PageEmpty
              title="Your grading queue is clear"
              description="New student submissions will appear here."
            />
          )}
        </DashboardWidget>
        <DashboardWidget
          className="faculty-panel faculty-panel--today xl:col-span-5"
          title="Today’s teaching"
          description="Wednesday · Asia/Karachi"
          action={
            <Link
              className="text-sm font-medium text-primary"
              to="/faculty/courses"
            >
              Course workspace
            </Link>
          }
        >
          <div className="space-y-4">
            {sections.map((section, index) => {
              const course = courses.find(
                (item) => item.id === section.courseId,
              )
              return (
                <div
                  key={section.id}
                  className="grid grid-cols-[3.5rem_1fr] gap-3 border-l-2 border-primary pl-3"
                >
                  <p className="text-xs font-semibold text-muted-foreground">
                    {index ? "11:00" : "09:00"}
                  </p>
                  <div>
                    <p className="text-sm font-medium">
                      {course?.code} · {course?.title}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Section {section.code} ·{" "}
                      {index ? "Science Block 4" : "Computing Lab 2"}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </DashboardWidget>
        <DashboardWidget
          className="faculty-panel faculty-panel--courses xl:col-span-8"
          title="Assigned courses"
          description="Course ownership, sections, and current assessment coverage."
          action={
            <Link
              className="text-sm font-medium text-primary"
              to="/faculty/courses"
            >
              View all
            </Link>
          }
          contentClassName="p-0"
        >
          <div className="divide-y">
            {courses.map((course) => {
              const courseWork = work.filter(
                (item) => item.courseId === course.id,
              )
              return (
                <Link
                  key={course.id}
                  to={`/faculty/courses/${course.id}`}
                  className="group grid gap-3 px-5 py-4 hover:bg-muted/45 sm:grid-cols-[1fr_auto]"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{course.code}</Badge>
                      <h2 className="font-medium group-hover:text-primary">
                        {course.title}
                      </h2>
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">
                      {
                        sections.filter((item) => item.courseId === course.id)
                          .length
                      }{" "}
                      section ·{" "}
                      {
                        courseWork.filter((item) => item.status === "published")
                          .length
                      }{" "}
                      published records
                    </p>
                  </div>
                  <ChevronRightIcon className="size-4 self-center text-muted-foreground" />
                </Link>
              )
            })}
          </div>
        </DashboardWidget>
        <DashboardWidget
          className="faculty-panel faculty-panel--actions xl:col-span-4"
          title="Quick teaching actions"
          description="Common term work, kept within reach."
        >
          <div className="grid gap-2">
            <Button
              variant="outline"
              className="justify-start"
              nativeButton={false}
              render={<Link to="/faculty/assessments/new" />}
            >
              <FilePlus2Icon data-icon="inline-start" aria-hidden="true" />
              Draft an assessment
            </Button>
            <Button
              variant="outline"
              className="justify-start"
              nativeButton={false}
              render={<Link to="/faculty/gradebook" />}
            >
              <GraduationCapIcon data-icon="inline-start" aria-hidden="true" />
              Open gradebook
            </Button>
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => navigate("/faculty/courses")}
            >
              <MegaphoneIcon data-icon="inline-start" aria-hidden="true" />
              Post a course update
            </Button>
          </div>
        </DashboardWidget>
      </div>
    </section>
  )
}

function CoursesPage() {
  const courses = useQuery({
    queryKey: facultyTeachingKeys.courses,
    queryFn: getTeachingCourses,
  })
  if (courses.isLoading) return <PageLoading />
  if (courses.isError || !courses.data)
    return <Problem retry={() => void courses.refetch()} />
  return (
    <section className="faculty-courses-page">
      <Header
        title="Courses and sections"
        description="A calm command center for the sections, people, and teaching signals entrusted to you."
      />{" "}
      <div className="faculty-courses-intro glass-surface">
        <div>
          <p className="type-eyebrow">Spring 2027 · assigned teaching</p>
          <h2>Shape the learning room.</h2>
          <p>
            Open a course to publish resources, guide enrolled students, and
            keep every section in rhythm.
          </p>
        </div>
        <div className="faculty-courses-orbit" aria-hidden="true">
          <span />
          <span />
          <span />
          <BookOpenIcon />
        </div>
        <div className="faculty-course-metrics">
          <span>
            <b>{courses.data.data.length}</b>
            <small>Courses</small>
          </span>
          <span>
            <b>4</b>
            <small>Sections</small>
          </span>
          <span>
            <b>142</b>
            <small>Enrolled</small>
          </span>
        </div>
      </div>
      <div className="faculty-course-list">
        {courses.data.data.map((course) => (
          <Card key={course.id} className="faculty-course-card">
            <CardHeader>
              <div className="faculty-course-art" aria-hidden="true">
                <span>{course.code.slice(0, 2)}</span>
                <i />
              </div>
              <CardTitle>
                {course.code} · {course.title}
              </CardTitle>
              <CardDescription>
                {course.credits} credits · Current term
              </CardDescription>
              <CardAction>
                <Badge variant="secondary">Assigned</Badge>
              </CardAction>
            </CardHeader>
            <CardContent className="faculty-course-card-footer">
              <span>
                <UsersRoundIcon aria-hidden="true" /> Assigned teaching space
              </span>
              <Button
                size="sm"
                nativeButton={false}
                render={
                  <Link to={`/faculty/courses/${course.id}`}>
                    Open workspace{" "}
                    <ChevronRightIcon
                      data-icon="inline-end"
                      aria-hidden="true"
                    />
                  </Link>
                }
              >
                Open workspace
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  )
}

function CourseWorkspace({ courseId }: { courseId: string }) {
  const [tab, setTab] = useState<"sections" | "materials" | "announcements">(
    "sections",
  )
  const course = useQuery({
    queryKey: ["faculty", "course", courseId],
    queryFn: () => getTeachingCourse(courseId),
  })
  const sections = useQuery({
    queryKey: ["faculty", "sections", courseId],
    queryFn: () => getCourseSections(courseId),
  })
  const materials = useQuery({
    queryKey: ["faculty", "materials", courseId],
    queryFn: () => getMaterials(courseId),
  })
  const announcements = useQuery({
    queryKey: ["faculty", "announcements", courseId],
    queryFn: () => getAnnouncements(courseId),
  })
  const client = useQueryClient()
  const [materialTitle, setMaterialTitle] = useState("")
  const [announcementTitle, setAnnouncementTitle] = useState("")
  const [announcementBody, setAnnouncementBody] = useState("")
  const upload = useMutation({
    mutationFn: () =>
      addMaterial(courseId, { title: materialTitle, type: "Document" }),
    onSuccess: () => {
      setMaterialTitle("")
      void client.invalidateQueries({
        queryKey: ["faculty", "materials", courseId],
      })
    },
  })
  const announce = useMutation({
    mutationFn: () =>
      addAnnouncement(courseId, {
        title: announcementTitle,
        body: announcementBody,
      }),
    onSuccess: () => {
      setAnnouncementTitle("")
      setAnnouncementBody("")
      void client.invalidateQueries({
        queryKey: ["faculty", "announcements", courseId],
      })
    },
  })
  if (
    course.isLoading ||
    sections.isLoading ||
    materials.isLoading ||
    announcements.isLoading
  )
    return <PageLoading />
  if (
    course.isError ||
    sections.isError ||
    materials.isError ||
    announcements.isError ||
    !course.data ||
    !sections.data ||
    !materials.data ||
    !announcements.data
  )
    return (
      <Problem
        retry={() => {
          void course.refetch()
          void sections.refetch()
          void materials.refetch()
          void announcements.refetch()
        }}
      />
    )
  return (
    <section className="faculty-course-workspace-page">
      <div className="faculty-course-breadcrumb">
        <Link to="/faculty/courses">Faculty courses</Link>
        <ChevronRightIcon aria-hidden="true" />
        <span>{course.data.data.code}</span>
      </div>
      <header className="faculty-course-hero glass-surface">
        <div>
          <p className="type-eyebrow">
            Assigned course · {course.data.data.credits} credits
          </p>
          <h1>
            {course.data.data.code} <span>{course.data.data.title}</span>
          </h1>
          <p>
            Manage sections, publish a clear teaching signal, and keep your
            roster connected to the work.
          </p>
        </div>
        <div className="faculty-course-hero-art" aria-hidden="true">
          <div>
            <BookOpenIcon />
          </div>
          <span />
          <span />
        </div>
      </header>
      <Header
        title={`${course.data.data.code} · ${course.data.data.title}`}
        description="A private teaching workspace for your assigned course."
        action={
          <Button
            nativeButton={false}
            render={
              <Link to="/faculty/assessments/new">Create assessment</Link>
            }
          >
            Create assessment
          </Button>
        }
      />
      <div
        className="faculty-course-tabs"
        role="tablist"
        aria-label="Course management sections"
      >
        {(["sections", "materials", "announcements"] as const).map((item) => (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={tab === item}
            className={tab === item ? "is-active" : ""}
            onClick={() => setTab(item)}
          >
            {item.charAt(0).toUpperCase() + item.slice(1)}
          </button>
        ))}
      </div>
      {tab === "sections" ? (
        <div className="faculty-sections-layout">
          <div className="faculty-sections-main">
            <div className="faculty-section-heading">
              <div>
                <p className="type-eyebrow">People and access</p>
                <h2>Roster by section</h2>
              </div>
              <span>{sections.data.data.length} active sections</span>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {sections.data.data.map((section) => (
                <SectionCard
                  key={section.id}
                  sectionId={section.id}
                  code={section.code}
                  capacity={section.capacity}
                />
              ))}
            </div>
          </div>
          <aside className="faculty-context-panel glass-surface">
            <p className="type-eyebrow">Selected context</p>
            <h2>Teaching space</h2>
            <p>
              Select a roster entry or switch tabs to inspect the context
              without losing your place.
            </p>
            <div className="faculty-context-stat">
              <GraduationCapIcon aria-hidden="true" />
              <span>
                <b>Authorized records</b>
                <small>Only assigned sections are shown.</small>
              </span>
            </div>
            <div className="faculty-context-stat">
              <MegaphoneIcon aria-hidden="true" />
              <span>
                <b>Keep students aligned</b>
                <small>
                  Published updates appear in their course workspace.
                </small>
              </span>
            </div>
          </aside>
        </div>
      ) : null}
      {tab === "materials" ? (
        <div className="grid gap-5 lg:grid-cols-[1fr_0.7fr]">
          <Card>
            <CardHeader>
              <CardTitle>Published materials</CardTitle>
              <CardDescription>
                Resources currently visible in this course workspace.
              </CardDescription>
            </CardHeader>
            <CardContent className="divide-y">
              {materials.data.data.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <span>
                    <b className="text-sm">{item.title}</b>
                    <small className="mt-1 block text-muted-foreground">
                      {item.type} · {formatDate(item.publishedAt)}
                    </small>
                  </span>
                  <FileTextIcon className="size-4 text-muted-foreground" />
                </div>
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Upload material</CardTitle>
              <CardDescription>
                Metadata is stored in demo mode; files are not retained.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <label className="text-sm font-medium">
                Material title
                <Input
                  value={materialTitle}
                  onChange={(event) => setMaterialTitle(event.target.value)}
                  placeholder="Week 07 reading pack"
                />
              </label>
              <label className="mt-4 block rounded-lg border border-dashed p-4 text-sm">
                Choose a file
                <input
                  className="mt-2 block w-full text-xs"
                  type="file"
                  onChange={(event) => {
                    if (event.target.files?.[0])
                      setMaterialTitle(event.target.files[0].name)
                  }}
                />
              </label>
              <Button
                className="mt-4"
                disabled={!materialTitle.trim() || upload.isPending}
                onClick={() => upload.mutate()}
              >
                {upload.isPending ? "Uploading…" : "Publish material"}
              </Button>
              {upload.isError ? (
                <p role="alert" className="mt-3 text-sm text-destructive">
                  The material could not be published. Try again.
                </p>
              ) : null}
            </CardContent>
          </Card>
        </div>
      ) : null}
      {tab === "announcements" ? (
        <div className="grid gap-5 lg:grid-cols-[1fr_0.8fr]">
          <Card>
            <CardHeader>
              <CardTitle>Course announcements</CardTitle>
              <CardDescription>
                Clear, dated updates for enrolled students.
              </CardDescription>
            </CardHeader>
            <CardContent className="divide-y">
              {announcements.data.data.map((item) => (
                <article key={item.id} className="py-4">
                  <h2 className="font-medium">{item.title}</h2>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {item.body}
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Published {formatDate(item.publishedAt)}
                  </p>
                </article>
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Publish announcement</CardTitle>
            </CardHeader>
            <CardContent>
              <label className="text-sm font-medium">
                Title
                <Input
                  value={announcementTitle}
                  onChange={(event) => setAnnouncementTitle(event.target.value)}
                />
              </label>
              <label className="mt-4 block text-sm font-medium">
                Message
                <textarea
                  className={areaClass}
                  value={announcementBody}
                  onChange={(event) => setAnnouncementBody(event.target.value)}
                />
              </label>
              <Button
                className="mt-4"
                disabled={
                  !announcementTitle.trim() ||
                  !announcementBody.trim() ||
                  announce.isPending
                }
                onClick={() => announce.mutate()}
              >
                <SendIcon data-icon="inline-start" aria-hidden="true" />
                Publish update
              </Button>
              {announce.isError ? (
                <p role="alert" className="mt-3 text-sm text-destructive">
                  The announcement could not be published. Try again.
                </p>
              ) : null}
            </CardContent>
          </Card>
        </div>
      ) : null}
    </section>
  )
}
function SectionCard({
  sectionId,
  code,
  capacity,
}: {
  sectionId: string
  code: string
  capacity: number
}) {
  const roster = useQuery({
    queryKey: ["faculty", "roster", sectionId],
    queryFn: () => getRoster(sectionId),
  })
  return (
    <Card>
      <CardHeader>
        <CardTitle>Section {code}</CardTitle>
        <CardDescription>
          {roster.data?.data.length ?? "—"} enrolled students · capacity{" "}
          {capacity}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {roster.isLoading ? (
          <p className="text-sm text-muted-foreground">Loading roster…</p>
        ) : roster.isError ? (
          <p className="text-sm text-destructive">Roster unavailable.</p>
        ) : (
          <div className="divide-y">
            {roster.data?.data.map((entry) => (
              <div
                key={entry.userId}
                className="flex items-center justify-between py-2.5"
              >
                <span>
                  <b className="text-sm">{entry.user?.displayName}</b>
                  <small className="block text-muted-foreground">
                    Authorized academic profile · active
                  </small>
                </span>
                <Badge variant="outline">Student</Badge>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function AssessmentForm({ assessmentId }: { assessmentId?: string }) {
  const navigate = useNavigate()
  const client = useQueryClient()
  const courses = useQuery({
    queryKey: facultyTeachingKeys.courses,
    queryFn: getTeachingCourses,
  })
  const sections = useQuery({
    queryKey: ["faculty", "teaching-sections"],
    queryFn: getTeachingSections,
  })
  const existing = useQuery({
    queryKey: ["faculty", "assessment", assessmentId],
    queryFn: () => getTeachingAssessment(assessmentId ?? ""),
    enabled: Boolean(assessmentId),
  })
  const [form, setForm] = useState({
    courseId: "course-cs301",
    sectionId: "section-cs301-a",
    title: "",
    kind: "assignment" as "assignment" | "quiz",
    dueAt: "2027-03-27T12:00",
    totalMarks: 25,
    description: "",
    submissionRules: "",
    attachments: [] as string[],
    durationMinutes: 20,
    attemptLimit: 1,
    questions: [] as {
      id: string
      prompt: string
      type: "single-choice" | "true-false"
      options: string[]
      correctOption: string
      marks: number
    }[],
  })
  const [preview, setPreview] = useState(false)
  const [scheduler, setScheduler] = useState<SchedulerResult | null>(null)
  const [schedulerDate, setSchedulerDate] = useState<string | null>(null)
  const [schedulerOverride, setSchedulerOverride] = useState(false)
  useEffect(() => {
    if (existing.data) {
      const item = existing.data.data
      setForm({
        courseId: item.courseId,
        sectionId: item.sectionId,
        title: item.title,
        kind: item.kind,
        dueAt: item.dueAt.slice(0, 16),
        totalMarks: item.totalMarks,
        description: item.description,
        submissionRules: item.submissionRules,
        attachments: item.attachments,
        durationMinutes: item.durationMinutes ?? 20,
        attemptLimit: item.attemptLimit ?? 1,
        questions: item.questions ?? [],
      })
    }
  }, [existing.data])
  useEffect(() => {
    setScheduler(null)
    setSchedulerDate(null)
    setSchedulerOverride(false)
  }, [form.sectionId, form.kind])
  const create = useMutation({
    mutationFn: () =>
      createTeachingAssessment({
        ...form,
        dueAt: new Date(form.dueAt).toISOString(),
      }),
    onSuccess: (result) => {
      invalidate(client)
      navigate(`/faculty/assessments/${result.data.id}`)
    },
  })
  const update = useMutation({
    mutationFn: () =>
      updateTeachingAssessment(assessmentId ?? "", {
        ...form,
        dueAt: new Date(form.dueAt).toISOString(),
      }),
    onSuccess: () => {
      invalidate(client)
      void existing.refetch()
    },
  })
  const advice = useMutation({
    mutationFn: () =>
      getSchedulerAdvice({
        sectionIds: [form.sectionId],
        assessmentKind: form.kind,
        candidateDate: form.dueAt.slice(0, 10),
        windowStart: "2027-03-16",
        assessmentId: assessmentId ?? null,
      }),
    onSuccess: (result) => {
      setScheduler(result.data)
      setSchedulerDate(result.data.recommendations[0]?.date ?? null)
      setSchedulerOverride(false)
    },
  })
  if (courses.isLoading || sections.isLoading || existing.isLoading)
    return <PageLoading />
  if (
    courses.isError ||
    sections.isError ||
    existing.isError ||
    !courses.data ||
    !sections.data
  )
    return (
      <Problem
        retry={() => {
          void courses.refetch()
          void existing.refetch()
        }}
      />
    )
  const save = () => {
    if (
      !form.title.trim() ||
      !form.description.trim() ||
      form.totalMarks <= 0 ||
      !Number.isFinite(new Date(form.dueAt).getTime())
    )
      return
    if (
      form.kind === "quiz" &&
      (!form.questions.length ||
        form.durationMinutes <= 0 ||
        form.attemptLimit < 1 ||
        form.questions.some(
          (question) =>
            !question.prompt.trim() ||
            question.options.length < 2 ||
            !question.correctOption ||
            question.marks <= 0,
        ) ||
        form.questions.reduce(
          (total, question) => total + question.marks,
          0,
        ) !== form.totalMarks)
    )
      return
    return assessmentId ? update.mutate() : create.mutate()
  }
  const selectedSchedulerDay = scheduler?.days.find(
    (day) => day.date === schedulerDate,
  )
  const schedulerStale = scheduler ? schedulerIsStale(scheduler) : false
  const applySchedulerDate = () => {
    if (schedulerStale) return
    if (!scheduler || !selectedSchedulerDay || !canApplySchedulerDay(scheduler, selectedSchedulerDay)) return
    const day = selectedSchedulerDay
    if (
      day.overloaded &&
      scheduler?.override.allowed &&
      !schedulerOverride
    ) {
      setSchedulerOverride(true)
      return
    }
    setForm((current) => ({ ...current, dueAt: `${day.date}T12:00` }))
    setSchedulerOverride(false)
  }
  return (
    <section className="faculty-assessment-builder-page">
      <Header
        title={assessmentId ? "Manage assessment" : "Create assessment"}
        description="Prepare a complete teaching record, save a draft, then deliberately publish it to enrolled students."
        action={
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link to="/faculty/assessments">All assessments</Link>}
          >
            Back to list
          </Button>
        }
      />
      <div className="faculty-assessment-save-state" aria-live="polite">
        <span
          className={create.isPending || update.isPending ? "is-saving" : ""}
        >
          {create.isPending || update.isPending
            ? "Saving draft…"
            : assessmentId
              ? "Editing connected record"
              : "Draft workspace"}
        </span>
        <small>Changes stay private until published.</small>
      </div>
      <div className="faculty-assessment-layout">
        <Card className="faculty-assessment-form-card">
          <CardHeader>
            <CardTitle>Assessment details</CardTitle>
            <CardDescription>
              Fields marked by context are required before saving.
            </CardDescription>
          </CardHeader>
          <CardContent className="faculty-assessment-form-grid">
            <div className="faculty-form-section-heading sm:col-span-2">
              <span>01</span>
              <div>
                <p className="type-eyebrow">Identity</p>
                <h2>Set the academic context</h2>
                <p>
                  Choose the course and section that should receive this record.
                </p>
              </div>
            </div>
            <label className="text-sm font-medium">
              Course
              <select
                className={inputClass}
                value={form.courseId}
                onChange={(event) => {
                  const nextCourseId = event.target.value
                  const nextSection = sections.data.find(
                    (item) => item.courseId === nextCourseId,
                  )
                  setForm((current) => ({
                    ...current,
                    courseId: nextCourseId,
                    sectionId: nextSection?.id ?? current.sectionId,
                  }))
                }}
              >
                {[
                  ...new Map(
                    courses.data.data.map((course) => [course.id, course]),
                  ).values(),
                ].map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.code} · {course.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium">
              Section
              <select
                className={inputClass}
                value={form.sectionId}
                onChange={(event) =>
                  setForm({ ...form, sectionId: event.target.value })
                }
              >
                {sections.data
                  .filter((section) => section.courseId === form.courseId)
                  .map((section) => (
                    <option key={section.id} value={section.id}>
                      {section.code} · Section
                    </option>
                  ))}
              </select>
            </label>
            <label className="text-sm font-medium sm:col-span-2">
              Title
              <Input
                value={form.title}
                onChange={(event) =>
                  setForm({ ...form, title: event.target.value })
                }
                placeholder="e.g. Field observation brief"
              />
            </label>
            <div className="faculty-form-section-heading sm:col-span-2">
              <span>02</span>
              <div>
                <p className="type-eyebrow">Brief and policy</p>
                <h2>Make expectations unmistakable</h2>
                <p>
                  Students see the published instructions and submission rules
                  exactly as entered.
                </p>
              </div>
            </div>
            <label className="text-sm font-medium">
              Type
              <select
                className={inputClass}
                value={form.kind}
                onChange={(event) =>
                  setForm({
                    ...form,
                    kind: event.target.value as "assignment" | "quiz",
                  })
                }
              >
                <option value="assignment">Assignment</option>
                <option value="quiz">Quiz record</option>
              </select>
            </label>
            <label className="text-sm font-medium">
              Maximum marks
              <Input
                type="number"
                min="1"
                value={form.totalMarks}
                onChange={(event) =>
                  setForm({ ...form, totalMarks: Number(event.target.value) })
                }
              />
            </label>
            <label className="text-sm font-medium sm:col-span-2">
              Due date and time
              <Input
                type="datetime-local"
                value={form.dueAt}
                onChange={(event) =>
                  setForm({ ...form, dueAt: event.target.value })
                }
              />
            </label>
            {form.kind === "quiz" ? (
              <>
                <label className="text-sm font-medium">
                  Duration (minutes)
                  <Input
                    type="number"
                    min="1"
                    value={form.durationMinutes}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        durationMinutes: Number(event.target.value),
                      })
                    }
                  />
                </label>
                <label className="text-sm font-medium">
                  Attempt limit
                  <Input
                    type="number"
                    min="1"
                    value={form.attemptLimit}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        attemptLimit: Number(event.target.value),
                      })
                    }
                  />
                </label>
                <div className="rounded-xl border p-4 sm:col-span-2">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="type-eyebrow">Question editor</p>
                      <h2 className="font-medium">Build the quiz</h2>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        setForm((current) => ({
                          ...current,
                          questions: [
                            ...current.questions,
                            {
                              id: `question-${Date.now()}`,
                              prompt: "",
                              type: "single-choice",
                              options: ["", ""],
                              correctOption: "",
                              marks: 1,
                            },
                          ],
                        }))
                      }
                    >
                      Add question
                    </Button>
                  </div>
                  <div className="mt-4 space-y-4">
                    {form.questions.map((question, index) => (
                      <div
                        key={question.id}
                        className="space-y-3 rounded-lg bg-muted/30 p-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-medium">
                            Question {index + 1}
                          </span>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() =>
                              setForm((current) => ({
                                ...current,
                                questions: current.questions.filter(
                                  (item) => item.id !== question.id,
                                ),
                              }))
                            }
                          >
                            Remove
                          </Button>
                        </div>
                        <Input
                          aria-label={`Question ${index + 1} prompt`}
                          placeholder="Question prompt"
                          value={question.prompt}
                          onChange={(event) =>
                            setForm((current) => ({
                              ...current,
                              questions: current.questions.map((item) =>
                                item.id === question.id
                                  ? { ...item, prompt: event.target.value }
                                  : item,
                              ),
                            }))
                          }
                        />
                        <div className="grid gap-2 sm:grid-cols-2">
                          {question.options.map((option, optionIndex) => (
                            <Input
                              key={`${question.id}-${optionIndex}`}
                              aria-label={`Question ${index + 1} option ${optionIndex + 1}`}
                              placeholder={`Option ${optionIndex + 1}`}
                              value={option}
                              onChange={(event) =>
                                setForm((current) => ({
                                  ...current,
                                  questions: current.questions.map((item) =>
                                    item.id === question.id
                                      ? {
                                          ...item,
                                          options: item.options.map(
                                            (value, currentIndex) =>
                                              currentIndex === optionIndex
                                                ? event.target.value
                                                : value,
                                          ),
                                        }
                                      : item,
                                  ),
                                }))
                              }
                            />
                          ))}
                        </div>
                        <div className="grid gap-2 sm:grid-cols-2">
                          <select
                            className={inputClass}
                            aria-label={`Question ${index + 1} correct answer`}
                            value={question.correctOption}
                            onChange={(event) =>
                              setForm((current) => ({
                                ...current,
                                questions: current.questions.map((item) =>
                                  item.id === question.id
                                    ? {
                                        ...item,
                                        correctOption: event.target.value,
                                      }
                                    : item,
                                ),
                              }))
                            }
                          >
                            <option value="">Choose correct answer</option>
                            {question.options.filter(Boolean).map((option) => (
                              <option key={option} value={option}>
                                {option}
                              </option>
                            ))}
                          </select>
                          <Input
                            aria-label={`Question ${index + 1} marks`}
                            type="number"
                            min="1"
                            value={question.marks}
                            onChange={(event) =>
                              setForm((current) => ({
                                ...current,
                                questions: current.questions.map((item) =>
                                  item.id === question.id
                                    ? {
                                        ...item,
                                        marks: Number(event.target.value),
                                      }
                                    : item,
                                ),
                              }))
                            }
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                  {form.questions.length > 0 &&
                  form.questions.reduce(
                    (total, question) => total + question.marks,
                    0,
                  ) !== form.totalMarks ? (
                    <p role="alert" className="mt-3 text-sm text-destructive">
                      Question marks must total {form.totalMarks}.
                    </p>
                  ) : null}
                </div>
              </>
            ) : null}
            <label className="text-sm font-medium sm:col-span-2">
              Instructions
              <textarea
                className={areaClass}
                value={form.description}
                onChange={(event) =>
                  setForm({ ...form, description: event.target.value })
                }
              />
            </label>
            <label className="text-sm font-medium sm:col-span-2">
              Submission rules
              <textarea
                className={areaClass}
                value={form.submissionRules}
                onChange={(event) =>
                  setForm({ ...form, submissionRules: event.target.value })
                }
                placeholder="Accepted formats, late policy, or quiz-record context"
              />
            </label>
            <label className="text-sm font-medium sm:col-span-2">
              Attachments
              <input
                className="mt-2 block w-full text-sm"
                type="file"
                onChange={(event) => {
                  const chosen = event.target.files?.[0]
                  if (chosen)
                    setForm({
                      ...form,
                      attachments: [...form.attachments, chosen.name],
                    })
                }}
              />
              {form.attachments.length ? (
                <p className="mt-2 text-xs text-muted-foreground">
                  {form.attachments.join(", ")}
                </p>
              ) : null}
            </label>
            <div className="flex flex-wrap gap-3 sm:col-span-2">
              <Button
                disabled={
                  !form.title.trim() ||
                  !form.description.trim() ||
                  create.isPending ||
                  update.isPending
                }
                onClick={save}
              >
                {create.isPending || update.isPending
                  ? "Saving…"
                  : "Save draft"}
              </Button>
              <Button variant="outline" onClick={() => setPreview(!preview)}>
                {preview ? "Hide preview" : "Preview"}
              </Button>
            </div>
            {create.isError || update.isError ? (
              <p
                role="alert"
                className="text-sm text-destructive sm:col-span-2"
              >
                The draft could not be saved. Check the required fields and try
                again.
              </p>
            ) : null}
          </CardContent>
        </Card>
        <div className="faculty-assessment-rail">
          <Card className="faculty-scheduler-card faculty-scheduler-studio">
            <CardHeader>
              <div className="faculty-scheduler-heading">
                <div>
                  <p className="type-eyebrow">Workload intelligence</p>
                  <CardTitle>Smart Assessment Scheduler</CardTitle>
                </div>
                <span className="faculty-scheduler-orbit" aria-hidden="true">
                  <span />
                </span>
              </div>
              <CardDescription>
                Reserved integration point. This demo only displays an
                API-supplied advisory; it does not schedule work automatically.
              </CardDescription>
            </CardHeader>
            <CardContent className="faculty-scheduler-content">
              <Button
                variant="outline"
                onClick={() => advice.mutate()}
                disabled={advice.isPending}
              >
                {advice.isPending ? "Checking…" : "Check timing advisory"}
              </Button>
              {advice.isError ? (
                <div className="mt-3 space-y-2 text-sm text-destructive">
                  <p role="alert">The advisory service is unavailable. You may still choose a date manually.</p>
                  <Button type="button" size="sm" variant="outline" onClick={() => advice.mutate()}>Retry advisory</Button>
                </div>
              ) : null}
              {scheduler ? (
                <div className="faculty-scheduler-results">
                  <div className="faculty-scheduler-meta">
                    <p>
                      {scheduler.timezone} · {scheduler.status} · threshold{" "}
                      {scheduler.threshold} {scheduler.thresholdUnit}
                    </p>
                    <Badge variant="outline">14 days</Badge>
                  </div>
                  <div
                    className="faculty-scheduler-heatmap"
                    aria-label="Fourteen day workload heatmap"
                  >
                    {scheduler.days.map((day) => (
                      <button
                        type="button"
                        key={day.date}
                        disabled={!canApplySchedulerDay(scheduler, day)}
                        aria-label={`${day.dayOfWeek ?? day.date}, ${day.date}, ${day.overloaded ? "overloaded" : day.eligible ? "available" : "unavailable"}`}
                        onClick={() => setSchedulerDate(day.date)}
                        className={`faculty-scheduler-day ${schedulerDate === day.date ? "is-selected" : schedulerDayState(day) === "available" ? "is-eligible" : `is-${schedulerDayState(day)}`}`}
                      >
                        <span className="font-semibold">
                          {day.dayOfWeek ?? day.date.slice(5)}
                        </span>
                        <span>{day.loadScore ?? "—"} pts</span>
                        <span>
                          {day.overloaded
                            ? "Overloaded"
                            : day.eligible
                              ? "Available"
                              : "Unavailable"}
                        </span>
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs text-muted-foreground" aria-label="Scheduler legend">
                    <span>Available</span><span>Overloaded</span><span>Unavailable</span>
                  </div>
                  {scheduler.status !== "ready" ? (
                    <p role="status" className="text-sm text-muted-foreground">
                      {schedulerStatusMessage(scheduler, false)} Choose a date manually.
                    </p>
                  ) : null}
                  <div className="faculty-scheduler-recommendations">
                    <div>
                      <p className="type-eyebrow">Ranked recommendations</p>
                      <p className="font-semibold">Choose a supported date</p>
                    </div>
                    {displayedRecommendations(scheduler).length ? (
                      displayedRecommendations(scheduler).map((item) => (
                        <button
                          type="button"
                          key={item.date}
                          className={`faculty-scheduler-recommendation ${schedulerDate === item.date ? "is-selected" : ""}`}
                          onClick={() => setSchedulerDate(item.date)}
                        >
                          <span className="faculty-scheduler-rank">
                            0{item.rank}
                          </span>
                          <span>
                            <span className="font-medium">
                              {item.label} · {item.date}
                            </span>
                            <span className="block text-xs text-muted-foreground">
                              {item.reason}
                            </span>
                          </span>
                        </button>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        No recommendation was supplied; manual selection remains
                        available.
                      </p>
                    )}
                  </div>
                  {selectedSchedulerDay ? (
                    <div className="space-y-2 rounded-xl border p-3">
                      <p className="text-sm font-medium">Selected date: {new Intl.DateTimeFormat("en", { dateStyle: "full", timeZone: scheduler.timezone }).format(new Date(`${selectedSchedulerDay.date}T12:00:00Z`))}</p>
                      <p className="text-xs text-muted-foreground">{selectedSchedulerDay.reasons.join(" · ")}</p>
                      {selectedSchedulerDay.overloaded ? <p role="alert" className="text-sm text-destructive">This supplied date is overloaded. Applying it requires a manual override.</p> : null}
                      <Button type="button" size="sm" onClick={applySchedulerDate} disabled={schedulerStale || (!selectedSchedulerDay.eligible && !selectedSchedulerDay.overloaded) || (selectedSchedulerDay.overloaded && !scheduler.override.allowed)}>{schedulerOverride ? "Confirm overloaded date" : "Apply date to assessment"}</Button>
                      {schedulerStale ? <p role="alert" className="text-sm text-destructive">This advisory is stale. Request fresh recommendations before applying a date.</p> : null}
                    </div>
                  ) : null}
                  <p className="faculty-scheduler-note">
                    Select a supplied date, then apply it to the due date field. Other unsaved assessment values remain unchanged; saving and publishing are separate actions.
                  </p>
                </div>
              ) : null}
            </CardContent>
          </Card>
          {preview ? (
            <Card className="faculty-assessment-preview-card">
              <CardHeader>
                <CardTitle>Student preview</CardTitle>
                <CardDescription>
                  {form.kind === "quiz" ? "Quiz record" : "Assignment"} ·{" "}
                  {form.totalMarks} marks
                </CardDescription>
              </CardHeader>
              <CardContent>
                <h2 className="font-medium">
                  {form.title || "Untitled assessment"}
                </h2>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  {form.description || "Instructions will appear here."}
                </p>
                <p className="mt-4 text-xs text-muted-foreground">
                  Due {form.dueAt || "—"}
                </p>
              </CardContent>
            </Card>
          ) : null}
        </div>
      </div>
    </section>
  )
}

function AssessmentsPage({ quizzes = false }: { quizzes?: boolean }) {
  const assessments = useQuery({
    queryKey: facultyTeachingKeys.assessments,
    queryFn: getTeachingAssessments,
  })
  const [filter, setFilter] = useState("all")
  const [query, setQuery] = useState("")
  if (assessments.isLoading) return <PageLoading />
  if (assessments.isError || !assessments.data)
    return <Problem retry={() => void assessments.refetch()} />
  const work = assessments.data.data.filter(
    (item) =>
      item.kind === (quizzes ? "quiz" : "assignment") &&
      (filter === "all" || item.status === filter) &&
      `${item.title} ${item.description}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  )
  return (
    <section className="faculty-assessments-page">
      <Header
        title={quizzes ? "Quiz records" : "Assessment management"}
        description={
          quizzes
            ? "Schedule and publish quiz records without an online examination engine."
            : "Draft, publish, edit, cancel, and review assessment work."
        }
        action={
          <Button
            nativeButton={false}
            render={
              <Link to="/faculty/assessments/new">Create assessment</Link>
            }
          >
            Create assessment
          </Button>
        }
      />
      <div className="faculty-assessment-filter glass-surface flex flex-wrap gap-3 p-3">
        <div className="relative min-w-56 flex-1">
          <SearchIcon
            className="absolute top-3 left-3 size-4 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            className="pl-9"
            aria-label="Search assessments"
            placeholder="Search assessments"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <select
          className="h-10 rounded-lg border bg-background px-3 text-sm"
          aria-label="Filter assessment status"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        >
          <option value="all">All statuses</option>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>
      <div className="faculty-assessment-list divide-y border-y">
        {work.map((item) => (
          <Link
            key={item.id}
            to={`/faculty/assessments/${item.id}`}
            className="grid gap-3 py-4 hover:bg-muted/40 sm:grid-cols-[1fr_auto] sm:px-3"
          >
            <span>
              <div className="flex gap-2">
                <Badge variant="outline">{item.kind}</Badge>
                <h2 className="font-medium">{item.title}</h2>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                Due {formatDate(item.dueAt)} · {item.totalMarks} marks
              </p>
            </span>
            <Badge
              variant={item.status === "published" ? "secondary" : "outline"}
            >
              {item.status}
            </Badge>
          </Link>
        ))}
      </div>
      {!work.length ? (
        <PageEmpty
          title="No assessments in this view"
          description="Create a new teaching record or choose a different filter."
        />
      ) : null}
    </section>
  )
}

function AssessmentDetail({ assessmentId }: { assessmentId: string }) {
  const assessment = useQuery({
    queryKey: ["faculty", "assessment", assessmentId],
    queryFn: () => getTeachingAssessment(assessmentId),
  })
  const submissions = useQuery({
    queryKey: ["faculty", "submissions", assessmentId],
    queryFn: () => getAssessmentSubmissions(assessmentId),
  })
  const quizAttempts = useQuery({
    queryKey: ["faculty", "quiz-attempts", assessmentId],
    queryFn: () => getFacultyQuizAttempts(assessmentId),
    enabled: assessment.data?.data.kind === "quiz",
  })
  const client = useQueryClient()
  const publish = useMutation({
    mutationFn: () => publishTeachingAssessment(assessmentId),
    onSuccess: () => {
      invalidate(client)
      void assessment.refetch()
    },
  })
  const cancel = useMutation({
    mutationFn: () =>
      updateTeachingAssessment(assessmentId, { status: "cancelled" }),
    onSuccess: () => {
      invalidate(client)
      void assessment.refetch()
    },
  })
  const publishResult = useMutation({
    mutationFn: (attemptId: string) => publishQuizResult(assessmentId, attemptId),
    onSuccess: () => {
      void quizAttempts.refetch()
      invalidate(client)
    },
  })
  if (assessment.isLoading || submissions.isLoading) return <PageLoading />
  if (
    assessment.isError ||
    submissions.isError ||
    !assessment.data ||
    !submissions.data
  )
    return (
      <Problem
        retry={() => {
          void assessment.refetch()
          void submissions.refetch()
        }}
      />
    )
  const item = assessment.data.data
  return (
    <section className="faculty-grading-page faculty-grading-detail">
      <Header
        title={item.title}
        description={`${item.kind === "quiz" ? "Quiz record" : "Assessment"} · ${item.totalMarks} marks · due ${formatDate(item.dueAt)}`}
        action={
          <div className="flex gap-2">
            <Button
              variant="outline"
              nativeButton={false}
              render={
                <Link to={`/faculty/assessments/${item.id}/edit`}>
                  Edit draft
                </Link>
              }
            >
              Edit
            </Button>
            {item.status === "draft" ? (
              <Button
                disabled={publish.isPending}
                onClick={() => publish.mutate()}
              >
                {publish.isPending ? "Publishing…" : "Publish"}
              </Button>
            ) : null}
          </div>
        }
      />
      <div className="faculty-grading-summary-grid">
        <Card className="faculty-grading-status-card">
          <CardHeader>
            <CardTitle>Publication status</CardTitle>
            <CardDescription>
              Students only see published records.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Badge
              variant={item.status === "published" ? "secondary" : "outline"}
            >
              {item.status}
            </Badge>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">
              {item.description}
            </p>
            <p className="mt-4 text-xs text-muted-foreground">
              Rules: {item.submissionRules || "No additional rules supplied."}
            </p>
            {item.attachments.length ? (
              <p className="mt-2 text-xs text-muted-foreground">
                Attachments: {item.attachments.join(", ")}
              </p>
            ) : null}
            {item.status !== "cancelled" ? (
              <Button
                className="mt-5"
                variant="ghost"
                onClick={() => {
                  if (
                    window.confirm(
                      "Cancel this assessment? It will no longer be available to students.",
                    )
                  )
                    cancel.mutate()
                }}
              >
                Cancel assessment
              </Button>
            ) : null}
          </CardContent>
        </Card>
        <Card className="faculty-grading-roster-card">
          <CardHeader>
            <CardTitle>Submission roster</CardTitle>
            <CardDescription>
              {submissions.data.data.length} received · review progress is
              shared with the gradebook.
            </CardDescription>
            <CardAction>
              <Button
                size="sm"
                nativeButton={false}
                render={
                  <Link to={`/faculty/assessments/${item.id}/submissions`}>
                    Open roster
                  </Link>
                }
              >
                Open roster
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            {submissions.data.data.length ? (
              <Progress
                value={Math.min(
                  100,
                  (submissions.data.data.filter((row) => row.grade !== null)
                    .length /
                    submissions.data.data.length) *
                    100,
                )}
              >
                <ProgressLabel>Grading progress</ProgressLabel>
                <ProgressValue />
              </Progress>
            ) : (
              <p className="text-sm text-muted-foreground">
                No student submissions have been received yet.
              </p>
            )}
          </CardContent>
        </Card>
        {item.kind === "quiz" ? (
          <Card className="faculty-grading-roster-card">
            <CardHeader>
              <CardTitle>Quiz attempts</CardTitle>
              <CardDescription>Objective scores are calculated by the shared demo service. Publish when ready.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {quizAttempts.data?.data.length ? quizAttempts.data.data.map((attempt) => (
                <div key={attempt.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3">
                  <div><p className="font-medium">{attempt.studentId}</p><p className="text-sm text-muted-foreground">{attempt.status === "submitted" ? `${attempt.score ?? 0}/${item.totalMarks}` : "In progress"}</p></div>
                  {attempt.status === "submitted" && !attempt.resultPublishedAt ? <Button size="sm" disabled={publishResult.isPending} onClick={() => publishResult.mutate(attempt.id)}>Publish result</Button> : <Badge variant="secondary">{attempt.resultPublishedAt ? "Published" : "In progress"}</Badge>}
                </div>
              )) : <p className="text-sm text-muted-foreground">No quiz attempts have been submitted.</p>}
            </CardContent>
          </Card>
        ) : null}
      </div>
    </section>
  )
}

function SubmissionRoster({ assessmentId }: { assessmentId: string }) {
  const submissions = useQuery({
    queryKey: ["faculty", "submissions", assessmentId],
    queryFn: () => getAssessmentSubmissions(assessmentId),
  })
  const assessment = useQuery({
    queryKey: ["faculty", "assessment", assessmentId],
    queryFn: () => getTeachingAssessment(assessmentId),
  })
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState("all")
  if (submissions.isLoading || assessment.isLoading) return <PageLoading />
  if (
    submissions.isError ||
    assessment.isError ||
    !submissions.data ||
    !assessment.data
  )
    return (
      <Problem
        retry={() => {
          void submissions.refetch()
          void assessment.refetch()
        }}
      />
    )
  const rows = submissions.data.data.filter(
    (row) =>
      (filter === "all" ||
        (filter === "graded" ? row.grade !== null : row.grade === null)) &&
      row.studentId.toLowerCase().includes(query.toLowerCase()),
  )
  return (
    <section className="faculty-grading-page faculty-submission-roster">
      <Header
        title="Submission roster"
        description={`${assessment.data.data.title} · Review actual student work from the shared academic record.`}
        action={
          <Button
            variant="outline"
            nativeButton={false}
            render={
              <Link to={`/faculty/assessments/${assessmentId}`}>
                Assessment details
              </Link>
            }
          >
            Back
          </Button>
        }
      />
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search student ID"
          aria-label="Search submissions"
        />
        <select
          className="h-11 rounded-lg border bg-background px-3 text-sm"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          aria-label="Filter grading progress"
        >
          <option value="all">All submissions</option>
          <option value="pending">Pending grading</option>
          <option value="graded">Graded</option>
        </select>
      </div>
      <Card className="faculty-grading-table-card">
        <CardContent className="p-0">
          <div className="divide-y">
            {rows.map((row) => (
              <Link
                key={row.id}
                to={`/faculty/grading/${assessmentId}/${row.id}`}
                className="grid gap-2 px-5 py-4 hover:bg-muted/40 sm:grid-cols-[1fr_auto_auto]"
              >
                <span>
                  <b className="text-sm">
                    {row.studentId === "user-student-001"
                      ? "Amina Rahman"
                      : "Omar Siddiqui"}
                  </b>
                  <small className="mt-1 block text-muted-foreground">
                    Submitted {formatDate(row.submittedAt)}
                  </small>
                </span>
                <Badge variant={row.grade === null ? "outline" : "secondary"}>
                  {row.grade === null
                    ? "Awaiting grade"
                    : `${row.grade} marked`}
                </Badge>
                <ChevronRightIcon className="size-4 self-center text-muted-foreground" />
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>
      {!rows.length ? (
        <PageEmpty
          title="No matching submissions"
          description="Try a different search or grading filter."
        />
      ) : null}
    </section>
  )
}

function SubmissionFilePreview({
  file,
}: {
  file: NonNullable<TeachingSubmission["attachments"]>[number]
}) {
  const [url, setUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    let active = true
    let objectUrl: string | null = null
    void getDemoFile(file.id)
      .then((stored) => {
        if (active && stored) {
          objectUrl = URL.createObjectURL(stored.content)
          setUrl(objectUrl)
        } else if (active) setError("The local demo file is unavailable.")
      })
      .catch(() => {
        if (active) setError("The local demo file could not be opened.")
      })
    return () => {
      active = false
      if (objectUrl) revokeDemoObjectUrl(objectUrl)
    }
  }, [file.id])
  if (error)
    return (
      <p role="alert" className="text-sm text-destructive">
        {error}
      </p>
    )
  return (
    <div className="space-y-3 rounded-xl border p-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm">
          <b>{file.name}</b>
          <span className="ml-2 text-muted-foreground">
            {Math.ceil(file.size / 1024)} KB · {file.type}
          </span>
        </span>
        {url ? (
          <a
            className="text-sm font-medium text-primary underline"
            href={url}
            download={file.name}
          >
            Download file
          </a>
        ) : (
          <span className="text-sm text-muted-foreground">Opening…</span>
        )}
      </div>
      {url && file.type.startsWith("image/") ? (
        <img
          src={url}
          alt={`Submitted file ${file.name}`}
          className="max-h-80 rounded-lg object-contain"
        />
      ) : null}
      {url && file.type === "application/pdf" ? (
        <iframe
          title={`Preview of ${file.name}`}
          src={url}
          className="h-96 w-full rounded-lg border"
        />
      ) : null}
    </div>
  )
}

function GradingWorkspace({
  assessmentId,
  submissionId,
}: {
  assessmentId: string
  submissionId: string
}) {
  const client = useQueryClient()
  const assessment = useQuery({
    queryKey: ["faculty", "assessment", assessmentId],
    queryFn: () => getTeachingAssessment(assessmentId),
  })
  const submissions = useQuery({
    queryKey: ["faculty", "submissions", assessmentId],
    queryFn: () => getAssessmentSubmissions(assessmentId),
  })
  const [score, setScore] = useState("")
  const [feedback, setFeedback] = useState("")
  const [confirm, setConfirm] = useState(false)
  const current = submissions.data?.data.find(
    (item) => item.id === submissionId,
  )
  useEffect(() => {
    if (current) {
      setScore(current.grade?.toString() ?? "")
      setFeedback(current.feedback ?? "")
    }
  }, [current])
  const dirty = Boolean(
    current &&
    (score !== (current.grade?.toString() ?? "") ||
      feedback !== (current.feedback ?? "")),
  )
  useEffect(() => {
    const guard = (event: BeforeUnloadEvent) => {
      if (dirty) {
        event.preventDefault()
        event.returnValue = ""
      }
    }
    window.addEventListener("beforeunload", guard)
    return () => window.removeEventListener("beforeunload", guard)
  }, [dirty])
  const save = useMutation({
    mutationFn: () => saveGradeDraft(submissionId, Number(score), feedback),
    onSuccess: () => {
      void client.invalidateQueries({
        queryKey: ["faculty", "submissions", assessmentId],
      })
      void client.invalidateQueries({
        queryKey: facultyTeachingKeys.gradebook(
          assessment.data?.data.courseId ?? "",
        ),
      })
    },
  })
  const publish = useMutation({
    mutationFn: () => publishGrade(submissionId),
    onSuccess: () => {
      void client.invalidateQueries({
        queryKey: ["faculty", "submissions", assessmentId],
      })
      void client.invalidateQueries({
        queryKey: facultyTeachingKeys.gradebook(
          assessment.data?.data.courseId ?? "",
        ),
      })
    },
  })
  if (assessment.isLoading || submissions.isLoading) return <PageLoading />
  if (
    assessment.isError ||
    submissions.isError ||
    !assessment.data ||
    !submissions.data ||
    !current
  )
    return (
      <Problem
        retry={() => {
          void assessment.refetch()
          void submissions.refetch()
        }}
      />
    )
  const item = assessment.data.data
  const at = submissions.data.data.findIndex((row) => row.id === submissionId)
  const previous = submissions.data.data[at - 1]
  const next = submissions.data.data[at + 1]
  const validScore =
    score !== "" && Number(score) >= 0 && Number(score) <= item.totalMarks
  return (
    <section className="faculty-grading-page faculty-grading-workspace">
      <Header
        title="Grading workspace"
        description={`${item.title} · ${at + 1} of ${submissions.data.data.length} submissions · Changes are kept as a private draft until you publish.`}
        action={
          <Button
            variant="outline"
            nativeButton={false}
            render={
              <Link to={`/faculty/assessments/${assessmentId}/submissions`}>
                Submission roster
              </Link>
            }
          >
            Back to roster
          </Button>
        }
      />
      <div className="faculty-grading-workspace-grid">
        <Card className="faculty-submission-preview-card">
          <CardHeader>
            <CardTitle>Submission preview</CardTitle>
            <CardDescription>
              Amina Rahman · submitted {formatDate(current.submittedAt)}
            </CardDescription>
            <CardAction>
              <Badge variant={current.publishedAt ? "secondary" : "outline"}>
                {current.publishedAt ? "Published" : "Private draft"}
              </Badge>
            </CardAction>
          </CardHeader>
          <CardContent className="flex h-full flex-col">
            <div className="flex min-h-64 flex-1 flex-col justify-center rounded-lg border bg-muted/30 p-6">
              <FileTextIcon
                className="size-8 text-primary"
                aria-hidden="true"
              />
              <p className="mt-4 text-sm leading-7 whitespace-pre-wrap">
                {current.text}
              </p>
              {current.attachments?.length ? (
                <div className="mt-5 space-y-3">
                  <p className="text-sm font-medium">Submitted files</p>
                  {current.attachments.map((file) => (
                    <SubmissionFilePreview key={file.id} file={file} />
                  ))}
                </div>
              ) : null}
            </div>
            <div className="mt-4 flex flex-wrap justify-end gap-2">
              {previous ? (
                <Button
                  variant="outline"
                  nativeButton={false}
                  render={
                    <Link
                      to={`/faculty/grading/${assessmentId}/${previous.id}`}
                    />
                  }
                >
                  Previous student
                </Button>
              ) : null}
              {next ? (
                <Button
                  variant="outline"
                  nativeButton={false}
                  render={
                    <Link to={`/faculty/grading/${assessmentId}/${next.id}`} />
                  }
                >
                  Next student
                </Button>
              ) : null}
            </div>
          </CardContent>
        </Card>
        <Card className="faculty-grading-editor-card">
          <CardHeader>
            <CardTitle>Assessment feedback</CardTitle>
            <CardDescription>
              Use the course rubric where it is approved; this demo provides a
              concise scoring record.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <label className="block text-sm font-medium">
              Marks out of {item.totalMarks}
              <Input
                type="number"
                min="0"
                max={item.totalMarks}
                value={score}
                onChange={(event) => setScore(event.target.value)}
              />
            </label>
            <div className="rounded-lg border bg-muted/30 p-4 text-sm">
              <p className="font-medium">Rubric note</p>
              <p className="mt-1 text-muted-foreground">
                Evidence, clarity, and method are reviewed against the published
                assignment instructions.
              </p>
            </div>
            <label className="block text-sm font-medium">
              Written feedback
              <textarea
                className={areaClass}
                value={feedback}
                onChange={(event) => setFeedback(event.target.value)}
                placeholder="Specific, actionable feedback for the student"
              />
            </label>
            {dirty ? (
              <p className="text-sm text-warning">
                Unsaved changes — save a draft before leaving this page.
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">
                Draft is saved locally in the shared demo record.
              </p>
            )}
            <Button
              className="w-full"
              disabled={!validScore || save.isPending}
              onClick={() => save.mutate()}
            >
              {save.isPending ? "Saving…" : "Save grading draft"}
            </Button>
            <label className="flex items-start gap-3 rounded-lg border p-3 text-sm">
              <input
                className="mt-1 size-4"
                type="checkbox"
                checked={confirm}
                onChange={(event) => setConfirm(event.target.checked)}
              />
              <span>
                I confirm this score and feedback are ready for the student.
              </span>
            </label>
            <Button
              className="w-full"
              disabled={!confirm || !validScore || dirty || publish.isPending}
              onClick={() => {
                if (
                  window.confirm(
                    "Publish these marks and feedback to the student?",
                  )
                )
                  publish.mutate()
              }}
            >
              <CheckCircle2Icon data-icon="inline-start" aria-hidden="true" />
              {publish.isPending ? "Publishing…" : "Publish feedback"}
            </Button>
            {save.isError || publish.isError ? (
              <p role="alert" className="text-sm text-destructive">
                The grading update could not be saved. Your form values remain
                here.
              </p>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </section>
  )
}

function GradebookPage() {
  const courses = useQuery({
    queryKey: facultyTeachingKeys.courses,
    queryFn: getTeachingCourses,
  })
  const [courseId, setCourseId] = useState("course-cs301")
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState("all")
  const grades = useQuery({
    queryKey: facultyTeachingKeys.gradebook(courseId),
    queryFn: () => getGradebook(courseId),
  })
  const assessments = useQuery({
    queryKey: facultyTeachingKeys.assessments,
    queryFn: getTeachingAssessments,
  })
  const summary = useMemo(
    () =>
      (grades.data?.data ?? []).filter((row) => {
        const student =
          row.studentId === "user-student-001"
            ? "amina rahman"
            : "omar siddiqui"
        return (
          (status === "all" ||
            (status === "graded" ? row.grade !== null : row.grade === null)) &&
          student.includes(query.toLowerCase())
        )
      }),
    [grades.data, query, status],
  )
  if (courses.isLoading || grades.isLoading || assessments.isLoading)
    return <PageLoading />
  if (
    courses.isError ||
    grades.isError ||
    assessments.isError ||
    !courses.data ||
    !grades.data ||
    !assessments.data
  )
    return (
      <Problem
        retry={() => {
          void courses.refetch()
          void grades.refetch()
          void assessments.refetch()
        }}
      />
    )
  return (
    <section className="faculty-grading-page faculty-gradebook-page">
      <Header
        title="Course gradebook"
        description="Published feedback and grading drafts from the same shared student submissions."
        action={
          <select
            className="h-10 rounded-lg border bg-background px-3 text-sm"
            value={courseId}
            onChange={(event) => setCourseId(event.target.value)}
            aria-label="Choose gradebook course"
          >
            {courses.data.data.map((course) => (
              <option key={course.id} value={course.id}>
                {course.code}
              </option>
            ))}
          </select>
        }
      />
      <Card className="faculty-gradebook-card">
        <CardHeader>
          <CardTitle>Recorded submissions</CardTitle>
          <CardDescription>
            {summary.filter((item) => item.grade !== null).length} marked ·{" "}
            {summary.filter((item) => item.publishedAt).length} published to
            students
          </CardDescription>
        </CardHeader>
        <div className="flex flex-wrap gap-3 border-b px-5 py-4">
          <Input
            className="max-w-sm"
            aria-label="Search gradebook students"
            placeholder="Search students"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <select
            className="h-11 rounded-lg border bg-background px-3 text-sm"
            aria-label="Filter gradebook status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="all">All statuses</option>
            <option value="pending">Awaiting grade</option>
            <option value="graded">Graded</option>
          </select>
        </div>
        <CardContent className="p-0">
          <div className="divide-y">
            {summary.map((row) => {
              const assessment = assessments.data.data.find(
                (item) => item.id === row.assessmentId,
              )
              return (
                <Link
                  key={row.id}
                  className="grid gap-2 px-5 py-4 hover:bg-muted/40 sm:grid-cols-[1fr_auto_auto]"
                  to={`/faculty/grading/${row.assessmentId}/${row.id}`}
                >
                  <span>
                    <b className="text-sm">
                      {assessment?.title ?? "Assessment"}
                    </b>
                    <small className="mt-1 block text-muted-foreground">
                      {row.studentId === "user-student-001"
                        ? "Amina Rahman"
                        : "Omar Siddiqui"}
                    </small>
                  </span>
                  <span className="text-sm font-medium">
                    {row.grade === null
                      ? "Not marked"
                      : `${row.grade}/${assessment?.totalMarks ?? "—"}`}
                  </span>
                  <Badge variant={row.publishedAt ? "secondary" : "outline"}>
                    {row.publishedAt ? "Published" : "Draft"}
                  </Badge>
                </Link>
              )
            })}
          </div>
        </CardContent>
      </Card>
      {!summary.length ? (
        <PageEmpty
          title="No submissions yet"
          description="Student work will appear here once it is submitted."
        />
      ) : null}
    </section>
  )
}

export function FacultyPortalPage() {
  const { pathname: path } = useLocation()
  const parts = path.split("/").filter(Boolean)
  const courseId = parts[1] === "courses" && parts[2] ? parts[2] : undefined
  const assessmentId =
    parts[1] === "assessments" && parts[2] !== "new" ? parts[2] : undefined
  const gradingAssessmentId = parts[1] === "grading" ? parts[2] : undefined
  const submissionId = parts[1] === "grading" ? parts[3] : undefined
  if (path === "/faculty/dashboard") return <FacultyDashboard />
  if (path === "/faculty/insights") return <FacultyRiskPage />
  if (path === "/faculty/courses") return <CoursesPage />
  if (courseId) return <CourseWorkspace courseId={courseId} />
  if (path === "/faculty/assessments/new") return <AssessmentForm />
  if (assessmentId && path.endsWith("/edit"))
    return <AssessmentForm assessmentId={assessmentId} />
  if (assessmentId && path.endsWith("/submissions"))
    return <SubmissionRoster assessmentId={assessmentId} />
  if (gradingAssessmentId && submissionId)
    return (
      <GradingWorkspace
        assessmentId={gradingAssessmentId}
        submissionId={submissionId}
      />
    )
  if (assessmentId) return <AssessmentDetail assessmentId={assessmentId} />
  if (path === "/faculty/quizzes") return <AssessmentsPage quizzes />
  if (path === "/faculty/gradebook") return <GradebookPage />
  return <AssessmentsPage />
}
