import type { Locator, Page } from "@playwright/test";

/**
 * Draw a matching line the way a child does: press on the vowel, hold, and let
 * go on the picture. Taps are ignored on purpose since held drawing (#1152).
 */
export async function drawLine(page: Page, from: Locator, to: Locator) {
  const start = (await from.boundingBox())!;
  const end = (await to.boundingBox())!;
  await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
  await page.mouse.down();
  await page.mouse.move(end.x + end.width / 2, end.y + end.height / 2, { steps: 10 });
  await page.mouse.up();
}
