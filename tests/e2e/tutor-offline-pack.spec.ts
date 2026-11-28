/** Built application + actual Cache Storage and SW. No StubEars or fake READY. */
import { expect, test } from "@playwright/test";

test("a fresh Demo opens the new board film with a previous pack installed", async ({ page }) => {
  await page.goto("/cartilla/lecciones");
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
  await page.evaluate(async () => {
    const cacheName = "cartilla:tutor:v1.1.0:previous";
    const pack = await caches.open(cacheName);
    await pack.put("/cartilla/images/gretel/tutor/classroom-review/abeja.webm", new Response("old film"));
    const control = await caches.open("cartilla:tutor:control");
    await control.put("/__tutor_active_pack__", new Response(JSON.stringify({ cacheName })));
  });
  await page.getByRole("link", { name: "Aprender con Gretel", exact: true }).click();
  await page.getByRole("link", { name: /^Lección 4\s/ }).click();
  const movie = page.locator(".tutor-classroom-camera video");
  await expect(movie).toHaveAttribute("src", /\/board-performance-v1\.webm$/);
  const signature = await movie.evaluate(async (video: HTMLVideoElement) => {
    const response = await fetch(video.src, { headers: { Range: "bytes=0-3" } });
    return Array.from(new Uint8Array(await response.arrayBuffer()).subarray(0, 4));
  });
  expect(signature).toEqual([0x1a, 0x45, 0xdf, 0xa3]);
});

test("an interrupted board download releases the turn and the following syllable still has a spoken return", async ({ page }) => {
  await page.addInitScript(() => {
    const request = window.fetch.bind(window);
    let stall = true;
    window.fetch = (resource, init) => {
      if (stall && String(resource).endsWith("/board-performance-v1.felt.json")) {
        stall = false;
        return new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () => {
            document.documentElement.dataset.boardTimedOut = "true";
            reject(new DOMException("Interrupted", "AbortError"));
          }, { once: true });
        });
      }
      return request(resource, init);
    };
  });
  await page.goto("/tutor/7");
  const prompt = page.locator("[data-tutor-question-prompt]");
  await expect(prompt).toContainText("«ma»", { timeout: 30000 });
  await page.getByRole("button", { name: "Abrir transcripción" }).click();
  const input = page.getByRole("textbox", { name: "Escribir respuesta o pregunta" });
  const submit = page.getByRole("button", { name: "Enviar mensaje" });
  await input.fill("ma");
  await submit.click();
  await expect(page.locator("html")).toHaveAttribute("data-board-timed-out", "true", { timeout: 30000 });
  await expect(prompt).toContainText("«me»", { timeout: 30000 });
  await input.fill("me");
  await submit.click();
  await expect(page.locator('[data-board-phase="erasing"]:visible')).toHaveCount(1, { timeout: 30000 });
  const returnAudio = page.evaluate(() => new Promise<boolean>((resolve) => {
    window.addEventListener("gretel:speak_start", () => resolve(
      document.querySelector(".tutor-classroom-camera")?.getAttribute("data-classroom-camera") === "call",
    ), { once: true });
  }));
  await expect(prompt).toContainText("«mi»", { timeout: 30000 });
  expect(await returnAudio).toBe(true);
});

