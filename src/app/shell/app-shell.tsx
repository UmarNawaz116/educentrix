import { useEffect, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  ArrowUpRightIcon,
  BellIcon,
  ChevronLeftIcon,
  ChevronDownIcon,
  LogOutIcon,
  MenuIcon,
  MoonIcon,
  Settings2Icon,
  SunIcon,
} from "lucide-react"
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom"

import { getRoleHome, getRoleLabel } from "@/features/auth/model/role-routes"
import { EduCentrixLogo } from "@/assets/brand/educentrix-logo"
import { useAppearance } from "@/app/providers/appearance-provider"
import { useAuth } from "@/features/auth/model/auth-context"
import { Avatar, AvatarFallback } from "@/shared/ui/avatar"
import { Button } from "@/shared/ui/button"
import { cn } from "@/shared/lib/utils"

import { roleNavigation, roleNavigationItems } from "./navigation"
import { CommandPalette } from "./command-palette"
import {
  getNotifications,
  markAllNotificationsRead,
  notificationQueryKey,
  setNotificationRead,
} from "@/features/notifications/api/notifications-api"

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

function ShellNav({
  compact = false,
  collapsed = false,
  onNavigate,
}: {
  compact?: boolean
  collapsed?: boolean
  onNavigate?: () => void
}) {
  const { session } = useAuth()
  const location = useLocation()

  if (!session) {
    return null
  }

  const navigationItems = roleNavigationItems(session.user.role)
  const groups = roleNavigation[session.user.role]
  const compactItems = navigationItems.slice(0, 4)

  const renderItem = (item: (typeof navigationItems)[number]) => {
    const Icon = item.icon
    const active =
      location.pathname === item.to ||
      location.pathname.startsWith(`${item.to}/`)

    return (
      <li key={item.to}>
        <NavLink
          aria-label={collapsed ? item.label : undefined}
          onClick={onNavigate}
          to={item.to}
          className={cn(
            "motion-state flex items-center rounded-lg text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:ring-offset-2 focus-visible:ring-offset-sidebar",
            compact
              ? "min-h-14 flex-col justify-center gap-1 px-1 text-[11px]"
              : collapsed
                ? "min-h-11 justify-center px-2"
                : "min-h-11 gap-3 px-3",
            active
              ? compact
                ? "bg-surface-emphasis text-primary"
                : "bg-sidebar-accent text-sidebar-accent-foreground"
              : compact
                ? "text-muted-foreground hover:text-foreground"
                : "text-sidebar-foreground/72 hover:bg-sidebar-accent/70 hover:text-sidebar-accent-foreground",
          )}
        >
          <Icon aria-hidden="true" className="size-4 shrink-0" />
          {collapsed && !compact ? (
            <span className="sr-only">{item.label}</span>
          ) : (
            <span className={compact ? "truncate" : "truncate"}>
              {item.label}
            </span>
          )}
        </NavLink>
      </li>
    )
  }

  return (
    <nav aria-label={compact ? "Mobile navigation" : "Primary navigation"}>
      {compact ? (
        <ul className="grid grid-cols-4">{compactItems.map(renderItem)}</ul>
      ) : (
        <div className="space-y-5">
          {groups.map((group) => (
            <section key={group.label} aria-label={group.label}>
              <p
                className={cn(
                  "mb-2 px-3 text-[10px] font-semibold tracking-[0.12em] text-sidebar-foreground/45 uppercase",
                  collapsed && "sr-only",
                )}
              >
                {group.label}
              </p>
              <ul className="space-y-1">{group.items.map(renderItem)}</ul>
            </section>
          ))}
        </div>
      )}
    </nav>
  )
}

