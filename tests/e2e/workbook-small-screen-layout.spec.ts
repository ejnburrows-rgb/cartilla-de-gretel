import { expect, test, type Page } from "@playwright/test";

async function open(page: Page, lesson: number, index: number, printed: number) {
  await page.addInitScript(
    ([n, at]) =>
      localStorage.setItem(
        `cartilla.learner-resume.v1:${n}`,
        JSON.stringify({ lesson: n, page: at }),
      ),
    [lesson, index],
  );
  await page.goto(`/cartilla/leccion/${lesson}`, { waitUntil: "domcontentloaded" });
  await expect(page.locator(`.native-lesson-viewer[data-native-page="${printed}"]`)).toBeVisible({
    timeout: 30_000,
  });
  await page.waitForTimeout(600);
}

test.describe("phone held sideways", () => {
  test.use({ viewport: { width: 844, height: 390 } });
  for (const { printed, lesson, index, control } of [
    { printed: 1, lesson: 1, index: 0, control: ".fp-ix-grid button" },
    { printed: 2, lesson: 1, index: 1, control: ".fp-ix-pick button" },
    { printed: 3, lesson: 1, index: 2, control: ".am-direct-pencil__stage button" },
    { printed: 8, lesson: 3, index: 1, control: ".am-direct-pencil__stage button" },
    { printed: 11, lesson: 4, index: 1, control: ".am-direct-pencil__stage button" },
  ]) {
    test(`page ${printed} keeps its pictures large and on the page`, async ({ page }) => {
      await open(page, lesson, index, printed);
      const result = await page.evaluate((selector) => {
        const sheet = document.querySelector(".faithful-page")!.getBoundingClientRect();
        const boxes = [...document.querySelectorAll(selector)].map((el) =>
          el.getBoundingClientRect(),
        );
        return {
          count: boxes.length,
          smallest: Math.min(...boxes.map((box) => Math.min(box.width, box.height))),
          outside: boxes.filter((box) => box.left < sheet.left || box.right > sheet.right).length,
        };
      }, control);
      expect(result.count).toBeGreaterThan(4);
      expect(result.smallest).toBeGreaterThanOrEqual(44);
      expect(result.outside).toBe(0);
    });
  }
});

test.describe("reading passage", () => {
  test("flows on a phone without stranding printed line endings", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, 22, 2, 81);
    const lines = page.locator(".fp-region--reading-sentences p");
    await expect(lines.first()).toHaveCSS("display", "inline");
    await expect(page.locator(".fp-region--reading-sentences")).toContainText(
      "buen amigo del papá y de la mamá de Paco. El señor Casanova",
    );
  });
  test("keeps the printed line breaks on a laptop", async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    await open(page, 22, 2, 81);
    await expect(page.locator(".fp-region--reading-sentences p").first()).toHaveCSS(
      "display",
      "block",
    );
  });
});
