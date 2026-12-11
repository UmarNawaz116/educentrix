import { env } from "@/shared/config/env"

export async function prepareApplication() {
  // Mock mode is intentionally explicit and must finish before React mounts.
  // This keeps the first auth/session request on the same MSW contract as all
  // subsequent feature requests, including a locally served demo build.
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
