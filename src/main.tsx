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
  // A delayed service-worker activation must never leave the user with a
  // blank document. The mock worker continues initializing while the shell
  // mounts; route requests still use the same MSW handlers once ready.
  await Promise.race([
    prepareApplication(),
    new Promise<void>((resolve) => window.setTimeout(resolve, 2500)),
  ])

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
