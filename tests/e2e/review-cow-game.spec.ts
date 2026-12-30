import { expect, test } from "@playwright/test";
import { completeAndReplayCowGame } from "./support/cow-game";

test.use({ video: "on" });
test.setTimeout(120_000);
for (const d of [{name:"mobile-emulated",width:390,height:844,touch:true},{name:"desktop",width:1366,height:768,touch:false}]) {
  test.describe(d.name, () => {
    test.use({viewport:{width:d.width,height:d.height},hasTouch:d.touch,isMobile:d.touch});
    test("cow game plays wrong, all five right, completion and reset", async ({page}, info) => {
      const errors:string[]=[];
      page.on("pageerror", e=>errors.push(e.message));
      await page.goto("/cartilla/juego/cow-game-m", {waitUntil:"domcontentloaded"});
      await expect(page.getByRole("main",{name:"Juego de la vaca"})).toBeVisible();
      await page.screenshot({path:info.outputPath("initial.png")});
      const broken = await page.locator("img").evaluateAll(imgs=>imgs.filter(i=>i.complete && i.naturalWidth===0).map(i=>i.getAttribute("src")));
      expect(broken).toEqual([]);
      await page.getByRole("button",{name:"Vaca mu"}).click();
      await page.getByRole("button",{name:"Casilla mo"}).click();
      await expect(page.getByRole("status")).toHaveText("Inténtalo otra vez", {timeout:5000});
      await completeAndReplayCowGame(page, info);
      expect(errors).toEqual([]);
    });
  });
}

test("reset during an active delivery does not resurrect the previous move", async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto("/cartilla/juego/cow-game-m", {waitUntil:"domcontentloaded"});
  const card = page.locator('.cg-card').filter({hasText:/^mu$/});
  const original = await card.getAttribute("style");
  await page.getByRole("button",{name:"Vaca mu"}).click();
  await page.getByRole("button",{name:"Casilla mu"}).click();
  await page.getByRole("button",{name:"Ajustes"}).click();
  await page.getByRole("button",{name:"Empezar de nuevo"}).click();
  await page.waitForTimeout(4800);
  expect(await card.getAttribute("style")).toBe(original);
  await expect(page.getByRole("status")).toHaveText("");
});

for (const kind of ["wrong feedback", "correct return"] as const) {
  test(`reset during ${kind} cancels remaining callbacks`, async ({page}) => {
    await page.setViewportSize({width:390,height:844});
    await page.goto("/cartilla/juego/cow-game-m", {waitUntil:"domcontentloaded"});
    const card = page.locator('.cg-card').filter({hasText:/^mu$/});
    const original = await card.getAttribute("style");
    await page.getByRole("button",{name:"Vaca mu"}).click();
    await page.getByRole("button",{name: kind === "wrong feedback" ? "Casilla mo" : "Casilla mu"}).click();
    await expect(page.getByRole("status")).toHaveText(kind === "wrong feedback" ? "Inténtalo otra vez" : "¡Muy bien!", {timeout:6000});
    await page.getByRole("button",{name:"Ajustes"}).click();
    await page.getByRole("button",{name:"Empezar de nuevo"}).click();
    await page.waitForTimeout(4800);
    expect(await card.getAttribute("style")).toBe(original);
    await expect(page.getByRole("status")).toHaveText("");
  });
}

for (const viewport of [{name:"phone",width:390,height:844},{name:"desktop",width:1366,height:768}]) {
  test(`Cow source proportions and single fence labels — ${viewport.name}`, async ({page}, info) => {
    await page.setViewportSize({width:viewport.width,height:viewport.height});
    await page.emulateMedia({reducedMotion:"reduce"});
    await page.goto("/cartilla/juego/cow-game-m", {waitUntil:"domcontentloaded"});
    const main = page.getByRole("main",{name:"Juego de la vaca"});
    await expect(main.locator(".cg-cow")).toHaveCount(5);
    await expect(main.locator(".cg-slot")).toHaveCount(5);
    const images = main.locator("img");
    await expect.poll(() => images.evaluateAll(nodes => nodes.filter(image => !image.complete || image.naturalWidth === 0).length), {timeout:30000}).toBe(0);
    await images.evaluateAll(nodes => Promise.all(nodes.map(image => image.decode())));
    await page.screenshot({path:info.outputPath("cow-initial-decoded.png")});
    for (const cow of await main.locator(".cg-cow").all()) {
      const box = await cow.boundingBox();
      expect(box).not.toBeNull();
      expect(Math.abs(box!.width / box!.height - 453 / 518)).toBeLessThan(0.01);
    }
    const labels = ["mo","mu","ma","mi","me"].map(syllable => `Casilla ${syllable}`);
    expect(await main.locator(".cg-slot").evaluateAll(nodes => nodes.map(node => node.getAttribute("aria-label")))).toEqual(labels);
    await expect(main.locator(".cg-scene-fence")).toHaveAttribute("src", viewport.name === "phone"
      ? "/cartilla/art/games/cow/scene-portrait-fence.webp"
      : "/cartilla/art/games/cow/scene-fence.webp");
    // The authorized fence image already carries these five labels; duplicate
    // overlaid labels obscure the empty delivery doors shown in the reference.
    await expect(main.locator(".cg-slot-text")).toHaveCount(0);
  });
}
