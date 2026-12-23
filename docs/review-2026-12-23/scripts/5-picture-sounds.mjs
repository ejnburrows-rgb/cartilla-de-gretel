// Section 5 — tap every picture on pages 8, 11, 13, 14, 17 and record which sound file starts.
import fs from "node:fs"; import { launch, newPage, openPage, locate, resume, completion } from "./lib.mjs";
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true }); const b = await launch(); const rows = [];
for (const size of [390, 1366]) for (const printed of [8, 11, 13, 14, 17]) {
  const { lesson, pages, index } = locate(printed);
  const page = await newPage(b, size, { storage: { ...resume(lesson, index, printed), "cartilla.page-completion.v1": completion(pages.filter((p) => p !== printed)), "cartilla.lesson-progress.v1": Array.from({ length: lesson - 1 }, (_, i) => i + 1) } });
  await page.addInitScript(() => { window.__plays = []; const p = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { window.__plays.push(decodeURIComponent(this.src.split("/").pop())); return p.call(this); }; window.addEventListener("cartilla:picture-audio-status", (e) => window.__plays.push("status:" + e.detail)); });
  await openPage(page, lesson, printed);
  const pics = page.locator(".native-lesson-viewer__content img"); const n = await pics.count();
  for (let i = 0; i < n; i++) { const img = pics.nth(i); const box = await img.boundingBox(); if (!box || box.width < 20) continue; const info = await img.evaluate((e) => { const h = e.closest("button,[role=button],[aria-label]"); const r = e.getBoundingClientRect(); const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return { name: h?.getAttribute("aria-label") || e.alt || "?", src: decodeURIComponent(e.getAttribute("src").split("/").pop()), example: !!e.closest("[data-example]"), holder: h?.tagName, disabled: !!h?.disabled, pictureName: e.closest("[data-picture-name]")?.dataset.pictureName ?? null, alt: e.alt, hidden: !!e.closest('[aria-hidden="true"]'), onTop: top?.tagName + "." + (top?.getAttribute("class") ?? "").slice(0, 40) }; });
    await page.evaluate(() => (window.__plays.length = 0)); const x = box.x + box.width / 2, y = box.y + box.height / 2; if (size === 390) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y); await page.waitForTimeout(500);
    rows.push({ size, page: printed, ...info, heard: await page.evaluate(() => [...window.__plays]) }); await page.waitForTimeout(printed === 13 ? 3000 : 700); }
  await page.context().close();
}
await b.close(); fs.writeFileSync(`${out}/picture-sounds.json`, JSON.stringify(rows, null, 1)); for (const r of rows) console.log(r.size, r.page, r.example ? "EXAMPLE" : "", r.name, "|", r.holder, r.disabled ? "disabled" : "", "|", r.pictureName, r.src, r.onTop, "|", r.heard.join(" ") || "NOTHING");
