import { useEffect, useMemo, useState } from "react"
import { CalendarPlusIcon, SearchIcon } from "lucide-react"
import { Link, useLocation } from "react-router-dom"
import type { CampusEvent } from "@/mocks/fixtures/campus-events"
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

export function CampusLifePage() {
  const { pathname } = useLocation()
  const [events, setEvents] = useState<CampusEvent[]>([])
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("All")
  const [saved, setSaved] = useState<string[]>([])
  const [error, setError] = useState(false)
  useEffect(() => {
    let live = true
    void apiRequest<{ data: CampusEvent[] }>({
      method: "get",
      url: "/campus/events",
    })
      .then((r) => {
        if (live) setEvents(r.data)
      })
      .catch(() => {
        if (live) setError(true)
      })
    return () => {
      live = false
    }
  }, [])
  const filtered = useMemo(
    () =>
      events.filter(
        (event) =>
          (category === "All" || event.category === category) &&
          `${event.title} ${event.description}`
            .toLowerCase()
            .includes(query.toLowerCase()),
      ),
    [category, events, query],
  )
  const selected = events.find((event) => pathname.endsWith(event.id))
  if (selected)
    return (
      <section className="flex max-w-3xl flex-col gap-6">
        <header className="border-b pb-5">
          <Badge variant="secondary">{selected.category}</Badge>
          <h1 className="mt-3 type-page-title">{selected.title}</h1>
          <p className="mt-2 text-muted-foreground">
            {selected.date} · {selected.time} · {selected.venue}
          </p>
        </header>
        <Card>
          <CardHeader>
            <CardTitle>About this event</CardTitle>
            <CardDescription>Organized by {selected.organizer}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <p>{selected.description}</p>
            <div className="flex flex-wrap gap-3">
              <Button
                onClick={() =>
                  setSaved((items) =>
                    items.includes(selected.id)
                      ? items.filter((id) => id !== selected.id)
                      : [...items, selected.id],
                  )
                }
              >
                {saved.includes(selected.id) ? "Saved event" : "Save event"}
              </Button>
              <Button variant="outline">
                <CalendarPlusIcon data-icon="inline-start" aria-hidden="true" />
                Add to calendar
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>
    )
  return (
    <section className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b pb-5">
        <div>
          <h1 className="type-page-title">Campus Life</h1>
          <p className="mt-2 text-muted-foreground">
            University events and academic announcements from the Notice Board.
          </p>
        </div>
        <Badge variant="outline">Demo feed · published by administration</Badge>
      </header>
      <div className="flex flex-wrap gap-2">
        <div className="relative">
          <SearchIcon
            className="absolute top-3 left-3 size-4 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            className="pl-9"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search events"
            aria-label="Search events"
          />
        </div>
        <select
          className="h-10 rounded-md border bg-background px-3 text-sm"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter event category"
        >
          <option>All</option>
          <option>Academic</option>
          <option>Community</option>
          <option>Career</option>
          <option>Sports</option>
        </select>
      </div>
      {error ? (
        <p role="alert" className="text-destructive">
          Campus Life is unavailable. Check your connection and retry.
        </p>
      ) : null}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((event) => (
          <Card key={event.id}>
            <CardHeader>
              <Badge variant="secondary">{event.category}</Badge>
              <CardTitle className="mt-3">{event.title}</CardTitle>
              <CardDescription>
                {event.date} · {event.time}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="line-clamp-3 text-muted-foreground">
                {event.description}
              </p>
              <p className="mt-4 text-sm">
                {event.venue} · {event.organizer}
              </p>
              <Link
                className="mt-4 inline-block text-sm font-medium text-primary hover:underline"
                to={`/student/campus/${event.id}`}
              >
                View details
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
      {!error && filtered.length === 0 ? (
        <p className="text-muted-foreground">No events match your search.</p>
      ) : null}
    </section>
  )
}
