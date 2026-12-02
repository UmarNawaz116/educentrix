import { getDemoData, saveDemoData, type DemoCampusEvent } from "@/mocks/demo-store"

export type CampusEvent = Omit<DemoCampusEvent, "audienceRoles">
export function listCampusEvents() { return getDemoData().events }
export function createCampusEvent(event: CampusEvent) { const record: DemoCampusEvent = { ...event, audienceRoles: ["student", "faculty"] }; getDemoData().events.unshift(record); saveDemoData(); return record }
export function updateCampusEvent(id: string, updates: Partial<CampusEvent>) { const event = getDemoData().events.find((item) => item.id === id); if (!event) return null; Object.assign(event, updates); saveDemoData(); return event }
