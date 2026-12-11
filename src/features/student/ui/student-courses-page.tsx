import { useMemo, useState, type CSSProperties } from "react"
import { useQuery } from "@tanstack/react-query"
import { ArrowUpRightIcon, BookOpenIcon, CalendarDaysIcon, CheckIcon, Clock3Icon, DownloadIcon, FileTextIcon, FilterIcon, Grid2X2Icon, Layers3Icon, ListIcon, MegaphoneIcon, SearchIcon, SparklesIcon, XIcon } from "lucide-react"
import { Link, useParams } from "react-router-dom"

import { getAnnouncements, getAssessments, getCourse, getCourses, getMaterials, studentAcademicKeys, type Assessment, type Course, type Material } from "@/features/student/api/student-academic-api"
import { Badge } from "@/shared/ui/badge"
import { Button } from "@/shared/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card"
import { Input } from "@/shared/ui/input"
import { PageEmpty, PageError, PageLoading } from "@/shared/ui/page-state"

/* The legacy renderer remains in this feature as a local fallback reference while the workspace is phased in. */
/* eslint-disable jsx-a11y/no-noninteractive-element-to-interactive-role */
/* eslint-disable @typescript-eslint/restrict-template-expressions */

const coursePalettes = [
  { name: "iris", ink: "#5941c8", tint: "#e9e2ff", glow: "#bba7ff", glyph: "⌁" },
  { name: "ocean", ink: "#075e83", tint: "#dceeff", glow: "#83ddf2", glyph: "∿" },
  { name: "jade", ink: "#086b57", tint: "#ddf4eb", glow: "#72e3bd", glyph: "◌" },
  { name: "champagne", ink: "#80510d", tint: "#fff0cc", glow: "#f3c77b", glyph: "✦" },
]
const fallbackCoursePalette = { name: "iris", ink: "#5941c8", tint: "#e9e2ff", glow: "#bba7ff", glyph: "✦" }
function getCoursePalette(index: number) {
  return coursePalettes[index % coursePalettes.length] ?? fallbackCoursePalette
}

function CourseArtwork({ index, code }: { index: number; code: string }) {
  const palette = getCoursePalette(index)
  return <div className={`course-library-art course-library-art-${palette.name}`} style={{ "--course-ink": palette.ink, "--course-tint": palette.tint, "--course-glow": palette.glow } as CSSProperties} aria-hidden="true">
    <span className="course-art-orbit course-art-orbit-one" />
    <span className="course-art-orbit course-art-orbit-two" />
    <span className="course-art-glyph">{palette.glyph}</span>
    <span className="course-art-code">{code.replace(" ", "·")}</span>
    <BookOpenIcon className="course-art-book" />
  </div>
}

function CourseCard({ course, index, assessmentCount, layout }: { course: Course; index: number; assessmentCount: number; layout: "grid" | "list" }) {
  const palette = getCoursePalette(index)
  const recordCoverage = assessmentCount > 0 ? Math.min(100, 28 + assessmentCount * 18) : 0
  return <Link to={`/student/courses/${course.id}`} onPointerMove={(event) => { const rect = event.currentTarget.getBoundingClientRect(); event.currentTarget.style.setProperty("--pointer-x", `${String(event.clientX - rect.left)}px`); event.currentTarget.style.setProperty("--pointer-y", `${String(event.clientY - rect.top)}px`) }} className={`course-library-card glass-surface glass-interactive group ${layout === "list" ? "course-library-card-list" : ""}`}>
    <CourseArtwork index={index} code={course.code} />
    <div className="course-library-card-body">
      <div className="flex items-start justify-between gap-3"><div><p className="course-library-code">{course.code}</p><h2 className="course-library-title">{course.title}</h2></div><span className="course-library-credit">{course.credits} credits</span></div>
      <p className="course-library-meta">Computing · Spring 2027 · Section A{course.faculty?.displayName ? ` · Instructor: ${course.faculty.displayName}` : " · Instructor not assigned"}</p>
      <div className="course-library-progress" aria-label={assessmentCount ? `${String(assessmentCount)} published assessment records` : "No published assessment records"}><div className="flex items-center justify-between gap-3"><span>Published record coverage</span><strong>{assessmentCount ? `${String(recordCoverage)}%` : "—"}</strong></div><span className="course-library-track"><i style={{ width: `${String(recordCoverage)}%`, background: palette.glow }} /></span></div>
      <div className="course-library-footer"><span>{assessmentCount ? `${String(assessmentCount)} assessment${assessmentCount === 1 ? "" : "s"} published` : "Course workspace"}</span><span className="course-library-open">Open workspace <ArrowUpRightIcon aria-hidden="true" /></span></div>
    </div>
  </Link>
}

