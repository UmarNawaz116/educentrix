import { env } from "@/shared/config/env"

export async function prepareApplication() {
  if (!import.meta.env.DEV || env.appMode === "api") {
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
