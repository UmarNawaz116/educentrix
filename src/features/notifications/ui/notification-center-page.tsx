import { useMemo, useState, type CSSProperties } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ArrowUpRight, BellRing, Check, CheckCheck, ChevronRight, Clock3, Inbox, SlidersHorizontal } from "lucide-react"
import { Link } from "react-router-dom"

import { markAllNotificationsRead, getNotifications, notificationQueryKey, setNotificationRead } from "@/features/notifications/api/notifications-api"
import { Badge } from "@/shared/ui/badge"
import { Button } from "@/shared/ui/button"
import { cn } from "@/shared/lib/utils"

type Filter = "all" | "academic" | "campus"

const filterLabels: Record<Filter, string> = { all: "All updates", academic: "Academic", campus: "Campus life" }

export function NotificationCenterPage() {
  const [filter, setFilter] = useState<Filter>("all")
  const queryClient = useQueryClient()
  const notifications = useQuery({ queryKey: notificationQueryKey, queryFn: getNotifications })
  const refresh = () => queryClient.invalidateQueries({ queryKey: notificationQueryKey })
  const update = useMutation({ mutationFn: ({ id, read }: { id: string; read: boolean }) => setNotificationRead(id, read), onSuccess: refresh })
  const markAll = useMutation({ mutationFn: markAllNotificationsRead, onSuccess: refresh })
  const items = useMemo(() => notifications.data?.data ?? [], [notifications.data?.data])
  const shown = useMemo(() => items.filter((item) => filter === "all" || item.category === filter), [filter, items])
  const unread = notifications.data?.meta.unreadCount ?? 0
  const academicCount = items.filter((item) => item.category === "academic" && !item.readAt).length
  const campusCount = items.filter((item) => item.category === "campus" && !item.readAt).length

  return (
    <section className="notification-center">
      <header className="notification-center__header">
        <div>
          <p className="notification-center__eyebrow">Your academic signal</p>
          <h1 className="type-page-title">Notification center</h1>
          <p className="notification-center__lede">Stay close to the moments that move your semester forward.</p>
        </div>
        <div className="notification-center__header-actions">
          <div className="notification-center__unread" aria-label={`${String(unread)} unread notifications`}>
            <BellRing aria-hidden="true" size={18} />
            <span><strong>{unread}</strong><small>unread updates</small></span>
          </div>
          <Button className="notification-center__mark-all" disabled={markAll.isPending || unread === 0} onClick={() => markAll.mutate()} type="button">
            <CheckCheck aria-hidden="true" size={16} /> {markAll.isPending ? "Updating…" : "Mark all read"}
          </Button>
        </div>
      </header>

      <div className="notification-center__layout">
        <div className="notification-center__main">
          <div className="notification-center__toolbar" role="tablist" aria-label="Notification categories">
            {(Object.keys(filterLabels) as Filter[]).map((value) => (
              <button key={value} aria-selected={filter === value} className={cn("notification-center__tab", filter === value && "is-active")} onClick={() => setFilter(value)} role="tab" type="button">
                {filterLabels[value]}
                <span>{value === "all" ? unread : value === "academic" ? academicCount : campusCount}</span>
              </button>
            ))}
            <Link className="notification-center__preferences" to="/settings/notifications"><SlidersHorizontal aria-hidden="true" size={15} /> Preferences</Link>
          </div>

          {notifications.isLoading ? <div className="notification-center__loading" aria-busy="true"><span /><span /><span /></div> : null}
          {notifications.isError ? <div className="notification-center__state notification-center__state--error" role="alert"><Inbox aria-hidden="true" size={22} /><strong>We couldn’t reach your inbox</strong><p>Try again when the connection is restored.</p><Button onClick={() => void notifications.refetch()} type="button">Retry</Button></div> : null}
          {!notifications.isLoading && !notifications.isError && shown.length === 0 ? <div className="notification-center__state"><Inbox aria-hidden="true" size={24} /><strong>No {filter === "all" ? "new" : filterLabels[filter].toLowerCase()} updates</strong><p>Published activity will appear here when it needs your attention.</p></div> : null}
          {!notifications.isLoading && !notifications.isError && shown.length > 0 ? <div className="notification-center__feed">{shown.map((item, index) => {
            const unreadItem = !item.readAt
            return <article className={cn("notification-center__item", unreadItem && "is-unread")} key={item.id} style={{ "--notification-index": index } as CSSProperties}>
              <div className="notification-center__item-icon" data-category={item.category}><BellRing aria-hidden="true" size={17} /></div>
              <div className="notification-center__item-body">
                <div className="notification-center__item-meta"><Badge variant={item.category === "campus" ? "secondary" : "outline"}>{item.category}</Badge>{unreadItem ? <span className="notification-center__new">New</span> : null}<span className="notification-center__date"><Clock3 aria-hidden="true" size={13} /> {item.createdAt.slice(0, 10)}</span></div>
                <Link className="notification-center__item-link" onClick={() => { if (unreadItem) update.mutate({ id: item.id, read: true }) }} to={item.target.href}><span>{item.title}</span><ArrowUpRight aria-hidden="true" size={16} /></Link>
                <p>{item.body}</p>
              </div>
              {unreadItem ? <Button aria-label={`Mark ${item.title} as read`} className="notification-center__read" disabled={update.isPending} onClick={() => update.mutate({ id: item.id, read: true })} size="icon" type="button" variant="ghost"><Check aria-hidden="true" size={16} /></Button> : null}
            </article>
          })}</div> : null}
        </div>
        <aside className="notification-center__rail">
          <div className="notification-center__rail-glow" />
          <p className="notification-center__eyebrow">Context</p>
          <h2>Keep the signal useful.</h2>
          <p>Academic reminders and campus moments stay together, while each deep link takes you straight to the authorized workspace.</p>
          <div className="notification-center__rail-row"><span>Academic rhythm</span><strong>{academicCount} unread</strong></div>
          <div className="notification-center__rail-row"><span>Campus life</span><strong>{campusCount} unread</strong></div>
          <Link className="notification-center__rail-link" to="/settings/notifications">Tune preferences <ChevronRight aria-hidden="true" size={16} /></Link>
        </aside>
      </div>
    </section>
  )
}
