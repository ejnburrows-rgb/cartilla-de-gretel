import { expect, test, type Page } from "@playwright/test";
import { drawLine } from "./support/draw-line";

// Owner decision 2026-12-29: the corn picture is "elote". It is a right answer
// for E (pages 10 and 11) and a wrong one for O and A. It stays silent until the
// original recording arrives; the old "maíz" recording must never play for it.
async function openPage(page: Page, lesson: number, index: number, printed: number) {
  await page.addInitScript(({ lesson, index }) => {
    const played: string[] = ((window as unknown as { played: string[] }).played = []);
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      played.push(decodeURIComponent(this.src));
      return play.call(this);
    };
    const resume = `cartilla.learner-resume.v1:${lesson}`;
    if (!localStorage.getItem(resume)) localStorage.setItem(resume, JSON.stringify({ lesson, page: index }));
  }, { lesson, index });
  await page.goto(`/cartilla/leccion/${lesson}`);
  const viewer = page.locator(".native-lesson-viewer");
  await expect(viewer).toHaveAttribute("data-native-page", String(printed), { timeout: 15_000 });
  await expect(viewer.getByRole("button", { name: "maíz", exact: true })).toHaveCount(0);
  return viewer;
}

async function expectSilentCorn(page: Page) {
  const played = await page.evaluate(() => (window as unknown as { played: string[] }).played);
  expect(played.filter((src) => /ma[ií]z|elote/i.test(src.normalize("NFC")))).toEqual([]);
}

for (const viewport of [{ width: 390, height: 844 }, { width: 1366, height: 768 }]) {
  test.describe(`${viewport.width}px`, () => {
    test.use({ viewport });

    for (const { printed, lesson, index } of [
      { printed: 1, lesson: 1, index: 0 },
      { printed: 4, lesson: 2, index: 0 },
    ]) {
      test(`page ${printed}: elote is erased as a wrong picture`, async ({ page }) => {
        const viewer = await openPage(page, lesson, index, printed);
        const elote = viewer.getByRole("button", { name: "elote", exact: true });
        await elote.click();
        await expect(elote.locator('[data-mark-status="erasing"]')).toHaveCount(1, { timeout: 8000 });
        await expect(elote).toHaveAttribute("aria-pressed", "false", { timeout: 8000 });
        await expectSilentCorn(page);
      });
    }

    test("page 8: a line from A to elote is erased", async ({ page }) => {
      const viewer = await openPage(page, 3, 1, 8);
      const elote = viewer.getByRole("button", { name: "elote", exact: true });
      await drawLine(page, viewer.locator(".am-direct-pencil__center"), elote);
      await expect(viewer.locator(".am-direct-pencil__retry-group")).toHaveCount(1);
      await expect(viewer.locator(".am-direct-pencil__retry-group")).toHaveCount(0, { timeout: 8000 });
      await expect(elote).toHaveAttribute("aria-pressed", "false");
      await expectSilentCorn(page);
    });

    test("page 10: elote is needed to finish, saves, and leads to page 11", async ({ page }) => {
      test.setTimeout(90_000);
      await page.addInitScript(() => {
        if (localStorage.getItem("cartilla.page-completion.v1")) return;
        localStorage.setItem("cartilla.page-completion.v1", JSON.stringify({ 10: ["page-10-p10-grid"] }));
        localStorage.setItem("cartilla.activity-state.v1:page-10-p10-grid:solved", "true");
        localStorage.setItem("cartilla.activity-state.v1:page-10-p10-grid:validated", "[0]");
      });
      const viewer = await openPage(page, 4, 0, 10);
      await expect(viewer).toHaveAttribute("data-page-complete", "false");
      await expect(viewer.getByRole("button", { name: "elefante", exact: true })).toHaveAttribute("aria-pressed", "true");
      const others = ["escalera", "erizo", "escoba", "estrella", "escuela", "espejo"];
      for (const name of others) {
        const picture = viewer.getByRole("button", { name, exact: true });
        await picture.click();
        await expect(picture).toHaveAttribute("aria-pressed", "true", { timeout: 8000 });
      }
      await expect(viewer).toHaveAttribute("data-page-complete", "false");
      const elote = viewer.getByRole("button", { name: "elote", exact: true });
      await elote.click();
      await expect(page.locator(".picture-audio-status")).toContainText("aún no está disponible");
      await expect(elote).toHaveAttribute("aria-pressed", "true", { timeout: 8000 });
      await expect(viewer).toHaveAttribute("data-page-complete", "true", { timeout: 8000 });
      await expectSilentCorn(page);
      await page.reload();
      await expect(viewer).toHaveAttribute("data-page-complete", "true", { timeout: 15_000 });
      await expect(elote).toHaveAttribute("aria-pressed", "true");
      await viewer.getByTestId("button-next").click();
      await expect(viewer).toHaveAttribute("data-native-page", "11", { timeout: 8000 });
    });

    test("page 11: a line from E to elote is needed to finish, saves, and leads to page 12", async ({ page }) => {
      test.setTimeout(90_000);
      const viewer = await openPage(page, 4, 1, 11);
      const center = viewer.locator(".am-direct-pencil__center");
      for (const name of ["elefante", "erizo", "estrella"]) {
        const picture = viewer.getByRole("button", { name, exact: true });
        await drawLine(page, center, picture);
        await expect(picture).toHaveAttribute("aria-pressed", "true", { timeout: 8000 });
      }
      await expect(viewer).toHaveAttribute("data-page-complete", "false");
      const elote = viewer.getByRole("button", { name: "elote", exact: true });
      await drawLine(page, center, elote);
      await expect(elote).toHaveAttribute("aria-pressed", "true", { timeout: 8000 });
      await expect(viewer).toHaveAttribute("data-page-complete", "true", { timeout: 8000 });
      await expectSilentCorn(page);
      await page.reload();
      await expect(viewer).toHaveAttribute("data-page-complete", "true", { timeout: 15_000 });
      await expect(elote).toHaveAttribute("aria-pressed", "true");
      await viewer.getByTestId("button-next").click();
      await expect(viewer).toHaveAttribute("data-native-page", "12", { timeout: 8000 });
    });
  });
}
