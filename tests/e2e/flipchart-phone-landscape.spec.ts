import { expect, test } from "@playwright/test";

// A phone held sideways: the sheet keeps most of the short screen's height, and
// the controls sit beside it instead of taking rows above and below.
for (const viewport of [{ width: 844, height: 390 }, { width: 568, height: 320 }]) {
  test(`Flip Chart sheet fills a sideways phone (${viewport.width}px)`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/cartilla/presentar/19");
    const sheet = page.locator(".fc-replica__sheet").first();
    await expect(sheet).toBeVisible({ timeout: 30_000 });
    await expect.poll(async () => (await sheet.boundingBox())!.height).toBeGreaterThan(viewport.height * 0.75);
    const box = (await sheet.boundingBox())!;
    const previous = (await page.getByRole("button", { name: "Lámina anterior", exact: true }).boundingBox())!;
    const next = page.getByRole("button", { name: "Lámina siguiente", exact: true });
    expect(previous.x + previous.width).toBeLessThanOrEqual(box.x);
    expect((await next.boundingBox())!.x).toBeGreaterThanOrEqual(box.x + box.width);
    await next.click();
    await expect(page.getByTestId("flipchart-stage").getByTestId("flipchart-native-board")).toHaveAttribute("data-flipchart-page", "46");
    await expect(page.locator(".fc-replica__pagenum").first()).toHaveText("44");
  });
}
