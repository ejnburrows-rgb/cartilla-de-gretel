import { test, expect } from "@playwright/test";

test.describe("Teacher Print/Report Readiness", () => {
  test.use({ viewport: { width: 1280, height: 900 } });

  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => {
      localStorage.setItem("cartilla.seed.teacher.v1", "seed-teacher-leonor");
    });
  });

  test("renders progression and reports seeded state", async ({ page }) => {
    // Navigate to teacher progress
    await page.goto("/cartilla/teacher/progreso");
    await expect(page.locator("text=Progreso de la Clase")).toBeVisible();
    await expect(page.locator("table")).toBeVisible();

    // Check progress page header no-print class exists
    const progressHeader = page.locator("header.no-print").filter({ hasText: "Progreso de la Clase" });
    await expect(progressHeader).toBeVisible();

    // Emulate print media to ensure teacher-print.css hides no-print on progress
    await page.emulateMedia({ media: "print" });
    await expect(progressHeader).toBeHidden();
    await page.emulateMedia({ media: "screen" });

    // Ensure table can scroll
    const tableContainer = page.locator("div.overflow-x-auto");
    await expect(tableContainer).toBeVisible();

    // Check report page
    await page.goto("/cartilla/teacher/reportes");
    await expect(page.locator("text=Panel de Reportes")).toBeVisible();
    await expect(page.locator("text=Exportar CSV")).toBeVisible();

    // Seed mode will preselect a class if available, wait for report card text
    await expect(
      page.locator("text=Análisis y Progreso Grupal").or(page.locator("text=Reporte de Logros")),
    ).toBeVisible();

    // Check print emulation on report page
    const reportHeader = page.locator("header.no-print").filter({ hasText: "Panel de Reportes" });
    await expect(reportHeader).toBeVisible();
    await page.emulateMedia({ media: "print" });
    await expect(reportHeader).toBeHidden();
    await page.emulateMedia({ media: "screen" });
  });

  test("verifies responsive layout on mobile", async ({ page }) => {
    // 375x667 is a typical mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });

    await page.goto("/cartilla/teacher/progreso");
    // Ensure table can scroll
    const tableContainer = page.locator("div.overflow-x-auto");
    await expect(tableContainer).toBeVisible();

    // The table should have the class overflow-x-auto which enables horizontal scroll
    await expect(tableContainer).toHaveClass(/overflow-x-auto/);

    await page.goto("/cartilla/teacher/reportes");
    await expect(page.locator("text=Panel de Reportes")).toBeVisible();
  });

  test("renders print views and verifies print CSS", async ({ page }) => {
    test.setTimeout(120_000);
    await page.goto("/cartilla/imprimir/all");

    // First verify normal view elements
    await expect(page.locator("text=Cuaderno completo")).toBeVisible();

    // Wait for the printable sheets to load and assert their count
    await expect(page.locator("section.workbook-print-sheet")).toHaveCount(88);
    const labels = await page.locator("section.workbook-print-sheet").evaluateAll(sheets =>
      sheets.map(sheet => sheet.getAttribute("aria-label")),
    );
    expect(labels.slice(83, 87)).toEqual(["Hoja 84", "Hoja 85", "Hoja 88", "Hoja 89"]);
    await expect(page.getByRole("status")).toContainText("86 y 87 no existen");
    // Wait for the button to become enabled, verifying readiness
    await expect(page.getByRole("button", { name: /Imprimir/i })).toBeEnabled({ timeout: 15000 });

    const header = page.locator("header.no-print");

    // Require the header to exist and be visible under normal media
    await expect(header).toBeAttached();
    await expect(header).toBeVisible();

    // Emulate print media type to check if specific print-only styles apply
    await page.emulateMedia({ media: "print" });

    // Under print CSS, `.no-print` elements should be hidden, rather than conditionally skipping
    await expect(header).toBeHidden();
    const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
    expect(pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)?.length).toBe(88);
  });

  test("lesson print ranges skip nonexistent pages on phone and laptop", async ({ page }, testInfo) => {
    for (const viewport of [{ width: 390, height: 844 }, { width: 1366, height: 768 }]) {
      await page.setViewportSize(viewport);
      for (const [lesson, labels] of [
        [23, ["Hoja 83", "Hoja 84", "Hoja 85"]],
        [24, ["Hoja 88", "Hoja 89", "Hoja 90"]],
      ] as const) {
        await page.goto(`/cartilla/imprimir/${lesson}`);
        await expect(page.locator("section.workbook-print-sheet")).toHaveCount(3);
        expect(await page.locator("section.workbook-print-sheet").evaluateAll(sheets =>
          sheets.map(sheet => sheet.getAttribute("aria-label")),
        )).toEqual(labels);
        await expect(page.getByRole("button", { name: "Imprimir 3 páginas" })).toBeEnabled({ timeout: 30000 });
        await expect(page.getByRole("status")).toContainText("86 y 87 no existen");
      }
      await expect.poll(() => page.locator(".workbook-print-sheet img").first().evaluate(image => getComputedStyle(image).opacity)).toBe("1");
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
      await page.screenshot({ path: testInfo.outputPath(`lesson-24-${viewport.width}.png`) });
    }
  });

  test("failed page images disable printing until a successful reload", async ({ page }) => {
    const failImages = (route: import("@playwright/test").Route) =>
      route.request().resourceType() === "image" ? route.abort() : route.continue();
    await page.route("**/*", failImages);
    await page.goto("/cartilla/imprimir/1");
    await expect(page.getByRole("status")).toContainText("No se pudieron cargar las páginas", { timeout: 30000 });
    await expect(page.getByRole("button", { name: "Imprimir 3 páginas" })).toBeDisabled();
    await page.unroute("**/*", failImages);
    await page.reload();
    await expect(page.getByRole("button", { name: "Imprimir 3 páginas" })).toBeEnabled({ timeout: 30000 });
    await expect(page.getByRole("status")).toContainText("Todas las páginas disponibles están listas");
  });
});
