import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const BASE = process.env.BASE || "http://127.0.0.1:5174";
const OUT = path.resolve("docs/proofs/fix-layout-size-20261223/extra");
fs.mkdirSync(OUT, { recursive: true });
const LAYOUT = JSON.parse(fs.readFileSync("src/data/page-layouts.json", "utf8")).pages;

const EXTRA_PAGES = [29, 57, 64, 69, 90];
const VIEWPORTS = [
  { name: "390x844", width: 390, height: 844, isMobile: true, hasTouch: true },
  { name: "768x1024", width: 768, height: 1024, isMobile: false, hasTouch: true },
  { name: "1366x768", width: 1366, height: 768, isMobile: false, hasTouch: false },
  { name: "1920x1080", width: 1920, height: 1080, isMobile: false, hasTouch: false },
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

const rows = [];
for (const vp of VIEWPORTS) {
  for (const printed of EXTRA_PAGES) {
    const { lesson, pages, index } = locate(printed);
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.isMobile, hasTouch: vp.hasTouch });
    await ctx.addInitScript((s) => {
      Object.defineProperty(window, "SpeechRecognition", { configurable: true, value: undefined });
      Object.defineProperty(window, "webkitSpeechRecognition", { configurable: true, value: undefined });
      if (localStorage.getItem("__seeded")) return;
      localStorage.setItem("__seeded", "1");
      for (const [k, v] of Object.entries(s)) localStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v));
    }, {
      ...resume(lesson, index, printed),
      "cartilla.page-completion.v1": completion(pages.filter((p) => p !== printed)),
      "cartilla.lesson-progress.v1": Array.from({ length: lesson - 1 }, (_, i) => i + 1),
    });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/cartilla/leccion/${lesson}`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector(`.native-lesson-viewer[data-native-page="${printed}"]`, { timeout: 60000 });
    await page.evaluate(() => document.fonts?.ready);
    await page.waitForTimeout(450);

    const m = await page.evaluate(({ printed, vpName }) => {
      const fp = document.querySelector(".faithful-page");
      const body = document.querySelector(".faithful-page__body");
      const fpRect = fp?.getBoundingClientRect();
      let wrapOv = 0, clipped = 0;
      document.querySelectorAll(".native-syllable__word, .fp-native-vocab span, .fp-native-syllables span, .fp-native-sight-word").forEach((el) => {
        if (el.scrollWidth > el.clientWidth + 2) wrapOv++;
        if (fpRect) {
          const r = el.getBoundingClientRect();
          if (r.width > 0 && (r.right > fpRect.right + 2 || r.left < fpRect.left - 2)) clipped++;
        }
      });
      const sightWords = [...document.querySelectorAll(".fp-native-sight-word")].map((e) => e.textContent?.trim());
      const sylStripCols = document.querySelector(".fp-native-letter-page .fp-native-syllables")
        ? getComputedStyle(document.querySelector(".fp-native-letter-page .fp-native-syllables")).gridTemplateColumns.split(" ").length
        : null;
      const sylStripCount = document.querySelector(".fp-native-letter-page .fp-native-syllables")?.children.length ?? null;
      return {
        vp: vpName,
        page: printed,
        fit: body ? getComputedStyle(body).getPropertyValue("--lc-fit").trim() || "1" : "1",
        hOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        bodyOverflowX: body ? body.scrollWidth > body.clientWidth + 2 : false,
        clipped,
        wrapOv,
        sightContainer: document.querySelectorAll(".fp-native-sight-words").length,
        sightWords,
        sylStripCols,
        sylStripCount,
      };
    }, { printed, vpName: vp.name });
    rows.push(m);
    if (["390x844", "1366x768"].includes(vp.name) && [29, 57, 64, 69, 90].includes(printed)) {
      await page.screenshot({ path: path.join(OUT, `p${printed}-${vp.name}.png`), fullPage: false });
    }
    console.log(JSON.stringify(m));
    await ctx.close();
  }
}

// Also capture p51 scrolled down to "Haz un dibujo" on 390x844 phone
{
  const { lesson, pages, index } = locate(51);
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await ctx.addInitScript((s) => {
    Object.defineProperty(window, "SpeechRecognition", { configurable: true, value: undefined });
    Object.defineProperty(window, "webkitSpeechRecognition", { configurable: true, value: undefined });
    if (localStorage.getItem("__seeded")) return;
    localStorage.setItem("__seeded", "1");
    for (const [k, v] of Object.entries(s)) localStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v));
  }, {
    ...resume(lesson, index, 51),
    "cartilla.page-completion.v1": completion(pages.filter((p) => p !== 51)),
    "cartilla.lesson-progress.v1": Array.from({ length: lesson - 1 }, (_, i) => i + 1),
  });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/cartilla/leccion/${lesson}`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector('.native-lesson-viewer[data-native-page="51"]', { timeout: 60000 });
  await page.evaluate(() => document.fonts?.ready);
  await page.waitForTimeout(450);
  await page.locator('[data-gretel-activity="page-51-p51-draw"]').scrollIntoViewIfNeeded();
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(OUT, "p51-draw-scrolled-390x844.png"), fullPage: false });
  await ctx.close();
}

await browser.close();
fs.writeFileSync(path.join(OUT, "extra-metrics.json"), JSON.stringify(rows, null, 2));
