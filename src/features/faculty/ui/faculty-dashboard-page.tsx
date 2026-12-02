import {
  BookOpenIcon,
  CalendarCheck2Icon,
  ChevronRightIcon,
  ClipboardCheckIcon,
  Clock3Icon,
  FileCheck2Icon,
  InfoIcon,
  ShieldCheckIcon,
  UsersRoundIcon,
} from "lucide-react"
import { Link } from "react-router-dom"

import {
  dashboardFixtureMeta,
  facultyDashboardFixture as fixture,
} from "@/mocks/fixtures/dashboards"
import { Alert, AlertDescription, AlertTitle } from "@/shared/ui/alert"
import { Badge } from "@/shared/ui/badge"
import { Button } from "@/shared/ui/button"
import {
  DashboardHeader,
  DashboardWidget,
  MetricBand,
} from "@/shared/ui/dashboard"
import { StatusLabel } from "@/shared/ui/status-label"

export function FacultyDashboardPage() {
  const metrics = [
    { ...fixture.metrics[0], icon: BookOpenIcon },
    { ...fixture.metrics[1], icon: UsersRoundIcon },
    { ...fixture.metrics[2], icon: ClipboardCheckIcon },
    { ...fixture.metrics[3], icon: CalendarCheck2Icon },
  ]

  return (
    <section className="flex flex-col gap-7 lg:gap-9">
      <DashboardHeader
        eyebrow={`${dashboardFixtureMeta.term} · ${fixture.faculty.department}`}
        title={`Teaching overview, Dr. ${fixture.faculty.firstName}`}
        description="Review assigned sections, keep assessment work moving, and follow up on evidence that needs your academic judgment."
        badge={dashboardFixtureMeta.mode}
        action={
          <Button nativeButton={false} render={<Link to="/faculty/assessments" />}>
            <FileCheck2Icon data-icon="inline-start" aria-hidden="true" />
            Create assessment
          </Button>
        }
      />

      <MetricBand metrics={metrics} />

      <div className="grid items-start gap-5 xl:grid-cols-12">
        <DashboardWidget
          className="xl:col-span-8"
          title="Assigned courses & sections"
          description="Teaching ownership returned for the current term."
          action={<Link className="text-sm font-medium text-primary hover:underline" to="/faculty/courses">View courses</Link>}
          contentClassName="p-0"
        >
          <div className="divide-y">
            {fixture.courses.map((course) => (
              <Link key={course.code} className="group grid gap-3 px-4 py-4 hover:bg-muted/45 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:px-5" to={`/faculty/courses/${course.code.toLowerCase().replace(" ", "-")}`}>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline">{course.code}</Badge>
                    <h2 className="font-medium group-hover:text-primary">{course.name}</h2>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">Sections {course.sections} · {course.students} students</p>
                </div>
                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <p className="text-xs text-muted-foreground">{course.next}</p>
                  <ChevronRightIcon className="size-4 text-muted-foreground group-hover:text-primary" aria-hidden="true" />
                </div>
              </Link>
            ))}
          </div>
        </DashboardWidget>

        <DashboardWidget className="xl:col-span-4" title="Grading queue" description="Submissions awaiting your review." action={<Badge variant="secondary">38 total</Badge>} contentClassName="p-0">
          <div className="divide-y">
            {fixture.gradingQueue.map((item) => (
              <Link key={item.title} className="group flex items-start gap-3 px-4 py-4 hover:bg-muted/45" to="/faculty/gradebook">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary font-heading text-sm font-semibold text-secondary-foreground" data-tabular>{item.count}</span>
                <div className="min-w-0"><h3 className="text-sm font-medium group-hover:text-primary">{item.title}</h3><p className="mt-1 text-xs text-muted-foreground">{item.course}</p><p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground"><Clock3Icon className="size-3" aria-hidden="true" />{item.due}</p></div>
              </Link>
            ))}
          </div>
        </DashboardWidget>

        <DashboardWidget className="xl:col-span-5" title="Assessment schedule" description="Published dates for the next two weeks." contentClassName="p-0">
          <ol className="divide-y">
            {fixture.assessments.map((assessment) => (
              <li key={assessment.title} className="grid grid-cols-[4.5rem_minmax(0,1fr)_auto] items-start gap-3 px-4 py-4 sm:px-5">
                <time className="text-xs font-semibold text-muted-foreground" dateTime={`2026-12-${assessment.date.slice(0, 2)}`} data-tabular>{assessment.date}</time>
                <div><p className="text-sm font-medium">{assessment.title}</p><p className="mt-1 text-xs text-muted-foreground">{assessment.course}</p></div>
                <Badge variant="outline">{assessment.type}</Badge>
              </li>
            ))}
          </ol>
        </DashboardWidget>

        <DashboardWidget
          className="xl:col-span-7"
          title="Academic review summary"
          description={`${fixture.riskSummary.suppliedBy} · Generated ${fixture.riskSummary.generatedAt}`}
          action={<Badge variant="outline">Weekly snapshot</Badge>}
        >
          <Alert className="mb-5">
            <InfoIcon aria-hidden="true" />
            <AlertTitle>Decision support, not a decision</AlertTitle>
            <AlertDescription>
              These API-supplied summaries do not diagnose, rank, or penalize students. Review current evidence and follow institution policy before acting.
            </AlertDescription>
          </Alert>
          <div className="grid gap-px overflow-hidden rounded-lg border bg-border sm:grid-cols-3">
            {fixture.riskSummary.groups.map((group, index) => (
              <article key={group.label} className="bg-card p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-heading text-2xl font-semibold" data-tabular>{group.count}</p>
                  <StatusLabel tone={index === 0 ? "risk" : index === 1 ? "warning" : "info"}>{group.label}</StatusLabel>
                </div>
                <p className="mt-3 text-xs leading-5 text-muted-foreground">{group.detail}</p>
              </article>
            ))}
          </div>
          <div className="mt-5 flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-2 text-xs text-muted-foreground"><ShieldCheckIcon className="size-4" aria-hidden="true" />{fixture.riskSummary.scope}</p>
            <Link className="text-sm font-medium text-primary hover:underline" to="/faculty/insights">Review evidence and follow-up</Link>
          </div>
        </DashboardWidget>
      </div>
    </section>
  )
}