export function StudentCoursesPage() {
  const [query, setQuery] = useState("")
  const [semester, setSemester] = useState("Spring 2027")
  const [sort, setSort] = useState("Code")
  const [layout, setLayout] = useState<"grid" | "list">("grid")
  const courses = useQuery({ queryKey: studentAcademicKeys.courses, queryFn: getCourses })
  const assessments = useQuery({ queryKey: studentAcademicKeys.assessments, queryFn: getAssessments })
  const shown = useMemo(() => [...(courses.data?.data ?? [])].filter((course) => `${course.code} ${course.title}`.toLowerCase().includes(query.toLowerCase())).sort((a, b) => sort === "Title" ? a.title.localeCompare(b.title) : a.code.localeCompare(b.code)), [courses.data?.data, query, sort])
  if (courses.isLoading) return <PageLoading />
  if (courses.isError || assessments.isError) return <PageError error={{ kind: "server", code: "COURSES_UNAVAILABLE", message: "Your course library could not be loaded." }} onRetry={() => { void courses.refetch(); void assessments.refetch() }} />
  const assessmentRows = assessments.data?.data ?? []
  const totalCredits = shown.reduce((sum, course) => sum + course.credits, 0)
  return <section className="course-library-page">
    <div className="course-library-ambient" aria-hidden="true"><span /><span /><span /></div>
    <header className="course-library-header"><div><div className="course-library-breadcrumb"><span>Student workspace</span><span>/</span><strong>My courses</strong></div><div className="course-library-heading-row"><div><p className="type-eyebrow">Spring 2027 · Enrolled library</p><h1 className="type-page-title mt-2">A clearer way to keep learning.</h1><p className="course-library-lede">Your active academic spaces, arranged for the next thoughtful step.</p></div><div className="course-library-heading-mark"><SparklesIcon aria-hidden="true" /><span>Library<br />02.27</span></div></div></div></header>
    <div className="course-library-layout">
      <div className="course-library-main">
        <div className="course-library-toolbar glass-surface"><div className="course-library-search"><SearchIcon aria-hidden="true" /><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search courses, codes, or topics" aria-label="Search courses, codes, or topics" /></div><label className="course-library-select"><span>Term</span><select value={semester} onChange={(event) => setSemester(event.target.value)} aria-label="Select semester"><option>Spring 2027</option><option disabled>Fall 2026 · archived</option></select></label><label className="course-library-select course-library-sort"><span>Sort</span><select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort courses"><option>Code</option><option>Title</option></select></label><div className="course-library-view-toggle" role="group" aria-label="Course layout"><Button aria-label="Grid layout" size="icon-sm" variant={layout === "grid" ? "secondary" : "ghost"} onClick={() => setLayout("grid")}><Grid2X2Icon aria-hidden="true" /></Button><Button aria-label="List layout" size="icon-sm" variant={layout === "list" ? "secondary" : "ghost"} onClick={() => setLayout("list")}><ListIcon aria-hidden="true" /></Button></div></div>
        <div className="course-library-section-heading"><div><p className="type-eyebrow">Your learning constellation</p><h2>Active courses</h2></div><Badge variant="secondary">{shown.length} of {courses.data?.meta.total ?? 0} enrolled</Badge></div>
        {shown.length ? <div className={layout === "grid" ? "course-library-grid" : "course-library-list"}>{shown.map((course, index) => <CourseCard key={course.id} course={course} index={index} layout={layout} assessmentCount={assessmentRows.filter((item) => item.courseId === course.id && item.status === "published").length} />)}</div> : <PageEmpty title="No matching courses" description="Try another course code or title, or reset your search." />}
      </div>
      <aside className="course-library-aside"><div className="course-library-summary glass-surface"><div className="course-library-summary-top"><div><p className="type-eyebrow">Semester snapshot</p><h2>{semester}</h2></div><span className="course-library-summary-orbit"><SparklesIcon aria-hidden="true" /></span></div><div className="course-library-summary-ring" style={{ "--ring-value": `${String(Math.min(360, (shown.length / Math.max(courses.data?.meta.total ?? 1, 1)) * 360))}deg` } as CSSProperties}><div><strong>{totalCredits}</strong><span>credits</span></div></div><p className="course-library-summary-copy">Your library is connected to published academic records. Keep moving through one focused workspace at a time.</p><div className="course-library-facts"><div><strong>{shown.length}</strong><span>enrolled</span></div><div><strong>{assessmentRows.filter((item) => item.status === "published").length}</strong><span>published records</span></div></div><Link to="/student/calendar" className="course-library-calendar-link"><CheckIcon aria-hidden="true" /> View your academic calendar <ArrowUpRightIcon aria-hidden="true" /></Link></div><div className="course-library-note"><span className="course-library-note-dot" /><div><strong>Continue with intention</strong><p>Open any course to see its resources, assessments, and teaching-team updates.</p></div></div></aside>
    </div>
  </section>
}

