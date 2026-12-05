import { delay, http, HttpResponse } from "msw"

import { getActiveDemoSession } from "./auth"
import { getDemoData, notify, saveDemoData, type DemoCampusEvent } from "@/mocks/demo-store"

const error = (status: number, code: string, message: string) => HttpResponse.json({ error: { code, message, requestId: `mock-${code.toLowerCase()}` } }, { status })

export const campusEventHandlers = [
  http.get("*/api/v1/campus/events", async ({ request }) => {
    await delay(120)
    const url = new URL(request.url)
    const page = Math.max(1, Number(url.searchParams.get("page") ?? 1))
    const pageSize = Math.min(100, Math.max(1, Number(url.searchParams.get("pageSize") ?? 25)))
    const items = getDemoData().events.filter((event) => event.status === "Published")
    return HttpResponse.json({ data: items.slice((page - 1) * pageSize, page * pageSize), meta: { page, pageSize, total: items.length, totalPages: Math.max(1, Math.ceil(items.length / pageSize)) } })
  }),
  http.post("*/api/v1/admin/campus/events", async ({ request }) => {
    await delay(160)
    const session = getActiveDemoSession()
    if (session?.user.role !== "admin") return error(403, "FORBIDDEN", "Only administrators can publish campus events.")
    const input = await request.json() as Partial<DemoCampusEvent>
    if (!input.title?.trim() || !input.description?.trim() || !input.date || !input.time || !input.venue || !input.organizer) return error(422, "VALIDATION_FAILED", "Complete the required event details.")
    const event: DemoCampusEvent = { id: input.id ?? `event-${crypto.randomUUID()}`, title: input.title.trim(), category: input.category ?? "Academic", description: input.description.trim(), date: input.date, time: input.time, venue: input.venue, organizer: input.organizer, ...(input.imageUrl ? { imageUrl: input.imageUrl } : {}), status: input.status ?? "Published", audienceRoles: input.audienceRoles ?? ["student", "faculty"] }
    getDemoData().events.unshift(event)
    if (event.status === "Published") getDemoData().users.filter((user) => event.audienceRoles.includes(user.role)).forEach((user) => notify(user.id, { category: "campus", type: "campus_event", title: "New campus event", body: `${event.title} is open for registration.`, target: { type: "campus_event", id: event.id, href: "/student/campus", available: true } }))
    saveDemoData()
    return HttpResponse.json({ data: event }, { status: 201 })
  }),
  http.patch("*/api/v1/admin/campus/events/:id", async ({ params, request }) => {
    await delay(120)
    const session = getActiveDemoSession()
    if (session?.user.role !== "admin") return error(403, "FORBIDDEN", "Only administrators can maintain campus events.")
    const current = getDemoData().events.find((event) => event.id === String(params.id))
    if (!current) return error(404, "NOT_FOUND", "Event not found.")
    const updates = await request.json() as Partial<DemoCampusEvent>
    if (updates.title !== undefined && !updates.title.trim()) return error(422, "VALIDATION_FAILED", "Event title cannot be empty.")
    const wasPublished = current.status === "Published"
    Object.assign(current, updates)
    if (!wasPublished && current.status === "Published") getDemoData().users.filter((user) => current.audienceRoles.includes(user.role)).forEach((user) => notify(user.id, { category: "campus", type: "campus_event", title: "New campus event", body: `${current.title} is open for registration.`, target: { type: "campus_event", id: current.id, href: `/student/campus/${current.id}`, available: true } }))
    saveDemoData()
    return HttpResponse.json({ data: current })
  }),
]
