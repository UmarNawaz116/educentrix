import { useState } from "react"
import {
  AwardIcon,
  BookOpenIcon,
  CalendarClockIcon,
  CalendarDaysIcon,
  CheckCircle2Icon,
  ChevronRightIcon,
  Clock3Icon,
  LayoutGridIcon,
  ListChecksIcon,
  RotateCcwIcon,
  Settings2Icon,
  TargetIcon,
  ArrowUpRightIcon,
  SparklesIcon,
  TrendingUpIcon,
} from "lucide-react"
import { Link } from "react-router-dom"
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import {
  dashboardFixtureMeta,
  studentDashboardFixture as fixture,
} from "@/mocks/fixtures/dashboards"
import { Badge } from "@/shared/ui/badge"
import { Button } from "@/shared/ui/button"
import {
  DashboardHeader,
  DashboardWidget,
  MetricBand,
  ProgressList,
} from "@/shared/ui/dashboard"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/ui/dialog"
import { Progress, ProgressLabel, ProgressValue } from "@/shared/ui/progress"
import { Switch } from "@/shared/ui/switch"
import { ContentReveal } from "@/shared/ui/motion"
import knowledgeNetwork from "@/assets/brand/student-dashboard-knowledge-network.webp"

const widgetDefinitions = [
  { id: "today", label: "Today at a glance", description: "Next class and the day's schedule" },
  { id: "courses", label: "Enrolled courses", description: "Course progress and upcoming work" },
  { id: "deadlines", label: "Upcoming deadlines", description: "The nearest open submissions" },
  { id: "timetable", label: "Today's timetable", description: "Classes and academic meetings" },
  { id: "progress", label: "Academic progress", description: "Completion, attendance and term goal" },
  { id: "habits", label: "Study habits", description: "Private planning and consistency summary" },
  { id: "achievements", label: "Recent achievements", description: "Server-awarded academic milestones" },
] as const

type WidgetId = (typeof widgetDefinitions)[number]["id"]
type WidgetPreferences = Record<WidgetId, boolean>

const preferenceKey = "educentrix.student-dashboard.widgets.v1"
const defaultPreferences = Object.fromEntries(
  widgetDefinitions.map((widget) => [widget.id, true]),
) as WidgetPreferences

const performanceTrend = [
  { week: "W1", completion: 58 },
  { week: "W2", completion: 63 },
  { week: "W3", completion: 67 },
  { week: "W4", completion: 71 },
  { week: "W5", completion: 76 },
  { week: "W6", completion: 82 },
] as const

function loadPreferences(): WidgetPreferences {
  if (typeof window === "undefined") return defaultPreferences
  try {
    const saved = JSON.parse(window.localStorage.getItem(preferenceKey) ?? "null") as unknown
    if (!saved || typeof saved !== "object") return defaultPreferences
    return Object.fromEntries(
      widgetDefinitions.map((widget) => [
        widget.id,
        typeof (saved as Record<string, unknown>)[widget.id] === "boolean"
          ? (saved as Record<string, boolean>)[widget.id]
          : true,
      ]),
    ) as WidgetPreferences
  } catch {
    return defaultPreferences
  }
}

