import { expect, test, type Page } from "@playwright/test";
import pageLayouts from "../../src/data/page-layouts.json" with { type: "json" };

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

test("pages 4, 5 and 7 show the original pairs of eyes without changing the graded targets", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/cartilla/lecciones");
  for (const printed of [4, 5, 7]) {
    await page.evaluate((n) => localStorage.setItem("cartilla.workbook-reader-page.v1", String(n)), printed);
    await page.goto("/cartilla/cuaderno");
    await expect(page.locator(`.native-lesson-viewer[data-native-page="${printed}"]`)).toBeVisible();
    const eyes = page.getByRole("button", { name: "ojos", exact: true });
    await expect(eyes).toBeVisible();
    await page.locator(`.native-lesson-viewer[data-native-page="${printed}"] img:visible`).evaluateAll(async (images) => {
      await Promise.all(images.map((image) => (image as HTMLImageElement).decode()));
    });
    const image = await eyes.evaluate((el) => getComputedStyle(el, "::before").backgroundImage);
    expect(image).toContain(`page-00${printed}.jpg`);
    await page.screenshot({ path: testInfo.outputPath(`page-${printed}-source-eyes.png`) });
    expect(await eyes.getAttribute(printed === 5 ? "data-correct" : "data-gretel-correct")).toBe(printed === 7 ? "false" : "true");
  }
});


test("page 2 shows the lowercase vowels printed in the original", async ({ page }) => {
  await page.goto("/cartilla/lecciones");
  await page.evaluate(() => localStorage.setItem("cartilla.workbook-reader-page.v1", "2"));
  await page.goto("/cartilla/cuaderno");
  await expect(page.locator('.native-lesson-viewer[data-native-page="2"]')).toBeVisible();
  await expect(page.locator('.fp-ix-pick__letter')).toHaveText(["a", "e", "i", "o", "u"]);
});

test("source syllable styling applies across the workbook", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("/cartilla/lecciones");
  for (const printed of [20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60, 64, 68, 72, 76, 80, 84, 88]) {
    await page.evaluate((n) => localStorage.setItem("cartilla.workbook-reader-page.v1", String(n)), printed);
    await page.goto("/cartilla/cuaderno");
    const viewer = page.locator(`.native-lesson-viewer[data-native-page="${printed}"]`);
    await expect(viewer).toBeVisible({ timeout: 20_000 });
    const group = viewer.locator(".native-syllable").first();
    await expect(group).toBeVisible();
    const colors = await group.evaluate((el) => {
      const title = el.querySelector("h2")!;
      const word = el.querySelector(".native-syllable__word")!;
      const rows = el.querySelector(".native-syllable__words")!;
      return {
        title: getComputedStyle(title).color,
        word: getComputedStyle(word).color,
        weight: getComputedStyle(word).fontWeight,
        border: getComputedStyle(rows).borderLeftWidth,
        guide: getComputedStyle(rows, "::before").backgroundImage,
      };
    });
    expect(colors.title, `page ${printed} title`).toBe("rgb(25, 156, 152)");
    expect(colors.word, `page ${printed} word`).toBe("rgb(36, 36, 36)");
    expect(colors.weight, `page ${printed} weight`).toBe("400");
    expect(colors.border, `page ${printed} separator`).toBe("0px");
    expect(colors.guide, `page ${printed} guide`).toContain("data:image/svg+xml");
  }
});

