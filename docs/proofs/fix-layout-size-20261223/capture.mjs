import fs from "node:fs";
import path from "node:path";
import { BASE, VIEWPORTS, completion, launchProofBrowser, locate, resume } from "./_helpers.mjs";

const ALLOWED_STAGES = new Set(["before", "after"]);
const rawStage = process.argv[2];
const STAGE = rawStage && ALLOWED_STAGES.has(rawStage) ? rawStage : "before";
const OUT_ROOT = path.resolve("docs/proofs/fix-layout-size-20261223");
const OUT = STAGE === "after" ? path.join(OUT_ROOT, "after") : path.join(OUT_ROOT, "before");
fs.mkdirSync(OUT, { recursive: true });

// Representative Workbook pages covering every task requirement:
// p20 (L7 M syllable-circle), p48 (L14 Ñ syllable-circle), p51 (L15 B "haz un dibujo"),
// p53 (L15 B reading + high-freq pills), p55 (L16 V "haz un dibujo"),
// p76 (L21 J syllable-circle), p77 (L21 J reading), p78 (L21 J Completa + sentence writing),
// p81 (L22 C reading + empty chip check + 3-syllable strip), p84 (L23 Y syllable-circle).
const PAGES = [20, 48, 51, 53, 55, 76, 77, 78, 81, 84];

const browser = await launchProofBrowser();

const metrics = [];

