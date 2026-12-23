// Demo panel — which element is really on top at every point of the Cerrar button, and does pressing it close the panel?
import fs from "node:fs"; import { launch, newPage, openPage, locate, resume, completion } from "./lib.mjs";
const [out, label] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true }); const b = await launch(); const rows = [];
for (const size of [360, 390, 430, 1366]) for (const printed of [11]) {
  const { lesson, index, pages } = locate(printed);
  // page 11 finished, so both arrows are live and a stray press would really turn the page
  const page = await newPage(b, size, { storage: { ...resume(lesson, index), "cartilla.page-completion.v1": completion(pages) } }); await openPage(page, lesson, printed);
  await page.getByRole("button", { name: "Abrir Panel de Control de Demostración" }).click(); await page.waitForTimeout(400);
  const close = page.getByRole("button", { name: "Cerrar ✕" }); const r = await close.boundingBox();
  const hit = await close.evaluate((el) => { const r = el.getBoundingClientRect(); let own = 0, tot = 0; const over = new Set(); for (let i = 1; i < 10; i++) for (let j = 1; j < 10; j++) { const t = document.elementFromPoint(r.x + (r.width * i) / 10, r.y + (r.height * j) / 10); tot++; if (t === el || el.contains(t)) own++; else over.add(t?.closest("button")?.getAttribute("data-testid") || t?.closest("button")?.innerText?.trim() || t?.className?.toString().slice(0, 40)); } return { own: Math.round((own / tot) * 100), over: [...over] }; });
  await page.screenshot({ path: `${out}/${label}-${size}.png` });
  const at = { x: r.x + r.width / 2, y: r.y + r.height / 2 }; if (size === 1366) await page.mouse.click(at.x, at.y); else await page.touchscreen.tap(at.x, at.y);
  await page.waitForTimeout(3000);
  const row = { size, cerrarPressablePercent: hit.own, coveredBy: hit.over, panelClosed: (await page.getByRole("region", { name: "Panel de Control de Demostración" }).count()) === 0, pageAfterPress: await page.locator(".native-lesson-viewer").getAttribute("data-native-page") };
  if (!row.panelClosed) { await close.evaluate((e) => e.click()); await page.waitForTimeout(300); }
  const now = () => page.locator(".native-lesson-viewer").getAttribute("data-native-page");
  const turn = async (id) => { const from = await now(); await page.waitForTimeout(1500); await page.getByTestId(id).click(); for (let i = 0; i < 50 && (await now()) === from; i++) await page.waitForTimeout(100); return `${from} -> ${await now()}`; };
  row.nextArrow = await turn("button-next"); row.backArrow = await turn("button-prev");
  await page.screenshot({ path: `${out}/${label}-${size}-closed.png` });
  rows.push(row); console.log(JSON.stringify(row)); await page.context().close();
}
await b.close(); fs.writeFileSync(`${out}/${label}.json`, JSON.stringify(rows, null, 1));
