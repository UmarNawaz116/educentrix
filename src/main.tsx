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

async function bootstrap() {
  await prepareApplication()

  createRoot(applicationRoot).render(
    <StrictMode>
      <AppProviders>
        <RouterProvider router={router} />
      </AppProviders>
    </StrictMode>,
  )
}

void bootstrap()
