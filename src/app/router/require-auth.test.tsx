import { http, HttpResponse } from "msw"
import { createMemoryRouter, RouterProvider } from "react-router-dom"
import { screen, waitFor } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { AppProviders } from "@/app/providers/app-providers"
import { server } from "@/test/mocks/server"
import { render } from "@testing-library/react"

import { appRoutes } from "./router"

function renderRoute(path: string) {
  const router = createMemoryRouter(appRoutes, { initialEntries: [path] })
  render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  )
  return router
}

describe("RequireAuth", () => {
  it("redirects an anonymous session to the login route", async () => {
    const router = renderRoute("/student/dashboard")

    expect(
      await screen.findByRole("heading", {
        name: "Welcome back",
      }),
    ).toBeVisible()
    expect(router.state.location.pathname).toBe("/login")
  })

  it("explains a server-reported expired session at sign in", async () => {
    server.use(
      http.get("*/api/v1/auth/me", () =>
        HttpResponse.json(
          {
            error: {
              code: "SESSION_EXPIRED",
              message: "Your session has expired.",
            },
          },
          { status: 401 },
        ),
      ),
    )

    const router = renderRoute("/student/dashboard")

    expect(
      await screen.findByRole("heading", { name: "Welcome back" }),
    ).toBeVisible()
    expect(router.state.location.pathname).toBe("/login")
    expect(router.state.location.search).toBe("?reason=session-expired")
    expect(screen.getByText("Your session ended")).toBeVisible()
  })

  it("renders protected content for an authenticated role", async () => {
    server.use(
      http.get("*/api/v1/auth/me", () =>
        HttpResponse.json({
          data: {
            user: {
              id: "student-1",
              displayName: "Amina Rahman",
              role: "student",
              avatarUrl: null,
            },
            institution: {
              id: "institution-1",
              name: "Northbridge University",
              timezone: "Asia/Karachi",
              locale: "en-PK",
              weekStartsOn: 1,
            },
            capabilities: [],
            expiresAt: "2030-01-01T00:00:00.000Z",
          },
        }),
      ),
    )

    const router = renderRoute("/student/dashboard")

    expect(
      await screen.findByRole(
        "heading",
        { name: "Good morning, Amina" },
        { timeout: 5_000 },
      ),
    ).toBeVisible()
    await waitFor(() =>
      expect(router.state.location.pathname).toBe("/student/dashboard"),
    )
  })

  it("renders a permission explanation for a role-mismatched route", async () => {
    server.use(
      http.get("*/api/v1/auth/me", () =>
        HttpResponse.json({
          data: {
            user: {
              id: "student-1",
              displayName: "Amina Rahman",
              role: "student",
              avatarUrl: null,
            },
            institution: {
              id: "institution-1",
              name: "Northbridge University",
              timezone: "Asia/Karachi",
              locale: "en-PK",
            },
            capabilities: [],
            expiresAt: "2030-01-01T00:00:00.000Z",
          },
        }),
      ),
    )

    const router = renderRoute("/admin/dashboard")

    expect(
      await screen.findByRole("heading", { name: "Access restricted" }),
    ).toBeVisible()
    expect(router.state.location.pathname).toBe("/forbidden")
  })
})
