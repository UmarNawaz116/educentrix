import { useMemo, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { AlertTriangleIcon, BrainCircuitIcon, CheckCircle2Icon, Clock3Icon, SearchIcon, ShieldCheckIcon } from "lucide-react"

import { facultyTeachingKeys, getCourseSections, getRiskSnapshots, getTeachingCourses, type RiskSnapshot } from "@/features/faculty/api/faculty-teaching-api"
import { Badge } from "@/shared/ui/badge"
import { Button } from "@/shared/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card"
import { DashboardHeader } from "@/shared/ui/dashboard"
import { Input } from "@/shared/ui/input"
import { PageEmpty, PageLoading } from "@/shared/ui/page-state"
import { StatusLabel } from "@/shared/ui/status-label"

const tone = (snapshot: RiskSnapshot) => snapshot.status !== "current" ? "neutral" : snapshot.level === "high" ? "risk" : snapshot.level === "medium" ? "warning" : snapshot.level === "low" ? "success" : "neutral"
const label = (snapshot: RiskSnapshot) => snapshot.status === "insufficient_data" ? "Insufficient data" : snapshot.status === "unavailable" ? "Unavailable" : snapshot.status === "stale" ? "Stale evaluation" : snapshot.level === "unknown" ? "Unknown" : `${snapshot.level.charAt(0).toUpperCase()}${snapshot.level.slice(1)} review level`

export function FacultyRiskPage() {
  const [courseId, setCourseId] = useState("")
  const [sectionId, setSectionId] = useState("")
  const [filter, setFilter] = useState("all")
  const [query, setQuery] = useState("")
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const courses = useQuery({ queryKey: facultyTeachingKeys.courses, queryFn: getTeachingCourses })
  const activeCourseId = courseId.length > 0 ? courseId : courses.data?.data[0]?.id ?? ""
  const sections = useQuery({ queryKey: ["faculty", "risk-sections", activeCourseId], queryFn: () => getCourseSections(activeCourseId), enabled: Boolean(activeCourseId) })
  const activeSectionId = sectionId.length > 0 ? sectionId : sections.data?.data[0]?.id ?? ""
  const risk = useQuery({ queryKey: facultyTeachingKeys.risk(activeSectionId), queryFn: () => getRiskSnapshots(activeSectionId), enabled: Boolean(activeSectionId) })
  const records = useMemo(() => risk.data?.data ?? [], [risk.data?.data])
  const visible = useMemo(() => records.filter((item) => (query.length === 0 ? true : item.student ? (item.student.displayName.toLowerCase().includes(query.toLowerCase()) ? true : item.student.email.toLowerCase().includes(query.toLowerCase())) : false) && (filter === "all" ? true : item.level === filter ? true : item.status === filter)), [filter, query, records])
  const selected = records.find((item) => item.studentId === selectedId) ?? visible[0]
  const counts = { low: records.filter((item) => item.level === "low" && item.status === "current").length, medium: records.filter((item) => item.level === "medium" && item.status === "current").length, high: records.filter((item) => item.level === "high" && item.status === "current").length }

  if (courses.isLoading) return <PageLoading label="Loading assigned sections" />
  if (courses.isError) return <PageEmpty title="Risk workspace unavailable" description="Assigned teaching data could not be loaded." />
  if (sections.isError || risk.isError) return <PageEmpty title="Risk service unavailable" description="The supplied intelligence service did not return a usable response. No risk level has been inferred." />

  const distribution = [counts.low, counts.medium, counts.high]
  const maxCount = Math.max(...distribution, 1)

  return <main className="faculty-risk-page space-y-6">
    <section className="faculty-risk-hero">
      <div className="faculty-risk-hero-copy"><DashboardHeader eyebrow="Faculty intelligence / weekly review" title="Academic risk review" description="A quiet evidence workspace for assigned sections — every signal is supplied by the academic service, never inferred here." /><div className="faculty-risk-trust"><ShieldCheckIcon className="size-4" aria-hidden="true" /> Faculty-only · evaluated weekly · no probability scores</div></div>
      <div className="faculty-risk-network" aria-hidden="true"><span className="risk-orbit risk-orbit-one" /><span className="risk-orbit risk-orbit-two" /><i /><i /><i /><i /><b /><b /><b /></div>
    </section>
    <div className="faculty-risk-metrics">
      <Card className="faculty-risk-chart-card"><CardHeader><div className="flex items-start justify-between gap-4"><div><CardTitle>Risk distribution</CardTitle><CardDescription>Current supplied classifications in this section</CardDescription></div><span className="faculty-risk-timestamp">{risk.data?.meta.total ?? 0} records</span></div></CardHeader><CardContent><div className="faculty-risk-bars" aria-label="Risk distribution chart">{[{ key:"low", label:"Low", color:"jade", value:counts.low },{ key:"medium", label:"Medium", color:"champagne", value:counts.medium },{ key:"high", label:"High", color:"iris", value:counts.high }].map((item) => <button type="button" key={item.key} className={`faculty-risk-bar faculty-risk-bar-${item.color}`} onClick={() => setFilter(filter === item.key ? "all" : item.key)} aria-label={`${item.label}: ${String(item.value)}`}><span style={{ height: `${String(Math.max((item.value / maxCount) * 100, item.value ? 18 : 6))}%` }} /><strong>{item.value}</strong><small>{item.label}</small></button>)}</div><p className="mt-4 text-xs text-muted-foreground">Bars describe supplied levels only; they are not a model output.</p></CardContent></Card>
      <Card className="faculty-risk-context-card"><CardHeader><CardTitle>Evaluation context</CardTitle><CardDescription>Source timestamp and service state</CardDescription></CardHeader><CardContent><div className="faculty-risk-context-value"><Clock3Icon className="size-5 text-cyan-foreground" aria-hidden="true" /><span>{records[0] ? new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(records[0].computedAt)) : "Awaiting supplied data"}</span></div><div className="faculty-risk-context-lines"><span><CheckCircle2Icon className="size-4 text-success" aria-hidden="true" />Authorized section scope</span><span><ShieldCheckIcon className="size-4 text-primary" aria-hidden="true" />Evidence-backed review</span><span><BrainCircuitIcon className="size-4 text-iris" aria-hidden="true" />{records[0]?.modelVersion ?? "No model result"}</span></div></CardContent></Card>
    </div>
    <div className="grid gap-3 sm:grid-cols-3">
      {[{ key: "low", title: "Low review level", value: counts.low, icon: CheckCircle2Icon, className: "text-success" }, { key: "medium", title: "Medium review level", value: counts.medium, icon: Clock3Icon, className: "text-warning" }, { key: "high", title: "High review level", value: counts.high, icon: AlertTriangleIcon, className: "text-risk" }].map((item) => <button type="button" key={item.key} onClick={() => setFilter(filter === item.key ? "all" : item.key)} className="text-left"><Card className="h-full transition hover:-translate-y-0.5 hover:shadow-md"><CardContent className="flex items-center justify-between p-5"><div><p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{item.title}</p><p className="mt-2 font-heading text-3xl font-bold">{item.value}</p></div><item.icon className={`size-8 ${item.className}`} aria-hidden="true" /></CardContent></Card></button>)}
    </div>
    <Card className="faculty-risk-evidence-card border-primary/20 bg-card/85 shadow-lg shadow-primary/5">
      <CardHeader><div className="flex flex-wrap items-start justify-between gap-3"><div><CardTitle className="flex items-center gap-2"><BrainCircuitIcon className="size-5 text-primary" aria-hidden="true" />Evidence review</CardTitle><CardDescription>API-supplied classifications for the selected assigned section.</CardDescription></div><Badge variant="outline" className="gap-1"><ShieldCheckIcon className="size-3.5" aria-hidden="true" />Faculty-only scope</Badge></div></CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 md:grid-cols-[1fr_1fr_1.4fr]"><label htmlFor="risk-course" className="text-sm font-medium">Course<select id="risk-course" className="mt-1.5 h-11 w-full rounded-lg border bg-background px-3" value={activeCourseId} onChange={(event) => { setCourseId(event.target.value); setSectionId("") }}>{courses.data?.data.map((item) => <option key={item.id} value={item.id}>{item.code} · {item.title}</option>)}</select></label><label htmlFor="risk-section" className="text-sm font-medium">Section<select id="risk-section" className="mt-1.5 h-11 w-full rounded-lg border bg-background px-3" value={activeSectionId} onChange={(event) => setSectionId(event.target.value)}>{sections.data?.data.map((item) => <option key={item.id} value={item.id}>Section {item.code}</option>)}</select></label><label htmlFor="risk-search" className="relative text-sm font-medium">Search authorized students<SearchIcon className="absolute left-3 top-9 size-4 text-muted-foreground" aria-hidden="true" /><Input id="risk-search" className="mt-1.5 pl-9" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Name or email" /></label></div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Risk status filter">{["all", "low", "medium", "high", "stale", "insufficient_data", "unavailable"].map((item) => <Button key={item} type="button" size="sm" variant={filter === item ? "default" : "outline"} onClick={() => setFilter(item)}>{item === "all" ? "All" : item.replaceAll("_", " ")}</Button>)}</div>
        {records.length === 0 ? <div className="rounded-xl border border-dashed p-8 text-center"><p className="font-semibold">No supplied risk records for this section</p><p className="mt-1 text-sm text-muted-foreground">The service has not returned a classification. This is not a low-risk result.</p></div> : <div className="faculty-risk-record-layout"><div className="faculty-risk-records">{visible.map((item) => <button type="button" key={item.studentId} onClick={() => setSelectedId(item.studentId)} className={`faculty-risk-record ${selected?.studentId === item.studentId ? "faculty-risk-record-selected" : ""}`}><div className="flex items-start justify-between gap-3"><div><p className="font-semibold">{item.student?.displayName ?? "Authorized student"}</p><p className="text-xs text-muted-foreground">{item.student?.email ?? "Identity withheld by API"}</p></div><StatusLabel tone={tone(item)}>{label(item)}</StatusLabel></div><p className="mt-3 text-xs text-muted-foreground">Evaluated {new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(item.computedAt))}</p></button>)}{visible.length === 0 ? <p className="rounded-lg bg-muted/40 p-4 text-sm text-muted-foreground">No records match this filter.</p> : null}</div><div className="faculty-risk-detail" aria-live="polite">{selected ? <><p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Selected student support detail</p><h3 className="mt-2 font-heading text-xl font-bold">{selected.student?.displayName ?? "Authorized student"}</h3><div className="mt-3"><StatusLabel tone={tone(selected)}>{label(selected)}</StatusLabel></div><dl className="mt-5 space-y-3 text-sm">{selected.evidence.map((item) => <div key={item.key} className="flex justify-between gap-3 border-b pb-2"><dt className="text-muted-foreground">{item.label}</dt><dd className="font-medium">{item.value ?? "Not supplied"}{item.unit ? ` ${item.unit}` : ""}</dd></div>)}</dl><p className="mt-4 text-sm leading-6 text-muted-foreground">{selected.guidance ?? "No support guidance was supplied."}</p><p className="mt-4 text-xs text-muted-foreground">Model: {selected.modelVersion} · Source timestamp is authoritative.</p></> : <p className="text-sm text-muted-foreground">Select a supplied record to inspect evidence.</p>}</div></div>}
      </CardContent>
    </Card>
  </main>
}