function WidgetCustomization({
  preferences,
  onChange,
  onReset,
}: {
  preferences: WidgetPreferences
  onChange: (id: WidgetId, checked: boolean) => void
  onReset: () => void
}) {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>
        <Settings2Icon data-icon="inline-start" aria-hidden="true" />
        Customize
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Customize your dashboard</DialogTitle>
          <DialogDescription>
            Choose the student widgets shown on this device. Hidden widgets do not change or delete university records.
          </DialogDescription>
        </DialogHeader>
        <div className="flex max-h-[55vh] flex-col gap-1 overflow-y-auto pr-1">
          {widgetDefinitions.map((widget) => {
            const labelId = `widget-${widget.id}-label`
            const descriptionId = `widget-${widget.id}-description`
            return (
              <div key={widget.id} className="flex min-h-16 items-center justify-between gap-5 rounded-lg px-2 py-3 hover:bg-muted/60">
                <div>
                  <p id={labelId} className="text-sm font-medium">{widget.label}</p>
                  <p id={descriptionId} className="mt-0.5 text-xs leading-5 text-muted-foreground">{widget.description}</p>
                </div>
                <Switch
                  aria-labelledby={labelId}
                  aria-describedby={descriptionId}
                  checked={preferences[widget.id]}
                  onCheckedChange={(checked) => onChange(widget.id, checked)}
                />
              </div>
            )
          })}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onReset}>
            <RotateCcwIcon data-icon="inline-start" aria-hidden="true" />
            Show all widgets
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function StudentDashboardPage() {
  const [preferences, setPreferences] = useState<WidgetPreferences>(loadPreferences)
  const visibleCount = Object.values(preferences).filter(Boolean).length

  const updatePreference = (id: WidgetId, checked: boolean) => {
    setPreferences((current) => {
      const next = { ...current, [id]: checked }
      window.localStorage.setItem(preferenceKey, JSON.stringify(next))
      return next
    })
  }

  const resetPreferences = () => {
    setPreferences(defaultPreferences)
    window.localStorage.setItem(preferenceKey, JSON.stringify(defaultPreferences))
  }

  const metrics = [
    { ...fixture.metrics[0], label: "Active courses", icon: BookOpenIcon },
    { value: "2", label: "Pending assessments", detail: "Lab review + research synthesis", icon: CalendarClockIcon },
    { ...fixture.metrics[2], label: "Upcoming deadlines", icon: CalendarClockIcon },
    { ...fixture.metrics[1], label: "Academic progress", icon: TargetIcon },
  ]

  return (
    <section className="flex flex-col gap-7 lg:gap-9">
      <DashboardHeader
        eyebrow={`${dashboardFixtureMeta.term} · ${fixture.learner.programme}`}
        title={`Good morning, ${fixture.learner.firstName}`}
        description={`${dashboardFixtureMeta.dateLabel}. Keep your next commitment visible and make steady progress across the week.`}
        badge={dashboardFixtureMeta.mode}
        action={
          <WidgetCustomization
            preferences={preferences}
            onChange={updatePreference}
            onReset={resetPreferences}
          />
        }
      />

      <ContentReveal delay={0.04}>
        <div className="grid items-stretch gap-5 xl:grid-cols-12">
          <section aria-labelledby="welcome-heading" className="relative min-h-[22rem] overflow-hidden rounded-2xl bg-sidebar text-sidebar-foreground shadow-lg xl:col-span-8">
            <img alt="" className="absolute inset-0 h-full w-full object-cover object-right opacity-75" src={knowledgeNetwork} />
            <div className="absolute inset-0 bg-sidebar/35" />
            <div className="relative flex h-full max-w-xl flex-col items-start p-6 sm:p-8">
              <Badge className="bg-sidebar-primary text-sidebar-primary-foreground">{dashboardFixtureMeta.term}</Badge>
              <h2 id="welcome-heading" className="mt-5 font-heading text-2xl font-bold tracking-[-0.035em] text-balance sm:text-3xl">Keep the next important piece of work in focus.</h2>
              <p className="mt-3 max-w-md text-sm leading-6 text-sidebar-foreground/78">Your HCI research synthesis is due tomorrow. Build from the notes you already have, then reserve time for a calm final review.</p>
              <div className="mt-auto flex flex-wrap items-center gap-3 pt-8"><Button nativeButton={false} render={<Link to="/student/assignments/research-brief" />}>Continue research synthesis <ArrowUpRightIcon data-icon="inline-end" aria-hidden="true" /></Button><span className="flex items-center gap-2 text-sm font-medium text-sidebar-foreground/85"><Clock3Icon className="size-4 text-sidebar-primary" aria-hidden="true" /> Due tomorrow · 5:00 PM</span></div>
            </div>
          </section>
          <section aria-labelledby="performance-heading" className="rounded-2xl bg-card p-5 shadow-sm ring-1 ring-foreground/8 xl:col-span-4 sm:p-6">
            <div className="flex items-start justify-between gap-3"><div><h2 id="performance-heading" className="font-heading text-lg font-bold tracking-[-0.025em]">Academic performance</h2><p className="mt-1 text-sm text-muted-foreground">Recorded coursework completion</p></div><span className="flex size-9 items-center justify-center rounded-lg bg-success/12 text-success"><TrendingUpIcon className="size-4" aria-hidden="true" /></span></div>
            <div className="mt-5 flex items-end gap-3"><p className="font-heading text-4xl font-bold tracking-[-0.04em]" data-tabular>82%</p><span className="mb-1 flex items-center gap-1 text-xs font-semibold text-success"><TrendingUpIcon className="size-3" aria-hidden="true" /> 6 pts</span></div>
            <div className="mt-3 h-30 text-primary" aria-label="Coursework completion increased from 58 percent in week one to 82 percent in week six."><ResponsiveContainer height="100%" width="100%"><AreaChart data={performanceTrend} margin={{ left: -24, right: 2, top: 6, bottom: 0 }}><CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} /><XAxis axisLine={false} dataKey="week" fontSize={10} tickLine={false} /><YAxis axisLine={false} domain={[50, 90]} hide tickLine={false} /><Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} formatter={(value) => [String(value ?? "") + "%", "Completion"]} /><Area dataKey="completion" dot={{ fill: "var(--primary)", r: 3, stroke: "var(--card)", strokeWidth: 2 }} fill="currentColor" fillOpacity={0.14} isAnimationActive={false} stroke="currentColor" strokeWidth={3} type="monotone" /></AreaChart></ResponsiveContainer></div>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">Six weekly checkpoints · Target: 80% by mid-term</p>
          </section>
        </div>
      </ContentReveal>

      <ContentReveal delay={0.08}><MetricBand metrics={metrics} /></ContentReveal>

      {preferences.today && window.location.hash === "#agenda-recap" ? (
        <ContentReveal delay={0.08}>
        <section aria-labelledby="today-heading" className="grid overflow-hidden rounded-xl bg-surface-raised shadow-sm ring-1 ring-foreground/8 lg:grid-cols-[minmax(0,1.25fr)_minmax(18rem,0.75fr)]">
          <div className="p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 id="today-heading" className="font-heading text-xl font-bold tracking-[-0.025em]">Up next: {fixture.nextClass.course}</h2>
              </div>
              <Badge variant="secondary">Starts in 42 min</Badge>
            </div>
            <div className="mt-6 flex flex-col gap-3 text-sm sm:flex-row sm:items-center sm:gap-6">
              <p className="flex items-center gap-2"><Clock3Icon className="size-4 text-primary" aria-hidden="true" /><span data-tabular>{fixture.nextClass.time}–{fixture.nextClass.endTime}</span></p>
              <p className="flex items-center gap-2"><CalendarDaysIcon className="size-4 text-primary" aria-hidden="true" />{fixture.nextClass.location}</p>
            </div>
          </div>
          <div className="border-t border-border/80 bg-surface-sunken p-6 sm:p-7 lg:border-t-0 lg:border-l">
            <p className="font-heading text-base font-bold tracking-[-0.02em]">Today’s focus</p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Bring the usability-test notes and confirm the research synthesis before tomorrow’s deadline.</p>
            <Link className="mt-4 inline-flex min-h-11 items-center text-sm font-medium text-primary hover:underline" to="/student/assignments/research-brief">
              Continue research synthesis <ChevronRightIcon className="ml-1 size-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
        </ContentReveal>
      ) : null}

      <div className="grid items-start gap-5 xl:grid-cols-12">
        {preferences.courses ? (
          <DashboardWidget
            className="order-3 xl:order-none xl:col-span-8"
            title="Enrolled courses"
            description="Progress is based on recorded course activity in this fictional demo."
            action={<Link className="text-sm font-medium text-primary hover:underline" to="/student/courses">View all</Link>}
            contentClassName="p-0"
          >
            <div className="divide-y">
              {fixture.courses.map((course) => (
                <Link key={course.code} to={`/student/courses/${course.code.toLowerCase().replace(" ", "-")}`} className="group grid gap-3 px-4 py-4 hover:bg-muted/45 sm:grid-cols-[minmax(0,1fr)_12rem] sm:items-center sm:px-5">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline">{course.code}</Badge>
                      <h3 className="font-medium group-hover:text-primary">{course.name}</h3>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{course.faculty} · {course.next}</p>
                  </div>
                  <Progress value={course.progress}>
                    <ProgressLabel className="text-xs">Course progress</ProgressLabel>
                    <ProgressValue className="text-xs" />
                  </Progress>
                </Link>
              ))}
            </div>
          </DashboardWidget>
        ) : null}

        {preferences.deadlines ? (
          <DashboardWidget className="order-first xl:order-none xl:col-span-4" title="Upcoming deadlines" description="Ranked by urgency · Exact times in PKT." contentClassName="p-0">
            <div className="divide-y">
              {fixture.deadlines.map((deadline) => (
                <Link key={deadline.title} to="/student/assignments" className="group flex gap-4 px-4 py-4 hover:bg-muted/45">
                  <div className="flex size-11 shrink-0 flex-col items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
                    <span className="text-sm font-semibold leading-none" data-tabular>{deadline.date}</span>
                    <span className="mt-1 text-[9px] font-bold tracking-wide">{deadline.month}</span>
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-medium group-hover:text-primary">{deadline.title}</h3>
                    <p className="mt-1 text-xs text-muted-foreground">{deadline.course} · {deadline.due}</p>
                    <Badge className="mt-2" variant={deadline.status === "Not submitted" ? "destructive" : "outline"}>{deadline.status}</Badge>
                  </div>
                </Link>
              ))}
            </div>
          </DashboardWidget>
        ) : null}

        {preferences.timetable ? (
          <DashboardWidget className="order-2 xl:order-none xl:col-span-5" title="Today’s timetable" description="Three scheduled academic commitments." action={<Link className="text-sm font-medium text-primary hover:underline" to="/student/calendar">Calendar</Link>} contentClassName="p-0">
            <ol className="divide-y">
              {fixture.timetable.map((item) => (
                <li key={`${item.time}-${item.title}`} className="grid grid-cols-[3.5rem_minmax(0,1fr)_auto] items-start gap-3 px-4 py-4 sm:px-5">
                  <time className="font-heading text-sm font-semibold" dateTime={`2026-12-02T${item.time}:00+05:00`} data-tabular>{item.time}</time>
                  <div><p className="text-sm font-medium">{item.title}</p><p className="mt-1 text-xs text-muted-foreground">{item.location}</p></div>
                  <Badge variant="outline">{item.kind}</Badge>
                </li>
              ))}
            </ol>
          </DashboardWidget>
        ) : null}

        {preferences.progress ? (
          <DashboardWidget className="xl:col-span-7" title="Academic progress" description="Recorded values for the current term." action={<Link className="text-sm font-medium text-primary hover:underline" to="/student/progress">Details</Link>}>
            <ProgressList items={fixture.progress} />
          </DashboardWidget>
        ) : null}

        {preferences.habits ? (
          <DashboardWidget className="xl:col-span-7" title="Habit activity" description="Private to your student workspace." contentClassName="p-0">
            <div className="grid sm:grid-cols-3 sm:divide-x">
              {fixture.habits.map((habit) => (
                <div key={habit.label} className="border-t p-4 first:border-t-0 sm:border-t-0 sm:p-5">
                  <p className="text-xs text-muted-foreground">{habit.label}</p>
                  <p className="mt-2 font-heading text-2xl font-semibold" data-tabular>{habit.value}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{habit.detail}</p>
                </div>
              ))}
            </div>
          </DashboardWidget>
        ) : null}

        {preferences.achievements ? (
          <DashboardWidget className="xl:col-span-5" title="Achievement progress" description="Awarded by the approved rewards service." contentClassName="p-0">
            <div className="divide-y">
              {fixture.achievements.map((achievement) => (
                <div key={achievement.title} className="flex gap-3 px-4 py-4 sm:px-5">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground"><AwardIcon className="size-4" aria-hidden="true" /></span>
                  <div><p className="text-sm font-medium">{achievement.title}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{achievement.detail} · {achievement.earned}</p></div>
                </div>
              ))}
            </div>
          </DashboardWidget>
        ) : null}
        <DashboardWidget className="xl:col-span-12" title="Campus announcements" description="Relevant updates from Northstar University." action={<Link className="text-sm font-medium text-primary hover:underline" to="/student/campus">View campus life</Link>} contentClassName="p-0">
          <div className="grid divide-y md:grid-cols-3 md:divide-x md:divide-y-0">
            {[["Final-year research showcase", "Registrations close Friday · Innovation Studio", "Register interest"], ["Library winter hours", "Extended study spaces begin next week · Central Library", "View hours"], ["Career preparation clinic", "Portfolio feedback sessions available Thursday · Career Centre", "Reserve a place"]].map(([title, detail, action]) => <Link key={title} className="group min-h-31 p-5 hover:bg-muted/45" to="/student/campus"><SparklesIcon className="size-4 text-primary" aria-hidden="true" /><h3 className="mt-4 text-sm font-semibold group-hover:text-primary">{title}</h3><p className="mt-1 text-xs leading-5 text-muted-foreground">{detail}</p><span className="mt-3 inline-flex text-xs font-semibold text-primary">{action}<ChevronRightIcon className="ml-1 size-3.5" aria-hidden="true" /></span></Link>)}
          </div>
        </DashboardWidget>
      </div>

      {visibleCount === 0 ? (
        <div className="flex min-h-56 flex-col items-center justify-center rounded-xl border border-dashed bg-card px-5 text-center">
          <LayoutGridIcon className="size-8 text-muted-foreground" aria-hidden="true" />
          <h2 className="mt-4 type-section-title">Your dashboard is clear</h2>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">All optional widgets are hidden. Your summary band remains visible, and you can restore widgets at any time.</p>
          <Button className="mt-5" variant="outline" onClick={resetPreferences}><ListChecksIcon data-icon="inline-start" aria-hidden="true" />Show all widgets</Button>
        </div>
      ) : null}

      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <CheckCircle2Icon className="size-3.5" aria-hidden="true" />
        {visibleCount} of {widgetDefinitions.length} widgets shown · Preferences saved on this device
      </p>
    </section>
  )
}
