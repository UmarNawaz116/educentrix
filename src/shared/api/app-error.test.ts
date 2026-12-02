import { describe, expect, it } from "vitest"

import { normalizeAppError } from "./app-error"

describe("normalizeAppError", () => {
  it("maps field validation details from the API envelope", () => {
    const result = normalizeAppError({
      isAxiosError: true,
      response: {
        status: 422,
        headers: { "x-request-id": "request-123" },
        data: {
          error: {
            code: "VALIDATION_FAILED",
            message: "Review the highlighted fields.",
            fieldErrors: { title: ["Title is required."] },
          },
        },
      },
    })

    expect(result).toEqual({
      kind: "validation",
      code: "VALIDATION_FAILED",
      message: "Review the highlighted fields.",
      requestId: "request-123",
      fieldErrors: { title: ["Title is required."] },
    })
  })

  it("does not expose an unknown thrown value", () => {
    const result = normalizeAppError(new Error("database password"))

    expect(result).toEqual({
      kind: "server",
      code: "UNEXPECTED_ERROR",
      message: "Something went wrong. Please try again.",
    })
  })
})
