// 1.6 — MOCKUP ONLY. The product code is not changed: the proposal is applied in the browser, to the real circle.
// Today the circle is placed by counting letters as if all were equally wide. Proposal: measure the real letters.
import fs from "node:fs"; import sharp from "sharp"; import { launch, newPage, openPage, locate, resume, completion } from "./lib.mjs";
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true }); const b = await launch(); const rows = [];
const CASES = [[20, "mami", "ma"], [48, "maña", "ña"], [76, "jaba", "ja"], [84, "yate", "ya"]];
const propose = (page, sel) => page.evaluate((s) => { const w = document.querySelector(s); const box = w.querySelector(".native-syllable__letters"); const mark = w.querySelector(".native-syllable__mark"); const syl = w.closest(".native-syllable").querySelector("h2").textContent; const word = w.getAttribute("aria-label"); const n = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); const st = n(word).indexOf(n(syl));
  const letters = [...box.querySelectorAll(".native-syllable__letter")]; const ink = (el) => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect(); }; 
  // First a little room between the syllable and the rest of the word, then measure.
  if (st > 0) letters[st].style.marginLeft = "0.5em"; if (st + syl.length < letters.length) letters[st + syl.length - 1].style.marginRight = "0.5em";
  const zoom = box.getBoundingClientRect().width / box.offsetWidth; const o = box.getBoundingClientRect().left; const em = parseFloat(getComputedStyle(box).fontSize);
  const a = ink(letters[st]).left, z = ink(letters[st + syl.length - 1]).right; const pad = 0.42 * em, right = 0.56 * em; mark.style.left = `${(a - o) / zoom - pad}px`; mark.style.width = `${(z - a) / zoom + pad + right}px`; mark.style.height = "2.05em"; }, sel);
const crossing = async (page, el) => { const shot = () => el.screenshot(); const vis = (sel, v) => page.evaluate(([s, x]) => document.querySelectorAll(s).forEach((e) => (e.style.visibility = x)), [sel, v]); const raw = async (buf) => sharp(buf).removeAlpha().greyscale().raw().toBuffer();
  await vis(".native-syllable__mark, .native-syllable__letter", "hidden"); const bg = await raw(await shot()); await vis(".native-syllable__letter", "visible"); const L = await raw(await shot()); await vis(".native-syllable__letter", "hidden"); await vis(".native-syllable__mark", "visible"); const C = await raw(await shot()); await vis(".native-syllable__letter", "visible");
  let letters = 0, both = 0; for (let i = 0; i < bg.length; i++) { const l = Math.abs(L[i] - bg[i]) > 60, c = Math.abs(C[i] - bg[i]) > 60; if (l) letters++; if (l && c) both++; } return +((100 * both) / letters).toFixed(1); };
for (const size of [390, 1366]) for (const [printed, word, syl] of CASES) {
  const { lesson, pages, index } = locate(printed);
  const page = await newPage(b, size, { storage: { ...resume(lesson, index, printed), "cartilla.page-completion.v1": completion(pages.filter((p) => p !== printed)), "cartilla.lesson-progress.v1": Array.from({ length: lesson - 1 }, (_, i) => i + 1) } });
  await openPage(page, lesson, printed); const row = page.locator(".native-syllable").filter({ has: page.locator("h2", { hasText: new RegExp(`^${syl}$`) }) }).first(); const w = row.locator(`.native-syllable__word[aria-label="${word}"]`).first();
  if (!(await w.count())) { console.log("missing", printed, word, await page.locator(".native-syllable__word").evaluateAll((e) => e.map((x) => x.getAttribute("aria-label")).join(" "))); continue; }
  await w.focus(); await page.keyboard.press("Enter"); await page.waitForTimeout(5000); await w.evaluate((e) => { e.blur(); e.dataset.mock = "1"; }); await page.mouse.move(2, 2); await page.waitForTimeout(400);
  const r = { size, page: printed, word, lettersCoveredToday: await crossing(page, w) };
  const clip = await w.boundingBox(); const pad = 14; const box = { x: clip.x - pad, y: clip.y - pad, width: clip.width + pad * 2, height: clip.height + pad * 2 }; await page.screenshot({ path: `${out}/before-p${printed}-${size}.png`, clip: box }); if (printed === 76) await page.screenshot({ path: `${out}/before-page-${size}.png` });
  await propose(page, '[data-mock="1"]'); await page.waitForTimeout(700); r.lettersCoveredProposal = await crossing(page, w); await page.screenshot({ path: `${out}/after-p${printed}-${size}.png`, clip: box }); if (printed === 76) await page.screenshot({ path: `${out}/after-page-${size}.png` });
  rows.push(r); console.log(JSON.stringify(r)); await page.context().close();
}
await b.close(); fs.writeFileSync(`${out}/measurements.json`, JSON.stringify(rows, null, 1));
