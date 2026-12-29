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
  await expect(
    page.locator(`.native-lesson-viewer[data-native-page="${printed}"]`),
  ).toBeVisible({ timeout: 30_000 });
  await page.waitForTimeout(600);
}

for (const viewport of [
  { width: 390, height: 844 },
  { width: 1366, height: 768 },
]) {
  test(`Full Page is the default and Digital Focus is optional at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await open(page, 1, 0, 1);
    const viewer = page.locator(".native-lesson-viewer");
    const toggle = page.getByRole("button", { name: "Enfoque Digital" });
    await expect(viewer).toHaveAttribute("data-page-view", "full");
    await expect(page.locator("[data-focus-step]")).toHaveCount(0);

    // Picture tiles stay near square, so the pencil circle stays round.
    const tile = (await page.locator(".fp-ix-grid button").first().boundingBox())!;
    expect(tile.width / tile.height).toBeGreaterThan(0.9);
    expect(tile.width / tile.height).toBeLessThan(1.25);

    await toggle.click();
    const rows = page.locator(".fp-ix-row");
    await expect(rows.nth(0)).toHaveAttribute("data-focus-step", "current");
    await expect(rows.nth(1)).toHaveAttribute("data-focus-step", "other");
    await page.getByRole("button", { name: "Parte siguiente" }).click();
    await expect(rows.nth(1)).toHaveAttribute("data-focus-step", "current");

    // A dimmed part still works, and working on it moves the focus there.
    await rows.nth(3).locator("button").first().click();
    await expect(rows.nth(3)).toHaveAttribute("data-focus-step", "current");

    await page.reload();
    await expect(viewer).toHaveAttribute("data-page-view", "focus", { timeout: 30_000 });
    await toggle.click();
    await expect(viewer).toHaveAttribute("data-page-view", "full");
    await expect(page.locator("[data-focus-step]")).toHaveCount(0);
  });
}

test("page 3 prints the vowels between two sides of pictures", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, 1, 2, 3);
  const x = async (selector: string) => {
    const box = (await page.locator(selector).first().boundingBox())!;
    return box.x + box.width / 2;
  };
  const letters = await x(".am-direct-pencil__left-card");
  expect(await x('.am-direct-pencil__target[aria-label="iglesia"]')).toBeLessThan(letters);
  expect(await x('.am-direct-pencil__target[aria-label="ocho"]')).toBeGreaterThan(letters);
});
