import { test, expect, type Page } from "@playwright/test";

/**
 * Pages 8, 11, 14 and 17: a line drawn straight across or straight down used to
 * vanish on release, leaving one dot, while the answer still saved. This reads
 * the real pixels where each finished line should be.
 */
const STRAIGHT = [
  { printed: 8, lesson: 3, words: ["alas", "aguja"] },
  { printed: 11, lesson: 4, words: ["elefante", "erizo", "estrella"] },
  { printed: 14, lesson: 5, words: ["igual", "indio"] },
  { printed: 17, lesson: 6, words: ["uno", "uvas", "unicornio"] },
];

async function centreOf(page: Page, selector: string) {
  const box = (await page.locator(selector).boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/** Share of points along a line whose pixel has the line's own colour. */
async function visibleShare(page: Page, word: string) {
  const line = await page.evaluate((name) => {
    const target = document
      .querySelector(`.am-direct-pencil__target[aria-label="${name}"]`)!
      .getBoundingClientRect();
    const tx = target.x + target.width / 2;
    const ty = target.y + target.height / 2;
    const ends = [...document.querySelectorAll<SVGLineElement>(".am-direct-pencil__line-group line")].map((el) => {
      const m = el.getScreenCTM()!;
      const at = (x: string, y: string) =>
        new DOMPoint(Number(el.getAttribute(x)), Number(el.getAttribute(y))).matrixTransform(m);
      const a = at("x1", "y1");
      const b = at("x2", "y2");
      return { ax: a.x, ay: a.y, bx: b.x, by: b.y, rgb: getComputedStyle(el).stroke.match(/\d+/g)!.map(Number) };
    });
    return ends.sort((p, q) => Math.hypot(p.bx - tx, p.by - ty) - Math.hypot(q.bx - tx, q.by - ty))[0]!;
  }, word);
  const png = (await page.screenshot({ scale: "css" })).toString("base64");
  return page.evaluate(
    async ({ png, line }) => {
      const img = new Image();
      img.src = `data:image/png;base64,${png}`;
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0);
      let hits = 0;
      for (let i = 5; i <= 95; i++) {
        const x = Math.round(line.ax + ((line.bx - line.ax) * i) / 100);
        const y = Math.round(line.ay + ((line.by - line.ay) * i) / 100);
        const px = ctx.getImageData(x, y, 1, 1).data;
        const off = line.rgb.reduce((sum, value, c) => sum + Math.abs(value - px[c]!), 0);
        if (off < 60) hits += 1;
      }
      return hits / 91;
    },
    { png, line },
  );
}

for (const viewport of [
  { width: 390, height: 844 },
  { width: 1366, height: 768 },
]) {
  for (const enlarged of [false, true]) {
    test.describe(`${viewport.width}px${enlarged ? " enlarged" : ""}`, () => {
      test.use({ viewport });
      for (const { printed, lesson, words } of STRAIGHT) {
        test(`page ${printed} keeps its straight lines`, async ({ page }) => {
          await page.addInitScript((n) => {
            Object.defineProperty(window, "SpeechRecognition", { configurable: true, value: undefined });
            Object.defineProperty(window, "webkitSpeechRecognition", { configurable: true, value: undefined });
            localStorage.setItem(`cartilla.learner-resume.v1:${n}`, JSON.stringify({ lesson: n, page: 1 }));
          }, lesson);
          await page.goto(`/cartilla/leccion/${lesson}`, { waitUntil: "domcontentloaded" });
          await expect(page.locator(`.native-lesson-viewer[data-native-page="${printed}"]`)).toBeVisible({ timeout: 30_000 });
          if (enlarged) await page.getByRole("button", { name: "Ampliar área de trabajo" }).click();
          await page.waitForTimeout(600);

          for (const word of words) {
            const from = await centreOf(page, ".am-direct-pencil__center");
            const to = await centreOf(page, `.am-direct-pencil__target[aria-label="${word}"]`);
            await page.mouse.move(from.x, from.y);
            await page.mouse.down();
            await page.mouse.move(to.x, to.y, { steps: 10 });
            await page.mouse.up();
            await expect(page.locator(`.am-direct-pencil__target[aria-label="${word}"]`)).toBeDisabled();
          }
          await page.mouse.move(2, 2);
          await expect(page.locator(".am-direct-pencil__holding-group")).toHaveCount(0);
          await page.waitForTimeout(300);
          for (const word of words) {
            expect(await visibleShare(page, word), `line to ${word}`).toBeGreaterThan(0.9);
          }

          // The saved answers draw the same lines again after a refresh.
          if (enlarged) return;
          await page.reload({ waitUntil: "domcontentloaded" });
          await expect(page.locator(`.am-direct-pencil__target[aria-label="${words[0]}"]`)).toBeDisabled({ timeout: 30_000 });
          await page.waitForTimeout(900);
          for (const word of words) {
            expect(await visibleShare(page, word), `line to ${word} after refresh`).toBeGreaterThan(0.9);
          }
        });
      }
    });
  }
}
