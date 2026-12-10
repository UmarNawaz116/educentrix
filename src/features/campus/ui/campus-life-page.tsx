import { useEffect, useMemo, useState } from "react"
import { CalendarDaysIcon, CalendarPlusIcon, ChevronRightIcon, Clock3Icon, MapPinIcon, SearchIcon, SparklesIcon, UsersIcon } from "lucide-react"
import { Link, useLocation } from "react-router-dom"

import type { CampusEvent } from "@/mocks/fixtures/campus-events"
import { apiRequest } from "@/shared/api/client"
import { Badge } from "@/shared/ui/badge"
import { Button } from "@/shared/ui/button"
import { Input } from "@/shared/ui/input"

const categories = ["All", "Academic", "Community", "Career", "Sports"]
const palettes = ["violet", "cyan", "jade", "champagne"]

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(`${value}T12:00:00`))
}

function EventArtwork({ event, featured = false }: { event: CampusEvent; featured?: boolean }) {
  const palette = palettes[Math.max(0, event.title.length % palettes.length)] ?? "violet"
  return <div className={`campus-art campus-art-${palette} ${featured ? "campus-art-featured" : ""}`} aria-hidden="true">
    <div className="campus-art-orbit" /><div className="campus-art-orbit campus-art-orbit-secondary" />
    <div className="campus-art-spark campus-art-spark-one" /><div className="campus-art-spark campus-art-spark-two" />
    <div className="campus-art-copy"><span>{event.category}</span><strong>{event.title.split(" ").slice(0, 2).join(" ")}</strong></div>
  </div>
}

function EventMeta({ event }: { event: CampusEvent }) {
  return <div className="campus-event-meta"><span><CalendarDaysIcon aria-hidden="true" />{formatDate(event.date)}</span><span><Clock3Icon aria-hidden="true" />{event.time}</span><span><MapPinIcon aria-hidden="true" />{event.venue}</span></div>
}