for (const viewport of [{ width: 390, height: 844 }, { width: 1366, height: 768 }]) {
  test(`vowel-page instructions follow the printed source at ${viewport.width}px`, async ({ page }, testInfo) => {
    test.setTimeout(120_000);
    await page.setViewportSize(viewport);
    await page.goto("/cartilla/lecciones");
    const targets: Record<number, string[]> = {
      4: ["O o"], 5: ["Oo", "Oo"], 6: ["o"],
      7: ["A a"], 8: ["Aa", "Aa"], 9: ["a"],
      10: ["E e"], 11: ["Ee", "Ee"], 12: ["e"],
      13: ["I i"], 14: ["Ii", "Ii"], 15: ["i"],
      16: ["U u"], 17: ["Uu", "Uu"], 18: ["u"],
    };
    for (const [printed, expected] of Object.entries(targets)) {
      await page.evaluate((n) => localStorage.setItem("cartilla.workbook-reader-page.v1", n), printed);
      await page.goto("/cartilla/cuaderno");
      const viewer = page.locator(`.native-lesson-viewer[data-native-page="${printed}"]`);
      await expect(viewer).toBeVisible({ timeout: 20_000 });
      const instructions = viewer.locator(".fp-region--instruction");
      await expect(instructions.locator(".fp-target-emphasis")).toHaveText(expected);
      const styles = await instructions.first().evaluate((element) => ({
        weight: getComputedStyle(element).fontWeight,
        color: getComputedStyle(element).color,
        label: element.querySelector(".fp-label") && {
          display: getComputedStyle(element.querySelector(".fp-label")!).display,
          color: getComputedStyle(element.querySelector(".fp-label")!).color,
        },
      }));
      expect(styles.weight).toBe("400");
      expect(styles.color).toBe("rgb(44, 43, 40)");
      if (styles.label) expect(styles.label).toEqual({ display: "block", color: "rgb(50, 50, 47)" });
      if (["6", "7", "17"].includes(printed)) {
        await viewer.locator("img:visible").evaluateAll(async (images) => {
          await Promise.all(images.map((image) => (image as HTMLImageElement).decode()));
        });
        await page.screenshot({ path: testInfo.outputPath(`instruction-page-${printed}-${viewport.width}.png`) });
      }
    }
  });
}

for (const viewport of [{ width: 390, height: 844 }, { width: 1366, height: 768 }]) {
 test(`handwriting pages use source-like guides and prompts at ${viewport.width}px`, async ({ page }, testInfo) => {
  test.setTimeout(120_000);
  await page.setViewportSize(viewport);
  await page.goto("/cartilla/lecciones");
  const pages = [6, 9, 12, 15, 18, ...Array.from({ length: 17 }, (_, i) => 19 + i * 4)];
  for (const printed of pages) {
    await page.evaluate((n) => localStorage.setItem("cartilla.workbook-reader-page.v1", String(n)), printed);
    await page.goto("/cartilla/cuaderno");
    const viewer = page.locator(`.native-lesson-viewer[data-native-page="${printed}"]`);
    await expect(viewer).toBeVisible({ timeout: 20_000 });
    const instructions = viewer.locator(".faithful-page--archetype-5 .fp-region--instruction");
    await expect(instructions).toHaveCount(2);
    expect(await instructions.evaluateAll((elements) => elements.map((el) => getComputedStyle(el).textAlign))).toEqual(["left", "left"]);
    const drawing = viewer.locator('[data-gretel-activity$="-draw"] .am-dibuja__paper');
    await expect(drawing.locator("canvas")).toHaveCount(1);
    const appearance = await drawing.evaluate((el) => ({
      image: getComputedStyle(el).backgroundImage,
      color: getComputedStyle(el).backgroundColor,
      radius: getComputedStyle(el).borderTopLeftRadius,
      border: getComputedStyle(el).borderTopColor,
    }));
    if (printed !== 55) {
      expect(appearance).toEqual({ image: "none", color: "rgb(255, 255, 255)", radius: "0px", border: "rgb(8, 126, 118)" });
      const instructionColors = await instructions.evaluateAll((elements) => elements.map((el) => getComputedStyle(el).color));
      expect(instructionColors).toEqual(["rgb(44, 43, 40)", "rgb(44, 43, 40)"]);
      const targets: Record<number, string> = { 6: "o", 9: "a", 12: "e", 15: "i", 18: "u", 19: "m", 23: "p", 27: "s", 31: "t", 35: "d", 39: "l", 43: "n", 47: "ñ", 51: "b", 59: "r", 63: "rr", 67: "g", 71: "f", 75: "j", 79: "c", 83: "y" };
      await expect(instructions.nth(1).locator(".fp-target-emphasis")).toHaveText(targets[printed]!);
      const freehand = viewer.locator(".fp-writing-line--freehand");
      const modelVisibility = await freehand.evaluateAll((elements) => elements.map((el) => ({
        repeat: el.getAttribute("data-source-repeat"),
        visibility: getComputedStyle(el.querySelector(".fp-writing-line__model")!).visibility,
      })));
      for (const model of modelVisibility) expect(model.visibility).toBe(model.repeat === "true" ? "hidden" : "visible");
      const alignment = await freehand.evaluateAll((elements) => elements.map((el) => {
        const model = el.querySelector(".fp-writing-line__model")!;
        const paper = el.querySelector(".am-dibuja__paper")!;
        const m = model.getBoundingClientRect();
        const p = paper.getBoundingClientRect();
        return { baselineDifference: Math.abs(m.bottom - p.bottom), paperWidth: p.width, color: getComputedStyle(model).color };
      }));
      for (const model of alignment) {
        expect(model.baselineDifference).toBeLessThan(2);
        expect(model.paperWidth).toBeGreaterThan(100);
        expect(model.color).toBe(printed < 19 ? "rgb(31, 158, 148)" : "rgb(44, 43, 40)");
      }
      if (printed === 63) expect(modelVisibility).toEqual([
        { repeat: "false", visibility: "visible" }, { repeat: "true", visibility: "hidden" },
        { repeat: "true", visibility: "hidden" }, { repeat: "true", visibility: "hidden" },
      ]);
      const papers = freehand.locator(".am-dibuja__paper");
      for (const paper of await papers.all()) {
        const rules = await paper.evaluate((el) => ({
          background: getComputedStyle(el).backgroundImage,
          color: getComputedStyle(el).backgroundColor,
          radius: getComputedStyle(el).borderRadius,
          top: getComputedStyle(el).borderTopColor,
          bottom: getComputedStyle(el).borderBottomColor,
          width: parseFloat(getComputedStyle(el).borderTopWidth),
        }));
        expect(rules.background).toContain("repeating-linear-gradient");
        expect(rules).toMatchObject({ color: "rgb(255, 255, 255)", radius: "0px", top: "rgb(52, 58, 55)", bottom: "rgb(52, 58, 55)" });
        expect(rules.width).toBeGreaterThan(0);
      }
    }
    if ([6, 19, 63].includes(printed)) await page.screenshot({ path: testInfo.outputPath(`page-${printed}-writing-rules-${viewport.width}.png`) });
  }
 });
}

