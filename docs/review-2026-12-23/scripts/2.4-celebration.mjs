// 1.9 — finish a lesson with different amounts of the book already done. Does the final celebration open?
import fs from "node:fs"; import { launch, newPage, BASE, completion, locate } from "./lib.mjs";
const [out, label] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true }); const b = await launch(); const rows = [];
const all = Array.from({ length: 24 }, (_, i) => i + 1);
const cases = [
  ["lesson 24 alone (0 of 24 before)", 24, []],
  ["20 of 24 after finishing lesson 24", 24, all.filter((n) => n < 20)],
  ["24 of 24, finishing with lesson 24", 24, all.filter((n) => n !== 24)],
  ["24 of 24, finishing with lesson 5 last", 5, all.filter((n) => n !== 5)],
  ["repeat lesson 5 with the book already finished", 5, all],
  ["lesson 6 with 5 done (existing milestone)", 6, [1, 2, 3, 4, 5]],
];
for (const size of [390, 1366]) for (const [i, [name, lesson, done]] of cases.entries()) {
  const pages = locate(lesson === 24 ? 88 : lesson * 3 - 2).pages;
  const page = await newPage(b, size, { storage: { "cartilla.lesson-progress.v1": done, "cartilla.page-completion.v1": completion(pages) } });
  await page.goto(`${BASE}/cartilla/leccion/${lesson}?modo=review`, { waitUntil: "domcontentloaded" });
  const end = page.getByRole("button", { name: "Terminar lección" }); await end.waitFor(); await page.waitForTimeout(500);
  await end.click(); await page.waitForTimeout(250); await end.click(); await page.waitForTimeout(1500);
  const text = await page.locator("body").innerText(); const row = { size, case: name };
  row.finalCelebration = /Lo lograste|Terminaste La Cartilla/.test(text); row.milestone = /Llegaste a la lección/.test(text);
  if (row.finalCelebration || row.milestone || i < 2) await page.screenshot({ path: `${out}/${label}-${size}-case${i + 1}.png` });
  if (row.finalCelebration || row.milestone) { await page.locator("button.bg-\\[\\#356b43\\]").click(); await page.waitForTimeout(1200); }
  row.landsOn = new URL(page.url()).pathname; await page.goto(`${BASE}/cartilla/lecciones`); await page.locator(".lc-progress-pill").waitFor(); row.progress = await page.locator(".lc-progress-pill").innerText();
  rows.push(row); console.log(JSON.stringify(row)); await page.context().close();
}
await b.close(); fs.writeFileSync(`${out}/${label}.json`, JSON.stringify(rows, null, 1));
