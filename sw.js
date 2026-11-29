const CACHE_NAME = "dead-frequency-v6";
const APP_SHELL = ["/", "/index.html", "/style.css", "/app.js"];
const SHELL_ASSETS = new Set(["/style.css", "/app.js"]);

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);

    // Cache each shell file individually so one failure cannot abort installation.
    await Promise.allSettled(
      APP_SHELL.map(async (url) => {
        const response = await fetch(url, { cache: "reload" });
        if (response.ok) await cache.put(url, response);
      })
    );

    // The custom 404 document has a real HTTP 404 status. cache.put() can store
    // it; cache.add()/addAll() would reject it.
    try {
      const notFoundResponse = await fetch("/404.html", { cache: "reload" });
      if (notFoundResponse.ok || notFoundResponse.status === 404) {
        await cache.put("/404.html", notFoundResponse);
      }
    } catch {
      // Installation stays usable even if the 404 document cannot be cached.
    }

    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter((key) => (key.startsWith("station-404-") || key.startsWith("dead-frequency-")) && key !== CACHE_NAME)
        .map((key) => caches.delete(key))
    );
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Shell assets (CSS/JS): network first so deploys stay fresh, cache fallback
  // so the 404 page is still styled and interactive when the network is gone.
  if (request.mode !== "navigate") {
    if (!SHELL_ASSETS.has(url.pathname)) return;
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const response = await fetch(request);
        if (response.ok) cache.put(url.pathname, response.clone());
        return response;
      } catch {
        const cached = await cache.match(url.pathname);
        return cached || Response.error();
      }
    })());
    return;
  }

  const isHome = url.pathname === "/" || url.pathname === "/index.html";

  event.respondWith((async () => {
    try {
      // Online: preserve the host's real response, especially its genuine 404.
      return await fetch(request);
    } catch {
      const cache = await caches.open(CACHE_NAME);

      if (isHome) {
        const home = await cache.match("/") || await cache.match("/index.html");
        if (home) return home;
      }

      const cached404 = await cache.match("/404.html");
      if (cached404) {
        const body = await cached404.text();
        return new Response(body, {
          status: 404,
          statusText: "Not Found",
          headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" }
        });
      }

      return new Response(
        "<!doctype html><html lang=\"en\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Offline</title><body><main><h1>Signal unavailable</h1><p>You are offline and the archive is not cached yet.</p><a href=\"/\">Return home</a></main></body></html>",
        { status: 503, statusText: "Service Unavailable", headers: { "Content-Type": "text/html; charset=utf-8" } }
      );
    }
  })());
});
