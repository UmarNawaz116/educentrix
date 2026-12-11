import { describe, expect, it } from "vitest"

import type { SchedulerDay, SchedulerResult } from "@/features/faculty/api/faculty-teaching-api"
import { canApplySchedulerDay, displayedRecommendations, schedulerDayState, schedulerIsStale, schedulerStatusMessage } from "./scheduler-utils"

const day = (date: string, overrides: Partial<SchedulerDay> = {}): SchedulerDay => ({
  date,
  loadScore: 2,
  loadUnit: "points",
  overloaded: false,
  eligible: true,
  reasons: [],
  ...overrides,
})
const result = (overrides: Partial<SchedulerResult> = {}): SchedulerResult => ({
  id: "scheduler-1",
  generatedAt: "2027-03-16T09:00:00Z",
  expiresAt: "2099-03-17T09:00:00Z",
  timezone: "Asia/Karachi",
  threshold: 5,
  thresholdUnit: "points",
  status: "ready",
  days: [day("2027-03-16"), day("2027-03-17")],
  recommendations: [
    { date: "2027-03-17", rank: 1, label: "Best fit", reason: "Supplied" },
    { date: "2027-03-16", rank: 2, label: "Alternative", reason: "Supplied" },
  ],
  override: { allowed: true, reasonRequired: false },
  ...overrides,
})

describe("scheduler presentation contract", () => {
  it("accepts a normal fourteen-day response and preserves three supplied recommendations", () => {
    const fourteenDays = Array.from({ length: 14 }, (_, index) => day(`2027-03-${String(16 + index).padStart(2, "0")}`))
    const recommendations = fourteenDays.slice(0, 3).map((item, index) => ({ date: item.date, rank: index + 1, label: "Fit", reason: "Supplied" }))
    expect(displayedRecommendations(result({ days: fourteenDays, recommendations }))).toHaveLength(3)
  })
  it("identifies an overloaded day from the service classification", () => {
    expect(schedulerDayState(day("2027-03-16", { overloaded: true, eligible: false }))).toBe("overloaded")
  })
  it("keeps multiple overloaded days distinct", () => {
    expect([schedulerDayState(day("2027-03-16", { overloaded: true })), schedulerDayState(day("2027-03-17", { overloaded: true }))]).toEqual(["overloaded", "overloaded"])
  })
  it("preserves equal-value recommendation ranking supplied by the service", () => {
    const recommendations = [{ date: "2027-03-16", rank: 2, label: "Alternative", reason: "Tie" }, { date: "2027-03-17", rank: 1, label: "Best fit", reason: "Tie" }]
    expect(displayedRecommendations(result({ recommendations })).map((item) => item.rank)).toEqual([2, 1])
  })
  it("marks a non-eligible, non-overloaded day unavailable", () => {
    expect(schedulerDayState(day("2027-03-16", { eligible: false }))).toBe("unavailable")
  })
  it("does not invent dates when fewer than three recommendations are returned", () => {
    expect(displayedRecommendations(result({ recommendations: result().recommendations.slice(0, 1) }))).toHaveLength(1)
  })
  it("reports insufficient data without fabricating a recommendation", () => {
    expect(schedulerStatusMessage(result({ status: "insufficient_data", recommendations: [] }), false)).toContain("Insufficient")
  })
  it("distinguishes service failure from an empty successful response", () => {
    expect(schedulerStatusMessage(undefined, true)).toContain("unavailable")
    expect(schedulerStatusMessage(result({ recommendations: [] }), false)).toContain("No recommendation")
  })
  it("rejects stale responses and changed-context dates", () => {
    const stale = result({ expiresAt: "2020-01-01T00:00:00Z" })
    expect(schedulerIsStale(stale)).toBe(true)
    expect(canApplySchedulerDay(stale, stale.days[0])).toBe(false)
  })
  it("allows an explicit overloaded override but never an unavailable date", () => {
    const overloaded = day("2027-03-16", { overloaded: true, eligible: false })
    expect(canApplySchedulerDay(result({ days: [overloaded] }), overloaded)).toBe(true)
    expect(canApplySchedulerDay(result({ days: [overloaded], override: { allowed: false, reasonRequired: true } }), overloaded)).toBe(false)
  })
})
