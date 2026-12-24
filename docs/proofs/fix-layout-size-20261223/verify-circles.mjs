import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const BASE = process.env.BASE || "http://127.0.0.1:5174";
const OUT = path.resolve("docs/proofs/fix-layout-size-20261223/circles");
fs.mkdirSync(OUT, { recursive: true });
const LAYOUT = JSON.parse(fs.readFileSync("src/data/page-layouts.json", "utf8")).pages;

const CASES = [
  { page: 20, syl: "ma", word: "mami" },
  { page: 48, syl: "ña", word: "maña" },
  { page: 76, syl: "ja", word: "jabón" },
  { page: 76, syl: "ja", word: "jamás" },
  { page: 76, syl: "je", word: "ajeno" },
  { page: 76, syl: "ji", word: "ají" },
  { page: 76, syl: "ji", word: "ajillo" },
  { page: 84, syl: "ya", word: "yate" },
];

const VIEWPORTS = [
  { name: "390x844", width: 390, height: 844, isMobile: true, hasTouch: true },
  { name: "1366x768", width: 1366, height: 768, isMobile: false, hasTouch: false },
];

function locate(printed) {
  const lesson = printed <= 18 ? Math.ceil(printed / 3) : 7 + Math.floor((printed - 19) / 4);
  const start = lesson <= 6 ? lesson * 3 - 2 : 19 + (lesson - 7) * 4;
  const pages = Array.from({ length: lesson <= 6 ? 3 : 4 }, (_, i) => start + i).filter(
    (p) => p !== 86 && p !== 87,
  );
  return { lesson, pages, index: pages.indexOf(printed) };
}
const completion = (pages) =>
  Object.fromEntries(pages.map((p) => [p, (LAYOUT[p]?.regions ?? []).map((r) => `page-${p}-${r.id}`)]));
const resume = (lesson, index, printedPage) => ({
  "cartilla.learner-resume.v1": { lesson, page: index, ...(printedPage ? { printedPage } : {}) },
  [`cartilla.learner-resume.v1:${lesson}`]: { lesson, page: index, ...(printedPage ? { printedPage } : {}) },
});

const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined,
  args: ["--no-sandbox"],
});

const results = [];
for (const vp of VIEWPORTS) {
  for (const c of CASES) {
    const { lesson, pages, index } = locate(c.page);
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.isMobile, hasTouch: vp.hasTouch });
    await ctx.addInitScript((s) => {
      Object.defineProperty(window, "SpeechRecognition", { configurable: true, value: undefined });
      Object.defineProperty(window, "webkitSpeechRecognition", { configurable: true, value: undefined });
      if (localStorage.getItem("__seeded")) return;
      localStorage.setItem("__seeded", "1");
      for (const [k, v] of Object.entries(s)) localStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v));
    }, {
      ...resume(lesson, index, c.page),
      "cartilla.page-completion.v1": completion(pages.filter((p) => p !== c.page)),
      "cartilla.lesson-progress.v1": Array.from({ length: lesson - 1 }, (_, i) => i + 1),
    });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/cartilla/leccion/${lesson}`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector(`.native-lesson-viewer[data-native-page="${c.page}"]`, { timeout: 60000 });
    await page.evaluate(() => document.fonts?.ready);
    await page.waitForTimeout(500);

    const row = page.locator(".native-syllable").filter({ has: page.locator("h2", { hasText: new RegExp(`^${c.syl}$`) }) }).first();
    const btn = row.locator(`.native-syllable__word[aria-label="${c.word}"]`).first();
    await btn.scrollIntoViewIfNeeded();

    // Tap the exact center of the matching syllable (target hit-test check after enlarging)
    const norm = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const startIdx = norm(c.word).indexOf(norm(c.syl));
    const letters = btn.locator(".native-syllable__letter");
    const firstBox = await letters.nth(startIdx).boundingBox();
    const lastBox = await letters.nth(startIdx + c.syl.length - 1).boundingBox();
    const tapX = (firstBox.x + lastBox.x + lastBox.width) / 2;
    const tapY = (firstBox.y + firstBox.height / 2);

    await page.mouse.click(tapX, tapY);
    await page.waitForFunction(
      (word) => {
        const el = document.querySelector(`.native-syllable__word[aria-label="${word}"]`);
        return el?.getAttribute("aria-pressed") === "true";
      },
      c.word,
      { timeout: 6000 },
    ).catch(() => {});
    await page.waitForTimeout(450);
    await btn.scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);

    const info = await btn.evaluate((el) => {
      const mark = el.querySelector(".native-syllable__mark");
      const letters = [...el.querySelectorAll(".native-syllable__letter")];
      const markR = mark ? mark.getBoundingClientRect() : null;
      const lettersBox = el.querySelector(".native-syllable__letters")?.getBoundingClientRect();
      return {
        ariaPressed: el.getAttribute("aria-pressed"),
        hasMark: Boolean(mark),
        fontSize: parseFloat(getComputedStyle(el).fontSize).toFixed(1),
        markRect: markR ? { x: Math.round(markR.left), w: Math.round(markR.width), h: Math.round(markR.height) } : null,
        wordRect: lettersBox ? { x: Math.round(lettersBox.left), w: Math.round(lettersBox.width), h: Math.round(lettersBox.height) } : null,
        letterXs: letters.map((l) => {
          const r = l.getBoundingClientRect();
          return `${l.textContent}:${Math.round(r.left)}-${Math.round(r.right)}`;
        }),
      };
    });
    const box = await btn.boundingBox();
    await page.screenshot({
      path: path.join(OUT, `p${c.page}-${c.word}-${vp.name}.png`),
      clip: { x: Math.max(0, box.x - 16), y: Math.max(0, box.y - 16), width: box.width + 32, height: box.height + 32 },
    });
    if (c.page === 76 && c.word === "jabón") {
      await page.screenshot({ path: path.join(OUT, `p76-jabon-page-${vp.name}.png`), fullPage: false });
    }
    const res = { vp: vp.name, page: c.page, syl: c.syl, word: c.word, startIdx, ...info };
    results.push(res);
    console.log(JSON.stringify(res));
    await ctx.close();
  }
}

await browser.close();
fs.writeFileSync(path.join(OUT, "circles.json"), JSON.stringify(results, null, 2));
