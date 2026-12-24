// Versioned caches - must match src/lib/cache-version.ts
const CACHE_VERSION = "v2.0.1";
const CACHE_NAMES = {
  appShell: `cartilla:shell:${CACHE_VERSION}`,
  assets: `cartilla:assets:${CACHE_VERSION}`,
  audio: `cartilla:audio:${CACHE_VERSION}`,
  book: `cartilla:book:${CACHE_VERSION}`,
};

const PRECACHE_URLS = [
  "/",
  "/offline.html",
  "/cartilla/lecciones",
  "/icons/app-192.png",
  "/icons/app-512.png",
];

// A missing build/audio/book file must never be cached as HTML (200 SPA fallback)
// or as a 206 partial response: that either breaks Cache.put or poisons the cache.
function isCacheableAsset(response) {
  if (!response || response.status !== 200) return false;
  if (
    response.type &&
    response.type !== "basic" &&
    response.type !== "cors" &&
    response.type !== "default"
  ) {
    return false;
  }
  const type = (response.headers.get("content-type") || "").toLowerCase();
  return !type.includes("text/html");
}

function isCacheableHtml(response) {
  if (!response || response.status !== 200) return false;
  const type = (response.headers.get("content-type") || "").toLowerCase();
  return type === "" || type.includes("text/html");
}

// Safely open a cache so unavailable storage or SecurityError never blocks network fetches.
function safeOpenCache(cacheName) {
  if (typeof caches === "undefined" || !caches) {
    return Promise.resolve(null);
  }
  try {
    return Promise.resolve(caches.open(cacheName)).catch(() => null);
  } catch {
    return Promise.resolve(null);
  }
}

// Safely read from a Cache or CacheStorage without rejecting when storage is unavailable.
function safeCacheMatch(target, request) {
  if (!target) return Promise.resolve(undefined);
  try {
    return Promise.resolve(target.match(request)).catch(() => undefined);
  } catch {
    return Promise.resolve(undefined);
  }
}

// Safely persist a cloned response so quota or aborted-stream rejections never surface as unhandled.
function safeCachePut(cache, request, response) {
  if (!cache) return Promise.resolve(undefined);
  try {
    return Promise.resolve(cache.put(request, response.clone())).catch(
      () => undefined,
    );
  } catch {
    return Promise.resolve(undefined);
  }
}

