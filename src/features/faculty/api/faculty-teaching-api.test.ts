import { beforeEach, describe, expect, it, vi } from "vitest"

const { request, parsedRequest } = vi.hoisted(() => ({ request: vi.fn(), parsedRequest: vi.fn() }))

vi.mock("@/shared/api/client", () => ({ apiRequest: request, apiRequestParsed: parsedRequest }))

import { getRiskSnapshots, getSchedulerAdvice, saveGradeDraft } from "./faculty-teaching-api"

describe("faculty live contract adapters", () => {
  beforeEach(() => {
    request.mockResolvedValue({ data: [] })
    parsedRequest.mockResolvedValue({ success: true, data: [] })
  })

  it("uses the section-scoped risk route", async () => {
    await getRiskSnapshots("section-1")
    expect(parsedRequest).toHaveBeenCalledWith(expect.objectContaining({ url: "/sections/section-1/risk" }), expect.anything())
  })

  it("maps grading to the verified PUT marks contract", async () => {
    await saveGradeDraft("submission-1", 18, "Clear reasoning")
    expect(request).toHaveBeenCalledWith(expect.objectContaining({ method: "put", url: "/submissions/submission-1/grade", data: { marks: 18, feedback: "Clear reasoning" } }))
  })

  it("sends scheduler requests to the selected section", async () => {
    await getSchedulerAdvice({ sectionIds: ["section-1"], assessmentKind: "assignment", candidateDate: "2027-03-20", windowStart: "2027-03-16" })
    expect(parsedRequest).toHaveBeenCalledWith(expect.objectContaining({ url: "/sections/section-1/scheduler/recommendations", data: { assessmentType: "assignment", startDate: "2027-03-16", windowDays: 14 } }), expect.anything())
  })
})
