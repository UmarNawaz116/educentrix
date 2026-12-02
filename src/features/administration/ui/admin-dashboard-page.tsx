import {
  BookOpenCheckIcon,
  Building2Icon,
  CalendarDaysIcon,
  ChevronRightIcon,
  CircleCheckIcon,
  GraduationCapIcon,
  MegaphoneIcon,
  PlusIcon,
  Settings2Icon,
  UserPlusIcon,
  UsersRoundIcon,
} from "lucide-react"
import { Link } from "react-router-dom"

import {
  adminDashboardFixture as fixture,
  dashboardFixtureMeta,
} from "@/mocks/fixtures/dashboards"
import { Badge } from "@/shared/ui/badge"
import { Button } from "@/shared/ui/button"
import {
  DashboardHeader,
  DashboardWidget,
  MetricBand,
  ProgressList,
} from "@/shared/ui/dashboard"

export function AdminDashboardPage() {
  const metrics = [
    { ...fixture.metrics[0], icon: GraduationCapIcon },
    { ...fixture.metrics[1], icon: UsersRoundIcon },
    { ...fixture.metrics[2], icon: BookOpenCheckIcon },
    { ...fixture.metrics[3], icon: Building2Icon },
  ]
  const managementProgress = fixture.management.map((item) => ({
    label: item.label,
    value: item.progress,
    detail: `${item.value} · ${item.detail}`,
  }))

  return (
    <section className="flex flex-col gap-7 lg:gap-9">
      <DashboardHeader
        eyebrow={`${dashboardFixtureMeta.term} · Institutional operations`}
        title="Institution overview"
        description={`Good morning, ${fixture.administrator.firstName}. Monitor academic setup, people operations, and campus communication across ${fixture.administrator.institution}.`}
        badge={dashboardFixtureMeta.mode}
        action={
          <Button nativeButton={false} render={<Link to="/admin/campus/new" />}>
            <PlusIcon data-icon="inline-start" aria-hidden="true" />
            Publish notice
          </Button>
        }
      />

      <MetricBand metrics={metrics} />

      <div className="grid items-start gap-5 xl:grid-cols-12">
        <DashboardWidget className="xl:col-span-8" title="Management readiness" description="Term setup completion from approved institutional records." action={<Badge variant="secondary">3 areas</Badge>}>
          <ProgressList items={managementProgress} />
        </DashboardWidget>

        <DashboardWidget className="xl:col-span-4" title="Quick administration" description="Frequent institution-level actions." contentClassName="p-0">
          <nav aria-label="Quick administration actions" className="divide-y">
            {[
              { label: "Invite students or faculty", detail: "People and access", to: "/admin/users", icon: UserPlusIcon },
              { label: "Review academic calendar", detail: "Terms and key dates", to: "/admin/terms", icon: CalendarDaysIcon },
              { label: "Manage institution settings", detail: "Preferences and identity", to: "/admin/settings", icon: Settings2Icon },
            ].map((action) => {
              const Icon = action.icon
              return (
                <Link key={action.label} className="group flex min-h-16 items-center gap-3 px-4 py-3 hover:bg-muted/45" to={action.to}>
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground"><Icon className="size-4" aria-hidden="true" /></span>
                  <span className="min-w-0 flex-1"><span className="block text-sm font-medium group-hover:text-primary">{action.label}</span><span className="mt-0.5 block text-xs text-muted-foreground">{action.detail}</span></span>
                  <ChevronRightIcon className="size-4 text-muted-foreground group-hover:text-primary" aria-hidden="true" />
                </Link>
              )
            })}
          </nav>
        </DashboardWidget>

        <DashboardWidget className="xl:col-span-7" title="Campus notices" description="Publishing state and intended audience." action={<Link className="text-sm font-medium text-primary hover:underline" to="/admin/campus">Manage notices</Link>} contentClassName="p-0">
          <div className="divide-y">
            {fixture.notices.map((notice) => (
              <Link key={notice.title} className="group grid gap-3 px-4 py-4 hover:bg-muted/45 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:px-5" to="/admin/campus">
                <div className="min-w-0">
                  <div className="flex items-center gap-2"><MegaphoneIcon className="size-4 shrink-0 text-primary" aria-hidden="true" /><h3 className="truncate text-sm font-medium group-hover:text-primary">{notice.title}</h3></div>
                  <p className="mt-1 pl-6 text-xs text-muted-foreground">{notice.audience} · {notice.when}</p>
                </div>
                <Badge variant={notice.state === "Scheduled" ? "secondary" : notice.state === "Draft" ? "outline" : "default"}>{notice.state}</Badge>
              </Link>
            ))}
          </div>
        </DashboardWidget>

        <DashboardWidget className="xl:col-span-5" title="Recent management activity" description="Fictional audit preview; official audit scope remains contract-dependent." contentClassName="p-0">
          <ol className="divide-y">
            {fixture.activity.map((activity) => (
              <li key={activity.title} className="flex gap-3 px-4 py-4 sm:px-5">
                <CircleCheckIcon className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                <div><p className="text-sm font-medium">{activity.title}</p><p className="mt-1 text-xs text-muted-foreground">{activity.detail}</p></div>
              </li>
            ))}
          </ol>
        </DashboardWidget>
      </div>
    </section>
  )
}
