import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Link } from "react-router-dom"

import { markAllNotificationsRead, getNotifications, notificationQueryKey, setNotificationRead } from "@/features/notifications/api/notifications-api"
import { Badge } from "@/shared/ui/badge"
import { Button } from "@/shared/ui/button"

export function NotificationCenterPage() {
  const [filter, setFilter] = useState("All")
  const queryClient = useQueryClient()
  const notifications = useQuery({ queryKey: notificationQueryKey, queryFn: getNotifications })
  const refresh = () => queryClient.invalidateQueries({ queryKey: notificationQueryKey })
  const update = useMutation({ mutationFn: ({ id, read }: { id: string; read: boolean }) => setNotificationRead(id, read), onSuccess: refresh })
  const markAll = useMutation({ mutationFn: markAllNotificationsRead, onSuccess: refresh })
  const shown = notifications.data?.data.filter((item) => filter === "All" || item.category === filter.toLowerCase()) ?? []

  return <section className="flex flex-col gap-6">
    <header className="flex flex-wrap items-end justify-between gap-4 border-b pb-5"><div><h1 className="type-page-title">Notifications</h1><p className="mt-2 text-muted-foreground">One fictional, contract-backed inbox for academic and campus updates.</p></div><Button variant="outline" disabled={markAll.isPending || !notifications.data?.meta.unreadCount} onClick={() => markAll.mutate()}>{markAll.isPending ? "Updating…" : "Mark all as read"}</Button></header>
    <div className="flex flex-wrap gap-2"><select className="h-10 rounded-md border bg-background px-3 text-sm" aria-label="Filter notifications" value={filter} onChange={(event) => setFilter(event.target.value)}><option>All</option><option>Academic</option><option>Campus</option></select><Link className="text-sm font-medium text-primary hover:underline" to="/settings/notifications">Notification preferences</Link></div>
    {notifications.isLoading ? <p className="text-muted-foreground">Loading notifications…</p> : null}
    {notifications.isError ? <p role="alert" className="text-destructive">Notifications are unavailable. Retry when the connection is restored.</p> : null}
    {!notifications.isLoading && !notifications.isError ? <div className="divide-y border-y">{shown.map((item) => <article key={item.id} className={item.readAt ? "py-4" : "bg-primary/5 py-4"}><div className="flex flex-wrap items-start justify-between gap-3 px-3"><Link to={item.target.href} onClick={() => { if (!item.readAt) update.mutate({ id: item.id, read: true }) }}><Badge variant={item.category === "campus" ? "secondary" : "outline"}>{item.category}</Badge><h2 className="mt-2 font-medium">{item.title}</h2><p className="mt-1 text-sm text-muted-foreground">{item.body}</p></Link>{!item.readAt ? <Button size="sm" variant="ghost" disabled={update.isPending} onClick={() => update.mutate({ id: item.id, read: true })}>Mark read</Button> : null}</div></article>)}</div> : null}
    {!notifications.isLoading && !notifications.isError && shown.length === 0 ? <p className="text-muted-foreground">No notifications in this category.</p> : null}
  </section>
}
