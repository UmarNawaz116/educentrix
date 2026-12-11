/* eslint-disable jsx-a11y/label-has-associated-control, jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions, @typescript-eslint/no-floating-promises, @typescript-eslint/no-misused-promises */
import { useDeferredValue, useEffect, useMemo, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import {
  ArrowUpRightIcon,
  CalendarPlusIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CircleCheckIcon,
  MoreHorizontalIcon,
  PlusIcon,
  SearchIcon,
  XIcon,
  UsersRoundIcon,
} from "lucide-react"
import { Link, useLocation, useNavigate } from "react-router-dom"

import type { CampusEvent } from "@/mocks/fixtures/campus-events"
import { AdminUserDetailPage, AdminUserManagementPage } from "@/features/administration/ui/admin-user-management-page"
import { AdminUserCreateForm } from "@/features/administration/ui/admin-user-create-form"
import { AdminAllocationPage } from "@/features/administration/ui/admin-allocation-page"
import { AdminEnrollmentPage } from "@/features/administration/ui/admin-enrollment-page"
import { apiRequest } from "@/shared/api/client"
import { Badge } from "@/shared/ui/badge"
import { Button } from "@/shared/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card"
import { Input } from "@/shared/ui/input"
import { PageEmpty, PageLoading } from "@/shared/ui/page-state"

type DirectoryUser = {
  id: string
  name: string
  email: string
  role: "Student" | "Faculty" | "Administrator"
  department: string
  status: "Active" | "Invited" | "Suspended"
}

const pageNames: Record<string, { title: string; description: string }> = {
  departments: {
    title: "Departments",
    description: "Academic units, heads, and operating status.",
  },
  programs: {
    title: "Academic programs",
    description: "Program structures and published offerings.",
  },
  terms: {
    title: "Semester management",
    description: "Term dates, milestones, and publication windows.",
  },
  courses: {
    title: "Course management",
    description: "Course catalog, ownership, and availability.",
  },
  sections: {
    title: "Section management",
    description: "Teaching sections, capacity, and allocations.",
  },
  enrollments: {
    title: "Enrollment management",
    description: "Student registration changes requiring review.",
  },
  timetable: {
    title: "Timetable management",
    description: "Published teaching allocations and rooms.",
  },
  analytics: {
    title: "Institutional analytics",
    description: "Demo indicators for academic operations.",
  },
  roles: {
    title: "Roles and permissions",
    description:
      "Proposed interface — server authorization remains authoritative.",
  },
  activity: {
    title: "Administrative activity",
    description: "Extended feature — audit data depends on backend support.",
  },
  settings: {
    title: "Institution settings",
    description: "Institution-level display and operating preferences.",
  },
  profile: {
    title: "Administrator profile",
    description: "Your professional identity and appearance preferences.",
  },
}

function SectionHeader({
  title,
  description,
  action,
}: {
  title: string
  description: string
  action?: React.ReactNode
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 border-b pb-5">
      <div>
        <h1 className="type-page-title">{title}</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">{description}</p>
      </div>
      {action}
    </header>
  )
}

function StatusBadge({ status }: { status: DirectoryUser["status"] }) {
  return (
    <Badge
      variant={
        status === "Active"
          ? "secondary"
          : status === "Suspended"
            ? "destructive"
            : "outline"
      }
    >
      {status}
    </Badge>
  )
}

export function ManagementTable({
  title,
  description,
  role,
}: {
  title: string
  description: string
  role?: DirectoryUser["role"]
}) {
  const directory = useQuery({ queryKey: ["admin", "users"], queryFn: () => apiRequest<{ data: { id: string; displayName: string; email: string; role: string; departmentId: string | null; status: string }[] }>({ method: "get", url: "/admin/users" }) })
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState<"All" | DirectoryUser["status"]>("All")
  const [page, setPage] = useState(1)
  const [selectedUser, setSelectedUser] = useState<DirectoryUser | null>(null)
  const deferredQuery = useDeferredValue(query)
  const directoryRows = useMemo<DirectoryUser[]>(() => (directory.data?.data ?? []).map((user) => ({ id: user.id, name: user.displayName, email: user.email, role: user.role === "faculty" ? "Faculty" : user.role === "admin" ? "Administrator" : "Student", department: user.departmentId?.replace("dept-", "") ?? "Unassigned", status: user.status === "suspended" ? "Suspended" : user.status === "invited" ? "Invited" : "Active" })), [directory.data?.data])
  const rows = useMemo(
    () =>
      directoryRows.filter(
        (user) =>
          (!role || user.role === role) &&
          (status === "All" || user.status === status) &&
          `${user.name} ${user.email} ${user.department}`
            .toLowerCase()
            .includes(deferredQuery.toLowerCase()),
      ),
    [deferredQuery, directoryRows, role, status],
  )
  const visibleRows = rows.slice((page - 1) * 4, page * 4)
  const pages = Math.max(1, Math.ceil(rows.length / 4))

  if (directory.isLoading) return <PageLoading label="Loading institutional directory" />
  if (directory.isError) return <PageEmpty title="Directory unavailable" description="The administrator directory could not be loaded from the authorized API." />

  return (
    <section className="admin-management-page flex flex-col gap-6">
      <SectionHeader
        title={title}
        description={description}
        action={
          <Button>
            <PlusIcon data-icon="inline-start" aria-hidden="true" />
            Invite user
          </Button>
        }
      />
      <div className="admin-management-tabs" role="tablist" aria-label="Directory views">
        <Link className={!role ? "is-active" : ""} to="/admin/users">All people</Link>
        <Link className={role === "Student" ? "is-active" : ""} to="/admin/students">Students</Link>
        <Link className={role === "Faculty" ? "is-active" : ""} to="/admin/faculty">Faculty</Link>
      </div>
      <Card className="admin-management-card">
        <CardHeader className="gap-4 md:flex md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle>Directory</CardTitle>
            <CardDescription>
              Fictional demo records. Changes here do not grant system access.
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <label className="sr-only" htmlFor="directory-search">
              Search directory
            </label>
            <div className="relative">
              <SearchIcon
                className="absolute top-3 left-3 size-4 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="directory-search"
                className="pl-9"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setPage(1)
                }}
                placeholder="Search people"
              />
            </div>
            <label className="sr-only" htmlFor="directory-status">
              Filter status
            </label>
            <select
              id="directory-status"
              className="h-10 rounded-md border bg-background px-3 text-sm"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as typeof status)
                setPage(1)
              }}
            >
              <option>All</option>
              <option>Active</option>
              <option>Invited</option>
              <option>Suspended</option>
            </select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full min-w-160 text-left text-sm">
              <thead className="border-y text-xs text-muted-foreground">
                <tr>
                  <th className="px-3 py-3 font-medium">
                    <input aria-label="Select visible users" type="checkbox" />
                  </th>
                  <th className="px-3 py-3 font-medium">Person</th>
                  <th className="px-3 py-3 font-medium">Role</th>
                  <th className="px-3 py-3 font-medium">Department</th>
                  <th className="px-3 py-3 font-medium">Status</th>
                  <th className="px-3 py-3">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {visibleRows.map((user) => (
                  <tr key={user.id} className="border-b last:border-0">
                    <td className="px-3 py-4">
                      <input
                        aria-label={`Select ${user.name}`}
                        type="checkbox"
                      />
                    </td>
                    <td className="px-3 py-4">
                      <Link
                        className="font-medium hover:text-primary"
                        to={`/admin/users/${user.id}`}
                      >
                        {user.name}
                      </Link>
                      <span className="mt-1 block text-xs text-muted-foreground">
                        {user.email} · {user.id}
                      </span>
                    </td>
                    <td className="px-3 py-4">{user.role}</td>
                    <td className="px-3 py-4">{user.department}</td>
                    <td className="px-3 py-4">
                      <StatusBadge status={user.status} />
                    </td>
                    <td className="px-3 py-4 text-right">
                      <Button
                        aria-label={`More actions for ${user.name}`}
                        size="icon-sm"
                        variant="ghost"
                        onClick={() => setSelectedUser(user)}
                      >
                        <MoreHorizontalIcon aria-hidden="true" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {visibleRows.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No people match these filters. Clear a filter or broaden your
              search.
            </p>
          ) : null}
          <footer className="mt-4 flex items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              {rows.length} result{rows.length === 1 ? "" : "s"} · Page {page}{" "}
              of {pages}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page === 1}
                onClick={() => setPage((current) => current - 1)}
              >
                <ChevronLeftIcon data-icon="inline-start" aria-hidden="true" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page === pages}
                onClick={() => setPage((current) => current + 1)}
              >
                Next
                <ChevronRightIcon data-icon="inline-end" aria-hidden="true" />
              </Button>
            </div>
          </footer>
        </CardContent>
      </Card>
      {selectedUser ? <div className="admin-drawer-backdrop" role="button" tabIndex={0} aria-label="Close selected record" onClick={() => setSelectedUser(null)} onKeyDown={(event) => { if (event.key === "Escape" || event.key === "Enter") setSelectedUser(null) }}><aside className="admin-record-drawer" role="dialog" aria-modal="true" aria-labelledby="admin-record-title" onClick={(event) => event.stopPropagation()}><div className="admin-drawer-topline"><span>Selected record</span><Button aria-label="Close selected record" size="icon-sm" variant="ghost" onClick={() => setSelectedUser(null)}><XIcon aria-hidden="true" /></Button></div><div className="admin-record-avatar">{selectedUser.name.slice(0, 1)}</div><h2 id="admin-record-title">{selectedUser.name}</h2><p className="admin-record-email">{selectedUser.email}</p><div className="admin-record-status"><StatusBadge status={selectedUser.status} /><span>{selectedUser.role}</span></div><dl className="admin-record-details"><div><dt>Department</dt><dd>{selectedUser.department}</dd></div><div><dt>Record ID</dt><dd>{selectedUser.id}</dd></div><div><dt>Access note</dt><dd>Server authorization remains authoritative.</dd></div></dl><Link className="admin-drawer-primary" to={`/admin/users/${selectedUser.id}`}>Open full record <ChevronRightIcon aria-hidden="true" /></Link></aside></div> : null}
    </section>
  )
}

