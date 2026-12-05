/* eslint-disable @typescript-eslint/no-deprecated */
import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react"
import { useQuery } from "@tanstack/react-query"
import { Link } from "react-router-dom"
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts"
import { ArrowUpRight, Bell, BookOpen, CalendarDays, Check, ChevronLeft, ChevronRight, Clock3, MoreHorizontal, Settings2, Sparkles, Target, TrendingUp } from "lucide-react"

import { dashboardFixtureMeta, studentDashboardFixture as fixture } from "@/mocks/fixtures/dashboards"
import { Badge } from "@/shared/ui/badge"
import { Button } from "@/shared/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/shared/ui/dialog"
import { Switch } from "@/shared/ui/switch"
import { GlassSurface, ScrollReveal } from "@/shared/ui/liquid-aurora"
import { AchievementMedallion, AuroraOrbit, FloatingAcademicBook, FloatingShadow, GraphicLighting } from "@/shared/ui/liquid-aurora-graphics"
import { cn } from "@/shared/lib/utils"
import { getNotifications, notificationQueryKey } from "@/features/notifications/api/notifications-api"

const preferenceKey = "educentrix.student-dashboard.widgets.v1"
const widgetDefinitions = ["courses", "deadlines", "timetable", "progress", "habits", "achievements"] as const
type WidgetId = (typeof widgetDefinitions)[number]
type Preferences = Record<WidgetId, boolean>
const defaultPreferences = Object.fromEntries(widgetDefinitions.map((id) => [id, true])) as Preferences
const widgetLabels: Record<WidgetId, string> = { courses: "Enrolled courses", deadlines: "Upcoming deadlines", timetable: "Today's timetable", progress: "Academic progress", habits: "Study habits", achievements: "Recent achievements" }
const courseTones = ["lavender", "glacier", "jade", "peach"] as const

function loadPreferences(): Preferences {
  if (typeof window === "undefined") return defaultPreferences
  try { const saved = JSON.parse(window.localStorage.getItem(preferenceKey) ?? "null") as Record<string, unknown> | null; return Object.fromEntries(widgetDefinitions.map((id) => [id, typeof saved?.[id] === "boolean" ? saved[id] : true])) as Preferences } catch { return defaultPreferences }
}

function Customize({ preferences, update, reset }: { preferences: Preferences; update: (id: WidgetId, value: boolean) => void; reset: () => void }) {
  return <Dialog><DialogTrigger render={<Button className="aurora-dashboard-control" variant="outline" />}><Settings2 size={15} />Customize</DialogTrigger><DialogContent><DialogHeader><DialogTitle>Customize your dashboard</DialogTitle><DialogDescription>Choose which optional academic widgets are shown on this device.</DialogDescription></DialogHeader><div className="aurora-preference-list">{widgetDefinitions.map((id) => <label htmlFor={`dashboard-widget-${id}`} key={id}><span><strong>{widgetLabels[id]}</strong><small>Show this academic summary on the dashboard</small></span><Switch id={`dashboard-widget-${id}`} aria-label={widgetLabels[id]} checked={preferences[id]} onCheckedChange={(value) => update(id, value)} /></label>)}</div><DialogFooter><Button onClick={reset} variant="outline">Show all widgets</Button></DialogFooter></DialogContent></Dialog>
}

function ProgressRing({ value, size = "normal" }: { value: number; size?: "normal" | "small" }) {
  return <div className={cn("aurora-progress-ring", size === "small" && "ring-small")} aria-label={`${String(value)}% complete`}><ResponsiveContainer height="100%" width="100%"><PieChart><Pie data={[{ value }, { value: 100 - value }]} dataKey="value" cx="50%" cy="50%" innerRadius="70%" outerRadius="92%" startAngle={90} endAngle={-270} stroke="none"><Cell fill="var(--aurora-iris)" /><Cell fill="color-mix(in srgb, var(--foreground) 10%, transparent)" /></Pie></PieChart></ResponsiveContainer><strong>{value}%</strong></div>
}

