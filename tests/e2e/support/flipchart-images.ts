import { expect, type Locator } from "@playwright/test";

/** Wait for the six source illustrations on lesson 7's first Flip Chart sheet. */
export async function waitForLesson7FirstSheetImages(board: Locator) {
  const images = board.locator("img.living-illustration__art");
  await expect(images).toHaveCount(6);
  await expect.poll(() => images.evaluateAll((nodes) => nodes.filter((node) => {
    const image = node as HTMLImageElement;
    return !image.complete || image.naturalWidth === 0;
  }).length), { timeout: 30_000, message: "All six Flip Chart illustrations must load" }).toBe(0);
  await images.evaluateAll((nodes) => Promise.all(nodes.map((node) => (node as HTMLImageElement).decode())));
}
