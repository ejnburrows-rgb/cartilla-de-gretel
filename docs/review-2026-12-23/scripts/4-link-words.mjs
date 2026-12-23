// Section 4 — link words on every letter page: how many pills, which words, any empty frame, anything cut off.
import fs from "node:fs"; import { launch, newPage, openPage, locate, resume, completion } from "./lib.mjs";
const [out, label] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true }); const b = await launch(); const rows = [];
for (const size of [390, 1366]) for (const printed of [21, 25, 29, 33, 37, 41, 45, 49, 53, 57, 61, 65, 69, 73, 77, 81, 85, 89]) {
  const { lesson, pages, index } = locate(printed);
  const page = await newPage(b, size, { storage: { ...resume(lesson, index, printed), "cartilla.page-completion.v1": completion(pages), "cartilla.lesson-progress.v1": { completed: Array.from({ length: lesson - 1 }, (_, i) => i + 1) } } });
  await openPage(page, lesson, printed);
  const r = await page.evaluate(() => { const pills = [...document.querySelectorAll(".native-lesson-viewer .fp-native-sight-word")]; const box = document.querySelector(".faithful-page__body"); const read = document.querySelector(".fp-region--reading-sentences"); const frame = document.querySelector(".native-lesson-viewer__stage")?.getBoundingClientRect(); const last = read?.lastElementChild?.getBoundingClientRect();
    return { pills: pills.map((p) => p.textContent.replace(/ /g, " ")), emptyFrames: pills.filter((p) => !p.textContent.trim()).length, sideways: box.scrollWidth - box.clientWidth, pillRows: new Set(pills.map((p) => Math.round(p.getBoundingClientRect().top))).size, pageScroll: document.scrollingElement.scrollHeight - innerHeight, lastLineBelowPage: last && frame ? Math.round(last.bottom - frame.bottom) : null }; });
  rows.push({ size, page: printed, ...r }); console.log(JSON.stringify(rows.at(-1))); await page.screenshot({ path: `${out}/${label}-p${printed}-${size}.png` }); await page.context().close();
}
await b.close(); fs.writeFileSync(`${out}/${label}.json`, JSON.stringify(rows, null, 1));