function CourseArtwork({ index, tone }: { index: number; tone: string }) {
  return <div className={cn("aurora-course-art", `course-art-${tone}`, `course-art-${String(index + 1)}`)}><img alt="" aria-hidden="true" className="course-art-sheet" src={new URL("../../../assets/liquid-aurora/course-art-sheet.png", import.meta.url).href} /><span className="course-art-shine" /></div>
}

function ChartFrame({ children, title, eyebrow, value }: { children: ReactNode; title: string; eyebrow: string; value: string }) {
  return <GlassSurface className="aurora-chart-frame" material="pearl"><div className="chart-frame-header"><div><span className="aurora-overline">{eyebrow}</span><h2>{title}</h2></div><strong>{value}</strong></div><div className="chart-frame-body">{children}</div><p className="chart-frame-note">Course records · fictional demo data</p></GlassSurface>
}

function CompactCalendar() {
  const [monthOffset, setMonthOffset] = useState(0)
  const month = new Date(2026, 11 + monthOffset, 1)
  const monthLabel = month.toLocaleString("en-US", { month: "long", year: "numeric" })
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1).getDay()
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const cells = Array.from({ length: 35 }, (_, index) => { const day = index - firstDay + 1; return day > 0 && day <= days ? day : null })
  const marked = new Set([3, 4, 9])
  return <div className="compact-calendar"><div className="calendar-toolbar"><button aria-label="Previous month" onClick={() => setMonthOffset((value) => value - 1)} type="button"><ChevronLeft size={14} /></button><strong>{monthLabel}</strong><button aria-label="Next month" onClick={() => setMonthOffset((value) => value + 1)} type="button"><ChevronRight size={14} /></button></div><div className="calendar-weekdays">{["S", "M", "T", "W", "T", "F", "S"].map((day, index) => <span key={`${day}-${String(index)}`}>{day}</span>)}</div><div className="calendar-grid">{cells.map((day, index) => <button className={cn(day === 2 && "calendar-today", day != null && marked.has(day) && "calendar-marked")} disabled={day == null} key={`${String(day)}-${String(index)}`} type="button">{day}</button>)}</div></div>
}

