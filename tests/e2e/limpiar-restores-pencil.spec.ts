import { test, expect, type Page } from "@playwright/test";

/** Pages 51 and 78: Limpiar used to leave the eraser on, so nothing the child drew appeared. */
const PAGES = [
  { printed: 51, lesson: 15, index: 0, canvas: ".am-dibuja__canvas", clear: "Limpiar", freehand: false },
  { printed: 78, lesson: 21, index: 3, canvas: ".fp-writing-response canvas", clear: "Limpiar trazo", freehand: true },
];

async function stroke(page: Page, selector: string, y: number) {
  const canvas = page.locator(selector).first();
  await canvas.scrollIntoViewIfNeeded();
  const box = (await canvas.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.8, box.y + box.height * y, { steps: 20 });
  await page.mouse.up();
}

const ink = (page: Page, selector: string) =>
  page.locator(selector).first().evaluate((el) => {
    const canvas = el as HTMLCanvasElement;
    const data = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height).data;
    let count = 0;
    for (let i = 3; i < data.length; i += 4) if (data[i]) count += 1;
    return count;
  });

for (const viewport of [{ width: 390, height: 844 }, { width: 1366, height: 768 }]) {
  test.describe(`${viewport.width}px`, () => {
    test.use({ viewport });
    for (const { printed, lesson, index, canvas, clear, freehand } of PAGES) {
      test(`page ${printed}: Limpiar gives the pencil back`, async ({ page }) => {
        await page.addInitScript(({ n, i }) => {
          // Drawing-only journey: use the app's genuine microphone-unavailable path.
          Object.defineProperty(window, "SpeechRecognition", { configurable: true, value: undefined });
          Object.defineProperty(window, "webkitSpeechRecognition", { configurable: true, value: undefined });
          localStorage.setItem(`cartilla.learner-resume.v1:${n}`, JSON.stringify({ lesson: n, page: i }));
        }, { n: lesson, i: index });
        await page.goto(`/cartilla/leccion/${lesson}`, { waitUntil: "domcontentloaded" });
        await expect(page.locator(`.native-lesson-viewer[data-native-page="${printed}"]`)).toBeVisible({ timeout: 30_000 });
        if (freehand) await page.getByRole("button", { name: "Mano alzada" }).click();
        await page.waitForTimeout(600);
        const eraser = page.getByRole("button", { name: "Borrador de goma" }).first();

        await stroke(page, canvas, 0.35);
        await eraser.click();
        await page.getByRole("button", { name: clear, exact: true }).first().click();
        expect(await ink(page, canvas)).toBe(0);
        await expect(eraser).toHaveAttribute("aria-pressed", "false");

        await stroke(page, canvas, 0.5);
        expect(await ink(page, canvas)).toBeGreaterThan(200);

        // A refresh keeps the new drawing and never brings the eraser back.
        await eraser.click();
        await page.reload({ waitUntil: "domcontentloaded" });
        await expect(page.locator(canvas).first()).toBeVisible({ timeout: 30_000 });
        await expect(eraser).toHaveAttribute("aria-pressed", "false");
        await expect.poll(() => ink(page, canvas)).toBeGreaterThan(200);
      });
    }
  });
}
