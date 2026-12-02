const CACHE = "educentrix-shell-v1"
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) =>
        c.addAll(["/", "/manifest.webmanifest", "/brand/educentrix-icon.svg"]),
      ),
  ),
)
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()))
self.addEventListener("fetch", (e) => {
  if (
    e.request.method !== "GET" ||
    new URL(e.request.url).pathname.startsWith("/api/")
  )
    return
  e.respondWith(
    caches.match(e.request).then(
      (c) =>
        c ??
        fetch(e.request)
          .then((r) => {
            if (r.ok && new URL(e.request.url).origin === location.origin) {
              const x = r.clone()
              void caches.open(CACHE).then((k) => k.put(e.request, x))
            }
            return r
          })
          .catch(() => caches.match("/")),
    ),
  )
})
