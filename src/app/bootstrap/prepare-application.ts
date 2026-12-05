import { env } from "@/shared/config/env"

export async function prepareApplication() {
  // Mock mode is intentionally opt-in, but it must work for both Vite's
  // development server and a locally served demo build. The previous DEV-only
  // guard meant `vite preview` silently fell through to the unavailable API.
  if (env.appMode === "api") {
    return
  }

  const { worker } = await import("@/mocks/browser")
  await worker.start({
    onUnhandledFrame: "bypass",
    serviceWorker: {
      url: "/mockServiceWorker.js",
    },
  })
}