test("verified pack survives closing the page and cold-opens every tutor route offline", async ({
  context,
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/tutor");
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
  await page.getByRole("button", { name: "Preparar sin internet" }).click();
  await expect(page.getByText(/Listo sin internet — v1\.1\.0/)).toBeVisible({ timeout: 150_000 });
  const marker = await page.evaluate(async () => {
    const control = await caches.open("cartilla:tutor:control");
    return (await (await control.match("/__tutor_active_pack__"))!.json()) as {
      cacheName: string;
      resources: { url: string; bytes: number }[];
    };
  });
  expect(marker.resources.some((asset) => asset.url.includes("vosk-model-small-es"))).toBe(true);
  expect(marker.resources.map((asset) => asset.url)).toEqual(expect.arrayContaining(
    Array.from({ length: 24 }, (_, index) => `/tutor/${index + 1}`),
  ));
  expect(marker.resources.reduce((sum, asset) => sum + asset.bytes, 0)).toBeGreaterThan(40_000_000);
  // Keep a blank tab while closing the original app tab; avoids an embedded
  // headless browser terminating when its last tab closes.
  const cold = await context.newPage();
  await page.close();
  await context.setOffline(true);
  cold.on("pageerror", (error) => errors.push(error.message));
  for (const route of ["/tutor", "/tutor/1?code=offline&slot=3", "/tutor/4?code=offline&slot=3", "/tutor/24"]) {
    const response = await cold.goto(route);
    expect(response?.fromServiceWorker()).toBe(true);
    if (route === "/tutor")
      await expect(cold.getByRole("heading", { name: "Tutor de Gretel" })).toBeVisible();
    else await expect(cold.locator("[data-tutor-target-word]")).toBeVisible({ timeout: 30_000 });
  }
  const mediaRange = await cold.evaluate(async () => {
    const response = await fetch("/cartilla/images/gretel/tutor/classroom-review/board-performance-v1.webm", {
      headers: { Range: "bytes=0-31" },
    });
    return {
      status: response.status,
      contentRange: response.headers.get("content-range"),
      length: (await response.arrayBuffer()).byteLength,
    };
  });
  expect(mediaRange).toEqual({ status: 206, contentRange: expect.stringMatching(/^bytes 0-31\/\d+$/), length: 32 });

  const contact = await cold.evaluate(async () => {
    const response = await fetch("/cartilla/images/gretel/tutor/classroom-review/board-performance-v1.felt.json");
    return response.ok && (await response.json()).footprints.length > 0;
  });
  expect(contact).toBe(true);

  await cold.goto("/tutor/4?code=offline&slot=3");
  const question = cold.locator("[data-tutor-question-prompt]");
  await expect(question).toContainText("«e»", { timeout: 30000 });
  await cold.getByRole("button", { name: "Abrir transcripción", exact: true }).click();
  await cold.getByRole("textbox", { name: "Escribir respuesta o pregunta" }).fill("e");
  await cold.getByRole("button", { name: "Enviar mensaje" }).click({ timeout: 20000 });
  await expect(cold.locator('[data-board-phase="erasing"]:visible')).toHaveCount(1, { timeout: 30000 });
  await expect(question).toContainText("«elefante»", { timeout: 30000 });

  // Return to the teacher control before simulating browser storage eviction.
  await cold.goto("/tutor");
  // A partial cache must immediately lose its ready status.
  await cold.evaluate(async (cacheName) => {
    const pack = await caches.open(cacheName);
    await pack.delete("/audio/voz/vocabulario/oso.mp3");
  }, marker.cacheName);
  await cold.goto("/tutor");
  await expect(cold.getByText("Hay que preparar de nuevo")).toBeVisible();
  expect(errors).toEqual([]);
});

test("a required download failure preserves the previously committed cache pointer", async ({
  context,
  page,
}) => {
  await page.goto("/tutor");
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
  await page.getByRole("button", { name: "Preparar sin internet" }).click();
  await expect(page.getByText(/Listo sin internet/)).toBeVisible({ timeout: 150_000 });
  const before = await page.evaluate(async () => {
    const cache = await caches.open("cartilla:tutor:control");
    return (await cache.match("/__tutor_active_pack__"))!.text();
  });
  await context.route("**/models/vosk/*.bin", (route) =>
    route.fulfill({ status: 503, body: "unavailable" }),
  );
  await page.getByRole("button", { name: "Preparar sin internet" }).click();
  await expect(page.getByText(/Preparación incompleta/)).toBeVisible({ timeout: 150_000 });
  const after = await page.evaluate(async () => {
    const cache = await caches.open("cartilla:tutor:control");
    return (await cache.match("/__tutor_active_pack__"))!.text();
  });
  expect(after).toBe(before);
});
