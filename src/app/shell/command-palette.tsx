import { useEffect, useMemo, useRef, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { ArrowRightIcon, CommandIcon, SearchIcon } from "lucide-react"
import { useNavigate } from "react-router-dom"

import { roleNavigationItems } from "@/app/shell/navigation"
import { useAuth } from "@/features/auth/model/auth-context"
import { getAssessments, getCourses, studentAcademicKeys } from "@/features/student/api/student-academic-api"
import { Input } from "@/shared/ui/input"

type Result = { label: string; description?: string; to: string; kind: "destination" | "record"; icon?: typeof SearchIcon }

export function CommandPalette() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState("")
  const [openState, setOpenState] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const open = () => { setOpenState(true); dialogRef.current?.showModal() }

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); open() }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  const canSearchStudentRecords = session?.user.role === "student"
  const courses = useQuery({ queryKey: studentAcademicKeys.courses, queryFn: getCourses, enabled: openState && canSearchStudentRecords })
  const assessments = useQuery({ queryKey: studentAcademicKeys.assessments, queryFn: getAssessments, enabled: openState && canSearchStudentRecords })
  const destinations = useMemo(() => session ? roleNavigationItems(session.user.role).filter((item) => item.label.toLowerCase().includes(query.toLowerCase())).map((item) => ({ ...item, kind: "destination" as const })) : [], [query, session])
  const recordResults = useMemo<Result[]>(() => {
    if (!session || !query.trim()) return []
    const term = query.trim().toLowerCase()
    const courseResults = (courses.data?.data ?? []).filter((item) => `${item.code} ${item.title}`.toLowerCase().includes(term)).map((item) => ({ label: item.title, description: `${item.code} · Course`, to: `/student/courses/${item.id}`, kind: "record" as const }))
    const assessmentResults = (assessments.data?.data ?? []).filter((item) => item.title.toLowerCase().includes(term)).map((item) => ({ label: item.title, description: `${item.kind} · Assessment`, to: `/student/assignments/${item.id}`, kind: "record" as const }))
    return [...courseResults, ...assessmentResults].slice(0, 8)
  }, [assessments.data?.data, courses.data?.data, query, session])
  if (!session) return null
  const results: Result[] = [...destinations, ...recordResults]
  const goTo = (to: string) => { dialogRef.current?.close(); setOpenState(false); setQuery(""); setActiveIndex(0); void navigate(to) }

  return <>
    <button type="button" aria-keyshortcuts="Control+K Meta+K" className="hidden min-w-64 items-center gap-2 rounded-lg border border-border bg-surface-raised px-3 py-2 text-left text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:flex" onClick={open}><SearchIcon className="size-4" aria-hidden="true" /> Search your workspace <kbd className="ml-auto rounded border bg-muted px-1.5 py-0.5 text-xs">Ctrl K</kbd></button>
    <button aria-label="Search your workspace Ctrl K" className="inline-flex size-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden" onClick={open} type="button"><SearchIcon className="size-4" aria-hidden="true" /></button>
    <dialog ref={dialogRef} aria-label="Search your workspace" className="m-auto w-[min(92vw,38rem)] rounded-xl border bg-popover p-0 text-popover-foreground shadow-lg backdrop:bg-foreground/35">
      <div className="flex items-center gap-2 border-b px-4 py-1"><CommandIcon className="size-4 text-muted-foreground" aria-hidden="true" /><Input placeholder="Search your workspace" value={query} onChange={(event) => { setQuery(event.target.value); setActiveIndex(0) }} onKeyDown={(event) => { if (event.key === "ArrowDown") { event.preventDefault(); setActiveIndex((index) => Math.min(index + 1, Math.max(results.length - 1, 0))) }; if (event.key === "ArrowUp") { event.preventDefault(); setActiveIndex((index) => Math.max(index - 1, 0)) }; if (event.key === "Enter" && results[activeIndex]) { event.preventDefault(); goTo(results[activeIndex].to) } }} aria-activedescendant={results[activeIndex] ? `command-result-${String(activeIndex)}` : undefined} /></div>
      <div className="max-h-80 overflow-auto p-2" aria-live="polite">{results.length ? <><p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Pages and records</p>{results.map((item, index) => { const Icon = item.icon ?? SearchIcon; return <button id={`command-result-${String(index)}`} key={`${item.to}-${item.label}`} type="button" className={`group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors hover:bg-muted focus-visible:bg-muted ${activeIndex === index ? "bg-muted" : ""}`} onMouseEnter={() => setActiveIndex(index)} onClick={() => goTo(item.to)}><Icon className="size-4" aria-hidden="true" /><span className="min-w-0 flex-1"><span className="block font-medium">{item.label}</span><span className="mt-0.5 block text-xs text-muted-foreground">{item.description ?? (item.kind === "record" ? "Academic record" : "Workspace page")}</span></span><ArrowRightIcon className="size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" /></button> })}</> : <p className="px-3 py-6 text-sm text-muted-foreground">{query.trim() ? "No permitted pages or academic records match this search." : "Search pages, courses, and assessments."}</p>}</div>
      <div className="border-t px-4 py-2 text-xs text-muted-foreground">↑ ↓ navigate · Enter open · Esc close</div>
    </dialog>
  </>
}
