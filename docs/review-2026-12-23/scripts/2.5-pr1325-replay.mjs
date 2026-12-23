// Section 3 — replay #1325 (rebased on main, local copy only) next to the current code.
// MAIN = open-access server on this branch (page gate and credit rule are the same as main)
// OPEN = #1325 with the shipped default. GATED = #1325 with VITE_CRM_REVIEW=false (real sign-in active).
import fs from "node:fs"; import { launch, newPage, locate, completion, SIZES } from "./lib.mjs";
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const { MAIN = "http://127.0.0.1:5180", OPEN = "http://127.0.0.1:5181", GATED = "http://127.0.0.1:5182" } = process.env;
const b = await launch(); const rows = []; const log = (o) => { rows.push(o); console.log(JSON.stringify(o)); };
const book = (p) => p.locator(".native-lesson-viewer"); const now = (p) => book(p).getAttribute("data-native-page");
const next = (p) => p.getByTestId("button-next");
async function press(p, id) { const from = await now(p); await p.waitForTimeout(1500); const el = p.getByTestId(id); if (await el.isDisabled()) return `${from}: arrow locked`; await el.click(); for (let i = 0; i < 40 && (await now(p)) === from; i++) await p.waitForTimeout(100); return `${from} -> ${await now(p)}`; }
const credited = (p) => p.evaluate(() => Object.fromEntries(Object.entries(localStorage).filter(([k]) => k.startsWith("cartilla.lesson-progress.v1"))));
const words = (p) => p.evaluate(() => document.querySelectorAll('.native-lesson-viewer .native-syllable__word[aria-pressed="true"]').length);
const pageAudio = (p) => p.on("request", (r) => /\.(mp3|m4a|wav|ogg)(\?|$)/.test(r.url()) && sounds.push(new URL(r.url()).pathname)); let sounds = [];
async function circle(p, n) { for (let i = 0; i < n; i++) { const w = p.locator('.native-syllable__word[aria-pressed="false"]').first(); await w.focus(); await p.keyboard.press("Enter"); await p.waitForTimeout(2600); } }
async function video(ctx, page, name) { const v = page.video(); await ctx.close(); if (v) { fs.copyFileSync(await v.path(), `${out}/${name}.webm`); } }
const tmp = "/tmp/w/video"; fs.mkdirSync(tmp, { recursive: true });

for (const size of [390, 1366]) for (const [name, base] of [["today", MAIN], ["pr1325", OPEN]]) {
  const page = await newPage(b, size, { video: tmp }); pageAudio(page); sounds = [];
  const row = { size, code: name, visitor: "not signed in" };
  await page.goto(`${base}/cartilla/leccion/21`, { waitUntil: "domcontentloaded" }); await book(page).waitFor({ timeout: 60000 }); await page.waitForTimeout(2500);
  row.opens = await now(page);
  row.toPage76 = row.opens === "76" ? "opened there" : await press(page, "button-next"); await page.waitForTimeout(1200);
  if ((await now(page)) === "76") {
    await circle(page, 2); row.wordsCircled = await words(page);
    row.wrongOrder = await press(page, "button-next"); row.back = await press(page, "button-prev"); if (row.back.includes("77 -> 76") || (await now(page)) === "76") row.wordsAfterBack = await words(page);
    await page.waitForTimeout(1500); await page.screenshot({ path: `${out}/${name}-p76-${size}.png` });
    await page.reload({ waitUntil: "domcontentloaded" }); await book(page).waitFor({ timeout: 60000 }); await page.waitForTimeout(3000); row.afterRefresh = `page ${await now(page)}, ${await words(page)} words still circled`;
  }
  row.creditBefore = await credited(page);
  await page.getByRole("tab", { name: /Práctica/ }).or(page.getByRole("button", { name: /Práctica y/ })).first().click(); await page.waitForTimeout(1200);
  for (let i = 0; i < 2; i++) { const f = page.getByRole("button", { name: "Terminar lección" }); if (await f.count()) { await f.first().click(); await page.waitForTimeout(1500); } }
  row.creditAfterTerminar = await credited(page); row.urlAfter = new URL(page.url()).pathname; await page.waitForTimeout(1200); await page.screenshot({ path: `${out}/${name}-after-terminar-${size}.png` });
  row.instructionRecordingsRequested = sounds.filter((s) => /instruc/i.test(s)); log(row); await video(page.context(), page, `${name}-visitor-${size}`);
}

// Lesson 24 with no pages done, straight to Práctica.
for (const [name, base] of [["today", MAIN], ["pr1325", OPEN]]) {
  const page = await newPage(b, 390); await page.goto(`${base}/cartilla/leccion/24?modo=review`, { waitUntil: "domcontentloaded" }); await page.waitForTimeout(3000);
  for (let i = 0; i < 2; i++) { const f = page.getByRole("button", { name: "Terminar lección" }); if (await f.count()) { await f.first().click(); await page.waitForTimeout(1500); } }
  log({ size: 390, code: name, case: "Lesson 24, zero pages, Práctica -> Terminar lección", credit: await credited(page), url: new URL(page.url()).pathname }); await page.context().close();
}

// Signed-in student (made-up child, made-up class; no real service is contacted).
const student = { studentId: "6d2b8f14-0c3e-4a55-9f77-1e8a3b6c2d90", studentName: "Ana Ruiz", studentCode: "ANARU", classId: "3f1c9d6e-3a7a-4c4b-9a1e-7b2d5c8f4a10", className: "Clase de prueba" };
for (const [name, base] of [["signed-in, sign-in active (VITE_CRM_REVIEW=false)", GATED], ["signed-in, shipped default (VITE_CRM_REVIEW=true)", OPEN], ["not signed in, sign-in active (VITE_CRM_REVIEW=false)", GATED]]) for (const size of [390, 1366]) {
  const signed = name.startsWith("signed");
  const page = await newPage(b, size, { video: tmp, storage: signed ? { "cartilla.student-session.v1": student } : {} });
  await page.route("**/auth/v1/**", (r) => r.fulfill({ json: {} })); await page.route("**/rest/v1/rpc/*", (r) => r.fulfill({ json: r.request().url().includes("get_student_progress") ? { student: { display_name: "Ana Ruiz", student_code: "ANARU" }, events: [], lessonProgress: [] } : r.request().url().includes("assignments") ? [] : null }));
  await page.goto(`${base}/cartilla/leccion/1`, { waitUntil: "domcontentloaded" }); await book(page).waitFor({ timeout: 60000 }); await page.waitForTimeout(3000);
  const row = { size, code: "pr1325", case: name, page1Arrow: await press(page, "button-next") }; await page.waitForTimeout(800); await page.screenshot({ path: `${out}/${name.replace(/[^a-z]+/gi, "-").toLowerCase()}${size}.png` });
  await page.goto(`${base}/cartilla/leccion/21`, { waitUntil: "domcontentloaded" }); await page.waitForTimeout(5000);
  row.lesson21 = new URL(page.url()).pathname.endsWith("/21") ? `opens on page ${await now(page).catch(() => "?")}` : `sent back to ${new URL(page.url()).pathname}`; log(row); await video(page.context(), page, `${name.replace(/[^a-z]+/gi, "-").toLowerCase()}${size}`);
}
await b.close(); fs.writeFileSync(`${out}/replay.json`, JSON.stringify(rows, null, 1));
