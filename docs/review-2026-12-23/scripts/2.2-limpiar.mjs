// 1.3 — draw, choose the eraser, press Limpiar, draw again, refresh. Is there any ink?
import fs from "node:fs"; import { launch, newPage, openPage, locate, resume, drag } from "./lib.mjs";
const [out, label] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true }); const b = await launch(); const rows = [];
const ink = (page, sel) => page.locator(sel).evaluate((c) => { const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n; });
for (const size of [390, 1366]) for (const printed of [51, 78]) {
  const { lesson, index } = locate(printed); const page = await newPage(b, size, { storage: resume(lesson, index) }); await openPage(page, lesson, printed);
  const sel = printed === 51 ? ".am-dibuja__canvas" : ".fp-writing-response canvas"; const eraser = page.getByRole("button", { name: "Borrador de goma" }).first();
  if (printed === 78) await page.getByRole("button", { name: "Mano alzada" }).click();
  const clear = printed === 51 ? page.getByRole("button", { name: "Limpiar", exact: true }).first() : page.getByRole("button", { name: "Limpiar trazo" });
  const box = async () => { await page.locator(sel).first().scrollIntoViewIfNeeded(); return page.locator(sel).first().boundingBox(); };
  const stroke = async (f) => { const r = await box(); await drag(page, size, { x: r.x + r.width * 0.15, y: r.y + r.height * f }, { x: r.x + r.width * 0.85, y: r.y + r.height * (f + 0.15) }, 20); await page.waitForTimeout(250); };
  const canvas = sel + " >> nth=0"; const row = { page: printed, size };
  await stroke(0.35); row.inkFirstDrawing = await ink(page, canvas);
  await eraser.click(); await clear.click(); row.inkAfterLimpiar = await ink(page, canvas); row.eraserOnAfterLimpiar = await eraser.getAttribute("aria-pressed");
  await stroke(0.45); row.inkDrawnRightAfterLimpiar = await ink(page, canvas); if (size === 1366) await page.mouse.move(2, 2); await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/${label}-p${printed}-${size}.png` });
  if (printed === 78 || row.inkDrawnRightAfterLimpiar === 0) await clear.click();
  await page.reload({ waitUntil: "domcontentloaded" }); await page.waitForSelector(sel); await page.waitForTimeout(1500);
  row.eraserOnAfterRefresh = await page.getByRole("button", { name: "Borrador de goma" }).first().getAttribute("aria-pressed");
  const pre = await ink(page, canvas); await stroke(0.7); row.newInkDrawnAfterRefresh = (await ink(page, canvas)) - pre;
  // eraser chosen, then refresh without pressing Limpiar
  await page.getByRole("button", { name: "Borrador de goma" }).first().click(); await page.reload({ waitUntil: "domcontentloaded" }); await page.waitForSelector(sel); await page.waitForTimeout(800);
  row.eraserLeftOnThenRefresh = await page.getByRole("button", { name: "Borrador de goma" }).first().getAttribute("aria-pressed");
  rows.push(row); console.log(JSON.stringify(row)); await page.context().close();
}
await b.close(); fs.writeFileSync(`${out}/${label}.json`, JSON.stringify(rows, null, 1));
