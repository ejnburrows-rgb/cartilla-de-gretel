import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { CACHE_VERSION } from "@/lib/cache-version";

const SW_PATH = path.resolve(process.cwd(), "public/sw.js");
const VERCEL_PATH = path.resolve(process.cwd(), "vercel.json");

function loadServiceWorker(options?: {
  fetchImpl?: (req: Request) => Promise<Response>;
  putImpl?: () => Promise<void>;
  openImpl?: (cacheName: string) => Promise<unknown>;
  cachesUnavailable?: boolean;
  seedCache?: Record<string, Record<string, Response>>;
}) {
  const listeners: Record<string, ((event: unknown) => void)[]> = {};
  const stores = new Map<string, Map<string, Response>>();
  const putCalls: { cacheName: string; url: string; status: number }[] = [];

  if (options?.seedCache) {
    for (const [cacheName, entries] of Object.entries(options.seedCache)) {
      const map = new Map<string, Response>();
      for (const [url, res] of Object.entries(entries)) {
        map.set(url, res);
      }
      stores.set(cacheName, map);
    }
  }

  const cachesMock = {
    open: vi.fn(async (cacheName: string) => {
      if (options?.openImpl) {
        return options.openImpl(cacheName);
      }
      if (!stores.has(cacheName)) stores.set(cacheName, new Map());
      const map = stores.get(cacheName)!;
      return {
        match: vi.fn(async (req: Request | string) => {
          const key = typeof req === "string" ? req : req.url;
          return map.get(key);
        }),
        put: vi.fn(async (req: Request | string, res: Response) => {
          const key = typeof req === "string" ? req : req.url;
          putCalls.push({ cacheName, url: key, status: res.status });
          if (options?.putImpl) {
            return options.putImpl();
          }
          map.set(key, res);
        }),
      };
    }),
    match: vi.fn(async (req: Request | string) => {
      if (options?.openImpl) {
        throw new Error("SecurityError: Cache storage unavailable");
      }
      const key = typeof req === "string" ? req : req.url;
      for (const map of stores.values()) {
        if (map.has(key)) return map.get(key);
        if (key.startsWith("/")) {
          const full = `https://cartilla-de-gretel-psi.vercel.app${key}`;
          if (map.has(full)) return map.get(full);
        }
      }
      return undefined;
    }),
    keys: vi.fn(async () => Array.from(stores.keys())),
    delete: vi.fn(async () => true),
  };

  const selfMock = {
    location: { origin: "https://cartilla-de-gretel-psi.vercel.app" },
    skipWaiting: vi.fn(async () => undefined),
    clients: { claim: vi.fn(async () => undefined) },
    addEventListener: (type: string, fn: (event: unknown) => void) => {
      listeners[type] = listeners[type] || [];
      listeners[type].push(fn);
    },
  };

  const code = fs.readFileSync(SW_PATH, "utf-8");
  const context = vm.createContext({
    self: selfMock,
    caches: options?.cachesUnavailable ? undefined : cachesMock,
    fetch: options?.fetchImpl ?? vi.fn(),
    URL,
    Response,
    Request,
    Headers,
    Promise,
    Date,
  });
  vm.runInContext(code, context);

  async function dispatchFetch(
    urlPath: string,
    mode: RequestMode = "cors",
  ): Promise<{ response: Response | null; waitUntilCount: number }> {
    const req = new Request(`https://cartilla-de-gretel-psi.vercel.app${urlPath}`, {
      method: "GET",
    });
    Object.defineProperty(req, "mode", { value: mode });
    let responsePromise: Promise<Response | null> | null = null;
    const waitPromises: Promise<unknown>[] = [];
    const event = {
      request: req,
      respondWith: (p: Promise<Response | null>) => {
        responsePromise = p;
      },
      waitUntil: (p: Promise<unknown>) => {
        waitPromises.push(p);
      },
    };
    for (const fn of listeners.fetch || []) {
      fn(event);
    }
    const response = responsePromise ? await responsePromise : null;
    await Promise.all(waitPromises);
    return { response, waitUntilCount: waitPromises.length };
  }

  return { dispatchFetch, putCalls, stores };
}

