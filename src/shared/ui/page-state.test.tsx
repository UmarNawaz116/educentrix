import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { renderWithProviders } from "@/test/render"

import { PageEmpty, PageError, PageLoading } from "./page-state"

describe("page states", () => {
  it("announces loading without exposing decorative skeletons", () => {
    renderWithProviders(<PageLoading label="Loading courses" />)

    expect(screen.getByRole("status")).toHaveTextContent("Loading courses")
  })

  it("renders an instructive empty state", () => {
    renderWithProviders(
      <PageEmpty
        title="No courses yet"
        description="Your enrolled courses will appear here."
      />,
    )

    expect(screen.getByText("No courses yet")).toBeVisible()
    expect(
      screen.getByText("Your enrolled courses will appear here."),
    ).toBeVisible()
  })

  it("keeps retry available in a persistent error state", async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()

    renderWithProviders(
      <PageError
        error={{
          kind: "server",
          code: "SERVICE_UNAVAILABLE",
          message: "The service is temporarily unavailable.",
          requestId: "request-456",
        }}
        onRetry={onRetry}
      />,
    )

    await user.click(screen.getByRole("button", { name: "Try again" }))

    expect(onRetry).toHaveBeenCalledOnce()
    expect(screen.getByText(/request-456/)).toBeVisible()
  })
})
