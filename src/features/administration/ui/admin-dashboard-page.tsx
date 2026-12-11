import {
  ArrowUpRightIcon,
  BookOpenCheckIcon,
  Building2Icon,
  CalendarDaysIcon,
  CheckCircle2Icon,
  ChevronRightIcon,
  GraduationCapIcon,
  MegaphoneIcon,
  PlusIcon,
  Settings2Icon,
  UserPlusIcon,
  UsersRoundIcon,
} from "lucide-react"
import { useQuery } from "@tanstack/react-query"
import { Link } from "react-router-dom"

import { adminDashboardFixture as fixture, dashboardFixtureMeta } from "@/mocks/fixtures/dashboards"
import { apiRequest } from "@/shared/api/client"
import { Badge } from "@/shared/ui/badge"
import { Button } from "@/shared/ui/button"

const metricIcons = [GraduationCapIcon, UsersRoundIcon, BookOpenCheckIcon, Building2Icon] as const
const metricTints = ["violet", "cyan", "jade", "champagne"] as const

function SectionHeading({ title, detail, action }: { title: string; detail: string; action?: React.ReactNode }) {
  return (
    <div className="admin-section-heading">
      <div>
        <h2>{title}</h2>
        <p>{detail}</p>
      </div>
      {action}
    </div>
  )
}

function ReadinessChart() {
  const points = fixture.management.map((item, index) => `${String(index * 110 + 12)},${String(108 - item.progress * 0.72)}`).join(" ")
  return (
    <div className="admin-chart" aria-label="Management readiness trend chart">
      <svg viewBox="0 0 242 120" role="img" aria-labelledby="readiness-chart-title">
        <title id="readiness-chart-title">Management readiness values: 94, 91 and 97 percent</title>
        <defs><linearGradient id="admin-chart-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#83DDF2" stopOpacity=".3" /><stop offset="1" stopColor="#83DDF2" stopOpacity="0" /></linearGradient></defs>
        <path d={`M 12,108 L ${points} L 232,108 Z`} fill="url(#admin-chart-fill)" />
        <polyline points={points} fill="none" stroke="#83DDF2" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        {fixture.management.map((item, index) => <circle key={item.label} cx={index * 110 + 12} cy={108 - item.progress * 0.72} r="4.5" fill="#17182B" stroke="#83DDF2" strokeWidth="3" />)}
      </svg>
      <div className="admin-chart-labels"><span>Onboarding</span><span>Publishing</span><span>Timetable</span></div>
    </div>
  )
}

