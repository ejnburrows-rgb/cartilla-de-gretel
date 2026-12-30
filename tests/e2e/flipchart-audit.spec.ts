import { test, expect } from "@playwright/test";
import fs from "node:fs/promises";
import path from "node:path";

const VIEWPORTS = [
  { name: "desktop", width: 1280, height: 900 },
  { name: "tablet", width: 820, height: 1180 },
  { name: "mobile", width: 390, height: 844 },
] as const;

const OUT_DIR = path.resolve("test-results/flipchart-audit");

async function ensureDir(dir: string) {
  await fs.mkdir(dir, { recursive: true });
}

test.describe("full flip chart visual audit capture", () => {
  test.describe.configure({ mode: "serial" });

  for (const viewport of VIEWPORTS) {
    test(`capture all flip chart pages — ${viewport.name}`, async ({ page }) => {
      test.setTimeout(15 * 60 * 1000);
      await page.setViewportSize({ width: viewport.width, height: viewport.height });

      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
      page.on("console", (msg) => {
        if (msg.type() === "error") errors.push(`console: ${msg.text()}`);
      });

      let captured = 0;
      for (let lesson = 1; lesson <= 24; lesson += 1) {
        const lessonDir = path.join(
          OUT_DIR,
          viewport.name,
          `lesson-${String(lesson).padStart(2, "0")}`,
        );
        await ensureDir(lessonDir);

        await page.goto(`/cartilla/presentar/${lesson}`, {
          waitUntil: "networkidle",
          timeout: 60_000,
        });

        const panel = page.getByTestId("flipchart-hd-panel");
        await expect(panel).toBeVisible({ timeout: 30_000 });
        const stage = page.getByTestId("flipchart-stage");
        await expect(stage).toBeVisible({ timeout: 30_000 });

        // Walk the lesson's sheets with the presenter's own "Lámina siguiente"
        // control; the counter ("Hoja 1 de N") gives the sheet count on every
        // viewport (the tab strip is not shown on small screens).
        const counter = page.getByTestId("flipchart-counter");
        await expect(counter).toContainText("Hoja 1 de");
        const sheetCount = Number((await counter.textContent())?.match(/de (\d+)/)?.[1] ?? 0);
        expect(sheetCount, `sheet count for lesson ${lesson}`).toBeGreaterThan(0);

        for (let sheet = 0; sheet < sheetCount; sheet += 1) {
          if (sheet > 0) {
            await page.getByRole("button", { name: "Lámina siguiente", exact: true }).click();
            await expect(counter).toContainText(`Hoja ${sheet + 1} de`, { timeout: 8000 });
            await page.waitForTimeout(600);
          }
          const broken = await stage.locator("img:visible").evaluateAll((nodes) =>
            nodes
              .filter((node) => { const img = node as HTMLImageElement; return !(img.complete && img.naturalWidth > 0); })
              .map((node) => (node as HTMLImageElement).currentSrc || (node as HTMLImageElement).src));
          expect(broken, `broken pictures on lesson ${lesson} sheet ${sheet + 1} (${viewport.name})`).toEqual([]);
          await stage.screenshot({
            path: path.join(lessonDir, `Hoja-${sheet + 1}-de-${sheetCount}.png`),
          });
          captured += 1;
        }
      }

      expect(captured, `sheets captured at ${viewport.name}`).toBeGreaterThanOrEqual(60);
      expect(
        errors,
        `console/page errors during flip chart capture (${viewport.name})`,
      ).toEqual([]);
    });
  }
});

