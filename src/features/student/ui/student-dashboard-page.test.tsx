import { MemoryRouter } from "react-router-dom"
import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { renderWithProviders } from "@/test/render"

import { StudentDashboardPage } from "./student-dashboard-page"

function renderDashboard() {
  return renderWithProviders(
    <MemoryRouter>
      <StudentDashboardPage />
    </MemoryRouter>,
  )
}

describe("StudentDashboardPage", () => {
  it("persists an accessible widget visibility preference", async () => {
    const user = userEvent.setup()
    renderDashboard()

    await user.click(screen.getByRole("button", { name: "Customize" }))
    const timetableSwitch = screen.getByRole("switch", {
      name: "Today's timetable",
    })

    expect(timetableSwitch).toBeChecked()
    await user.click(timetableSwitch)

    expect(timetableSwitch).not.toBeChecked()
    expect(
      JSON.parse(
        window.localStorage.getItem(
          "educentrix.student-dashboard.widgets.v1",
        ) ?? "{}",
      ),
    ).toMatchObject({ timetable: false })
  })

  it("uses canonical API course IDs for dashboard course links", () => {
    renderDashboard()

    expect(screen.getByRole("link", { name: /Final Year Project I/ })).toHaveAttribute(
      "href",
      "/student/courses/course-cs491",
    )
  })
})