export function StudentDashboardPage() {
  const [preferences, setPreferences] = useState<Preferences>(loadPreferences)
  const [notificationOpen, setNotificationOpen] = useState(false)
  const [scrollProgress, setScrollProgress] = useState(0)
  const notifications = useQuery({ queryKey: notificationQueryKey, queryFn: getNotifications })
  useEffect(() => { const onScroll = () => setScrollProgress(Math.min(1, window.scrollY / 520)); window.addEventListener("scroll", onScroll, { passive: true }); return () => window.removeEventListener("scroll", onScroll) }, [])
  useEffect(() => { const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") setNotificationOpen(false) }; window.addEventListener("keydown", onKeyDown); return () => window.removeEventListener("keydown", onKeyDown) }, [])
  const update = (id: WidgetId, value: boolean) => setPreferences((current) => { const next = { ...current, [id]: value }; window.localStorage.setItem(preferenceKey, JSON.stringify(next)); return next })
  const reset = () => { setPreferences(defaultPreferences); window.localStorage.setItem(preferenceKey, JSON.stringify(defaultPreferences)) }
  const visibleCount = Object.values(preferences).filter(Boolean).length
  const courseMeta = useMemo(() => fixture.courses.map((course, index) => ({ ...course, index, tone: courseTones[index] ?? "lavender" })), [])
  const courseProgress = fixture.courses.map((course) => ({ name: course.code, progress: course.progress }))
  const style = { "--dashboard-scroll": scrollProgress, "--dashboard-parallax-x": `${String(scrollProgress * 10)}px`, "--dashboard-parallax-y": `${String(scrollProgress * -12)}px`, "--dashboard-atmosphere-x": `${String(scrollProgress * -8)}px`, "--dashboard-atmosphere-y": `${String(scrollProgress * 10)}px`, "--dashboard-rotation": `${String(scrollProgress * 1.2)}deg`, "--dashboard-progress-width": `${String(scrollProgress * 100)}%` } as CSSProperties

  return <section className="aurora-student-dashboard" id="student-dashboard-content" style={style}>
    <div className="aurora-dashboard-atmosphere" aria-hidden="true"><span className="dashboard-aurora-orb orb-one" /><span className="dashboard-aurora-orb orb-two" /><span className="dashboard-aurora-grid" /></div><div className="aurora-dashboard-progress" aria-hidden="true" />
    <header className={cn("aurora-dashboard-header", scrollProgress > 0.06 && "is-scrolled")}><div><span className="aurora-overline">{dashboardFixtureMeta.term} · {fixture.learner.programme}</span><h1>Good morning, {fixture.learner.firstName}</h1><p>One clear view of your courses, commitments and momentum.</p></div><div className="aurora-header-actions"><Customize preferences={preferences} update={update} reset={reset} /><button aria-expanded={notificationOpen} aria-label="Open dashboard notifications" className="aurora-round-control" onClick={() => setNotificationOpen((open) => !open)} type="button"><Bell size={17} /><i>{notifications.data?.meta.unreadCount ?? 0}</i></button>{notificationOpen && <div className="aurora-dashboard-popover" role="dialog" aria-label="Dashboard notifications"><strong>{notifications.data?.meta.unreadCount ?? 0} unread learning moments</strong>{notifications.data?.data.slice(0, 3).map((item) => <Link key={item.id} to={item.target.href}><span>{item.title}</span><small>{item.body}</small></Link>)}<Link className="popover-link" to="/notifications">View notification center</Link></div>}</div></header>

    <ScrollReveal><section className="aurora-dashboard-hero compact-hero" aria-labelledby="student-hero-title"><div className="hero-ambient-layer"><GraphicLighting /><AuroraOrbit /><FloatingShadow /></div><div className="hero-copy"><span className="aurora-kicker"><Sparkles size={14} /> Next in focus</span><h2 id="student-hero-title">Turn your research into a sharper synthesis.</h2><p>{fixture.courses[1].name} is due tomorrow. Continue from your saved notes and keep the final review small.</p><div className="hero-actions"><Button nativeButton={false} render={<Link to="/student/assignments/research-brief" />}>Continue synthesis <ArrowUpRight size={15} /></Button><span><Clock3 size={15} /> Due tomorrow · 5:00 PM PKT</span></div></div><div className="hero-book"><FloatingAcademicBook variant="light" alt="Floating translucent violet academic book" /></div></section></ScrollReveal>

    <div className="aurora-metric-row v4-metric-row"><GlassSurface className="aurora-metric-card metric-courses" material="pearl"><div className="metric-icon-cluster"><BookOpen size={17} /><span /><span /><span /></div><strong>4</strong><span>Enrolled courses</span><small>12 credit hours</small></GlassSurface><GlassSurface className="aurora-metric-card metric-progress" material="crystal"><ProgressRing value={82} size="small" /><div><strong>82%</strong><span>Term progress</span><small>Target: 80%</small></div><div className="metric-segment-track"><i style={{ width: "82%" }} /></div></GlassSurface><GlassSurface className="aurora-metric-card metric-deadlines" material="optical"><div className="metric-deadline-count"><CalendarDays size={16} /><strong>3</strong></div><div><span>Open deadlines</span><small><b>1 due tomorrow</b> · 2 scheduled</small></div><div className="metric-deadline-dots"><i /><i /><i /></div></GlassSurface><GlassSurface className="aurora-metric-card metric-streak" material="champagne"><div className="streak-flame"><TrendingUp size={17} /></div><div><strong>6 days</strong><span>Learning streak</span><small>Best this term: 11</small></div><div className="streak-sequence"><i className="complete" /><i className="complete" /><i className="complete" /><i className="complete" /><i className="complete" /><i className="complete" /><i /></div></GlassSurface></div>

    <div className="aurora-dashboard-grid v4-dashboard-grid"><div className="aurora-main-column">{preferences.courses && <section className="aurora-courses-panel"><div className="aurora-section-heading"><div><span className="aurora-overline">Learning paths</span><h2>Continue learning</h2></div><Link to="/student/courses">All courses <ChevronRight size={15} /></Link></div><div className="aurora-course-grid">{courseMeta.map((course) => <Link className="aurora-course-card" key={course.id} to={`/student/courses/${course.id}`}><CourseArtwork index={course.index} tone={course.tone} /><div className="aurora-course-content"><div className="aurora-course-topline"><Badge variant="outline">{course.code}</Badge><MoreHorizontal size={16} /></div><h3>{course.name}</h3><p>{course.faculty}</p><div className="aurora-course-progress"><span><b>{course.progress}%</b> complete</span><div><i style={{ width: `${String(course.progress)}%` }} /></div></div><small>{course.next}</small></div></Link>)}</div></section>}
      {preferences.progress && <ChartFrame eyebrow="Academic record" title="Progress across enrolled courses" value="82% term signal"><div className="course-progress-comparison" aria-label="Course completion comparison">{courseProgress.map((course, index) => <div className="course-progress-row" key={course.name}><div className="course-progress-label"><strong>{course.name}</strong><span>{course.progress}%</span></div><div className="course-progress-track"><i className={`course-progress-fill course-progress-fill-${String(index)}`} style={{ width: `${String(course.progress)}%` }} /></div></div>)}</div></ChartFrame>}
    </div>

    <aside className="aurora-side-column v4-side-column"><GlassSurface className="aurora-side-panel calendar-panel" material="pearl"><div className="aurora-panel-heading"><div><span className="aurora-overline">Academic calendar</span><h2>December 2026</h2></div><Link aria-label="Open calendar" to="/student/calendar"><CalendarDays size={16} /></Link></div><CompactCalendar /><div className="calendar-legend"><span><i className="legend-lavender" /> Course</span><span><i className="legend-champagne" /> Deadline</span></div></GlassSurface>{preferences.timetable && <GlassSurface className="aurora-side-panel agenda-panel" material="optical"><div className="aurora-panel-heading"><div><span className="aurora-overline">Wednesday · {fixture.nextClass.time}</span><h2>Today's agenda</h2></div><Link aria-label="Open calendar" to="/student/calendar"><ArrowUpRight size={16} /></Link></div><div className="aurora-agenda-list">{fixture.timetable.map((item, index) => <Link className={index === 0 ? "agenda-current" : ""} key={item.time} to="/student/calendar"><time>{item.time}</time><span><strong>{item.title}</strong><small>{item.location} · {item.kind}</small></span></Link>)}</div></GlassSurface>}{preferences.deadlines && <GlassSurface className="aurora-side-panel deadline-panel" material="champagne"><div className="aurora-panel-heading"><div><span className="aurora-overline">Due next</span><h2>Upcoming deadlines</h2></div><Link aria-label="View all deadlines" to="/student/assignments"><ArrowUpRight size={16} /></Link></div><div className="aurora-deadline-list">{fixture.deadlines.slice(0, 2).map((deadline) => <Link key={deadline.title} to="/student/assignments"><span className="deadline-date"><b>{deadline.date}</b><small>{deadline.month}</small></span><span><strong>{deadline.title}</strong><small>{deadline.course} · {deadline.due}</small></span></Link>)}</div></GlassSurface>}{preferences.achievements && <GlassSurface className="aurora-achievement-panel" material="obsidian"><AchievementMedallion cyan alt="Academic achievement medallion" /><div><span className="aurora-overline">Recent achievement</span><h2>Consistent learner</h2><p>{fixture.achievements[0].detail}.</p><Link to="/student/progress">View progress <ChevronRight size={14} /></Link></div></GlassSurface>}</aside></div>

    {preferences.habits && <section className="aurora-habit-strip"><div><span className="aurora-overline">Private workspace summary</span><h2>Study rhythm</h2></div>{fixture.habits.map((habit) => <div className="habit-item" key={habit.label}><span>{habit.label}</span><strong>{habit.value}</strong><small>{habit.detail}</small></div>)}<div className="habit-signal"><Target size={16} /><span>Next class</span><strong>{fixture.nextClass.time} · {fixture.nextClass.location}</strong></div></section>}
    <footer className="aurora-dashboard-footer"><span><Check size={14} /> {visibleCount} of {widgetDefinitions.length} optional widgets shown</span><span>Fictional demo data · server-authoritative workflows preserved</span></footer>
  </section>
}
