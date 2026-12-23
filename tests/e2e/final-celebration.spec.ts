import { test, expect } from "@playwright/test";
import { seedCompletedPages } from "./support/completion";

/** "¡Lo lograste! Terminaste La Cartilla" belongs to the 24th finished lesson, not to Lesson 24. */
const ALL = Array.from({ length: 24 }, (_, i) => i + 1);
const CASES = [
  { name: "Lesson 24 alone does not open it", lesson: 24, before: [] as number[], opens: false, total: 1 },
  { name: "20 of 24 does not open it", lesson: 24, before: ALL.slice(0, 19), opens: false, total: 20 },
  { name: "24 of 24 opens it", lesson: 24, before: ALL.slice(0, 23), opens: true, total: 24 },
  { name: "24 of 24 opens it when the last lesson done is 5", lesson: 5, before: ALL.filter((n) => n !== 5), opens: true, total: 24 },
];

for (const { name, lesson, before, opens, total } of CASES) {
  test(name, async ({ page }) => {
    await seedCompletedPages(page, lesson === 24 ? [88, 89, 90] : [13, 14, 15]);
    await page.addInitScript((done) => {
      Object.defineProperty(window, "SpeechRecognition", { configurable: true, value: undefined });
      Object.defineProperty(window, "webkitSpeechRecognition", { configurable: true, value: undefined });
      if (!localStorage.getItem("cartilla.lesson-progress.v1")) {
        localStorage.setItem("cartilla.lesson-progress.v1", JSON.stringify(done));
      }
    }, before);
    await page.goto(`/cartilla/leccion/${lesson}?modo=review`, { waitUntil: "domcontentloaded" });
    const finish = page.getByRole("button", { name: "Terminar lección" });
    await finish.click({ timeout: 30_000 });
    await finish.click();

    const celebration = page.getByText("¡Lo lograste!").first();
    if (opens) {
      await expect(celebration).toBeVisible();
      await page.goto("/cartilla/lecciones");
    } else {
      await expect(page).toHaveURL(/\/cartilla\/lecciones$/);
      await expect(celebration).toHaveCount(0);
    }
    await expect(page.locator(".lc-progress-pill")).toHaveText(`Llevas ${total} de 24`);
  });
}
