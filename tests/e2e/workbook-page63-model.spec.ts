import { expect, test, type Locator, type Page } from "@playwright/test";

async function draw(page: Page, canvas: Locator, fromX: number, toX: number, touch: boolean) {
  await canvas.scrollIntoViewIfNeeded();
  const box = (await canvas.boundingBox())!;
  const from = { x: box.x + box.width * fromX, y: box.y + box.height * 0.7 };
  const to = { x: box.x + box.width * toX, y: box.y + box.height * 0.5 };
  if (touch) {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [from] });
    for (let i = 1; i <= 12; i++) {
      const t = i / 12;
      await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t }] });
    }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await cdp.detach();
  } else {
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(to.x, to.y, { steps: 12 });
    await page.mouse.up();
  }
}

async function hasInk(canvas: Locator) {
  return canvas.evaluate((element) => {
    const c = element as HTMLCanvasElement;
    return c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data.some((v, i) => i % 4 === 3 && v > 0);
  });
}

for (const viewport of [{ width: 390, height: 844 }, { width: 1366, height: 768 }]) {
  test(`page 63 model sits inside its writing paper without losing old ink at ${viewport.width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize(viewport);
    await page.goto("/cartilla/lecciones");
    await page.evaluate(() => localStorage.setItem("cartilla.workbook-reader-page.v1", "63"));
    await page.goto("/cartilla/cuaderno");
    const viewer = page.locator('.native-lesson-viewer[data-native-page="63"]');
    await expect(viewer).toBeVisible();
    const first = viewer.locator('[data-gretel-activity="page-63-p63-write-1"]');
    const second = viewer.locator('[data-gretel-activity="page-63-p63-write-2"]');
    const model = first.locator('.fp-writing-line__model');
    const paper = first.locator('.am-dibuja__paper');
    const canvas = first.locator('canvas');
    await expect(viewer.locator('.fp-writing-line')).toHaveCount(4);
    const m = (await model.boundingBox())!;
    const p = (await paper.boundingBox())!;
    expect(m.x).toBeGreaterThanOrEqual(p.x);
    expect(m.x + m.width).toBeLessThanOrEqual(p.x + p.width);
    expect(Math.abs(m.y + m.height - p.y - p.height)).toBeLessThan(2);
    const hit = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.tagName, { x: m.x + m.width / 2, y: m.y + m.height / 2 });
    expect(hit).toBe('CANVAS');
    await page.screenshot({ path: testInfo.outputPath(`page-63-model-${viewport.width}.png`) });

    // Recreate the previous sibling-model placement, save two independent
    // drawings, then reload the corrected layout and verify the same work.
    await page.addStyleTag({ content: '.native-lesson-viewer[data-native-page="63"] .fp-writing-line--freehand[data-source-repeat="false"] .am-dibuja__paper-row > .fp-writing-line__model { position: static !important; transform: none !important; }' });
    const oldPaperWidth = (await paper.boundingBox())!.width;
    await draw(page, canvas, .3, .7, viewport.width === 390);
    await draw(page, second.locator('canvas'), .3, .7, viewport.width === 390);
    await first.getByRole('button', { name: 'Listo' }).click();
    const saved = await page.evaluate(() => Object.fromEntries(Object.entries(localStorage).filter(([key]) => key.includes('dibuja:p63-write-'))));
    expect(Object.keys(saved)).toHaveLength(2);
    await page.reload();
    await expect(first.getByRole('status')).toHaveText('¡Terminaste de escribir!', { timeout: 20_000 });
    expect(Math.abs((await paper.boundingBox())!.width - oldPaperWidth)).toBeLessThan(1);
    await expect.poll(() => hasInk(canvas)).toBe(true);
    await expect.poll(() => hasInk(second.locator('canvas'))).toBe(true);
    expect(await page.evaluate(() => Object.fromEntries(Object.entries(localStorage).filter(([key]) => key.includes('dibuja:p63-write-'))))).toEqual(saved);
    await first.getByRole('button', { name: 'Seguir escribiendo' }).click();
    const inkOverModel = () => canvas.evaluate((element) => {
      const c = element as HTMLCanvasElement;
      const model = c.closest('.fp-writing-line')!.querySelector('.fp-writing-line__model')!.getBoundingClientRect();
      const rect = c.getBoundingClientRect();
      const x = Math.max(0, Math.floor((model.x - rect.x) * c.width / rect.width));
      const y = Math.max(0, Math.floor((model.y - rect.y) * c.height / rect.height));
      const w = Math.min(c.width - x, Math.ceil(model.width * c.width / rect.width));
      const h = Math.min(c.height - y, Math.ceil(model.height * c.height / rect.height));
      return c.getContext('2d')!.getImageData(x, y, w, h).data.filter((value, i) => i % 4 === 3 && value > 0).length;
    });
    const inkBefore = await inkOverModel();
    await draw(page, canvas, .02, .09, viewport.width === 390);
    expect(await inkOverModel()).toBeGreaterThan(inkBefore);
    expect(await hasInk(canvas)).toBe(true);
    expect(await hasInk(second.locator('canvas'))).toBe(true);
    await page.reload();
    await expect.poll(() => hasInk(canvas)).toBe(true);
    await expect.poll(() => hasInk(second.locator('canvas'))).toBe(true);
    await expect.poll(inkOverModel).toBeGreaterThan(inkBefore);
  });
}