for (const viewport of [{ width: 390, height: 844 }, { width: 1366, height: 900 }]) {
  test(`sheet 33 restores the source moon and whole bat at ${viewport.width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize(viewport);
    await page.goto("/cartilla/presentar/1?sheets=33", { waitUntil: "domcontentloaded" });
    const board = page.locator('[data-testid="flipchart-native-board"][data-flipchart-page="33"]').first();
    await expect(board).toBeVisible();
    await board.locator("img").evaluateAll(async (images) => {
      await Promise.all(images.map((image) => (image as HTMLImageElement).decode()));
    });
    const moon = await board.locator(".fc-replica__canvas").evaluate(async (canvas) => {
      const style = getComputedStyle(canvas, "::after");
      const image = new Image();
      image.src = "/cartilla/art/hd/flipchart/page-033.jpg";
      await image.decode();
      return { background: style.backgroundImage, pointerEvents: style.pointerEvents, width: image.naturalWidth };
    });
    expect(moon.background).toContain("page-033.jpg");
    expect(moon.pointerEvents).toBe("none");
    expect(moon.width).toBe(2550);
    // The original bat's drawing extends from pixel 28 to 297 in its
    // 320px image; a too-tight figure clip used to cut off both ends.
    const bat = board.locator("figure").filter({ has: page.locator('img[alt="bate"]') });
    await expect(bat).toHaveCount(1);
    const batClip = await bat.evaluate((figure) => {
      const style = getComputedStyle(figure);
      const values = style.clipPath.match(/-?[\d.]+px/g)?.map(parseFloat) ?? [];
      return { values, height: parseFloat(style.height) };
    });
    expect(batClip.values).toHaveLength(4);
    expect(batClip.values[0]!).toBeLessThanOrEqual(batClip.height * 28 / 320);
    expect(batClip.values[2]!).toBeLessThanOrEqual(batClip.height * 22 / 320);
    await board.screenshot({ path: testInfo.outputPath(`sheet-33-${viewport.width}.png`), animations: "disabled" });

    await page.goto("/cartilla/presentar/1?sheets=32", { waitUntil: "domcontentloaded" });
    const other = page.locator('[data-testid="flipchart-native-board"][data-flipchart-page="32"] .fc-replica__canvas').first();
    await expect(other).toBeVisible();
    expect(await other.evaluate((canvas) => getComputedStyle(canvas, "::after").content)).toBe("none");
  });
}

for (const viewport of [
  { width: 390, height: 844 },
  { width: 1366, height: 900 },
]) {
  test(`sheet 12 restores the clipped balloon and sound at ${viewport.width}px`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/cartilla/presentar/1?sheets=12", { waitUntil: "domcontentloaded" });
    const board = page
      .locator('[data-testid="flipchart-native-board"][data-flipchart-page="12"]')
      .first();
    await expect(board).toBeVisible();
    await board.locator("img").evaluateAll(async (images) => {
      await Promise.all(images.map((image) => (image as HTMLImageElement).decode()));
    });
    const canvas = board.locator(".fc-replica__canvas");
    const overlay = await canvas.evaluate(async (element) => {
      const style = getComputedStyle(element, "::after");
      const source = new Image();
      source.src = "/cartilla/art/hd/flipchart/page-012.jpg";
      await source.decode();
      return {
        background: style.backgroundImage,
        pointerEvents: style.pointerEvents,
        width: source.naturalWidth,
      };
    });
    expect(overlay.background).toContain("page-012.jpg");
    expect(overlay.pointerEvents).toBe("none");
    expect(overlay.width).toBe(2550);
    await expect(board.getByRole("button", { name: "Escuchar el nombre del dibujo" })).toHaveCount(
      5,
    );
    await expect(board.locator('img[alt="Ilustración de la página 12"]').first()).toBeVisible();

    // These source features are absent from the old clipped image: the red
    // top of the balloon and the end of its printed Pppp… sound. The small
    // unrelated black fragment below the nest must also remain cropped out.
    const { createCanvas, loadImage } = await import("@napi-rs/canvas");
    const image = await loadImage(
      await board.screenshot({
        path: testInfo.outputPath(`sheet-12-${viewport.width}.png`),
        animations: "disabled",
      }),
    );
    const pixels = createCanvas(image.width, image.height);
    const ctx = pixels.getContext("2d");
    ctx.drawImage(image, 0, 0);
    const fraction = (
      bounds: [number, number, number, number],
      predicate: (r: number, g: number, b: number) => boolean,
    ) => {
      const [x, y, right, bottom] = bounds;
      const left = Math.floor(x * image.width),
        top = Math.floor(y * image.height);
      const width = Math.max(1, Math.floor(right * image.width) - left),
        height = Math.max(1, Math.floor(bottom * image.height) - top);
      const data = ctx.getImageData(left, top, width, height).data;
      let matches = 0;
      for (let i = 0; i < data.length; i += 4)
        if (predicate(data[i]!, data[i + 1]!, data[i + 2]!)) matches++;
      return matches / (width * height);
    };
    expect(
      fraction([0.27, 0.024, 0.42, 0.041], (r, g, b) => r > 100 && r > g * 1.7 && r > b * 1.5),
    ).toBeGreaterThan(0.15);
    expect(
      fraction([0.5, 0.045, 0.55, 0.077], (r, g, b) => Math.max(r, g, b) < 100),
    ).toBeGreaterThan(0.015);
    expect(fraction([0.12, 0.398, 0.16, 0.408], (r, g, b) => Math.max(r, g, b) < 100)).toBeLessThan(
      0.01,
    );

    await page.goto("/cartilla/presentar/1?sheets=11", { waitUntil: "domcontentloaded" });
    const neighbor = page
      .locator(
        '[data-testid="flipchart-native-board"][data-flipchart-page="11"] .fc-replica__canvas',
      )
      .first();
    await expect(neighbor).toBeVisible();
    expect(await neighbor.evaluate((element) => getComputedStyle(element, "::after").content)).toBe(
      "none",
    );
  });
}
