// 1.1/1.2 — draw every correct line, then check the pixels where each line should be.
import fs from "node:fs"; import { createRequire } from "node:module";
import { launch, newPage, openPage, locate, resume, centre, drag } from "./lib.mjs";
const sharp = createRequire(import.meta.url)("sharp");
const out = process.argv[2]; const label = process.argv[3]; fs.mkdirSync(out, { recursive: true });
const only = (process.argv[4] || "").split(",").filter(Boolean).map(Number);
const b = await launch(); const rows = [];
for (const size of [390, 1366]) for (const mode of ["normal", "ampliar"]) for (const printed of only.length ? only : [8, 11, 14, 17]) {
  const { lesson, index } = locate(printed);
  const page = await newPage(b, size, { storage: resume(lesson, index) });
  await openPage(page, lesson, printed);
  if (mode === "ampliar") { await page.getByRole("button", { name: "Ampliar área de trabajo" }).click(); await page.waitForTimeout(500); }
  const names = await page.locator('.am-direct-pencil__target[data-correct="true"]:not([disabled])').evaluateAll((e) => e.map((x) => x.getAttribute("aria-label")));
  for (const n of names) {
    const target = page.locator(`.am-direct-pencil__target[aria-label="${n}"]`);
    await drag(page, size, await centre(page.locator(".am-direct-pencil__center")), await centre(target));
    await page.waitForFunction((x) => document.querySelector(`.am-direct-pencil__target[aria-label="${x}"]`)?.disabled, n, { timeout: 5000 });
    await page.waitForTimeout(600);
  }
  await page.waitForTimeout(900);
  const file = `${label}-p${printed}-${size}-${mode}.png`;
  await page.screenshot({ path: `${out}/${file}` });
  const lines = await page.locator(".am-direct-pencil__line-group line").evaluateAll((els) => els.map((l) => {
    const m = l.getScreenCTM(); const p = (x, y) => new DOMPoint(x, y).matrixTransform(m);
    const g = (k) => Number(l.getAttribute(k)); return { a: p(g("x1"), g("y1")), b: p(g("x2"), g("y2")), dash: l.getAttribute("stroke-dasharray"), rgb: getComputedStyle(l).stroke };
  }).map(({ a, b, ...r }) => ({ ax: a.x, ay: a.y, bx: b.x, by: b.y, ...r })));
  const labels = await page.locator(".am-direct-pencil__target.is-connected").evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return { n: e.getAttribute("aria-label"), x: r.x + r.width / 2, y: r.y + r.height / 2 }; }));
  const { data, info } = await sharp(`${out}/${file}`).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const s = info.width / (size === 1366 ? 1366 : size);
  for (const l of lines) {
    const rgb = l.rgb.match(/\d+/g).map(Number); let hit = 0, tot = 0;
    for (let i = 5; i <= 95; i++) { const x = Math.round((l.ax + ((l.bx - l.ax) * i) / 100) * s), y = Math.round((l.ay + ((l.by - l.ay) * i) / 100) * s); const o = (y * info.width + x) * 3; tot++; if (Math.abs(data[o] - rgb[0]) + Math.abs(data[o + 1] - rgb[1]) + Math.abs(data[o + 2] - rgb[2]) < 60) hit++; }
    const n = labels.sort((p, q) => Math.hypot(p.x - l.bx, p.y - l.by) - Math.hypot(q.x - l.bx, q.y - l.by))[0]?.n;
    rows.push({ page: printed, size, mode, picture: n, example: !!l.dash, dx: +(l.bx - l.ax).toFixed(2), dy: +(l.by - l.ay).toFixed(2), visiblePercent: Math.round((hit / tot) * 100) });
  }
  const saved = await page.evaluate(() => document.querySelector(".am-direct-pencil")?.getAttribute("data-complete"));
  rows.push({ page: printed, size, mode, answersSaved: saved, file });
  await page.context().close();
}
await b.close(); fs.writeFileSync(`${out}/${label}-measurements.json`, JSON.stringify(rows, null, 1));
for (const r of rows) console.log(r.picture ? `p.${r.page} ${r.size} ${r.mode} ${r.picture}${r.example ? " (example)" : ""} dx=${r.dx} dy=${r.dy} visible=${r.visiblePercent}%` : `   -> all answers saved: ${r.answersSaved}  ${r.file}`);
