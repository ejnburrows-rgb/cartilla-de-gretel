import fs from "node:fs";
import { chromium } from "playwright";

export const BASE = process.env.BASE || "http://127.0.0.1:5174";
export const LAYOUT = JSON.parse(fs.readFileSync("src/data/page-layouts.json", "utf8")).pages;

export const VIEWPORTS = [
  { name: "390x844", width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 1 },
  { name: "768x1024", width: 768, height: 1024, isMobile: false, hasTouch: true, deviceScaleFactor: 1 },
  { name: "1366x768", width: 1366, height: 768, isMobile: false, hasTouch: false, deviceScaleFactor: 1 },
  { name: "1920x1080", width: 1920, height: 1080, isMobile: false, hasTouch: false, deviceScaleFactor: 1 },
];

export function locate(printed) {
  const lesson = printed <= 18 ? Math.ceil(printed / 3) : 7 + Math.floor((printed - 19) / 4);
  const start = lesson <= 6 ? lesson * 3 - 2 : 19 + (lesson - 7) * 4;
  const pages = Array.from({ length: lesson <= 6 ? 3 : 4 }, (_, i) => start + i).filter(
    (p) => p !== 86 && p !== 87,
  );
  return { lesson, pages, index: pages.indexOf(printed) };
}

export const completion = (pages) =>
  Object.fromEntries(pages.map((p) => [p, (LAYOUT[p]?.regions ?? []).map((r) => `page-${p}-${r.id}`)]));

export const resume = (lesson, index, printedPage) => ({
  "cartilla.learner-resume.v1": { lesson, page: index, ...(printedPage ? { printedPage } : {}) },
  [`cartilla.learner-resume.v1:${lesson}`]: { lesson, page: index, ...(printedPage ? { printedPage } : {}) },
});

export function launchProofBrowser() {
  return chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined,
    args: ["--no-sandbox"],
  });
}

export function seedLocalStorage(ctx, storage) {
  return ctx.addInitScript((s) => {
    Object.defineProperty(window, "SpeechRecognition", { configurable: true, value: undefined });
    Object.defineProperty(window, "webkitSpeechRecognition", { configurable: true, value: undefined });
    if (localStorage.getItem("__seeded")) return;
    localStorage.setItem("__seeded", "1");
    for (const [k, v] of Object.entries(s)) {
      localStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v));
    }
  }, storage);
}
