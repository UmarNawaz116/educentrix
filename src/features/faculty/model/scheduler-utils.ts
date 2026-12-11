import type { SchedulerDay, SchedulerResult } from "@/features/faculty/api/faculty-teaching-api"

export type SchedulerDayState = "available" | "overloaded" | "unavailable"

export function schedulerDayState(day: SchedulerDay): SchedulerDayState {
  if (day.overloaded) return "overloaded"
  return day.eligible ? "available" : "unavailable"
}

export function displayedRecommendations(result: SchedulerResult) {
  const validDates = new Set(result.days.map((day) => day.date))
  return result.recommendations
    .filter((recommendation) => validDates.has(recommendation.date))
    .slice(0, 3)
}

export function schedulerIsStale(result: SchedulerResult, now = Date.now()) {
  return Date.parse(result.expiresAt) <= now
}

export function canApplySchedulerDay(
  result: SchedulerResult,
  day: SchedulerDay | undefined,
  now = Date.now(),
) {
  if (!day || schedulerIsStale(result, now)) return false
  if (!day.eligible && !day.overloaded) return false
  return !day.overloaded || result.override.allowed
}

export function schedulerStatusMessage(
  result: SchedulerResult | undefined,
  requestFailed: boolean,
) {
  if (requestFailed) return "The advisory service is unavailable."
  if (!result) return ""
  if (result.status === "insufficient_data") return "Insufficient scheduling data."
  if (result.status === "unavailable") return "No scheduling recommendation is available."
  return result.recommendations.length ? "" : "No recommendation was supplied."
}