function EventForm({
  event,
  onSaved,
}: {
  event: CampusEvent | undefined
  onSaved: (result: CampusEvent) => void
}) {
  const navigate = useNavigate()
  const [form, setForm] = useState<CampusEvent>(
    event ?? {
      id: "",
      title: "",
      category: "Academic",
      description: "",
      date: "",
      time: "",
      venue: "",
      organizer: "",
      imageUrl: "",
      status: "Published",
    },
  )
  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)
  const update = (key: keyof CampusEvent, value: string) =>
    setForm((current) => ({ ...current, [key]: value }))
  async function submit(eventSubmit: React.SubmitEvent<HTMLFormElement>) {
    eventSubmit.preventDefault()
    if (
      !form.title ||
      !form.description ||
      !form.date ||
      !form.time ||
      !form.venue ||
      !form.organizer
    ) {
      setError("Complete the six required fields before publishing.")
      return
    }
    setSaving(true)
    setError("")
    try {
      const result = await apiRequest<{ data: CampusEvent }>({
        method: event ? "patch" : "post",
        url: event
          ? `/admin/campus/events/${event.id}`
          : "/admin/campus/events",
        data: { ...form, id: form.id || crypto.randomUUID() },
      })
      onSaved(result.data)
      navigate("/admin/campus", { replace: true })
    } catch {
      setError(
        "The event could not be saved. Check your connection and try again.",
      )
    } finally {
      setSaving(false)
    }
  }
  return (
    <section className="admin-event-editor flex max-w-5xl flex-col gap-6">
      <SectionHeader
        title={event ? "Edit campus event" : "Publish a campus event"}
        description="Six required fields keep this FYP publishing workflow concise enough to complete in under two minutes."
      />
      <div className="admin-event-editor-grid">
      <Card className="admin-event-form-card">
        <CardHeader>
          <CardTitle>Event details</CardTitle>
          <CardDescription>
            Published demo events are shown in the student campus panel.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            className="grid gap-5 sm:grid-cols-2"
            onSubmit={(eventSubmit) => void submit(eventSubmit)}
            noValidate
          >
            <label className="flex flex-col gap-2 text-sm font-medium sm:col-span-2">
              Title
              <Input
                value={form.title}
                onChange={(e) => update("title", e.target.value)}
                aria-invalid={Boolean(error && !form.title)}
              />
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium">
              Category
              <select
                className="h-10 rounded-md border bg-background px-3 text-sm"
                value={form.category}
                onChange={(e) => update("category", e.target.value)}
              >
                <option>Academic</option>
                <option>Community</option>
                <option>Career</option>
                <option>Sports</option>
              </select>
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium">
              Organizer
              <Input
                value={form.organizer}
                onChange={(e) => update("organizer", e.target.value)}
              />
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium sm:col-span-2">
              Description
              <textarea
                className="min-h-28 rounded-md border bg-background p-3 text-sm"
                value={form.description}
                onChange={(e) => update("description", e.target.value)}
              />
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium">
              Date
              <Input
                type="date"
                value={form.date}
                onChange={(e) => update("date", e.target.value)}
              />
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium">
              Time
              <Input
                type="time"
                value={form.time}
                onChange={(e) => update("time", e.target.value)}
              />
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium">
              Venue
              <Input
                value={form.venue}
                onChange={(e) => update("venue", e.target.value)}
              />
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium">
              Optional image URL
              <Input
                type="url"
                value={form.imageUrl}
                onChange={(e) => update("imageUrl", e.target.value)}
              />
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium">
              Publication state
              <select className="h-10 rounded-md border bg-background px-3 text-sm" value={form.status} onChange={(e) => update("status", e.target.value)}>
                <option>Draft</option>
                <option>Published</option>
                <option>Cancelled</option>
                <option>Archived</option>
              </select>
            </label>
            {error ? (
              <p
                className="text-sm text-destructive sm:col-span-2"
                role="alert"
              >
                {error}
              </p>
            ) : null}
            <div className="flex flex-wrap gap-3 sm:col-span-2">
              <Button type="submit" disabled={saving}>
                {saving
                  ? "Publishing…"
                  : event
                    ? "Save changes"
                    : "Publish event"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/admin/campus")}
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
      <Card className="admin-event-preview-card">
        <CardHeader><CardTitle>Live preview</CardTitle><CardDescription>How this notice will appear in the campus feed.</CardDescription></CardHeader>
        <CardContent><div className="admin-event-preview"><div className="admin-event-preview-art"><CalendarPlusIcon aria-hidden="true" /></div><Badge variant={form.status === "Published" ? "secondary" : "outline"}>{form.status}</Badge><h3>{form.title || "Untitled campus event"}</h3><p>{form.description || "Add a concise description to help students understand this notice."}</p><div className="admin-event-preview-meta"><span>{form.date || "Date pending"}</span><span>{form.time || "Time pending"}</span><span>{form.venue || "Venue pending"}</span></div></div></CardContent>
      </Card>
      </div>
    </section>
  )
}