export function AdminDashboardPage() {
  const dashboard = useQuery({ queryKey: ["admin", "dashboard"], queryFn: () => apiRequest<{ data: { metrics: { users: number; courses: number; publishedEvents: number } } }>({ method: "get", url: "/admin/dashboard" }) })
  const liveMetrics = dashboard.data?.data.metrics
  return (
    <section className="admin-dashboard-page">
      <div className="admin-dashboard-atmosphere" aria-hidden="true"><span /><span /></div>
      <header className="admin-hero">
        <div className="admin-hero-copy">
          <div className="admin-kicker"><span className="admin-kicker-dot" />{dashboardFixtureMeta.term}<span className="admin-kicker-divider" />{dashboardFixtureMeta.mode}</div>
          <h1>Institutional operations,<br /><em>made visible.</em></h1>
          <p>Good morning, {fixture.administrator.firstName}. Keep {fixture.administrator.institution} moving with a clear view of people, academic setup, and campus communication.</p>
          <div className="admin-hero-actions">
            <Button nativeButton={false} render={<Link to="/admin/campus/new" />}><PlusIcon data-icon="inline-start" aria-hidden="true" />Publish notice</Button>
            <Link className="admin-text-link" to="/admin/users">Open directory <ArrowUpRightIcon aria-hidden="true" /></Link>
          </div>
        </div>
        <div className="admin-hero-orbit" aria-hidden="true"><div className="admin-orbit-core"><Building2Icon /></div><span className="admin-orbit-ring admin-orbit-ring-one" /><span className="admin-orbit-ring admin-orbit-ring-two" /><span className="admin-orbit-chip admin-orbit-chip-one">LIVE</span><span className="admin-orbit-chip admin-orbit-chip-two">NORTHSTAR</span></div>
      </header>

      <section className="admin-metric-grid" aria-label="Institution summary">
        {fixture.metrics.map((metric, index) => { const Icon = metricIcons[index] ?? Building2Icon; const tint = metricTints[index] ?? "violet"; const value = index === 1 ? liveMetrics?.users ?? metric.value : index === 2 ? liveMetrics?.courses ?? metric.value : index === 3 ? liveMetrics?.publishedEvents ?? metric.value : metric.value; return <article className={`admin-metric admin-metric-${tint}`} key={metric.label}><div className="admin-metric-icon"><Icon aria-hidden="true" /></div><div><p className="admin-metric-value" data-tabular>{value}</p><h2>{metric.label}</h2><p className="admin-metric-detail">{metric.detail}</p></div></article> })}
      </section>

      <div className="admin-dashboard-grid">
        <section className="admin-panel admin-readiness-panel">
          <SectionHeading title="Operational readiness" detail="A compact view of approved institutional setup." action={<Badge variant="secondary">3 tracked areas</Badge>} />
          <div className="admin-readiness-layout"><ReadinessChart /><div className="admin-readiness-list">{fixture.management.map((item) => <div className="admin-readiness-row" key={item.label}><div className="admin-readiness-row-top"><span>{item.label}</span><strong>{item.value}</strong></div><div className="admin-progress-track"><i style={{ width: `${String(item.progress)}%` }} /></div><small>{item.detail}</small></div>)}</div></div>
        </section>

        <aside className="admin-panel admin-actions-panel"><SectionHeading title="Quick administration" detail="Frequent institution-level actions." /><nav aria-label="Quick administration actions">{[{ label: "Invite students or faculty", detail: "People and access", to: "/admin/users", icon: UserPlusIcon }, { label: "Review academic calendar", detail: "Terms and key dates", to: "/admin/terms", icon: CalendarDaysIcon }, { label: "Manage institution settings", detail: "Preferences and identity", to: "/admin/settings", icon: Settings2Icon }].map((action) => { const Icon = action.icon; return <Link className="admin-action-link" key={action.label} to={action.to}><span className="admin-action-icon"><Icon aria-hidden="true" /></span><span><strong>{action.label}</strong><small>{action.detail}</small></span><ChevronRightIcon className="admin-action-chevron" aria-hidden="true" /></Link> })}</nav></aside>

        <section className="admin-panel admin-notices-panel"><SectionHeading title="Campus pulse" detail="Publishing state and intended audience." action={<Link className="admin-panel-link" to="/admin/campus">Manage notices <ArrowUpRightIcon aria-hidden="true" /></Link>} /><div className="admin-notice-list">{fixture.notices.map((notice) => <Link className="admin-notice-row" key={notice.title} to="/admin/campus"><span className="admin-notice-icon"><MegaphoneIcon aria-hidden="true" /></span><span className="admin-notice-copy"><strong>{notice.title}</strong><small>{notice.audience} · {notice.when}</small></span><Badge variant={notice.state === "Scheduled" ? "secondary" : notice.state === "Draft" ? "outline" : "default"}>{notice.state}</Badge></Link>)}</div></section>

        <section className="admin-panel admin-activity-panel"><SectionHeading title="Recent activity" detail="Fictional audit preview; official audit scope remains contract-dependent." /><ol className="admin-activity-list">{fixture.activity.map((activity) => <li key={activity.title}><CheckCircle2Icon aria-hidden="true" /><span><strong>{activity.title}</strong><small>{activity.detail}</small></span></li>)}</ol><Link className="admin-panel-link admin-activity-link" to="/admin/activity">View activity scope <ArrowUpRightIcon aria-hidden="true" /></Link></section>
      </div>
    </section>
  )
}
