import { expect, test } from "@playwright/test";

for (const viewport of [{ width: 1366, height: 768 }, { width: 1024, height: 768 }, { width: 390, height: 844 }]) {
  test(`picture comparison is interactive and isolated at ${viewport.width}px`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/prototype/workbook-sections");
    await expect(page.getByRole("heading", { name: "Secciones del cuaderno" })).toBeVisible();
    const workKeys = () => page.evaluate(() => Object.keys(localStorage).filter((key) =>
      key.includes("cartilla.activity-state") || key.includes("student-session") || key.includes("cartilla.activity.canvas"),
    ));
    const before = await workKeys();
    for (const option of ["A", "B"]) {
      await page.getByRole("button", { name: `Opción ${option}`, exact: true }).click();
      const section = page.getByRole("region", { name: `Opción ${option}` });
      await expect(section.locator(".faithful-page")).toBeVisible();
      await expect(section.locator(".section-preview__scan")).toHaveCount(0);
      await expect(section.locator(".fp-ix-cell")).toHaveCount(16);
      const correct = section.getByRole("button", { name: "abanico", exact: true });
      const wrong = section.getByRole("button", { name: "oruga", exact: true });
      await correct.click();
      await expect(correct).toHaveClass(/graded-correct/, { timeout: 10_000 });
      await wrong.click();
      await expect(wrong).toHaveAttribute("aria-pressed", "true");
      await expect(wrong).toHaveAttribute("aria-pressed", "false", { timeout: 15_000 });
    }
    await page.getByRole("button", { name: "Opción A", exact: true }).click();
    await expect(page.getByRole("region", { name: "Opción A" }).getByRole("button", { name: "abanico" })).toHaveAttribute("aria-pressed", "true");
    expect(await workKeys()).toEqual(before);
  });
}
