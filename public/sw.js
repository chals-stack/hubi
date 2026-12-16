const VERSION = "hubi-v2";
const PUBLIC_PAGES = ["/agenda", "/communautes", "/hors-ligne"];
const STATIC_ASSETS = ["/manifest.webmanifest", "/favicon.svg", "/icons/icon-192.png", "/icons/icon-512.png"];

async function putPublic(cache, path) {
  const response = await fetch(new Request(path, { credentials: "omit", cache: "no-store" }));
  if (response.ok) await cache.put(path, response);
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(VERSION)
      .then(async (cache) => {
        await Promise.all([...PUBLIC_PAGES, ...STATIC_ASSETS].map((path) => putPublic(cache, path).catch(() => undefined)));
      })
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== VERSION).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;
  if (
    url.pathname === "/favicon.ico" ||
    url.pathname === "/favicon.svg" ||
    url.pathname === "/favicon-16.png" ||
    url.pathname === "/favicon-32.png" ||
    url.pathname === "/favicon-48.png" ||
    url.pathname === "/apple-touch-icon.png" ||
    url.pathname === "/og.png" ||
    url.pathname === "/agenda.ics" ||
    url.pathname.startsWith("/icons/")
  ) {
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok && PUBLIC_PAGES.includes(url.pathname)) {
            const refresh = fetch(new Request(url.pathname, { credentials: "omit", cache: "no-store" }));
            refresh
              .then((publicResponse) => {
                if (!publicResponse.ok) return;
                caches.open(VERSION).then((cache) => cache.put(url.pathname, publicResponse)).catch(() => undefined);
              })
              .catch(() => undefined);
          }
          return response;
        })
        .catch(async () => {
          if (PUBLIC_PAGES.includes(url.pathname)) {
            const cached = await caches.match(url.pathname);
            if (cached) return cached;
          }
          return (await caches.match("/hors-ligne")) || Response.error();
        }),
    );
    return;
  }

  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/") || url.pathname.endsWith(".svg") || url.pathname.endsWith(".webmanifest")) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const network = fetch(request)
          .then((response) => {
            if (response.ok) {
              const copy = response.clone();
              caches.open(VERSION).then((cache) => cache.put(request, copy)).catch(() => undefined);
            }
            return response;
          })
          .catch(() => cached);
        return cached || network;
      }),
    );
  }
});