function CampusEvents() {
  const [events, setEvents] = useState<CampusEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState("All")
  useEffect(() => {
    let alive = true
    apiRequest<{ data: CampusEvent[] }>({
      method: "get",
      url: "/campus/events",
    })
      .then((result) => {
        if (alive) setEvents(result.data)
      })
      .catch(() => {
        if (alive) setFailed(true)
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [])
  if (loading)
    return <p className="text-muted-foreground">Loading campus events…</p>
  if (failed)
    return (
      <p role="alert" className="text-destructive">
        Campus events could not be loaded. Refresh to try again.
      </p>
    )
  return (
    <section className="admin-campus-page flex flex-col gap-6">
      <SectionHeader
        title="Campus Notice Board"
        description="Publish and maintain institution-wide events. This is a frontend demo workflow, not an authorization control."
        action={
          <Button render={<Link to="/admin/campus/new" />}>
            <CalendarPlusIcon data-icon="inline-start" aria-hidden="true" />
            Publish event
          </Button>
        }
      />
      <div className="admin-event-toolbar"><div className="admin-event-search"><SearchIcon aria-hidden="true" /><Input aria-label="Search campus events" placeholder="Search notices, venues or organisers" value={query} onChange={(event) => setQuery(event.target.value)} /></div><label className="sr-only" htmlFor="event-status-filter">Filter event status</label><select id="event-status-filter" value={status} onChange={(event) => setStatus(event.target.value)}><option>All</option><option>Published</option><option>Draft</option><option>Scheduled</option><option>Cancelled</option></select></div>
      <div className="admin-event-grid">
        {events.filter((event) => (status === "All" || event.status === status) && `${event.title} ${event.venue} ${event.organizer}`.toLowerCase().includes(query.toLowerCase())).map((event) => (
          <Card className="admin-event-card" key={event.id}>
            <CardHeader>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <CardTitle>{event.title}</CardTitle>
                  <CardDescription>
                    {event.category} · {event.date} · {event.time}
                  </CardDescription>
                </div>
                <Badge variant="secondary">{event.status}</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="admin-event-card-art"><CalendarPlusIcon aria-hidden="true" /></div><p className="text-muted-foreground">{event.description}</p>
              <p className="mt-4 text-sm">
                {event.venue} · {event.organizer}
              </p>
              <Link
                className="mt-4 inline-flex text-sm font-medium text-primary hover:underline"
                to={`/admin/campus/${event.id}/edit`}
              >
                Edit event
                <ArrowUpRightIcon className="ml-1 size-4" aria-hidden="true" />
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  )
}

function Dashboard() {
  const dashboard = useQuery({ queryKey: ["admin", "dashboard"], queryFn: () => apiRequest<{ data: { asOf: string; metrics: { users: number; courses: number; publishedEvents: number } } }>({ method: "get", url: "/admin/dashboard" }) })
  if (dashboard.isLoading) return <PageLoading label="Loading institutional overview" />
  if (dashboard.isError) return <PageEmpty title="Institution overview unavailable" description="Authorized aggregate metrics could not be loaded." />
  const metrics = dashboard.data?.data.metrics
  if (!metrics) return <PageEmpty title="Institution overview unavailable" description="The administrator API returned no aggregate metrics." />
  return (
    <section className="flex flex-col gap-7">
      <SectionHeader
        title="Institution overview"
        description="A concise operating view for Spring 2027. All figures are fictional demo data."
        action={
          <Button render={<Link to="/admin/campus/new" />}>
            <PlusIcon data-icon="inline-start" aria-hidden="true" />
            Publish event
          </Button>
        }
      />
      <div className="grid gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-2 xl:grid-cols-4">
         {[
           [String(metrics.users), "Authorized directory users", "Supplied by the admin API"],
           [String(metrics.courses), "Courses in catalog", "Supplied by the admin API"],
           [String(metrics.publishedEvents), "Published campus events", "Shared event feed"],
           ["—", "Faculty / enrollment totals", "Not supplied by the current contract"],
        ].map(([value, label, helper]) => (
          <div key={label} className="bg-card p-5">
            <p className="font-heading text-3xl font-semibold" data-tabular>
              {value}
            </p>
            <p className="mt-2 font-medium">{label}</p>
            <p className="mt-1 text-sm text-muted-foreground">{helper}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
        <Card>
          <CardHeader>
            <CardTitle>Academic engagement</CardTitle>
            <CardDescription>
              Seven-day participation pattern across active courses.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div
              className="flex h-38 items-end gap-2"
              aria-label="Academic engagement trend: participation is highest on Thursday"
            >
              <span className="h-[42%] flex-1 rounded-t bg-primary/35" />
              <span className="h-[58%] flex-1 rounded-t bg-primary/45" />
              <span className="h-[72%] flex-1 rounded-t bg-primary/60" />
              <span className="h-[92%] flex-1 rounded-t bg-primary" />
              <span className="h-[66%] flex-1 rounded-t bg-primary/55" />
              <span className="h-[29%] flex-1 rounded-t bg-primary/25" />
              <span className="h-[18%] flex-1 rounded-t bg-primary/20" />
            </div>
            <div className="mt-3 grid grid-cols-7 text-center text-xs text-muted-foreground">
              <span>M</span>
              <span>T</span>
              <span>W</span>
              <span>T</span>
              <span>F</span>
              <span>S</span>
              <span>S</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Quick management</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Link
              className="rounded-lg border p-3 text-sm font-medium hover:bg-muted"
              to="/admin/users"
            >
              Manage people
            </Link>
            <Link
              className="rounded-lg border p-3 text-sm font-medium hover:bg-muted"
              to="/admin/terms"
            >
              Update semester
            </Link>
            <Link
              className="rounded-lg border p-3 text-sm font-medium hover:bg-muted"
              to="/admin/campus/new"
            >
              Publish campus event
            </Link>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent administrative activity</CardTitle>
            <CardDescription>
              Activity history is displayed when the API supports it.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {[
              "Spring timetable published",
              "12 student invitations sent",
              "Computing course outline updated",
            ].map((activity) => (
              <div key={activity} className="flex gap-3">
                <CircleCheckIcon
                  className="mt-0.5 text-success"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-medium">{activity}</p>
                  <p className="text-xs text-muted-foreground">
                    Today · Demo record
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Campus events</CardTitle>
            <CardDescription>
              Publishing status across the current term.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="font-heading text-4xl font-semibold">18</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Published events · 3 awaiting editorial review
            </p>
            <Link
              className="mt-5 inline-flex text-sm font-medium text-primary hover:underline"
              to="/admin/campus"
            >
              Open Notice Board
              <ArrowUpRightIcon className="ml-1 size-4" aria-hidden="true" />
            </Link>
          </CardContent>
        </Card>
      </div>
    </section>
  )
}

export function AdminPortalPage() {
  const { pathname } = useLocation()
  const location = useLocation()
  const [savedEvent, setSavedEvent] = useState<CampusEvent | undefined>()
  if (pathname.endsWith("/dashboard")) return <Dashboard />
  if (pathname === "/admin/users/new") {
    const requestedRole = new URLSearchParams(location.search).get("role")
    return <AdminUserCreateForm initialRole={requestedRole === "teacher" || requestedRole === "admin" ? requestedRole : "student"} />
  }
  if (pathname === "/admin/users") return <AdminUserManagementPage />
  if (pathname === "/admin/students")
    return <AdminUserManagementPage createRole="student" />
  if (pathname === "/admin/faculty")
    return <AdminUserManagementPage createRole="teacher" />
  if (pathname === "/admin/sections" || pathname === "/admin/allocations")
    return <AdminAllocationPage />
  if (pathname === "/admin/enrollments") return <AdminEnrollmentPage />
  const userDetail = /^\/admin\/users\/([^/]+)$/.exec(pathname)
  if (userDetail) return <AdminUserDetailPage id={userDetail[1] ?? ""} />
  if (pathname === "/admin/campus/new")
    return <EventForm event={undefined} onSaved={setSavedEvent} />
  if (/\/admin\/campus\/[^/]+\/edit$/.test(pathname))
    return <EventForm event={savedEvent} onSaved={setSavedEvent} />
  if (pathname === "/admin/campus") return <CampusEvents />
  const key = pathname.split("/").at(-1) ?? "settings"
  const page = pageNames[key] ??
    pageNames.settings ?? {
      title: "Institution settings",
      description: "Institution-level display and operating preferences.",
    }
  return (
    <section className="flex flex-col gap-6">
      <SectionHeader title={page.title} description={page.description} />
      <Card>
        <CardHeader>
          <CardTitle>{page.title}</CardTitle>
          <CardDescription>
            This management view is prepared for the approved REST contract.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <p className="text-muted-foreground">
            The interface establishes the administrative workflow and responsive
            data presentation without implementing backend rules.
          </p>
          <div>
            <Button variant="outline">
              <UsersRoundIcon data-icon="inline-start" aria-hidden="true" />
              Review proposed workflow
            </Button>
          </div>
        </CardContent>
      </Card>
    </section>
  )
}
