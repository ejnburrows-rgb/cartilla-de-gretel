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

for (const viewport of [{ width: 390, height: 844 }, { width: 1366, height: 768 }]) {
  test(`source syllable rows match pages 68 and 88 at ${viewport.width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize(viewport);
    await page.goto("/cartilla/lecciones");
    await page.evaluate(() => localStorage.setItem("cartilla.workbook-reader-page.v1", "88"));
    await page.goto("/cartilla/cuaderno");
    await expect(page.locator('.native-lesson-viewer[data-native-page="88"]')).toBeVisible();
    const zi = page.getByRole("region", { name: "Busca zi en cada palabra" });
    const coords = async (name: string, container = zi) => {
      const box = (await container.getByRole("button", { name, exact: true }).boundingBox())!;
      return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    };
    const zig = await coords("zig-zag");
    const zimba = await coords("Zimba");
    const zila = await coords("Zila");
    const zita = await coords("Zita");
    expect(Math.abs(zig.y - zimba.y)).toBeLessThan(2);
    expect(Math.abs(zila.y - zita.y)).toBeLessThan(2);
    expect(zila.y).toBeGreaterThan(zig.y);
    expect(Math.abs(zila.x - zig.x)).toBeLessThan(2);
    expect(Math.abs(zita.x - zimba.x)).toBeLessThan(2);
    await page.screenshot({ path: testInfo.outputPath(`page-88-${viewport.width}.png`) });
    // Saved flat index 2 remains Zila after restoring a learner's work.
    await page.evaluate(() => localStorage.setItem("cartilla-circle-p88-zi", JSON.stringify([2])));
    await page.reload();
    await expect(zi.getByRole("button", { name: "Zila", exact: true })).toHaveAttribute("aria-pressed", "true");

    await page.evaluate(() => localStorage.setItem("cartilla.workbook-reader-page.v1", "68"));
    await page.goto("/cartilla/cuaderno");
    await expect(page.locator('.native-lesson-viewer[data-native-page="68"]')).toBeVisible();
    const ga = page.getByRole("region", { name: "Busca ga en cada palabra" });
    const garras = await coords("garras", ga);
    const gasolina = await coords("gasolina", ga);
    const gato = await coords("gato", ga);
    const paga = await coords("paga", ga);
    expect(Math.abs(garras.y - gasolina.y)).toBeLessThan(2);
    expect(Math.abs(gato.y - paga.y)).toBeLessThan(2);
    expect(gato.y).toBeGreaterThan(garras.y);
    expect(Math.abs(gato.x - garras.x)).toBeLessThan(2);
    await page.screenshot({ path: testInfo.outputPath(`page-68-${viewport.width}.png`) });
  });
}