// Helper to determine if a cached response has expired (in milliseconds)
function isExpired(response, maxAgeMs) {
  const dateHeader = response.headers.get("date");
  if (!dateHeader) return false;
  const age = Date.now() - new Date(dateHeader).getTime();
  return age > maxAgeMs;
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    safeOpenCache(CACHE_NAMES.appShell)
      .then((cache) => {
        if (!cache) return undefined;
        return Promise.allSettled(
          PRECACHE_URLS.map((url) =>
            fetch(url, { cache: "reload" })
              .then((res) => {
                if (res && res.status === 200) {
                  return safeCachePut(cache, url, res);
                }
                return null;
              })
              .catch(() => null),
          ),
        );
      })
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  const activeCaches = Object.values(CACHE_NAMES);
  const cleanup =
    typeof caches === "undefined" || !caches
      ? Promise.resolve()
      : Promise.resolve(caches.keys())
          .then((keys) => {
            return Promise.all(
              keys.map((key) => {
                if (!activeCaches.includes(key)) {
                  return caches.delete(key);
                }
                return undefined;
              }),
            );
          })
          .catch(() => undefined);

  event.waitUntil(cleanup.then(() => self.clients.claim()));
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  // Only cache same-origin resources
  if (url.origin !== self.location.origin) return;

  const path = url.pathname;
  const isAssetPath =
    path.startsWith("/assets/") ||
    path.startsWith("/audio/") ||
    path.startsWith("/book/");
  const isHtml =
    !isAssetPath &&
    (request.mode === "navigate" ||
      path.endsWith(".html") ||
      (!path.includes(".") && !path.startsWith("/api/")));

  // 1. HTML Strategy: Network-first, fall back to cache, fall back to /offline.html
  if (isHtml) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (isCacheableHtml(response)) {
            const copy = response.clone();
            event.waitUntil(
              safeOpenCache(CACHE_NAMES.appShell).then((cache) => {
                if (!cache) return undefined;
                return Promise.resolve(cache.put(request, copy)).catch(
                  () => undefined,
                );
              }),
            );
          }
          return response;
        })
        .catch(() => {
          const storage = typeof caches === "undefined" ? null : caches;
          return safeCacheMatch(storage, request).then((cached) => {
            if (cached) return cached;
            return safeCacheMatch(storage, "/offline.html").then(
              (offlineFallback) => {
                if (offlineFallback) return offlineFallback;
                return new Response("Sin conexión", {
                  status: 503,
                  headers: { "Content-Type": "text/plain; charset=utf-8" },
                });
              },
            );
          });
        }),
    );
    return;
  }

  // 2. Audio Strategy: Cache-first, never expire (audio cache name)
  if (path.startsWith("/audio/")) {
    event.respondWith(
      safeOpenCache(CACHE_NAMES.audio).then((cache) => {
        return safeCacheMatch(cache, request).then((cached) => {
          if (cached) return cached;
          return fetch(request).then((fresh) => {
            if (cache && isCacheableAsset(fresh)) {
              event.waitUntil(safeCachePut(cache, request, fresh));
            }
            return fresh;
          });
        });
      }),
    );
    return;
  }

  // 3. PDF/Book Strategy: Cache-first, never expire (book cache name)
  if (path.startsWith("/book/")) {
    event.respondWith(
      safeOpenCache(CACHE_NAMES.book).then((cache) => {
        return safeCacheMatch(cache, request).then((cached) => {
          if (cached) return cached;
          return fetch(request).then((fresh) => {
            if (cache && isCacheableAsset(fresh)) {
              event.waitUntil(safeCachePut(cache, request, fresh));
            }
            return fresh;
          });
        });
      }),
    );
    return;
  }

  // 4. JS/CSS Strategy: Cache-first, stale-while-revalidate in background
  const isJsCss =
    path.endsWith(".js") || path.endsWith(".css") || path.includes("/assets/");
  if (isJsCss) {
    event.respondWith(
      safeOpenCache(CACHE_NAMES.assets).then((cache) => {
        return safeCacheMatch(cache, request).then((cached) => {
          const fetchPromise = fetch(request)
            .then((fresh) => {
              if (cache && isCacheableAsset(fresh)) {
                event.waitUntil(safeCachePut(cache, request, fresh));
              }
              return fresh;
            })
            .catch(() => null);

          if (cached) {
            event.waitUntil(fetchPromise);
            return cached;
          }
          return fetchPromise;
        });
      }),
    );
    return;
  }

  // 5. Images Strategy: Cache-first, expire after 30 days
  const isImage = /\.(png|jpg|jpeg|webp|avif|gif|svg|ico)$/i.test(path);
  if (isImage) {
    event.respondWith(
      safeOpenCache(CACHE_NAMES.assets).then((cache) => {
        return safeCacheMatch(cache, request).then((cached) => {
          const maxAgeMs = 30 * 24 * 60 * 60 * 1000; // 30 days
          if (cached && !isExpired(cached, maxAgeMs)) {
            return cached;
          }
          return fetch(request)
            .then((fresh) => {
              if (cache && isCacheableAsset(fresh)) {
                event.waitUntil(safeCachePut(cache, request, fresh));
              }
              return fresh;
            })
            .catch(() => cached);
        });
      }),
    );
    return;
  }

  // 6. Generic stale-while-revalidate fallback
  event.respondWith(
    safeOpenCache(CACHE_NAMES.assets).then((cache) => {
      return safeCacheMatch(cache, request).then((cached) => {
        const fetchPromise = fetch(request)
          .then((fresh) => {
            if (cache && isCacheableAsset(fresh)) {
              event.waitUntil(safeCachePut(cache, request, fresh));
            }
            return fresh;
          })
          .catch(() => null);

        if (cached) {
          event.waitUntil(fetchPromise);
          return cached;
        }
        return fetchPromise;
      });
    }),
  );
});
