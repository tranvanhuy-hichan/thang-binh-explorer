const CACHE_PREFIX = "thang-binh-v";
const CACHE_VERSION = `${CACHE_PREFIX}8`;
// Trang người dùng chủ động lưu; giữ nguyên qua các phiên bản.
const OFFLINE_CACHE = "thang-binh-offline";
const STATIC_CACHE = `${CACHE_VERSION}-static`;
const PAGE_CACHE = `${CACHE_VERSION}-pages`;

// Ô nền bản đồ đã xem. Tên không theo phiên bản nên cập nhật trang không xóa mất.
const TILE_CACHE = "thang-binh-tiles";
const TILE_HOSTS = ["server.arcgisonline.com"];
// Nền vector gồm kiểu nền, ô dữ liệu, phông chữ; thư viện tải bằng fetch nên không xét loại yêu cầu.
const VECTOR_HOST = "tiles.openfreemap.org";
// Ô ảnh khoảng 20 KB, ô vector lớn hơn.
const TILE_LIMIT = 800;

/** Cache giữ thứ tự ghi, nên xóa từ đầu là xóa các ô cũ nhất. */
async function trimTiles(cache) {
  const keys = await cache.keys();
  await Promise.all(keys.slice(0, Math.max(0, keys.length - TILE_LIMIT)).map((key) => cache.delete(key)));
}

/** Có bản lưu thì trả ngay, đồng thời tải bản mới cho lần sau. */
async function respondTile(event) {
  const cache = await caches.open(TILE_CACHE);
  const cached = await cache.match(event.request);
  const network = fetch(event.request).then(async (response) => {
    if (response.ok) {
      await cache.put(event.request, response.clone()).then(() => trimTiles(cache), () => {});
    }
    return response;
  });
  if (!cached) return network;
  event.waitUntil(network.catch(() => {}));
  return cached;
}

const PRECACHE_URLS = [
  "/",
  "/manifest.webmanifest",
  "/favicon.ico",
  "/icons/splash-logo.png",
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
      .then(() => self.registration.navigationPreload && self.registration.navigationPreload.enable())
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  const isImageTile = TILE_HOSTS.includes(url.hostname) && request.destination === "image";
  if (isImageTile || url.hostname === VECTOR_HOST) {
    event.respondWith(respondTile(event));
    return;
  }
  // Ảnh địa điểm và nền bản đồ được chuyển sang Cloudinary, vẫn lưu khi đã xem để dùng offline.
  const cloudImage = url.origin === "https://res.cloudinary.com" &&
    url.pathname.includes("/image/upload/") && url.pathname.includes("/thangbinh/") &&
    request.destination === "image";
  if (cloudImage) {
    event.respondWith((async () => {
      const cache = await caches.open(STATIC_CACHE);
      const cached = await cache.match(request);
      if (cached) return cached;
      try {
        const result = await fetch(request.url, {
          mode: "cors",
          credentials: "omit",
          // Cloudinary dựa vào Accept để chọn WebP/AVIF.
          headers: { Accept: request.headers.get("Accept") || "image/*" },
        });
        if (result.ok) await cache.put(request, result.clone()).catch(() => {});
        return result;
      } catch {
        return (await caches.match(request.url, { cacheName: OFFLINE_CACHE })) || Response.error();
      }
    })());
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/admin") || url.pathname.startsWith("/le-hoi/") && url.pathname.endsWith("/ics")) return;
  if (
    url.pathname.startsWith("/api/") ||
    url.pathname.startsWith("/admin") ||
    url.pathname.startsWith("/login")
  ) {
    return;
  }

  // Trang HTML: ưu tiên mạng, nhưng nếu mạng chậm hơn 1,2 giây mà đã có bản lưu thì mở ngay bản lưu
  // (bản mới vẫn được tải và lưu lại cho lần sau). Chưa có bản lưu thì chờ mạng như bình thường.
  if (request.mode === "navigate") {
    const network = (async () => {
      const res = (await event.preloadResponse) || (await fetch(request));
      if (res && res.ok) {
        const cache = await caches.open(PAGE_CACHE);
        await cache.put(request, res.clone());
      }
      return res;
    })();
    event.waitUntil(network.then(() => {}, () => {}));
    event.respondWith(
      (async () => {
        const cached = await caches.match(request, { cacheName: PAGE_CACHE });
        if (!cached) {
          try {
            return await network;
          } catch {
            const saved = await caches.match(request, { cacheName: OFFLINE_CACHE, ignoreSearch: true });
            if (saved) return saved;
            return (await caches.match("/", { cacheName: STATIC_CACHE })) || Response.error();
          }
        }
        return Promise.race([
          network.catch(() => cached),
          new Promise((resolve) => setTimeout(() => resolve(cached), 1200)),
        ]);
      })(),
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
        // Tệp dựng của Next có mã băm trong tên, đã lưu thì không cần hỏi lại mạng.
        if (cached && nextAsset) return cached;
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
          .catch(async () => cached || (await caches.match(request, { cacheName: OFFLINE_CACHE })) || Response.error());
        return cached || networkFetch;
      }),
    );
  }
});