export function LegacyMaterialList({ materials }: { materials: Material[] }) {
  const [preview, setPreview] = useState<string | null>(null)
  return <div className="grid gap-3">{materials.map((material) => <article key={material.id} className="surface-panel flex flex-wrap items-center justify-between gap-4 p-4"><div className="flex min-w-0 items-center gap-3"><div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><FileTextIcon className="size-5" aria-hidden="true" /></div><div><h2 className="font-medium">{material.title}</h2><p className="mt-1 text-sm text-muted-foreground">{material.type} · Published {new Intl.DateTimeFormat("en", { day: "numeric", month: "short" }).format(new Date(material.publishedAt))}</p></div></div><div className="flex gap-2"><Button size="sm" variant="outline" onClick={() => setPreview(preview === material.id ? null : material.id)}>{preview === material.id ? "Close preview" : "Preview"}</Button><Button size="sm" variant="ghost" onClick={() => window.alert(`Demo download started for ${material.title}.`)}><DownloadIcon data-icon="inline-start" aria-hidden="true" />Download</Button></div>{preview === material.id ? <div className="w-full rounded-xl border-t pt-4 text-sm leading-6 text-muted-foreground" role="region" aria-label={`${material.title} preview`}>Preview available in demo mode. This {material.type.toLowerCase()} is represented by the published resource record; download remains the supported fallback.</div> : null}</article>)}{materials.length === 0 ? <PageEmpty title="No materials published" description="Your teaching team has not published learning materials here yet." /> : null}</div>
}