test("source-like drawing frame still accepts and restores a drawing", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/cartilla/lecciones");
  await page.evaluate(() => localStorage.setItem("cartilla.workbook-reader-page.v1", "6"));
  await page.goto("/cartilla/cuaderno");
  const draw = page.locator('[data-gretel-activity="page-6-p6-draw"] .am-dibuja');
  const canvas = draw.locator("canvas");
  await canvas.scrollIntoViewIfNeeded();
  const box = (await canvas.boundingBox())!;
  await page.mouse.move(box.x + 25, box.y + 25);
  await page.mouse.down();
  await page.mouse.move(box.x + 100, box.y + 75, { steps: 20 });
  await page.mouse.up();
  const inkPixels = () => canvas.evaluate((element) => {
    const surface = element as HTMLCanvasElement;
    const pixels = surface.getContext("2d")!.getImageData(0, 0, surface.width, surface.height).data;
    let count = 0;
    for (let i = 3; i < pixels.length; i += 4) if (pixels[i] > 0) count++;
    return count;
  });
  expect(await inkPixels()).toBeGreaterThan(0);
  const finish = draw.getByRole("button", { name: "Listo" });
  await expect(finish).toBeEnabled();
  await finish.click();
  await expect(draw.getByText("¡Qué lindo dibujo!")).toBeVisible();
  await page.reload();
  await expect(draw.getByText("¡Qué lindo dibujo!")).toBeVisible({ timeout: 20_000 });
  await expect.poll(inkPixels, { timeout: 10_000 }).toBeGreaterThan(0);
});


test("ruled freehand writing keeps independent ink and completion after reload", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/cartilla/lecciones");
  await page.evaluate(() => localStorage.setItem("cartilla.workbook-reader-page.v1", "6"));
  await page.goto("/cartilla/cuaderno");
  const first = page.locator('[data-gretel-activity="page-6-p6-write-o"] .am-dibuja');
  const second = page.locator('[data-gretel-activity="page-6-p6-write-o2"] .am-dibuja');
  await expect(first.locator("canvas")).toBeVisible();
  async function draw(host: typeof first) {
    const canvas = host.locator("canvas");
    await canvas.scrollIntoViewIfNeeded();
    const box = (await canvas.boundingBox())!;
    await page.mouse.move(box.x + box.width * .2, box.y + box.height * .3);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * .7, box.y + box.height * .7, { steps: 12 });
    await page.mouse.up();
  }
  const ink = (host: typeof first) => host.locator("canvas").evaluate((element) => {
    const canvas = element as HTMLCanvasElement;
    return canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height).data.some((value, index) => index % 4 === 3 && value > 0);
  });
  await draw(first);
  await first.getByRole("button", { name: "Listo" }).click();
  await expect(first.getByRole("status")).toHaveText("¡Terminaste de escribir!");
  expect(await ink(second)).toBe(false);
  await draw(second);
  expect(await ink(second)).toBe(true);
  await page.reload();
  await expect(first.getByRole("status")).toHaveText("¡Terminaste de escribir!", { timeout: 20_000 });
  await expect.poll(() => ink(first)).toBe(true);
  await expect.poll(() => ink(second)).toBe(true);
  await expect(second.getByRole("button", { name: "Listo" })).toBeEnabled();
  await page.screenshot({ path: testInfo.outputPath("page-6-independent-freehand.png") });
  await first.getByRole("button", { name: "Seguir escribiendo" }).click();
  await expect(first.getByRole("button", { name: "Listo" })).toBeEnabled();
  expect(await ink(first)).toBe(true);
  expect(await ink(second)).toBe(true);
});

