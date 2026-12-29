/*
 * PickleFun service worker: keeps the page and its files so the site opens offline.
 *
 * - The pages (the 3D lessons at / and the scoreboard at /score, each in every language at /en, /en/score and
 *   so on, and the game at /game): from the network when online (so a new deploy shows up at once), from the
 *   cache when not.
 * - Build files under /_next/static/: named by their content, so a cached copy is always right.
 * - Other files of the site (icons, the manifest): from the cache, refreshed in the background.
 *
 * The pages are not fetched on install: the page asks for them once it has loaded (on the lessons,
 * once the 3D court is up), so they never compete with the court's own download, and it names
 * only the visitor's own language's home page and scoreboard with /game, not every language's.
 *
 * Bump VERSION to drop everything cached by an older worker.
 */
const VERSION = "v6";
const CACHE = `picklefun-${VERSION}`;
/** The languages with addresses of their own. Add one's slug here when it is turned on in lib/i18n.ts. */
const LANGS = ["zh-hans", "en", "ja", "vi", "es", "ko"];
/** The pages that open offline. Each is stored once, whatever its query (?ch=…). */
const PAGES = ["/", "/score", ...LANGS.flatMap((l) => [`/${l}`, `/${l}/score`]), "/game"];
const SHELL = ["/manifest.webmanifest", "/icon.svg", "/icon-192.png", "/icon-512.png"];

/**
 * Fetches a page to keep. The header tells proxy.ts this is no visit: fetching /ko to keep it
 * must not make Korean the visitor's remembered language. A plain address can redirect to the
 * visitor's language; a redirect cannot stand in for a page, so only what answers directly is kept.
 */
function keepPage(cache, page) {
  return fetch(page, { headers: { "x-sw-precache": "1" } })
    .then((response) => (response.ok && !response.redirected ? cache.put(page, response) : undefined))
    .catch(() => {});
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => Promise.all(SHELL.map((url) => cache.add(url).catch(() => {}))))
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

// The page lists the files it loaded before this worker took over, so they are kept too, and
// the pages to keep for offline use, which are fetched only now that the page has loaded.
self.addEventListener("message", (event) => {
  if (event.data?.type !== "cache" || !Array.isArray(event.data.urls)) return;
  const urls = event.data.urls.filter((u) => typeof u === "string" && new URL(u).origin === self.location.origin);
  const pages = Array.isArray(event.data.pages) ? event.data.pages.filter((p) => PAGES.includes(p)) : [];
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      Promise.all([
        ...urls.map((u) => cache.match(u).then((hit) => hit || cache.add(u).catch(() => {}))),
        ...pages.map((p) => cache.match(p).then((hit) => hit || keepPage(cache, p))),
      ]),
    ),
  );
});

/** A page's address in Traditional Chinese, the same for all its languages: /ja/score is /score, /ja is /. */
const plain = (page) => page.replace(new RegExp(`^/(${LANGS.join("|")})(?=/|$)`), "") || "/";

/**
 * A page with no network: itself if it is kept, or else the way to it in the language that is.
 * Online, /score sends a visitor to their own language's scoreboard; offline there is no server
 * to do that, and a home-screen icon or an old link still opens /score.
 */
async function fromCache(page, search) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(page);
  if (hit) return hit;
  const kept = (await cache.keys()).map((r) => new URL(r.url).pathname);
  // The one kept last is the language used last.
  const other = kept.reverse().find((p) => PAGES.includes(p) && plain(p) === plain(page));
  return other && Response.redirect(`${other}${search}`);
}

function fromNetworkFirst(request) {
  const { pathname, search } = new URL(request.url);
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
    .catch(async () => (page && (await fromCache(page, search))) || (await fromCache("/", "")) || Response.error());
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
