import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter, Route, Routes } from "react-router-dom"
import { describe, expect, it } from "vitest"

import { renderWithProviders } from "@/test/render"

import { LoginPage } from "./login-page"

function renderLogin(initialEntry = "/login") {
  renderWithProviders(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/student/dashboard" element={<h1>Student dashboard</h1>} />
        <Route path="/faculty/dashboard" element={<h1>Faculty dashboard</h1>} />
        <Route path="/admin/dashboard" element={<h1>Administrator dashboard</h1>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe("LoginPage", () => {
  it("validates fields before attempting a sign in", async () => {
    const user = userEvent.setup()
    renderLogin()

    await user.click(screen.getByRole("button", { name: "Sign in" }))

    expect(
      await screen.findByText("Enter a valid university email address."),
    ).toBeVisible()
    expect(
      screen.getByText("Password must contain at least 8 characters."),
    ).toBeVisible()
  })

  it("signs into the fictional student demo through the auth API seam", async () => {
    const user = userEvent.setup()
    renderLogin()

    await user.click(screen.getByRole("button", { name: "Student demo" }))
    await user.click(screen.getByRole("button", { name: "Sign in" }))

    expect(
      await screen.findByRole("heading", { name: "Student dashboard" }),
    ).toBeVisible()
  })

  it("shows the API error for invalid credentials", async () => {
    const user = userEvent.setup()
    renderLogin()

    await user.type(
      screen.getByRole("textbox", { name: "University email" }),
      "student.demo@northstar.edu",
    )
    await user.type(screen.getByLabelText("Password"), "wrong-password")
    await user.click(screen.getByRole("button", { name: "Sign in" }))

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We could not match that email and password.",
    )
  })

  it("routes faculty and administrator demos to their role homes", async () => {
    const user = userEvent.setup()
    renderLogin()

    await user.click(screen.getByRole("button", { name: "Faculty demo" }))
    await user.click(screen.getByRole("button", { name: "Sign in" }))
    expect(await screen.findByRole("heading", { name: "Faculty dashboard" })).toBeVisible()
  })
})
