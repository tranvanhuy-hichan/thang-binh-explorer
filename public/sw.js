const CACHE_PREFIX = "thang-binh-v";
const CACHE_VERSION = `${CACHE_PREFIX}4`;
const STATIC_CACHE = `${CACHE_VERSION}-static`;
const PAGE_CACHE = `${CACHE_VERSION}-pages`;

const PRECACHE_URLS = [
  "/",
  "/manifest.webmanifest",
  "/favicon.ico",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(CACHE_PREFIX) && key !== STATIC_CACHE && key !== PAGE_CACHE)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (
    url.pathname.startsWith("/api/") ||
    url.pathname.startsWith("/admin") ||
    url.pathname.startsWith("/login")
  ) {
    return;
  }

  // HTML navigation: Network-First, fallback to cache
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) {
            const clone = res.clone();
            caches.open(PAGE_CACHE).then((cache) => cache.put(request, clone));
          }
          return res;
        })
        .catch(async () => {
          const cached = await caches.match(request, { cacheName: PAGE_CACHE });
          return cached || (await caches.match("/", { cacheName: STATIC_CACHE })) || Response.error();
        }),
    );
    return;
  }

  // Next development assets can change without changing their URL.
  const nextAsset = url.pathname.startsWith("/_next/static/");
  const isStatic =
    nextAsset ||
    url.pathname === "/favicon.ico" ||
    url.pathname.startsWith("/images/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname.startsWith("/data/");

  if (isStatic) {
    event.respondWith(
      caches.match(request, { cacheName: STATIC_CACHE }).then((cached) => {
        const networkFetch = fetch(request)
          .then((res) => {
            if (res.ok && (!nextAsset || /\bimmutable\b/i.test(res.headers.get("Cache-Control") || ""))) {
              const clone = res.clone();
              caches
                .open(STATIC_CACHE)
                .then((cache) => cache.put(request, clone));
            }
            return res;
          })
          .catch(() => cached || Response.error());
        return cached || networkFetch;
      }),
    );
  }
});