test("writing help describes both guided and freehand work without point taps", async ({ page }) => {
  await page.goto("/cartilla/lecciones");
  await page.evaluate(() => localStorage.setItem("cartilla.workbook-reader-page.v1", "6"));
  await page.goto("/cartilla/cuaderno");
  for (const [id, selector] of [
    ["page-6-p6-write-O", ".fp-writing-line--trace"],
    ["page-6-p6-write-o", ".fp-writing-line--freehand"],
  ]) {
    await expect(page.locator(`[data-gretel-activity="${id}"] ${selector}`)).toBeVisible();
    const help = await page.evaluate((activityId) => new Promise<{ text?: string; activityId?: string }>((resolve, reject) => {
      const timeout = window.setTimeout(() => { window.removeEventListener("gretel:bus", receive); reject(new Error("No writing guidance delivered")); }, 3000);
      function receive(event: Event) {
        const detail = (event as CustomEvent).detail;
        if (detail.type === "support:delivered" && detail.activityId === activityId) {
          window.clearTimeout(timeout);
          window.removeEventListener("gretel:bus", receive);
          resolve(detail);
        }
      }
      window.addEventListener("gretel:bus", receive);
      window.dispatchEvent(new CustomEvent("gretel:bus", { detail: { type: "guide:reaction", activityId, reaction: "cue" } }));
    }), id);
    expect(help.text).toBe("Observa la letra de ejemplo y escríbela. Tu escritura se conserva.");
    expect(help.activityId).toBe(id);
  }
});

