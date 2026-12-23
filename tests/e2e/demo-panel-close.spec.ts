import { test, expect } from "@playwright/test";
import { seedCompletedPages } from "./support/completion";

/** The round page arrows used to sit on top of "Cerrar ✕" on phones, so the Demo panel could not be closed. */
for (const viewport of [
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 1366, height: 768 },
]) {
  test.describe(`${viewport.width}px`, () => {
    test.use({ viewport });
    test("Demo panel closes without turning the page, then the arrows work", async ({ page }) => {
      await seedCompletedPages(page, [10, 11, 12]);
      await page.addInitScript(() => {
        Object.defineProperty(window, "SpeechRecognition", { configurable: true, value: undefined });
        Object.defineProperty(window, "webkitSpeechRecognition", { configurable: true, value: undefined });
        localStorage.setItem("cartilla.learner-resume.v1:4", JSON.stringify({ lesson: 4, page: 1 }));
      });
      await page.goto("/cartilla/leccion/4", { waitUntil: "domcontentloaded" });
      const book = page.locator(".native-lesson-viewer");
      await expect(book).toHaveAttribute("data-native-page", "11", { timeout: 30_000 });

      const panel = page.getByRole("region", { name: "Panel de Control de Demostración" });
      await page.getByRole("button", { name: "Abrir Panel de Control de Demostración" }).click();
      const close = panel.getByRole("button", { name: "Cerrar" });
      const reachable = await close.evaluate((el) => {
        const r = el.getBoundingClientRect();
        const spots = [0.1, 0.3, 0.5, 0.7, 0.9];
        return spots.every((x) => spots.every((y) => el.contains(document.elementFromPoint(r.x + r.width * x, r.y + r.height * y))));
      });
      expect(reachable, "every part of Cerrar can be pressed").toBe(true);
      await close.click({ timeout: 3_000 });
      await expect(panel).toHaveCount(0);
      await page.waitForTimeout(2_500);
      await expect(book).toHaveAttribute("data-native-page", "11");

      await page.getByTestId("button-next").click();
      await expect(book).toHaveAttribute("data-native-page", "12", { timeout: 8_000 });
      await page.waitForTimeout(1_500);
      await page.getByTestId("button-prev").click();
      await expect(book).toHaveAttribute("data-native-page", "11", { timeout: 8_000 });
    });
  });
}
