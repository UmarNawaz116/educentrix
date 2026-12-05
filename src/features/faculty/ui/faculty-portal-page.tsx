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
  publishGrade,
  publishTeachingAssessment,
  saveGradeDraft,
  updateTeachingAssessment,
  type SchedulerResult,
} from "@/features/faculty/api/faculty-teaching-api"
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
    <section className="flex flex-col gap-7">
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
          className="xl:col-span-7"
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
          className="xl:col-span-5"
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
          className="xl:col-span-8"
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
          className="xl:col-span-4"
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
    <section className="flex flex-col gap-6">
      <Header
        title="Courses and sections"
        description="Teaching spaces, student rosters, materials, and course communication."
      />{" "}
      <div className="grid gap-5 lg:grid-cols-2">
        {courses.data.data.map((course) => (
          <Card key={course.id}>
            <CardHeader>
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
            <CardContent className="flex justify-end">
              <Button
                size="sm"
                nativeButton={false}
                render={
                  <Link to={`/faculty/courses/${course.id}`}>
                    Open workspace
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
    <section className="flex flex-col gap-6">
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
      <div className="flex flex-wrap gap-2 border-b pb-3" role="tablist">
        {(["sections", "materials", "announcements"] as const).map((item) => (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={tab === item}
            className={
              tab === item
                ? "rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground"
                : "rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted"
            }
            onClick={() => setTab(item)}
          >
            {item.charAt(0).toUpperCase() + item.slice(1)}
          </button>
        ))}
      </div>
      {tab === "sections" ? (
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
  })
  const [preview, setPreview] = useState(false)
  const [scheduler, setScheduler] = useState<SchedulerResult | null>(null)
  const [schedulerDate, setSchedulerDate] = useState<string | null>(null)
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
      })
    }
  }, [existing.data])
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
    mutationFn: () => getSchedulerAdvice({ sectionIds: [form.sectionId], assessmentKind: form.kind, candidateDate: form.dueAt.slice(0, 10), windowStart: "2027-03-16", assessmentId: assessmentId ?? null }),
    onSuccess: (result) => { setScheduler(result.data); setSchedulerDate(result.data.recommendations[0]?.date ?? result.data.days[0]?.date ?? null) },
  })
  if (courses.isLoading || existing.isLoading) return <PageLoading />
  if (courses.isError || existing.isError || !courses.data)
    return (
      <Problem
        retry={() => {
          void courses.refetch()
          void existing.refetch()
        }}
      />
    )
  const save = () => (assessmentId ? update.mutate() : create.mutate())
  return (
    <section className="flex max-w-5xl flex-col gap-6">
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
      <div className="grid gap-5 lg:grid-cols-[1fr_0.7fr]">
        <Card>
          <CardHeader>
            <CardTitle>Assessment details</CardTitle>
            <CardDescription>
              Fields marked by context are required before saving.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium">
              Course
              <select
                className={inputClass}
                value={form.courseId}
                onChange={(event) => {
                  const selected = courses.data.data.find(
                    (item) => item.id === event.target.value,
                  )
                  setForm({
                    ...form,
                    courseId: event.target.value,
                    sectionId:
                      selected?.id === "course-ds210"
                        ? "section-ds210-a"
                        : "section-cs301-a",
                  })
                }}
              >
                {courses.data.data.map((course) => (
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
                <option value="section-cs301-a">CS 301 · Section A</option>
                <option value="section-ds210-a">DS 210 · Section A</option>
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
        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>Smart Assessment Scheduler</CardTitle>
              <CardDescription>
                Reserved integration point. This demo only displays an
                API-supplied advisory; it does not schedule work automatically.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                variant="outline"
                onClick={() => advice.mutate()}
                disabled={advice.isPending}
              >
                {advice.isPending ? "Checking…" : "Check timing advisory"}
              </Button>
              {advice.isError ? <p role="alert" className="mt-3 text-sm text-destructive">The advisory service is unavailable. You may still choose a date manually.</p> : null}
              {scheduler ? <div className="mt-4 space-y-4"><div className="flex items-center justify-between"><p className="text-xs text-muted-foreground">{scheduler.timezone} · {scheduler.status} · threshold {scheduler.threshold} {scheduler.thresholdUnit}</p><Badge variant="outline">14 days</Badge></div><div className="grid grid-cols-2 gap-2 sm:grid-cols-7">{scheduler.days.map((day) => <button type="button" key={day.date} onClick={() => { setSchedulerDate(day.date); setForm({ ...form, dueAt: `${day.date}T12:00` }) }} className={`rounded-lg border p-2 text-left text-xs transition hover:-translate-y-0.5 ${schedulerDate === day.date ? "border-primary bg-primary/10" : day.overloaded ? "border-risk/40 bg-risk/8" : day.eligible ? "border-success/30 bg-success/6" : "bg-muted/30"}`}><span className="font-semibold">{day.date.slice(5)}</span><span className="mt-1 block text-muted-foreground">{day.loadScore ?? "—"} pts</span><span className="mt-1 block">{day.overloaded ? "Overloaded" : day.eligible ? "Available" : "Unavailable"}</span></button>)}</div><div className="rounded-lg bg-muted/35 p-3 text-sm"><p className="font-semibold">Recommendations</p>{scheduler.recommendations.length ? scheduler.recommendations.map((item) => <button type="button" key={item.date} className="mt-2 block w-full rounded-md p-2 text-left hover:bg-background" onClick={() => { setSchedulerDate(item.date); setForm({ ...form, dueAt: `${item.date}T12:00` }) }}><span className="font-medium">#{item.rank} · {item.label} · {item.date}</span><span className="block text-xs text-muted-foreground">{item.reason}</span></button>) : <p className="mt-2 text-muted-foreground">No recommendation was supplied; manual selection remains available.</p>}</div></div> : null}
            </CardContent>
          </Card>
          {preview ? (
            <Card>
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
      `${item.title} ${item.description}`.toLowerCase().includes(query.toLowerCase()),
  )
  return (
    <section className="flex flex-col gap-6">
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
      <div className="surface-panel flex flex-wrap gap-3 p-3">
        <div className="relative min-w-56 flex-1">
          <SearchIcon className="absolute top-3 left-3 size-4 text-muted-foreground" aria-hidden="true" />
          <Input className="pl-9" aria-label="Search assessments" placeholder="Search assessments" value={query} onChange={(event) => setQuery(event.target.value)} />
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
      <div className="divide-y border-y">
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
    <section className="flex flex-col gap-6">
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
      <div className="grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
        <Card>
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
        <Card>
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
    <section className="flex flex-col gap-6">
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
      <Card>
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
    <section className="flex flex-col gap-5">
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
      <div className="grid min-h-[32rem] gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="min-h-[28rem]">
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
            </div>
            <div className="mt-4 flex flex-wrap justify-end gap-2">
              {previous ? <Button variant="outline" nativeButton={false} render={<Link to={`/faculty/grading/${assessmentId}/${previous.id}`} />}>Previous student</Button> : null}
              {next ? <Button variant="outline" nativeButton={false} render={<Link to={`/faculty/grading/${assessmentId}/${next.id}`} />}>Next student</Button> : null}
            </div>
          </CardContent>
        </Card>
        <Card>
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
                if (window.confirm("Publish these marks and feedback to the student?")) publish.mutate()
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
  const summary = useMemo(() => (grades.data?.data ?? []).filter((row) => {
    const student = row.studentId === "user-student-001" ? "amina rahman" : "omar siddiqui"
    return (status === "all" || (status === "graded" ? row.grade !== null : row.grade === null)) && student.includes(query.toLowerCase())
  }), [grades.data, query, status])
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
    <section className="flex flex-col gap-6">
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
      <Card>
        <CardHeader>
          <CardTitle>Recorded submissions</CardTitle>
          <CardDescription>
            {summary.filter((item) => item.grade !== null).length} marked ·{" "}
            {summary.filter((item) => item.publishedAt).length} published to
            students
          </CardDescription>
        </CardHeader>
        <div className="flex flex-wrap gap-3 border-b px-5 py-4">
          <Input className="max-w-sm" aria-label="Search gradebook students" placeholder="Search students" value={query} onChange={(event) => setQuery(event.target.value)} />
          <select className="h-11 rounded-lg border bg-background px-3 text-sm" aria-label="Filter gradebook status" value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">All statuses</option><option value="pending">Awaiting grade</option><option value="graded">Graded</option></select>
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