export function AppShell() {
  const { session, signOut } = useAuth()
  const [online, setOnline] = useState(() => navigator.onLine)
  const [signingOut, setSigningOut] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const { appearance, updateAppearance } = useAppearance()
  const navigate = useNavigate()
  const location = useLocation()
  const queryClient = useQueryClient()
  const notificationQuery = useQuery({
    queryKey: notificationQueryKey,
    queryFn: getNotifications,
    enabled: Boolean(session),
  })
  const markAll = useMutation({ mutationFn: markAllNotificationsRead, onSuccess: () => void queryClient.invalidateQueries({ queryKey: notificationQueryKey }) })
  const markRead = useMutation({ mutationFn: ({ id }: { id: string }) => setNotificationRead(id, true), onSuccess: () => void queryClient.invalidateQueries({ queryKey: notificationQueryKey }) })
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") { setNotificationsOpen(false); setProfileOpen(false) } }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])
  useEffect(() => {
    const handleOnline = () => setOnline(true)
    const handleOffline = () => setOnline(false)
    window.addEventListener("online", handleOnline)
    window.addEventListener("offline", handleOffline)
    return () => { window.removeEventListener("online", handleOnline); window.removeEventListener("offline", handleOffline) }
  }, [])
  if (!session) {
    return null
  }

  const contextualShortcut = {
    student: { label: "Open academic calendar", to: "/student/calendar" },
    faculty: { label: "Review grading queue", to: "/faculty/gradebook" },
    admin: { label: "Manage institution people", to: "/admin/users" },
  }[session.user.role]

  const handleSignOut = async () => {
    setSigningOut(true)
    await signOut()
    await navigate("/login", { replace: true })
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {!online ? <div role="status" className="fixed inset-x-0 top-0 z-[60] border-b border-warning/30 bg-warning/10 px-4 py-2 text-center text-xs font-medium text-warning-foreground">You’re offline. Academic changes are not queued; reconnect before submitting or publishing work.</div> : null}
      <a
        href="#main-content"
        className="fixed top-3 left-3 z-50 -translate-y-20 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-transform focus:translate-y-0"
      >
        Skip to main content
      </a>

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-[var(--motion-duration-medium)] lg:flex",
          collapsed ? "w-18" : "w-62.5",
        )}
      >
        <div className="flex h-16 items-center justify-between px-4 text-sidebar-foreground">
          <EduCentrixLogo
            variant={collapsed ? "mark" : "horizontal"}
            className="h-9 w-auto"
          />
          <Button
            aria-label="Collapse navigation"
            className="text-sidebar-foreground"
            onClick={() => setCollapsed((current) => !current)}
            size="icon-xs"
            variant="ghost"
          >
            <ChevronLeftIcon aria-hidden="true" />
          </Button>
        </div>
        <div className={cn("px-3 pb-5", collapsed && "hidden")}>
          <div className="rounded-xl bg-sidebar-accent/55 px-3 py-3 ring-1 ring-sidebar-border">
            <p className="truncate text-xs font-medium text-sidebar-foreground/65">
              {session.institution.name}
            </p>
            <p className="mt-0.5 text-sm font-medium text-sidebar-foreground">
              {getRoleLabel(session.user.role)} workspace
            </p>
          </div>
        </div>
        <div className="flex-1 px-3 pt-1">
          <ShellNav collapsed={collapsed} />
        </div>
        <div className="border-t border-sidebar-border p-3">
          {!collapsed ? (
            <Link
              to={contextualShortcut.to}
              className="mb-3 flex min-h-10 items-center justify-between rounded-lg bg-sidebar-accent/65 px-3 text-xs font-medium text-sidebar-accent-foreground transition-colors hover:bg-sidebar-accent"
            >
              <span>{contextualShortcut.label}</span>
              <ArrowUpRightIcon className="size-3.5" aria-hidden="true" />
            </Link>
          ) : null}
          <p className="px-3 text-xs leading-5 text-sidebar-foreground/65">
            Navigation improves wayfinding. The server verifies every access
            request.
          </p>
        </div>
      </aside>

      <div
        className={cn(
          "transition-[padding] duration-[var(--motion-duration-medium)]",
          collapsed ? "lg:pl-18" : "lg:pl-62.5",
        )}
      >
        <header className="sticky top-0 z-20 border-b bg-background/98 supports-[backdrop-filter]:bg-background/92">
          <div className="flex h-16 items-center gap-2 px-4 sm:px-6">
            <Button
              aria-label="Open navigation"
              className="lg:hidden"
              onClick={() => setDrawerOpen(true)}
              size="icon"
              variant="ghost"
            >
              <MenuIcon aria-hidden="true" />
            </Button>
            <CommandPalette />
            <Link
              to={getRoleHome(session.user.role)}
              className="mr-auto flex items-center gap-2 font-heading text-base font-semibold lg:hidden"
            >
              <EduCentrixLogo className="h-9 w-auto" />
            </Link>
            <span className="hidden text-sm font-medium text-muted-foreground lg:block">
              {session.institution.name}
            </span>
            <Button
              aria-label={`Switch to ${appearance.mode === "dark" ? "light" : "dark"} mode`}
              className="hidden sm:inline-flex"
              onClick={() =>
                updateAppearance({
                  mode: appearance.mode === "dark" ? "light" : "dark",
                })
              }
              size="icon"
              variant="ghost"
            >
              {appearance.mode === "dark" ? (
                <SunIcon aria-hidden="true" />
              ) : (
                <MoonIcon aria-hidden="true" />
              )}
            </Button>
            <div className="relative">
              <Button aria-label="Open notifications" aria-expanded={notificationsOpen} className="relative" onClick={() => setNotificationsOpen((current) => !current)} size="icon" variant="ghost">
                <BellIcon aria-hidden="true" />
                {(notificationQuery.data?.meta.unreadCount ?? 0) > 0 ? <span className="absolute top-1 right-1 flex size-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-primary-foreground">{notificationQuery.data?.meta.unreadCount}</span> : null}
              </Button>
              {notificationsOpen ? <div role="dialog" aria-label="Notifications" className="aurora-dashboard-popover notification-popover--shell absolute top-[calc(100%+0.5rem)] right-0 z-50 w-[min(92vw,22rem)] rounded-2xl border bg-popover p-3 text-popover-foreground shadow-xl">
                <div className="flex items-center justify-between gap-3 px-2 pb-2"><h2 className="font-semibold">Notifications</h2><Button size="sm" variant="ghost" disabled={markAll.isPending || !(notificationQuery.data?.meta.unreadCount)} onClick={() => markAll.mutate()}>Mark all read</Button></div>
                <div className="max-h-80 overflow-auto">{notificationQuery.isLoading ? <p className="p-3 text-sm text-muted-foreground">Loading notifications…</p> : notificationQuery.data?.data.slice(0, 5).map((item) => <Link key={item.id} to={item.target.href} onClick={() => { if (!item.readAt) markRead.mutate({ id: item.id }); setNotificationsOpen(false) }} className={cn("block rounded-xl p-3 text-sm hover:bg-muted", !item.readAt && "bg-primary/5")}><span className="font-medium">{item.title}</span><span className="mt-1 block text-xs text-muted-foreground">{item.body}</span></Link>)}</div>
                <Link to="/notifications" onClick={() => setNotificationsOpen(false)} className="mt-2 block rounded-lg px-3 py-2 text-center text-sm font-medium text-primary hover:bg-muted">View notification center</Link>
              </div> : null}
            </div>
            <div className="relative">
              <Button
                aria-controls="profile-menu"
                aria-expanded={profileOpen}
                aria-label="Open profile menu"
                className="size-11"
                onClick={() => setProfileOpen((current) => !current)}
                size="icon"
                variant="ghost"
              >
                <Avatar>
                  <AvatarFallback>
                    {initials(session.user.displayName)}
                  </AvatarFallback>
                </Avatar>
                <ChevronDownIcon
                  className="hidden size-3 sm:block"
                  aria-hidden="true"
                />
              </Button>
              {profileOpen ? (
                <div
                  id="profile-menu"
                  role="menu"
                  className="absolute top-[calc(100%+0.5rem)] right-0 z-50 w-60 rounded-xl border bg-popover p-1 text-popover-foreground shadow-md"
                >
                  <div className="px-2 py-2">
                    <span className="block truncate text-sm font-medium">
                      {session.user.displayName}
                    </span>
                    <span className="mt-0.5 block text-xs font-normal text-muted-foreground">
                      {getRoleLabel(session.user.role)}
                    </span>
                  </div>
                  <div className="my-1 h-px bg-border" />
                  <button
                    role="menuitem"
                    className="flex min-h-10 w-full items-center rounded-lg px-2 text-left text-sm hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    onClick={() => {
                      updateAppearance({
                        mode: appearance.mode === "dark" ? "light" : "dark",
                      })
                      setProfileOpen(false)
                    }}
                  >
                    Switch to {appearance.mode === "dark" ? "light" : "dark"}{" "}
                    mode
                  </button>
                  <Link
                    role="menuitem"
                    onClick={() => setProfileOpen(false)}
                    className="flex min-h-10 items-center rounded-lg px-2 text-sm hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    to="/profile"
                  >
                    Profile
                  </Link>
                  <Link
                    role="menuitem"
                    onClick={() => setProfileOpen(false)}
                    className="flex min-h-10 items-center gap-2 rounded-lg px-2 text-sm hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    to="/settings/appearance"
                  >
                    <Settings2Icon className="size-4" aria-hidden="true" />{" "}
                    Appearance
                  </Link>
                  <div className="my-1 h-px bg-border" />
                  <button
                    role="menuitem"
                    className="flex min-h-10 w-full items-center gap-2 rounded-lg px-2 text-left text-sm text-destructive hover:bg-destructive/10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
                    disabled={signingOut}
                    onClick={() => void handleSignOut()}
                  >
                    <LogOutIcon aria-hidden="true" />
                    {signingOut ? "Signing out…" : "Sign out"}
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto min-h-[calc(100vh-4rem)] max-w-[90rem] px-4 py-7 pb-32 sm:px-6 lg:px-8 lg:py-9 lg:pb-9"
        >
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex items-center gap-2 text-xs font-medium text-muted-foreground"
          >
            <Link
              to={getRoleHome(session.user.role)}
              className="hover:text-foreground"
            >
              {getRoleLabel(session.user.role)}
            </Link>
            {location.pathname
              .split("/")
              .filter(Boolean)
              .slice(1)
              .map((segment) => (
                <span key={segment} className="flex items-center gap-2">
                  <span aria-hidden="true">/</span>
                  <span className="capitalize">
                    {segment.startsWith("assessment-")
                      ? "Assessment"
                      : segment.startsWith("submission-")
                        ? "Submission"
                        : segment.replaceAll("-", " ")}
                  </span>
                </span>
              ))}
          </nav>
          <Outlet />
        </main>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/98 pb-[env(safe-area-inset-bottom)] supports-[backdrop-filter]:bg-background/92 lg:hidden">
        <ShellNav compact />
      </div>
      {drawerOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            aria-label="Close navigation"
            className="absolute inset-0 bg-foreground/30"
            onClick={() => setDrawerOpen(false)}
            type="button"
          />
          <aside className="relative h-full w-72 bg-sidebar p-4 text-sidebar-foreground">
            <div className="mb-6 flex items-center justify-between">
              <EduCentrixLogo className="h-9 w-auto" />
              <Button
                aria-label="Close navigation"
                className="text-sidebar-foreground"
                onClick={() => setDrawerOpen(false)}
                size="icon"
                variant="ghost"
              >
                <ChevronLeftIcon aria-hidden="true" />
              </Button>
            </div>
            <div className="mb-6 rounded-xl bg-sidebar-accent/55 p-3 ring-1 ring-sidebar-border">
              <p className="text-xs font-medium text-sidebar-foreground/65">
                {session.institution.name}
              </p>
              <p className="mt-1 text-sm font-semibold text-sidebar-foreground">
                {getRoleLabel(session.user.role)} workspace
              </p>
            </div>
            <ShellNav onNavigate={() => setDrawerOpen(false)} />
          </aside>
        </div>
      ) : null}
    </div>
  )
}