for (const viewport of [{ width: 390, height: 844 }, { width: 1366, height: 768 }]) {
  test(`reading-page link frames follow the source at ${viewport.width}px`, async ({ page }, testInfo) => {
    test.setTimeout(120_000);
    await page.setViewportSize(viewport);
    await page.goto("/cartilla/lecciones");
    const sourceWords: Record<number, string[]> = {
      21: ["y"], 25: ["yo"], 29: ["es", "de", "un", "está", "en", "la", "el"],
      33: ["tiene", "patio", "no"], 37: ["son", "están"], 41: ["también"],
      45: ["esa", "a"], 49: ["del"], 53: ["alto", "con", "bueno"], 57: [],
      61: ["bien"], 65: [], 69: [], 73: ["hay"], 77: [], 81: [], 85: [], 89: [],
    };
    const sourceEmphasis: Record<number, string[]> = {
      21: ["y"], 25: ["Yo"],
      29: ["La", "es", "de", "La", "está", "en", "la", "la", "la", "es", "de", "Es", "el", "el", "un", "en", "la"],
      33: ["tiene", "patio", "tiene", "tiene", "No", "no", "no"], 37: ["son", "están"],
      45: ["esa", "a", "a", "a", "esa", "Esa"], 49: ["del"],
      53: ["alto", "con", "alto", "bueno"], 61: ["bien"], 73: ["hay"],
    };
    for (const [printed, words] of Object.entries(sourceWords)) {
      await page.evaluate((n) => localStorage.setItem("cartilla.workbook-reader-page.v1", n), printed);
      await page.goto("/cartilla/cuaderno");
      const viewer = page.locator(`.native-lesson-viewer[data-native-page="${printed}"]`);
      await expect(viewer).toBeVisible({ timeout: 20_000 });
      const layouts = pageLayouts.pages as Record<string, { regions: { regionType: string; sentences?: string[] }[] }>;
      const sentences = layouts[printed]!.regions.find((region) => region.regionType === "reading-sentences")!.sentences!;
      await expect(viewer.locator(".fp-region--reading-sentences p")).toHaveText(sentences);
      await expect(viewer.locator(".fp-region--reading-sentences .fp-reading-emphasis")).toHaveText(sourceEmphasis[Number(printed)] ?? []);
      const frame = viewer.locator(".fp-native-sight-words");
      await expect(frame).toBeVisible();
      await expect(frame.locator(".fp-native-sight-word")).toHaveText(words);
      if (Number(printed) >= 29) {
        await expect(frame).toHaveClass(/fp-native-sight-words--source/);
        expect(await frame.evaluate((el) => parseFloat(getComputedStyle(el).borderTopWidth))).toBeGreaterThan(0);
        const geometry = await frame.evaluate((el) => {
          const frameRect = el.getBoundingClientRect();
          return [...el.querySelectorAll(".fp-native-sight-word")].map((word) => {
            const rect = word.getBoundingClientRect();
            return { left: rect.left - frameRect.left, right: frameRect.right - rect.right };
          });
        });
        for (const word of geometry) {
          expect(word.left).toBeGreaterThanOrEqual(0);
          expect(word.right).toBeGreaterThanOrEqual(0);
        }
        if (words.length === 0) await expect(frame).toHaveAttribute("aria-hidden", "true");
      } else {
        await expect(frame).not.toHaveClass(/fp-native-sight-words--source/);
      }
      if (printed !== "57") {
        const header = await viewer.locator(".fp-native-letter-page").evaluate((el) => {
          const title = el.querySelector<HTMLElement>(".fp-native-title")!;
          const strips = [...el.querySelectorAll<HTMLElement>(".fp-native-syllables")];
          return {
            titleColor: getComputedStyle(title).color,
            backgrounds: strips.map((strip) => getComputedStyle(strip).backgroundColor),
            borders: strips.map((strip) => parseFloat(getComputedStyle(strip).borderTopWidth)),
            textColors: strips.map((strip) => getComputedStyle(strip.querySelector("span")!).color),
          };
        });
        expect(header.titleColor).toBe("rgb(44, 43, 40)");
        expect(header.backgrounds).toEqual(["rgb(239, 248, 246)", "rgb(184, 220, 214)"]);
        expect(header.borders.every((width) => width > 0)).toBe(true);
        expect(header.textColors).toEqual(["rgb(44, 43, 40)", "rgb(44, 43, 40)"]);
        if (["21", "25"].includes(printed)) {
          const smallFrame = frame.locator(".fp-native-sight-word").first();
          const style = await smallFrame.evaluate((el) => ({
            color: getComputedStyle(el).color,
            background: getComputedStyle(el).backgroundColor,
            radius: getComputedStyle(el).borderRadius,
          }));
          expect(style).toEqual({ color: "rgb(44, 43, 40)", background: "rgb(247, 251, 249)", radius: "0px" });
          const size = await smallFrame.evaluate((el) => {
            const box = el.getBoundingClientRect();
            const parent = el.parentElement!.getBoundingClientRect();
            return { ratio: box.width / parent.width, overflow: el.scrollWidth > el.clientWidth + 1 };
          });
          expect(size.ratio).toBeGreaterThan(0.2);
          expect(size.ratio).toBeLessThan(0.22);
          expect(size.overflow).toBe(false);
        }
        const typography = await viewer.locator(".fp-native-vocab > span").first().evaluate((el) => ({
          align: getComputedStyle(el).justifyItems,
          weight: getComputedStyle(el).fontWeight,
          color: getComputedStyle(el).color,
        }));
        expect(typography).toEqual({ align: "start", weight: "400", color: "rgb(44, 43, 40)" });
        const overflows = await viewer.locator(".fp-native-vocab > span").evaluateAll((elements) =>
          elements.filter((el) => el.scrollWidth > el.clientWidth + 1).map((el) => el.textContent),
        );
        expect(overflows, `vocabulary overflow on page ${printed}`).toEqual([]);
        const passage = viewer.locator(".fp-region--reading-sentences p").first();
        expect(await passage.evaluate((el) => getComputedStyle(el).color)).toBe("rgb(44, 43, 40)");
      }
      if (["21", "29", "57", "69", "85"].includes(printed)) {
        await page.screenshot({ path: testInfo.outputPath(`reading-frame-${printed}-${viewport.width}.png`) });
      }
    }
  });
}
