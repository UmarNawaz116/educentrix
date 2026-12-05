import { useEffect, useMemo, useState } from "react"
import { CalendarPlusIcon, MapPinIcon, SearchIcon } from "lucide-react"
import { Link, useLocation } from "react-router-dom"

import type { CampusEvent } from "@/mocks/fixtures/campus-events"
import { apiRequest } from "@/shared/api/client"
import { Badge } from "@/shared/ui/badge"
import { Button } from "@/shared/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card"
import { Input } from "@/shared/ui/input"

export function CampusLifePage() {
  const { pathname } = useLocation()
  const [events, setEvents] = useState<CampusEvent[]>([])
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("All")
  const [saved, setSaved] = useState<string[]>([])
  const [error, setError] = useState(false)
  const [loading, setLoading] = useState(true)
  const load = () => {
    setLoading(true); setError(false)
    void apiRequest<{ data: CampusEvent[] }>({ method: "get", url: "/campus/events" })
      .then((response) => setEvents(response.data))
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }
  useEffect(() => { const timer = window.setTimeout(load, 0); return () => window.clearTimeout(timer) }, [])
  const filtered = useMemo(() => events.filter((event) => (category === "All" || event.category === category) && `${event.title} ${event.description} ${event.organizer}`.toLowerCase().includes(query.toLowerCase())), [category, events, query])
  const selected = events.find((event) => pathname.endsWith(event.id))
  if (selected) return <section className="flex max-w-3xl flex-col gap-6">
    <header className="border-b pb-5"><Badge variant="secondary">{selected.category}</Badge><h1 className="mt-3 type-page-title">{selected.title}</h1><p className="mt-2 text-muted-foreground">{selected.date} · {selected.time} · {selected.venue}</p></header>
    <Card className="overflow-hidden border-primary/20 bg-gradient-to-br from-primary/10 via-background to-[var(--aurora-jade)]/10">
      {selected.imageUrl ? <img src={selected.imageUrl} alt="" className="h-44 w-full object-cover" /> : <div className="h-3 bg-gradient-to-r from-primary via-[var(--aurora-cyan)] to-[var(--aurora-jade)]" />}
      <CardHeader><CardTitle>About this event</CardTitle><CardDescription>Organized by {selected.organizer}</CardDescription></CardHeader>
      <CardContent className="flex flex-col gap-4"><p className="leading-7">{selected.description}</p><p className="flex items-center gap-2 text-sm text-muted-foreground"><MapPinIcon className="size-4 text-primary" aria-hidden="true" />{selected.venue} · {selected.date} at {selected.time}</p><div className="flex flex-wrap gap-3"><Button onClick={() => setSaved((items) => items.includes(selected.id) ? items.filter((id) => id !== selected.id) : [...items, selected.id])}>{saved.includes(selected.id) ? "Saved event" : "Save event"}</Button><Button variant="outline" onClick={() => { const ics = `BEGIN:VCALENDAR\nVERSION:2.0\nBEGIN:VEVENT\nSUMMARY:${selected.title}\nDTSTART:${selected.date.replaceAll("-", "")}T${selected.time.replace(":", "")}00\nLOCATION:${selected.venue}\nDESCRIPTION:${selected.description}\nEND:VEVENT\nEND:VCALENDAR`; const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); const link = document.createElement("a"); link.href = url; link.download = `${selected.id}.ics`; link.click(); URL.revokeObjectURL(url) }}><CalendarPlusIcon data-icon="inline-start" aria-hidden="true" />Export calendar</Button></div><Link className="text-sm font-medium text-primary hover:underline" to="/student/campus">Back to notice board</Link></CardContent>
    </Card>
  </section>
  return <section className="flex flex-col gap-6">
    <header className="flex flex-wrap items-end justify-between gap-4 border-b pb-5"><div><p className="type-eyebrow">Campus notice board</p><h1 className="type-page-title mt-2">Campus Life</h1><p className="mt-2 text-muted-foreground">Seminars, societies, workshops, webinars, and academic announcements.</p></div><Badge variant="outline">Published by administration</Badge></header>
    <div className="flex flex-wrap gap-2"><div className="relative min-w-64 flex-1 sm:max-w-md"><SearchIcon className="absolute top-3 left-3 size-4 text-muted-foreground" aria-hidden="true" /><Input className="pl-9" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search events and organizers" aria-label="Search events" /></div><select className="h-10 rounded-md border bg-background px-3 text-sm" value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Filter event category"><option>All</option><option>Academic</option><option>Community</option><option>Career</option><option>Sports</option></select></div>
    {error ? <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"><span>Campus Life is unavailable. Check your connection and retry.</span><Button size="sm" variant="outline" onClick={load}>Retry</Button></div> : null}
    {loading ? <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{[1, 2, 3].map((item) => <div key={item} className="h-52 animate-pulse rounded-2xl bg-muted" />)}</div> : null}
    {!loading && <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{filtered.map((event) => <Card key={event.id} className="group overflow-hidden transition-transform hover:-translate-y-1">{event.imageUrl ? <img src={event.imageUrl} alt="" className="h-32 w-full object-cover" /> : <div className="h-2 bg-gradient-to-r from-primary via-[var(--aurora-cyan)] to-[var(--aurora-jade)]" />}<CardHeader><Badge variant="secondary">{event.category}</Badge><CardTitle className="mt-3">{event.title}</CardTitle><CardDescription>{event.date} · {event.time}</CardDescription></CardHeader><CardContent><p className="line-clamp-3 text-muted-foreground">{event.description}</p><p className="mt-4 flex items-center gap-2 text-sm"><MapPinIcon className="size-4 text-primary" aria-hidden="true" />{event.venue} · {event.organizer}</p><Link className="mt-4 inline-block text-sm font-medium text-primary hover:underline" to={`/student/campus/${event.id}`}>View details</Link></CardContent></Card>)}</div>}
    {!loading && !error && filtered.length === 0 ? <p className="text-muted-foreground">No events match your search.</p> : null}
  </section>
}
