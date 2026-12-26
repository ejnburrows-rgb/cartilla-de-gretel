import { expect, test } from "@playwright/test";
import { PALABRAS_MINUTO_P } from "../../src/content/games/core-games";

test.use({ video: "on" });

for (const device of [
  { name: "phone", viewport: { width: 390, height: 844 }, touch: true },
  { name: "desktop", viewport: { width: 1366, height: 768 }, touch: false },
]) {
  test.describe(`Speed Reader on ${device.name}`, () => {
    test.use({ viewport: device.viewport, hasTouch: device.touch, isMobile: device.touch });
    test("completes a full round and records one practice result", async ({ page }, info) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      const mediaRequests: string[] = [];
      page.on("request", (request) => {
        if (request.resourceType() === "media") mediaRequests.push(request.url());
      });
      await page.goto("/cartilla/juego/palabras-minuto-p", { waitUntil: "commit" });
      const start = page.getByRole("button", { name: "Empezar 1 minuto" });
      await expect(start).toBeVisible({ timeout: 90_000 });
      const stats = () => page.evaluate(() => JSON.parse(
        localStorage.getItem("cartilla.exercise-stats.v1") ?? "{}",
      )["game:palabras-minuto-p"]?.["palabras-por-minuto"]);
      await expect.poll(stats).toBeUndefined();

      const press = async (name: string) => {
        const button = page.getByRole("button", { name, exact: true });
        if (device.touch) await button.tap();
        else await button.click();
      };
      await press("Empezar 1 minuto");
      await expect(page.getByText(/\b(?:59|60)s\b/)).toBeVisible();
      await page.screenshot({ path: info.outputPath("reading.png") });

      for (const { word } of PALABRAS_MINUTO_P.words) await press(word);
      await expect(page.getByText("Leídas: 18")).toBeVisible();
      expect(await stats()).toBeUndefined();
      await press("Terminé la lista");
      await expect(page.getByRole("status")).toHaveText("Leíste 18 palabras.");
      const finished = { attempts: 18, hits: 18, completedRounds: 1 };
      await expect.poll(stats).toMatchObject(finished);
      await page.screenshot({ path: info.outputPath("completed.png") });
      await press("Otra vez");
      await expect(page.getByText("Leídas: 0")).toBeVisible();
      expect(await stats()).toMatchObject(finished);
      expect(errors).toEqual([]);
      expect(mediaRequests).toEqual([]);
    });
  });
}
