import { delay, http, HttpResponse } from "msw"

import { findDemoAccount, demoAccounts } from "@/mocks/fixtures/auth"

const demoSessionStorageKey = "educentrix.demo-session.v1"

function readPersistedSession() {
  if (typeof window === "undefined") return null
  const stored = window.localStorage.getItem(demoSessionStorageKey)
  if (!stored) return null
  try {
    return JSON.parse(stored) as typeof demoAccounts.student.session
  } catch {
    window.localStorage.removeItem(demoSessionStorageKey)
    return null
  }
}

let activeSession = readPersistedSession()

function persistSession(session: typeof activeSession) {
  if (typeof window === "undefined") return
  if (session) window.localStorage.setItem(demoSessionStorageKey, JSON.stringify(session))
  else window.localStorage.removeItem(demoSessionStorageKey)
}

export function getActiveDemoSession() {
  return activeSession
}

export function resetDemoSession() {
  activeSession = null
  persistSession(null)
}

function errorResponse(
  status: number,
  code: string,
  message: string,
  fieldErrors?: Record<string, string[]>,
) {
  return HttpResponse.json(
    {
      error: {
        code,
        message,
        requestId: `mock-${code.toLowerCase()}`,
        ...(fieldErrors ? { fieldErrors } : {}),
      },
    },
    { status },
  )
}

export const authHandlers = [
  http.get("*/api/v1/auth/me", async ({ request }) => {
    await delay(150)

    if (request.headers.get("x-educentrix-test-session") === "expired") {
      return errorResponse(401, "SESSION_EXPIRED", "Your session has expired.")
    }

    if (!activeSession) {
      return errorResponse(401, "SESSION_REQUIRED", "Sign in is required.")
    }

    return HttpResponse.json({ data: activeSession })
  }),

  http.post("*/api/v1/auth/login", async ({ request }) => {
    await delay(300)
    const body = (await request.json()) as { email?: string; password?: string }
    const email = body.email?.trim().toLowerCase() ?? ""
    const password = body.password ?? ""

    if (email === "network.demo@northstar.edu") {
      return HttpResponse.error()
    }

    if (email === "expired.demo@northstar.edu") {
      return errorResponse(
        401,
        "SESSION_EXPIRED",
        "This demo session has expired. Sign in again to continue.",
      )
    }

    const account = findDemoAccount(email, password)
    if (!account) {
      return errorResponse(
        401,
        "INVALID_CREDENTIALS",
        "We could not match that email and password.",
      )
    }

    activeSession = account.session
    persistSession(activeSession)
    return HttpResponse.json({ data: account.session })
  }),

  http.post("*/api/v1/auth/logout", () => {
    activeSession = null
    persistSession(null)
    return new HttpResponse(null, { status: 204 })
  }),

  http.post("*/api/v1/auth/password-recovery", async ({ request }) => {
    await delay(250)
    const body = (await request.json()) as { email?: string }

    if (body.email?.trim().toLowerCase() === "network.demo@northstar.edu") {
      return HttpResponse.error()
    }

    return HttpResponse.json({ data: { accepted: true } })
  }),

  http.post("*/api/v1/auth/password-reset", async ({ request }) => {
    await delay(250)
    const body = (await request.json()) as { token?: string }

    if (body.token === "expired-demo-token") {
      return errorResponse(
        401,
        "RESET_TOKEN_EXPIRED",
        "This reset link has expired.",
      )
    }

    if (body.token !== "valid-demo-token") {
      return errorResponse(
        401,
        "RESET_TOKEN_INVALID",
        "This reset link is invalid.",
      )
    }

    return HttpResponse.json({ data: { accepted: true } })
  }),

  http.post("*/api/v1/auth/invitations/register", async ({ request }) => {
    await delay(300)
    const body = (await request.json()) as {
      token?: string
      displayName?: string
    }

    if (body.token !== "valid-invitation-token") {
      return errorResponse(
        401,
        "INVITATION_INVALID",
        "This invitation link is invalid or has expired.",
      )
    }

    const displayName = body.displayName?.trim() ?? "New student"
    const session = {
      ...demoAccounts.student.session,
      user: {
        ...demoAccounts.student.session.user,
        displayName,
      },
    }
    activeSession = session
    persistSession(activeSession)
    return HttpResponse.json({ data: session })
  }),
]