export function CampusLifePage() {
  const { pathname } = useLocation()
  const [events, setEvents] = useState<CampusEvent[]>([])
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("All")
  const [saved, setSaved] = useState<string[]>(() => JSON.parse(localStorage.getItem("educentrix-saved-campus-events") ?? "[]") as string[])
  const [error, setError] = useState(false)
  const [loading, setLoading] = useState(true)
  const load = () => { setLoading(true); setError(false); void apiRequest<{ data: CampusEvent[] }>({ method: "get", url: "/campus/events" }).then((response) => setEvents(response.data)).catch(() => setError(true)).finally(() => setLoading(false)) }
  useEffect(() => { const timer = window.setTimeout(load, 0); return () => window.clearTimeout(timer) }, [])
  useEffect(() => { localStorage.setItem("educentrix-saved-campus-events", JSON.stringify(saved)) }, [saved])
  const selected = events.find((event) => pathname.endsWith(event.id))
  const filtered = useMemo(() => events.filter((event) => (category === "All" || event.category === category) && `${event.title} ${event.description} ${event.organizer} ${event.venue}`.toLowerCase().includes(query.toLowerCase())), [category, events, query])
  const featured = filtered[0] ?? events[0]
  const toggleSaved = (id: string) => setSaved((items) => items.includes(id) ? items.filter((item) => item !== id) : [...items, id])
  const exportCalendar = (event: CampusEvent) => { const ics = `BEGIN:VCALENDAR\nVERSION:2.0\nBEGIN:VEVENT\nSUMMARY:${event.title}\nDTSTART:${event.date.replaceAll("-", "")}T${event.time.replace(":", "")}00\nLOCATION:${event.venue}\nDESCRIPTION:${event.description}\nEND:VEVENT\nEND:VCALENDAR`; const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); const link = document.createElement("a"); link.href = url; link.download = `${event.id}.ics`; link.click(); URL.revokeObjectURL(url) }

  if (selected) return <section className="campus-page campus-detail-page">
    <div className="campus-breadcrumb"><Link to="/student/campus">Campus Life</Link><ChevronRightIcon aria-hidden="true" /><span>{selected.title}</span></div>
    <div className="campus-detail-hero"><EventArtwork event={selected} featured /><div className="campus-detail-hero-copy"><Badge className="campus-pill">{selected.category}</Badge><h1>{selected.title}</h1><p>{selected.description}</p><EventMeta event={selected} /></div></div>
    <div className="campus-detail-grid"><article className="campus-surface campus-detail-body"><div className="campus-section-kicker">Event briefing</div><h2>Make space for the conversation</h2><p>{selected.description} Join the wider campus community for a focused experience designed around curiosity, exchange, and practical next steps.</p><div className="campus-organizer"><div className="campus-avatar">{selected.organizer.slice(0, 1)}</div><div><strong>{selected.organizer}</strong><span>Event organizer · Campus community</span></div></div></article><aside className="campus-surface campus-detail-aside"><div className="campus-section-kicker">Your event tools</div><button className={`campus-save ${saved.includes(selected.id) ? "is-saved" : ""}`} onClick={() => toggleSaved(selected.id)}><SparklesIcon aria-hidden="true" />{saved.includes(selected.id) ? "Saved to personal space" : "Save this event"}</button><Button variant="outline" className="w-full" onClick={() => exportCalendar(selected)}><CalendarPlusIcon data-icon="inline-start" aria-hidden="true" />Export calendar</Button><div className="campus-audience"><UsersIcon aria-hidden="true" /><span>Open to enrolled EduCentrix learners</span></div></aside></div>
    <Link className="campus-back-link" to="/student/campus">← Back to all campus events</Link>
  </section>

  return <section className="campus-page">
    <div className="campus-page-head"><div><div className="campus-breadcrumb"><span>Workspace</span><ChevronRightIcon aria-hidden="true" /><span>Campus Life</span></div><p className="campus-eyebrow">Find your next shared moment</p><h1>Campus Life</h1><p className="campus-subtitle">A living notice board for seminars, societies, workshops, and the people who make Northstar feel like home.</p></div><div className="campus-head-orb"><SparklesIcon aria-hidden="true" /><span>{events.length || "—"}<small>published events</small></span></div></div>
    {featured && !query && category === "All" ? <div className="campus-featured"><EventArtwork event={featured} featured /><div className="campus-featured-copy"><div className="campus-featured-label"><span>Featured this week</span><span className="campus-live-dot" />Published by administration</div><h2>{featured.title}</h2><p>{featured.description}</p><EventMeta event={featured} /><Link className="campus-primary-action" to={`/student/campus/${featured.id}`}>Explore event <ChevronRightIcon aria-hidden="true" /></Link></div></div> : null}
    <div className="campus-toolbar campus-surface"><div className="campus-search"><SearchIcon aria-hidden="true" /><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search events, venues, organizers" aria-label="Search campus events" /></div><div className="campus-filter-row" role="group" aria-label="Filter campus events">{categories.map((item) => <button className={category === item ? "is-active" : ""} key={item} onClick={() => setCategory(item)}>{item}</button>)}</div></div>
    {error ? <div role="alert" className="campus-state campus-error"><span>Campus Life is unavailable right now.</span><Button size="sm" variant="outline" onClick={load}>Retry</Button></div> : null}
    {loading ? <div className="campus-event-grid" aria-label="Loading campus events">{[1, 2, 3].map((item) => <div className="campus-skeleton" key={item} />)}</div> : null}
    {!loading && !error && filtered.length ? <div className="campus-event-grid">{filtered.map((event) => <article className="campus-event-card campus-surface" key={event.id}><Link to={`/student/campus/${event.id}`} className="campus-card-cover"><EventArtwork event={event} /><span className="campus-cover-arrow"><ChevronRightIcon aria-hidden="true" /></span></Link><div className="campus-card-body"><div className="campus-card-top"><Badge className="campus-pill">{event.category}</Badge><button className={`campus-star ${saved.includes(event.id) ? "is-saved" : ""}`} aria-label={`${saved.includes(event.id) ? "Remove" : "Save"} ${event.title}`} onClick={() => toggleSaved(event.id)}>{saved.includes(event.id) ? "★" : "☆"}</button></div><h2><Link to={`/student/campus/${event.id}`}>{event.title}</Link></h2><p>{event.description}</p><EventMeta event={event} /><div className="campus-card-footer"><span>Hosted by {event.organizer}</span><Link to={`/student/campus/${event.id}`}>View details <ChevronRightIcon aria-hidden="true" /></Link></div></div></article>)}</div> : null}
    {!loading && !error && filtered.length === 0 ? <div className="campus-state campus-empty"><CalendarDaysIcon aria-hidden="true" /><h2>No events in this view</h2><p>Try another category or search term.</p><Button variant="outline" onClick={() => { setCategory("All"); setQuery("") }}>Clear filters</Button></div> : null}
  </section>
}
