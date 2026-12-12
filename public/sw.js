/*
 * PickleFun service worker: keeps the page and its files so the site opens offline.
 *
 * - The pages (the 3D lessons at / and in each language at /zh-hans and /en, the scoreboard at /score and
 *   the game at /game): from the network when online (so a new deploy shows up at once), from the cache when not.
 * - Build files under /_next/static/: named by their content, so a cached copy is always right.
 * - Other files of the site (icons, the manifest): from the cache, refreshed in the background.
 *
 * Bump VERSION to drop everything cached by an older worker.
 */
const VERSION = "v4";
const CACHE = `picklefun-${VERSION}`;
/**
 * The pages that open offline. Each is stored once, whatever its query (?ch=…). Add a
 * language's home page here when it is turned on in lib/i18n.ts.
 */
const PAGES = ["/", "/zh-hans", "/en", "/ja", "/vi", "/es", "/ko", "/score", "/game"];
const SHELL = [...PAGES, "/manifest.webmanifest", "/icon.svg", "/icon-192.png", "/icon-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      // The plain address can redirect to the visitor's language; a redirect cannot stand in
      // for a page, so only what answers directly is kept, and the rest fills in as it is visited.
      .then((cache) =>
        Promise.all(
          SHELL.map((url) =>
            fetch(url)
              .then((response) => (response.ok && !response.redirected ? cache.put(url, response) : undefined))
              .catch(() => {}),
          ),
        ),
      )
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("picklefun-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// The page lists the files it loaded before this worker took over, so they are kept too.
self.addEventListener("message", (event) => {
  if (event.data?.type !== "cache" || !Array.isArray(event.data.urls)) return;
  const urls = event.data.urls.filter((u) => typeof u === "string" && new URL(u).origin === self.location.origin);
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      Promise.all(urls.map((u) => cache.match(u).then((hit) => hit || cache.add(u).catch(() => {})))),
    ),
  );
});

function fromNetworkFirst(request) {
  const { pathname } = new URL(request.url);
  const page = PAGES.includes(pathname) ? pathname : null;
  return fetch(request)
    .then((response) => {
      if (page && response.ok && !response.redirected) {
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(page, copy));
      }
      return response;
    })
    // Offline, a page comes back as itself; any other address falls back to the lessons.
    .catch(() => caches.match(page ?? "/").then((hit) => hit || caches.match("/")).then((hit) => hit || Response.error()));
}

function fromCacheFirst(request) {
  return caches.match(request).then(
    (hit) =>
      hit ||
      fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      }),
  );
}

function fromCacheThenRefresh(event) {
  const { request } = event;
  const refresh = fetch(request).then((response) => {
    if (response.ok) {
      const copy = response.clone();
      caches.open(CACHE).then((cache) => cache.put(request, copy));
    }
    return response;
  });
  event.waitUntil(refresh.then(() => {}, () => {}));
  return caches.match(request).then((hit) => hit || refresh);
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  // Other sites, Vercel's analytics, Next.js data requests and the what's-new pictures always go
  // to the network: the pictures are only looked at once, so they are not worth a place in the cache.
  if (
    url.origin !== self.location.origin ||
    url.pathname === "/sw.js" ||
    url.pathname.startsWith("/changelog/") ||
    url.pathname.startsWith("/_vercel/") ||
    url.searchParams.has("_rsc")
  )
    return;

  if (request.mode === "navigate") event.respondWith(fromNetworkFirst(request));
  else if (url.pathname.startsWith("/_next/static/")) event.respondWith(fromCacheFirst(request));
  else event.respondWith(fromCacheThenRefresh(event));
});
