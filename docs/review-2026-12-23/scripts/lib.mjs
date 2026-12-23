// Shared helpers for the Dec 23 review captures.
// Needs: a running dev server (BASE) and a Chromium binary (PLAYWRIGHT_CHROMIUM_PATH).
import { chromium } from "playwright";
import fs from "node:fs";
export const BASE = process.env.BASE || "http://127.0.0.1:5173";
export const LAYOUT = JSON.parse(fs.readFileSync(new URL("../../../src/data/page-layouts.json", import.meta.url))).pages;
export const SIZES = {
  390: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 },
  360: { viewport: { width: 360, height: 800 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 },
  430: { viewport: { width: 430, height: 932 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 },
  1366: { viewport: { width: 1366, height: 768 } },
};
export const launch = () =>
  chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined, args: ["--no-sandbox"] });

/** Lesson, page position and earlier pages for a printed page. Pages 86 and 87 do not exist in the book. */
export function locate(printed) {
  const lesson = printed <= 18 ? Math.ceil(printed / 3) : 7 + Math.floor((printed - 19) / 4);
  const start = lesson <= 6 ? lesson * 3 - 2 : 19 + (lesson - 7) * 4;
  const pages = Array.from({ length: lesson <= 6 ? 3 : 4 }, (_, i) => start + i).filter((p) => p !== 86 && p !== 87);
  return { lesson, pages, index: pages.indexOf(printed) };
}
export const completion = (pages) =>
  Object.fromEntries(pages.map((p) => [p, (LAYOUT[p]?.regions ?? []).map((r) => `page-${p}-${r.id}`)]));

/** Seed browser storage once (not again on refresh), so refresh checks are real. */
export async function newPage(browser, size, { storage = {}, video } = {}) {
  const ctx = await browser.newContext({ ...SIZES[size], ...(video ? { recordVideo: { dir: video, size: SIZES[size].viewport } } : {}) });
  await ctx.addInitScript((s) => {
    Object.defineProperty(window, "SpeechRecognition", { configurable: true, value: undefined });
    Object.defineProperty(window, "webkitSpeechRecognition", { configurable: true, value: undefined });
    if (localStorage.getItem("__seeded")) return;
    localStorage.setItem("__seeded", "1");
    for (const [k, v] of Object.entries(s)) localStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v));
  }, storage);
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.log("  PAGE ERROR:", e.message));
  return page;
}
export const resume = (lesson, index, printedPage) => ({
  "cartilla.learner-resume.v1": { lesson, page: index, ...(printedPage ? { printedPage } : {}) },
  [`cartilla.learner-resume.v1:${lesson}`]: { lesson, page: index, ...(printedPage ? { printedPage } : {}) },
});
export async function openPage(page, lesson, printed, query = "") {
  await page.goto(`${BASE}/cartilla/leccion/${lesson}${query}`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(`.native-lesson-viewer[data-native-page="${printed}"]`, { timeout: 60000 });
  await page.waitForLoadState("networkidle").catch(() => {});
  await page.waitForTimeout(700);
}
export async function centre(loc) {
  const b = await loc.boundingBox();
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
}
/** A finger drag on phones, a mouse drag on the laptop size. */
export async function drag(page, size, a, b, steps = 14, onMid) {
  if (size === 1366) {
    await page.mouse.move(a.x, a.y); await page.mouse.down();
    await page.mouse.move(b.x, b.y, { steps });
    if (onMid) await onMid();
    await page.mouse.up(); return;
  }
  const c = await page.context().newCDPSession(page);
  const t = (type, p) => c.send("Input.dispatchTouchEvent", { type, touchPoints: p ? [{ x: p.x, y: p.y, id: 1 }] : [] });
  await t("touchStart", a);
  for (let i = 1; i <= steps; i++) await t("touchMove", { x: a.x + ((b.x - a.x) * i) / steps, y: a.y + ((b.y - a.y) * i) / steps });
  if (onMid) await onMid();
  await t("touchEnd"); await c.detach();
}
