import { expect, test } from "@playwright/test";

for (const viewport of [{ width: 390, height: 844 }, { width: 1366, height: 768 }]) {
  test(`Digital Focus follows the two printed writing bands at ${viewport.width}px`, async ({ page }, testInfo) => {
    test.setTimeout(120_000);
    await page.setViewportSize(viewport);
    await page.goto("/cartilla/lecciones");
    const pages = [6, 9, 12, 15, 18, ...Array.from({ length: 17 }, (_, i) => 19 + i * 4)];
    for (const printed of pages) {
      await page.evaluate((n) => {
        localStorage.setItem("cartilla.workbook-reader-page.v1", String(n));
        localStorage.setItem("cartilla.workbook-focus.v1", "on");
      }, printed);
      await page.goto("/cartilla/cuaderno");
      const viewer = page.locator(`.native-lesson-viewer[data-native-page="${printed}"]`);
      await expect(viewer).toBeVisible({ timeout: 20_000 });
      const activities = viewer.locator('.gretel-activity:has(.fp-writing-line)');
      const lines = viewer.locator('.fp-writing-line');
      await expect(activities).toHaveCount(4);
      const bands = await activities.evaluateAll((elements) => elements.map((element) => element.getAttribute("data-writing-band")));
      expect(bands).toEqual(printed === 55 ? [null, null, null, null] : [
        `page-${printed}-writing-band-1`, `page-${printed}-writing-band-1`,
        `page-${printed}-writing-band-2`, `page-${printed}-writing-band-2`,
      ]);
      await expect(lines.nth(0)).toHaveAttribute("data-focus-step", "current");
      await expect(lines.nth(1)).toHaveAttribute("data-focus-step", printed === 55 ? "other" : "current");
      await page.getByRole("button", { name: "Parte siguiente" }).click();
      await expect(lines.nth(1)).toHaveAttribute("data-focus-step", printed === 55 ? "current" : "other");
      await expect(lines.nth(2)).toHaveAttribute("data-focus-step", printed === 55 ? "other" : "current");
      if (printed === 6 || printed === 63) {
        await expect(lines.nth(3)).toHaveAttribute("data-focus-step", "current");
        await page.screenshot({ path: testInfo.outputPath(`page-${printed}-focus-band-${viewport.width}.png`) });
        // Working in either member returns focus to the entire first band.
        await lines.nth(1).dispatchEvent("pointerdown");
        await expect(lines.nth(0)).toHaveAttribute("data-focus-step", "current");
        await expect(lines.nth(1)).toHaveAttribute("data-focus-step", "current");
        await expect(lines.nth(2)).toHaveAttribute("data-focus-step", "other");
      }
    }
  });
}
