// Does the shadow change alter how a diagonal line looks? Same page, both filter settings, pixel difference.
import { createRequire } from "node:module"; import { launch, newPage, openPage, locate, resume, centre, drag } from "./lib.mjs";
const sharp = createRequire(import.meta.url)("sharp"); const b = await launch();
for (const size of [390, 1366]) for (const [printed, word] of [[8, "avión"], [14, "imán"]]) {
  const { lesson, index } = locate(printed); const page = await newPage(b, size, { storage: resume(lesson, index) }); await openPage(page, lesson, printed);
  await drag(page, size, await centre(page.locator(".am-direct-pencil__center")), await centre(page.locator(`.am-direct-pencil__target[aria-label="${word}"]`)));
  await page.waitForTimeout(1800); if (size === 1366) await page.mouse.move(2, 2);
  await page.addStyleTag({ content: "*{animation:none!important;transition:none!important}" }); 
  // hide everything except the drawing layer, so moving pictures cannot add noise
  await page.addStyleTag({ content: ".am-direct-pencil__stage>*:not(.am-direct-pencil__svg-layer){visibility:hidden!important}" });
  await page.waitForTimeout(300);
  const stage = page.locator(".am-direct-pencil__stage"); const now = await stage.screenshot();
  await page.evaluate((x) => { const lines = [...document.querySelectorAll(".am-direct-pencil__line-group")]; if (x) lines.filter((g) => { const l = g.querySelector("line"); return l.getAttribute("x1") === l.getAttribute("x2"); }).forEach((g) => (g.style.display = "none")); }, true);
  const mine = await stage.screenshot();
  await page.evaluate(() => { const f = document.querySelector(".am-direct-pencil__svg-layer filter"); f.removeAttribute("filterUnits"); for (const k of ["x", "y"]) f.setAttribute(k, "-20%"); for (const k of ["width", "height"]) f.setAttribute(k, "140%"); });
  const old = await stage.screenshot(); const r = async (x) => (await sharp(x).removeAlpha().raw().toBuffer()); const [p, q] = [await r(mine), await r(old)];
  let diff = 0, max = 0; for (let i = 0; i < p.length; i++) { const d = Math.abs(p[i] - q[i]); if (d > 2) diff++; if (d > max) max = d; }
  console.log(`p.${printed} ${size}px diagonal to ${word}: ${diff} of ${p.length} colour values differ, largest difference ${max}/255`); await page.context().close();
}
await b.close();
