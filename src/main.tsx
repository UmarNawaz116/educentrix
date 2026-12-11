import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { RouterProvider } from "react-router-dom"

import { prepareApplication } from "@/app/bootstrap/prepare-application"
import { AppProviders } from "@/app/providers/app-providers"
import { router } from "@/app/router/router"
import "@/styles/globals.css"

const rootElement = document.getElementById("root")

if (!rootElement) {
  throw new Error("Application root element was not found.")
}

const applicationRoot = rootElement

if (import.meta.env.MODE === "test" && "serviceWorker" in navigator) {
  void navigator.serviceWorker.getRegistrations().then((registrations) =>
    Promise.all(registrations.map((registration) => registration.unregister())),
  )
}

applicationRoot.innerHTML = `
  <main class="app-startup" aria-live="polite">
    <div class="app-startup-mark" aria-hidden="true">✦</div>
    <p>Opening EduCentrix</p>
    <span>Preparing your academic workspace…</span>
  </main>
`

async function bootstrap() {
  try {
    await prepareApplication()
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown startup error."
    applicationRoot.innerHTML = `
      <main class="app-startup app-startup-error" role="alert">
        <div class="app-startup-mark" aria-hidden="true">!</div>
        <h1>EduCentrix could not start the demo workspace</h1>
        <p>The local mock service could not be initialized, so no requests were sent to a real backend.</p>
        <p class="app-startup-detail">${message.replaceAll("<", "&lt;").replaceAll(">", "&gt;")}</p>
        <button type="button" onclick="window.location.reload()">Retry startup</button>
      </main>
    `
    return
  }

  createRoot(applicationRoot).render(
    <StrictMode>
      <AppProviders>
        <RouterProvider router={router} />
      </AppProviders>
    </StrictMode>,
  )

  if (import.meta.env.PROD && import.meta.env.MODE !== "test" && "serviceWorker" in navigator) {
    void navigator.serviceWorker.register("/app-sw.js")
  }
}

void bootstrap()