function MaterialList({ materials }: { materials: Material[] }) {
  const [query, setQuery] = useState("")
  const [type, setType] = useState("All types")
  const [preview, setPreview] = useState<Material | null>(null)
  const types = useMemo(() => ["All types", ...Array.from(new Set(materials.map((item) => item.type)))], [materials])
  const visible = useMemo(() => materials.filter((item) => `${item.title} ${item.type}`.toLowerCase().includes(query.toLowerCase()) && (type === "All types" || item.type === type)), [materials, query, type])
  const groups = useMemo(() => visible.reduce<Record<string, Material[]>>((result, item) => {
    const match = /week\s+(\d+)/i.exec(item.title)
    const group = match?.[1] ? `Week ${match[1]}` : "Course essentials"
    ;(result[group] ??= []).push(item)
    return result
  }, {}), [visible])
  const download = (material: Material) => {
    const blob = new Blob([`EduCentrix demo resource\n\n${material.title}\n${material.type}\nPublished ${material.publishedAt}`], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = `${material.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.txt`
    anchor.click()
    URL.revokeObjectURL(url)
  }
  return <div className="materials-studio">
    <div className="materials-studio-toolbar glass-surface">
      <div className="materials-studio-search"><SearchIcon aria-hidden="true" /><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search materials or topics" aria-label="Search materials or topics" /></div>
      <label className="materials-studio-filter"><FilterIcon aria-hidden="true" /><span className="sr-only">Filter by file type</span><select value={type} onChange={(event) => setType(event.target.value)} aria-label="Filter by file type">{types.map((item) => <option key={item}>{item}</option>)}</select></label>
      <span className="materials-studio-count">{visible.length} of {materials.length} resources</span>
    </div>
    <div className="materials-studio-layout"><div className="materials-studio-groups">
      {Object.entries(groups).map(([group, items]) => <section key={group} className="materials-studio-group"><div className="materials-studio-group-heading"><div><p className="type-eyebrow">Learning thread</p><h3>{group}</h3></div><span>{items.length} file{items.length === 1 ? "" : "s"}</span></div><div className="materials-studio-grid">{items.map((material, index) => <article key={material.id} className={`material-studio-card material-studio-card-${index % 3}`}><div className="material-studio-art" aria-hidden="true"><span>{material.type.slice(0, 2).toUpperCase()}</span><FileTextIcon /></div><div className="material-studio-card-body"><div><p className="material-studio-type">{material.type} · {material.type.toLowerCase().includes("pdf") || material.type.toLowerCase().includes("image") ? "Preview ready" : "Download fallback"}</p><h4>{material.title}</h4></div><p className="material-studio-meta">Published {new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" }).format(new Date(material.publishedAt))} · Demo fixture</p><div className="material-studio-actions"><Button size="sm" variant="secondary" onClick={() => setPreview(material)}>{material.type.toLowerCase().includes("pdf") || material.type.toLowerCase().includes("image") ? "Preview" : "Inspect"}</Button><Button size="sm" variant="ghost" onClick={() => download(material)}><DownloadIcon data-icon="inline-start" aria-hidden="true" />Download</Button></div></div></article>)}</div></section>)}
      {!visible.length ? <PageEmpty title="No matching materials" description="Try another topic, week, or file type." /> : null}
    </div><aside className="materials-studio-aside glass-surface"><p className="type-eyebrow">Resource intelligence</p><h3>{preview ? "File metadata" : "Keep the thread"}</h3>{preview ? <><div className="materials-preview-badge">{preview.type.slice(0, 2).toUpperCase()}</div><h4>{preview.title}</h4><dl className="materials-metadata"><div><dt>Type</dt><dd>{preview.type}</dd></div><div><dt>Published</dt><dd>{new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(preview.publishedAt))}</dd></div><div><dt>Access</dt><dd>Enrolled course</dd></div></dl><div className="materials-preview-copy">{preview.type.toLowerCase().includes("pdf") || preview.type.toLowerCase().includes("image") ? "This supported fixture opens in the course preview surface." : "This file type uses the connected download fallback in demo mode."}</div><div className="materials-aside-actions"><Button onClick={() => download(preview)}><DownloadIcon data-icon="inline-start" aria-hidden="true" />Download fixture</Button><Button variant="ghost" onClick={() => setPreview(null)}><XIcon data-icon="inline-start" aria-hidden="true" />Close</Button></div></> : <><div className="materials-aside-orbit" aria-hidden="true"><Layers3Icon /></div><p>Search the published library, then open a resource to inspect its type, publication date, and supported action.</p><div className="materials-aside-stat"><strong>{materials.length}</strong><span>published resources</span></div></>}</aside></div>
  </div>
}

function AssessmentList({ assessments }: { assessments: Assessment[] }) {
  return <div className="divide-y rounded-2xl border">{assessments.map((assessment) => <Link key={assessment.id} to={`/student/assignments/${assessment.id}`} className="flex flex-wrap items-center justify-between gap-3 p-4 hover:bg-muted/40"><span><b>{assessment.title}</b><small className="mt-1 block text-muted-foreground">{assessment.kind === "quiz" ? "Quiz" : "Assignment"} · {assessment.totalMarks} marks</small></span><span className="text-sm text-muted-foreground">Due {new Intl.DateTimeFormat("en", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(new Date(assessment.dueAt))}</span></Link>)}</div>
}

export function LegacyStudentCourseWorkspacePage() {
  const { courseId = "" } = useParams()
  const resolvedCourseId = courseId.startsWith("course-") ? courseId : `course-${courseId}`
  const [view, setView] = useState<"overview" | "materials" | "assessments" | "announcements">("overview")
  const course = useQuery({ queryKey: [...studentAcademicKeys.courses, resolvedCourseId], queryFn: () => getCourse(resolvedCourseId), enabled: Boolean(courseId) })
  const materials = useQuery({ queryKey: ["student", "materials", resolvedCourseId], queryFn: () => getMaterials(resolvedCourseId), enabled: Boolean(courseId) })
  const assessments = useQuery({ queryKey: studentAcademicKeys.assessments, queryFn: getAssessments })
  const announcements = useQuery({ queryKey: ["student", "announcements", resolvedCourseId], queryFn: () => getAnnouncements(resolvedCourseId), enabled: Boolean(courseId) })
  if (course.isLoading || materials.isLoading || assessments.isLoading || announcements.isLoading) return <PageLoading />
  if (course.isError || materials.isError || assessments.isError || announcements.isError || !course.data) return <PageError error={{ kind: "server", code: "COURSE_UNAVAILABLE", message: "This course workspace could not be loaded. The course may be unavailable or you may not be enrolled." }} onRetry={() => { void course.refetch(); void materials.refetch(); void assessments.refetch(); void announcements.refetch() }} />
  const data = course.data.data
  const materialsData = materials.data
  const assessmentsData = assessments.data
  const announcementsData = announcements.data
  if (!materialsData || !assessmentsData || !announcementsData) return <PageError error={{ kind: "server", code: "COURSE_DATA_UNAVAILABLE", message: "Course records are incomplete right now." }} onRetry={() => window.location.reload()} />
  const courseAssessments = assessmentsData.data.filter((item) => item.courseId === resolvedCourseId)
  const tabs = [["overview", "Overview"], ["materials", "Materials"], ["assessments", "Assessments"], ["announcements", "Announcements"]] as const
  return <section className="flex flex-col gap-6"><div className="course-workspace-hero surface-panel"><div><p className="type-eyebrow">{data.code} · Spring 2027</p><h1 className="type-page-title mt-2">{data.title}</h1><p className="mt-2 max-w-xl text-muted-foreground">A focused workspace for published course resources, assessment records, and teaching-team updates.</p><div className="mt-5 flex flex-wrap gap-3"><Button nativeButton={false} render={<Link to="/student/calendar">View schedule</Link>} variant="secondary"><CalendarDaysIcon data-icon="inline-start" aria-hidden="true" />Schedule</Button><span className="rounded-full border border-primary/20 bg-background/60 px-3 py-2 text-sm">{data.credits} credit hours</span></div></div><div className="course-workspace-orbit" aria-hidden="true"><BookOpenIcon className="size-16" /></div></div><div className="flex flex-wrap gap-1 border-b" role="tablist" aria-label="Course workspace sections">{tabs.map(([key, label]) => <button key={key} role="tab" aria-selected={view === key} onClick={() => setView(key)} className={view === key ? "border-b-2 border-primary px-4 py-3 text-sm font-semibold text-primary" : "px-4 py-3 text-sm text-muted-foreground hover:text-foreground"}>{label}</button>)}</div>{view === "overview" ? <div className="grid gap-5 lg:grid-cols-[1.25fr_0.75fr]"><Card><CardHeader><CardTitle>Latest announcements</CardTitle><CardDescription>Published updates from the teaching team.</CardDescription></CardHeader><CardContent className="space-y-4">{announcementsData.data.slice(0, 3).map((item) => <article key={item.id} className="border-b pb-4 last:border-0"><p className="font-medium">{item.title}</p><p className="mt-1 text-sm text-muted-foreground">{item.body}</p></article>)}{!announcementsData.data.length ? <PageEmpty title="No announcements yet" description="Published course news will appear here." /> : null}</CardContent></Card><Card><CardHeader><CardTitle>Course records</CardTitle><CardDescription>Counts returned by the academic service.</CardDescription></CardHeader><CardContent className="space-y-4"><div className="flex items-center gap-3"><MegaphoneIcon className="size-5 text-primary" aria-hidden="true" /><span className="text-sm">{announcementsData.data.length} published announcements</span></div><div className="flex items-center gap-3"><FileTextIcon className="size-5 text-primary" aria-hidden="true" /><span className="text-sm">{materialsData.data.length} published resources</span></div><div className="flex items-center gap-3"><BookOpenIcon className="size-5 text-primary" aria-hidden="true" /><span className="text-sm">{courseAssessments.length} published assessments</span></div></CardContent></Card></div> : null}{view === "materials" ? <MaterialList materials={materialsData.data} /> : null}{view === "assessments" ? <AssessmentList assessments={courseAssessments} /> : null}{view === "announcements" ? <div className="grid gap-3">{announcementsData.data.map((item) => <article key={item.id} className="surface-panel p-5"><div className="flex gap-3"><MegaphoneIcon className="mt-1 size-5 text-primary" aria-hidden="true" /><div><h2 className="font-semibold">{item.title}</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">{item.body}</p><p className="mt-3 text-xs text-muted-foreground">Published {new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(item.publishedAt))}</p></div></div></article>)}{!announcementsData.data.length ? <PageEmpty title="No announcements yet" description="Published course news will appear here." /> : null}</div> : null}</section>
}

export function StudentCourseWorkspacePage() {
  const { courseId = "" } = useParams()
  const resolvedCourseId = courseId.startsWith("course-") ? courseId : `course-${courseId}`
  const [view, setView] = useState<"overview" | "materials" | "assessments" | "announcements">("overview")
  const course = useQuery({ queryKey: [...studentAcademicKeys.courses, resolvedCourseId], queryFn: () => getCourse(resolvedCourseId), enabled: Boolean(courseId) })
  const materials = useQuery({ queryKey: ["student", "materials", resolvedCourseId], queryFn: () => getMaterials(resolvedCourseId), enabled: Boolean(courseId) })
  const assessments = useQuery({ queryKey: studentAcademicKeys.assessments, queryFn: getAssessments })
  const announcements = useQuery({ queryKey: ["student", "announcements", resolvedCourseId], queryFn: () => getAnnouncements(resolvedCourseId), enabled: Boolean(courseId) })
  if (course.isLoading || materials.isLoading || assessments.isLoading || announcements.isLoading) return <PageLoading />
  if (course.isError || materials.isError || assessments.isError || announcements.isError || !course.data) return <PageError error={{ kind: "server", code: "COURSE_UNAVAILABLE", message: "This course workspace could not be loaded. The course may be unavailable or you may not be enrolled." }} onRetry={() => { void course.refetch(); void materials.refetch(); void assessments.refetch(); void announcements.refetch() }} />
  if (!materials.data || !assessments.data || !announcements.data) return <PageError error={{ kind: "server", code: "COURSE_DATA_UNAVAILABLE", message: "Course records are incomplete right now." }} onRetry={() => window.location.reload()} />
  const data = course.data.data
  const courseAssessments = assessments.data.data.filter((item) => item.courseId === resolvedCourseId)
  const progress = Math.min(100, 24 + materials.data.data.length * 12 + courseAssessments.length * 10 + announcements.data.data.length * 8)
  const tabs = [["overview", "Overview"], ["materials", "Materials"], ["assessments", "Assessments"], ["announcements", "Announcements"]] as const
  return <section className="course-workspace-page"><div className="course-workspace-ambient" aria-hidden="true"><span /><span /><span /></div><div className="course-workspace-breadcrumb"><Link to="/student/courses">My courses</Link><span>/</span><strong>{data.code}</strong></div><header className="course-workspace-hero glass-surface"><div className="course-workspace-hero-copy"><p className="type-eyebrow">{data.code} · Spring 2027 · Section A</p><h1>{data.title}</h1><p>One calm place for published resources, assessment records, and teaching-team updates.</p><div className="course-workspace-hero-actions"><Button nativeButton={false} render={<Link to="/student/calendar">View schedule</Link>} variant="secondary"><CalendarDaysIcon data-icon="inline-start" aria-hidden="true" />View schedule</Button><span><BookOpenIcon aria-hidden="true" /> {data.credits} credit hours</span></div></div><div className="course-workspace-crystal" aria-hidden="true"><span className="course-crystal-ring course-crystal-ring-one" /><span className="course-crystal-ring course-crystal-ring-two" /><BookOpenIcon /></div></header><nav className="course-workspace-tabs" role="tablist" aria-label="Course workspace sections">{tabs.map(([key, label]) => <button key={key} role="tab" aria-selected={view === key} onClick={() => setView(key)}>{label}<span /></button>)}</nav>{view === "overview" ? <div className="course-workspace-overview"><div className="course-workspace-main-column"><div className="workspace-section-heading"><div><p className="type-eyebrow">Course pulse</p><h2>What needs your attention</h2></div><span className="workspace-status"><CheckIcon aria-hidden="true" /> Connected</span></div><div className="workspace-resource-grid"><button type="button" onClick={() => setView("materials")} className="workspace-resource workspace-resource-violet"><Layers3Icon aria-hidden="true" /><span><strong>Learning materials</strong><small>{materials.data.data.length} published resources</small></span><ArrowUpRightIcon aria-hidden="true" /></button><button type="button" onClick={() => setView("assessments")} className="workspace-resource workspace-resource-cyan"><FileTextIcon aria-hidden="true" /><span><strong>Assessments</strong><small>{courseAssessments.length} scheduled records</small></span><ArrowUpRightIcon aria-hidden="true" /></button><button type="button" onClick={() => setView("announcements")} className="workspace-resource workspace-resource-jade"><MegaphoneIcon aria-hidden="true" /><span><strong>Announcements</strong><small>{announcements.data.data.length} teaching-team updates</small></span><ArrowUpRightIcon aria-hidden="true" /></button></div><article className="workspace-announcement glass-surface"><div className="workspace-announcement-icon"><MegaphoneIcon aria-hidden="true" /></div><div><p className="type-eyebrow">Latest from the teaching team</p>{announcements.data.data[0] ? <><h2>{announcements.data.data[0].title}</h2><p>{announcements.data.data[0].body}</p></> : <><h2>No announcements yet</h2><p>Published course news will appear here when available.</p></>}</div><ArrowUpRightIcon aria-hidden="true" /></article></div><aside className="course-workspace-side-column"><div className="workspace-progress-panel glass-surface"><div className="workspace-panel-heading"><div><p className="type-eyebrow">Workspace progress</p><h2>Keep the thread</h2></div><span>{progress}%</span></div><div className="workspace-progress-orbit" style={{ "--workspace-progress": `${String(progress * 3.6)}deg` } as CSSProperties}><div><strong>{progress}%</strong><small>covered</small></div></div><div className="workspace-progress-list"><span><b>Materials</b><i style={{ width: `${String(Math.min(100, materials.data.data.length * 32))}%` }} /></span><span><b>Assessment records</b><i style={{ width: `${String(Math.min(100, courseAssessments.length * 34))}%` }} /></span><span><b>Team updates</b><i style={{ width: `${String(Math.min(100, announcements.data.data.length * 45))}%` }} /></span></div></div><div className="workspace-next glass-surface"><p className="type-eyebrow">Next deadline</p>{courseAssessments[0] ? <><div className="workspace-next-date"><strong>{new Intl.DateTimeFormat("en", { day: "2-digit" }).format(new Date(courseAssessments[0].dueAt))}</strong><span>{new Intl.DateTimeFormat("en", { month: "short" }).format(new Date(courseAssessments[0].dueAt))}</span></div><h2>{courseAssessments[0].title}</h2><p><Clock3Icon aria-hidden="true" /> Due {new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(courseAssessments[0].dueAt))}</p></> : <><h2>No upcoming deadlines</h2><p>Your published course schedule is clear for now.</p></>}</div></aside></div> : null}{view === "materials" ? <div className="course-workspace-tab-content"><div className="workspace-section-heading"><div><p className="type-eyebrow">Published library</p><h2>Learning materials</h2></div><span>{materials.data.data.length} records</span></div><MaterialList materials={materials.data.data} /></div> : null}{view === "assessments" ? <div className="course-workspace-tab-content"><div className="workspace-section-heading"><div><p className="type-eyebrow">Published academic records</p><h2>Assessments</h2></div><span>{courseAssessments.length} records</span></div><AssessmentList assessments={courseAssessments} /></div> : null}{view === "announcements" ? <div className="course-workspace-tab-content"><div className="workspace-section-heading"><div><p className="type-eyebrow">Teaching-team signal</p><h2>Announcements</h2></div><span>{announcements.data.data.length} updates</span></div><div className="workspace-announcement-list">{announcements.data.data.map((item) => <article key={item.id} className="workspace-announcement glass-surface"><div className="workspace-announcement-icon"><MegaphoneIcon aria-hidden="true" /></div><div><p className="type-eyebrow">Published {new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(item.publishedAt))}</p><h2>{item.title}</h2><p>{item.body}</p></div></article>)}{!announcements.data.data.length ? <PageEmpty title="No announcements yet" description="Published course news will appear here." /> : null}</div></div> : null}</section>
}