describe("public/sw.js cache safety and vercel.json rewrites", () => {
  it("matches CACHE_VERSION in src/lib/cache-version.ts", () => {
    const code = fs.readFileSync(SW_PATH, "utf-8");
    expect(code).toContain(`const CACHE_VERSION = "${CACHE_VERSION}";`);
  });

  it("never caches HTML fallback, 404, or 206 partial responses across all five asset strategies", async () => {
    const routes = [
      "/audio/leccion-1/ojo.mp3",
      "/book/page-01.pdf",
      "/assets/index-abc123.js",
      "/cartilla/art/approved/lesson-3/ojo.png",
      "/manifest.json",
    ];

    for (const route of routes) {
      // 1) 200 OK text/html SPA fallback
      const htmlSw = loadServiceWorker({
        fetchImpl: async () =>
          new Response("<!doctype html><html></html>", {
            status: 200,
            headers: { "content-type": "text/html; charset=utf-8" },
          }),
      });
      await htmlSw.dispatchFetch(route);
      expect(htmlSw.putCalls).toHaveLength(0);

      // 2) 404 Not Found
      const notFoundSw = loadServiceWorker({
        fetchImpl: async () => new Response("Not found", { status: 404 }),
      });
      await notFoundSw.dispatchFetch(route);
      expect(notFoundSw.putCalls).toHaveLength(0);

      // 3) 206 Partial Content (range request)
      const partialSw = loadServiceWorker({
        fetchImpl: async () =>
          new Response("partial-bytes", {
            status: 206,
            headers: { "content-type": "audio/mpeg" },
          }),
      });
      await partialSw.dispatchFetch(route);
      expect(partialSw.putCalls).toHaveLength(0);
    }
  });

  it("does not classify extensionless /assets/, /audio/, or /book/ URLs as HTML navigation", async () => {
    const cases: Array<[string, string, string]> = [
      ["/audio/leccion-1-ojo", "audio/mpeg", `cartilla:audio:${CACHE_VERSION}`],
      ["/book/page-01", "application/pdf", `cartilla:book:${CACHE_VERSION}`],
      ["/assets/chunk-no-ext", "application/javascript", `cartilla:assets:${CACHE_VERSION}`],
    ];

    for (const [route, contentType, expectedCache] of cases) {
      // Must NOT cache text/html fallback under extensionless asset routes
      const htmlSw = loadServiceWorker({
        fetchImpl: async () =>
          new Response("<!doctype html><html></html>", {
            status: 200,
            headers: { "content-type": "text/html; charset=utf-8" },
          }),
      });
      await htmlSw.dispatchFetch(route);
      expect(htmlSw.putCalls).toHaveLength(0);

      // Must route valid non-HTML responses to the proper asset cache (not appShell)
      const okSw = loadServiceWorker({
        fetchImpl: async () =>
          new Response("asset-bytes", {
            status: 200,
            headers: { "content-type": contentType },
          }),
      });
      const { response } = await okSw.dispatchFetch(route);
      expect(response?.status).toBe(200);
      expect(okSw.putCalls).toHaveLength(1);
      expect(okSw.putCalls[0]?.cacheName).toBe(expectedCache);
    }
  });

  it("caches valid 200 asset responses into the correct versioned caches", async () => {
    const cases: Array<[string, string, string]> = [
      ["/audio/leccion-1/ojo.mp3", "audio/mpeg", `cartilla:audio:${CACHE_VERSION}`],
      ["/book/sample.pdf", "application/pdf", `cartilla:book:${CACHE_VERSION}`],
      ["/assets/chunk-123.js", "application/javascript", `cartilla:assets:${CACHE_VERSION}`],
      ["/cartilla/art/ojo.webp", "image/webp", `cartilla:assets:${CACHE_VERSION}`],
      ["/data/meta.json", "application/json", `cartilla:assets:${CACHE_VERSION}`],
    ];

    for (const [route, contentType, expectedCache] of cases) {
      const sw = loadServiceWorker({
        fetchImpl: async () =>
          new Response("ok-body", {
            status: 200,
            headers: { "content-type": contentType },
          }),
      });
      const { response } = await sw.dispatchFetch(route);
      expect(response?.status).toBe(200);
      expect(sw.putCalls).toHaveLength(1);
      expect(sw.putCalls[0]?.cacheName).toBe(expectedCache);
    }
  });

  it("falls back to live network across all five asset strategies when cache storage is unavailable", async () => {
    const routes = [
      "/audio/leccion-1/ojo.mp3",
      "/book/page-01.pdf",
      "/assets/index-abc123.js",
      "/cartilla/art/approved/lesson-3/ojo.png",
      "/manifest.json",
    ];

    for (const route of routes) {
      // Case A: caches.open rejects (e.g. SecurityError in restricted storage mode)
      const rejectingSw = loadServiceWorker({
        fetchImpl: async () =>
          new Response("live-network-asset", {
            status: 200,
            headers: { "content-type": "application/octet-stream" },
          }),
        openImpl: async () => {
          throw new Error("SecurityError: Cache storage disabled");
        },
      });
      const resA = await rejectingSw.dispatchFetch(route);
      expect(resA.response?.status).toBe(200);
      expect(await resA.response?.text()).toBe("live-network-asset");

      // Case B: global caches is undefined
      const undefinedSw = loadServiceWorker({
        fetchImpl: async () =>
          new Response("live-network-no-caches", {
            status: 200,
            headers: { "content-type": "application/octet-stream" },
          }),
        cachesUnavailable: true,
      });
      const resB = await undefinedSw.dispatchFetch(route);
      expect(resB.response?.status).toBe(200);
      expect(await resB.response?.text()).toBe("live-network-no-caches");
    }
  });

  it("handles rejected cache.put writes safely without failing the fetch response", async () => {
    const sw = loadServiceWorker({
      fetchImpl: async () =>
        new Response("audio-bytes", {
          status: 200,
          headers: { "content-type": "audio/mpeg" },
        }),
      putImpl: async () => {
        throw new Error("QuotaExceededError");
      },
    });

    const { response } = await sw.dispatchFetch("/audio/test.mp3");
    expect(response?.status).toBe(200);
    expect(sw.putCalls).toHaveLength(1);
  });

  it("preserves normal HTML navigation and offline fallback behavior", async () => {
    const shellCache = `cartilla:shell:${CACHE_VERSION}`;

    // Online HTML navigation caches into appShell
    const onlineSw = loadServiceWorker({
      fetchImpl: async () =>
        new Response("<!doctype html><html><body>Lecciones</body></html>", {
          status: 200,
          headers: { "content-type": "text/html; charset=utf-8" },
        }),
    });
    const onlineRes = await onlineSw.dispatchFetch("/cartilla/lecciones", "navigate");
    expect(onlineRes.response?.status).toBe(200);
    expect(onlineSw.putCalls).toHaveLength(1);
    expect(onlineSw.putCalls[0]?.cacheName).toBe(shellCache);

    // Offline HTML navigation serves cached page when available
    const offlineCachedSw = loadServiceWorker({
      fetchImpl: async () => {
        throw new TypeError("Failed to fetch");
      },
      seedCache: {
        [shellCache]: {
          "https://cartilla-de-gretel-psi.vercel.app/cartilla/lecciones": new Response(
            "<html>cached-lecciones</html>",
            { status: 200, headers: { "content-type": "text/html" } },
          ),
        },
      },
    });
    const cachedRes = await offlineCachedSw.dispatchFetch("/cartilla/lecciones", "navigate");
    expect(cachedRes.response?.status).toBe(200);
    expect(await cachedRes.response?.text()).toContain("cached-lecciones");

    // Offline uncached HTML navigation falls back to /offline.html
    const offlineFallbackSw = loadServiceWorker({
      fetchImpl: async () => {
        throw new TypeError("Failed to fetch");
      },
      seedCache: {
        [shellCache]: {
          "/offline.html": new Response("<html>offline-page</html>", {
            status: 200,
            headers: { "content-type": "text/html" },
          }),
        },
      },
    });
    const fallbackRes = await offlineFallbackSw.dispatchFetch("/cartilla/lecciones", "navigate");
    expect(fallbackRes.response?.status).toBe(200);
    expect(await fallbackRes.response?.text()).toContain("offline-page");

    // Offline + unavailable cache storage returns clean 503 response instead of rejecting
    const offlineNoCacheSw = loadServiceWorker({
      fetchImpl: async () => {
        throw new TypeError("Failed to fetch");
      },
      cachesUnavailable: true,
    });
    const noCacheRes = await offlineNoCacheSw.dispatchFetch("/cartilla/lecciones", "navigate");
    expect(noCacheRes.response?.status).toBe(503);
    expect(await noCacheRes.response?.text()).toBe("Sin conexión");
  });

  it("excludes /assets/, /audio/, and /book/ from vercel.json SPA HTML rewrites", () => {
    const vercel = JSON.parse(fs.readFileSync(VERCEL_PATH, "utf-8"));
    const source: string = vercel.rewrites?.[0]?.source ?? "";
    expect(source).toBe("/((?!assets/|audio/|book/).*)");
    const regex = new RegExp(`^${source}$`);
    expect(regex.test("/cartilla/lecciones")).toBe(true);
    expect(regex.test("/assets/missing.js")).toBe(false);
    expect(regex.test("/audio/missing.mp3")).toBe(false);
    expect(regex.test("/book/missing.pdf")).toBe(false);
  });
});