for (const vp of VIEWPORTS) {
  for (const printed of PAGES) {
    const { lesson, pages, index } = locate(printed);
    const storage = {
      ...resume(lesson, index, printed),
      "cartilla.page-completion.v1": completion(pages.filter((p) => p !== printed)),
      "cartilla.lesson-progress.v1": Array.from({ length: lesson - 1 }, (_, i) => i + 1),
    };
    const ctx = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      isMobile: vp.isMobile,
      hasTouch: vp.hasTouch,
      deviceScaleFactor: vp.deviceScaleFactor,
    });
    await ctx.addInitScript((s) => {
      Object.defineProperty(window, "SpeechRecognition", { configurable: true, value: undefined });
      Object.defineProperty(window, "webkitSpeechRecognition", { configurable: true, value: undefined });
      if (localStorage.getItem("__seeded")) return;
      localStorage.setItem("__seeded", "1");
      for (const [k, v] of Object.entries(s)) {
        localStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v));
      }
    }, storage);

    const page = await ctx.newPage();
    page.on("pageerror", (e) => console.log(`  PAGE ERROR p${printed} ${vp.name}:`, e.message));

    await page.goto(`${BASE}/cartilla/leccion/${lesson}`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector(`.native-lesson-viewer[data-native-page="${printed}"]`, { timeout: 60000 });
    await page.waitForLoadState("networkidle").catch(() => {});
    await page.evaluate(() => document.fonts?.ready);
    await page.waitForTimeout(600);

    const m = await page.evaluate(
      ({ printed, vpName }) => {
        const fsOf = (sel) => {
          const el = document.querySelector(sel);
          return el ? +Number.parseFloat(getComputedStyle(el).fontSize).toFixed(1) : null;
        };
        const rectOf = (sel) => {
          const el = document.querySelector(sel);
          if (!el) return null;
          const r = el.getBoundingClientRect();
          return { w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.left), y: Math.round(r.top), bottom: Math.round(r.bottom), right: Math.round(r.right) };
        };
        const fp = document.querySelector(".faithful-page");
        const body = document.querySelector(".faithful-page__body");
        const fpRect = fp ? fp.getBoundingClientRect() : null;
        const bodyRect = body ? body.getBoundingClientRect() : null;

        // Check overflow & clipping
        const hOverflow = document.documentElement.scrollWidth > window.innerWidth + 1;
        const bodyOverflowY = body ? body.scrollHeight > body.clientHeight + 2 : false;
        const bodyOverflowX = body ? body.scrollWidth > body.clientWidth + 2 : false;
        const fitZoom = body ? getComputedStyle(body).getPropertyValue("--lc-fit").trim() : "";
        const fitOverflowAttr = body ? body.getAttribute("data-lc-fit-overflow") : null;

        // Check clipped buttons/words inside .faithful-page
        let clippedChildren = 0;
        if (fpRect) {
          document.querySelectorAll(".native-syllable__word, .fp-native-vocab span, .fp-native-syllables span, .fp-ix-fill__choice, .fp-native-sight-word").forEach((el) => {
            const r = el.getBoundingClientRect();
            if (r.width === 0 || r.height === 0) return;
            if (r.right > fpRect.right + 2 || r.left < fpRect.left - 2) clippedChildren++;
          });
        }

        // Sight words (p53 check & p81 empty frame check)
        const sightWords = [...document.querySelectorAll(".fp-native-sight-word")].map((el) => el.textContent?.trim());
        const sightContainer = document.querySelectorAll(".fp-native-sight-words").length;

        // Draw box / paper sizes (last .am-dibuja__paper is usually "Haz un dibujo" on p51/p55/etc.)
        const papers = [...document.querySelectorAll(".am-dibuja__paper")].map((el) => {
          const r = el.getBoundingClientRect();
          const act = el.closest(".gretel-activity");
          const kind = act?.getAttribute("data-gretel-kind") || act?.querySelector(".am-dibuja__verb")?.textContent || "";
          return { kind, w: Math.round(r.width), h: Math.round(r.height), pctOfPageH: fpRect ? Math.round((r.height / fpRect.height) * 100) : null };
        });

        // Writing response box
        const writingTextarea = rectOf(".fp-writing-response textarea, .fp-writing-response canvas");

        // Syllable card vs text ratio
        const sylWord = document.querySelector(".native-syllable__word");
        const sylWordRect = sylWord ? sylWord.getBoundingClientRect() : null;
        const sylH2 = fsOf(".native-syllable h2");
        const sylWordFs = fsOf(".native-syllable__word");

        // Check if text overflows its own tile
        let wordWrapOverflow = 0;
        document.querySelectorAll(".native-syllable__word, .fp-native-vocab span, .fp-native-syllables span").forEach((el) => {
          if (el.scrollWidth > el.clientWidth + 2) wordWrapOverflow++;
        });

        return {
          vp: vpName,
          page: printed,
          scrollW: document.documentElement.scrollWidth,
          innerW: window.innerWidth,
          hOverflow,
          pageRect: fpRect ? { w: Math.round(fpRect.width), h: Math.round(fpRect.height) } : null,
          bodyRect: bodyRect ? { w: Math.round(bodyRect.width), h: Math.round(bodyRect.height) } : null,
          fitZoom,
          fitOverflowAttr,
          bodyOverflowY,
          bodyOverflowX,
          clippedChildren,
          wordWrapOverflow,
          fonts: {
            instruction: fsOf(".fp-region--instruction"),
            title: fsOf(".fp-native-title"),
            syllableStrip: fsOf(".fp-native-syllables span"),
            vocab: fsOf(".fp-native-vocab span"),
            sightWord: fsOf(".fp-native-sight-word"),
            reading: fsOf(".fp-region--reading-sentences p"),
            sylHeading: sylH2,
            sylWord: sylWordFs,
            fillWord: fsOf(".fp-ix-fill__wordbox"),
            fillChoice: fsOf(".fp-ix-fill__choice"),
            writingPrompt: fsOf(".fp-writing-response"),
          },
          sylWordBox: sylWordRect ? { w: Math.round(sylWordRect.width), h: Math.round(sylWordRect.height) } : null,
          sightContainer,
          sightWords,
          papers,
          writingTextarea: writingTextarea
            ? { ...writingTextarea, pctOfPageH: fpRect ? Math.round((writingTextarea.h / fpRect.height) * 100) : null }
            : null,
          sylStripCols: (() => {
            const el = document.querySelector(".fp-native-letter-page .fp-native-syllables");
            return el ? getComputedStyle(el).gridTemplateColumns.split(" ").length : null;
          })(),
          sylStripCount: document.querySelector(".fp-native-letter-page .fp-native-syllables")?.children.length ?? null,
        };
      },
      { printed, vpName: vp.name },
    );
    metrics.push(m);

    await page.screenshot({ path: path.join(OUT, `p${printed}-${vp.name}.png`), fullPage: false });
    console.log(
      `${STAGE} p${printed} ${vp.name}: page=${m.pageRect?.w}x${m.pageRect?.h} fit=${m.fitZoom || "1"} ovY=${m.bodyOverflowY} ovX=${m.hOverflow || m.bodyOverflowX} clip=${m.clippedChildren} wrapOv=${m.wordWrapOverflow} fonts=${JSON.stringify(m.fonts)}`,
    );
    await ctx.close();
  }
}

await browser.close();
fs.writeFileSync(path.join(OUT, "metrics.json"), JSON.stringify(metrics, null, 2));
console.log(`Saved ${metrics.length} captures to ${OUT}`);
