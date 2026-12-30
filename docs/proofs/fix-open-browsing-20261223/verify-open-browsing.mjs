// Verification script for fix/open-browsing (PR #1325 rebase + VITE_CRM_REVIEW leak fix).
// Usage:
//   MODE=before|after-default|after-gated BASE=http://127.0.0.1:5172 node docs/proofs/fix-open-browsing-20261223/verify-open-browsing.mjs
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { launch, newPage } from "../../review-2026-12-23/scripts/lib.mjs";

const mode = process.env.MODE;
const base = process.env.BASE || "http://127.0.0.1:5172";
const out = path.resolve(process.env.PROOF_DIR || "work/open-browsing-replay");
fs.mkdirSync(out, { recursive: true });
const videoTmp = fs.mkdtempSync(path.join(out, "video-"));

if (!["before", "after-default", "after-gated"].includes(mode || "")) {
  throw new Error("MODE must be before, after-default, or after-gated");
}

const STUDENT = {
  studentId: "6d2b8f14-0c3e-4a55-9f77-1e8a3b6c2d90",
  studentName: "Ana Ruiz",
  studentCode: "ANARU",
  classId: "3f1c9d6e-3a7a-4c4b-9a1e-7b2d5c8f4a10",
  className: "Clase de prueba",
};

const book = (p) => p.locator(".native-lesson-viewer");
const now = (p) => book(p).getAttribute("data-native-page");
const credited = (p) =>
  p.evaluate(() =>
    Object.fromEntries(
      Object.entries(localStorage).filter(([k]) =>
        k.startsWith("cartilla.lesson-progress.v1"),
      ),
    ),
  );
const bookmarks = (p) =>
  p.evaluate(() =>
    Object.fromEntries(
      Object.entries(localStorage).filter(([key]) => key.startsWith("cartilla.learner-resume.v1")),
    ),
  );
const circledCount = (p) =>
  p.evaluate(
    () =>
      document.querySelectorAll(
        '.native-lesson-viewer .native-syllable__word[aria-pressed="true"]',
      ).length,
  );

async function mockStudentBackend(page) {
  await page.route("**/auth/v1/**", (r) => r.fulfill({ json: {} }));
  await page.route("**/rest/v1/rpc/*", (r) => {
    const url = r.request().url();
    if (url.includes("get_student_progress")) {
      return r.fulfill({
        json: {
          student: { display_name: "Ana Ruiz", student_code: "ANARU" },
          events: [],
          lessonProgress: [],
        },
      });
    }
    if (url.includes("assignments")) return r.fulfill({ json: [] });
    return r.fulfill({ json: null });
  });
}

async function pressArrow(p, id) {
  const from = await now(p);
  await p.waitForTimeout(1000);
  const el = p.getByTestId(id);
  const ariaDisabled = await el.getAttribute("aria-disabled");
  const isDisabled = await el.isDisabled();
  const dataLocked = await el.getAttribute("data-locked");
  if (isDisabled || ariaDisabled === "true" || dataLocked === "true") {
    // Also click once to confirm it stays locked on the same page
    await el.click({ force: true }).catch(() => {});
    await p.waitForTimeout(400);
    const after = await now(p);
    return after === from ? `${from}: arrow locked` : `${from} -> ${after} (unexpected)`;
  }
  await el.click();
  for (let i = 0; i < 40 && (await now(p)) === from; i++) {
    await p.waitForTimeout(100);
  }
  return `${from} -> ${await now(p)}`;
}

async function circleWords(p, count) {
  for (let i = 0; i < count; i++) {
    const w = p.locator('.native-syllable__word[aria-pressed="false"]').first();
    if ((await w.count()) === 0) break;
    await w.focus();
    await p.keyboard.press("Enter");
    await p.waitForTimeout(2200);
  }
}

async function saveVideo(page, name) {
  const ctx = page.context();
  const v = page.video();
  await ctx.close();
  if (v) {
    const src = await v.path();
    fs.copyFileSync(src, path.join(out, `${name}.webm`));
  }
}

const rows = [];
const log = (o) => {
  rows.push(o);
  console.log(JSON.stringify(o));
};

const browser = await launch();
try {
  // 1) Signed-in student gating check (all 3 modes: before, after-default, after-gated)
  const prefix =
    mode === "before"
      ? "before-signed-in-default"
      : mode === "after-default"
        ? "after-signed-in-default"
        : "after-signed-in-gated";

  for (const size of [390, 1366]) {
    const page = await newPage(browser, size, {
      video: videoTmp,
      storage: { "cartilla.student-session.v1": STUDENT },
    });
    await mockStudentBackend(page);
    await page.goto(`${base}/cartilla/leccion/1`, { waitUntil: "domcontentloaded" });
    await book(page).waitFor({ timeout: 60000 });
    await page.waitForTimeout(2000);

    const demoButtonVisible = await page
      .getByRole("button", { name: /Abrir Panel de Control de Demostración/i })
      .isVisible()
      .catch(() => false);
    const lessonJumperVisible = await page
      .getByRole("combobox", { name: /Cambiar de lección/i })
      .isVisible()
      .catch(() => false);
    const page1Arrow = await pressArrow(page, "button-next");
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(out, `${prefix}-l1-${size}.png`) });

    const resumeBefore = await bookmarks(page);
    await page.goto(`${base}/cartilla/leccion/21`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(3500);
    const lesson21Path = new URL(page.url()).pathname;
    const lesson21Page = lesson21Path.endsWith("/21")
      ? await now(page).catch(() => "?")
      : null;
    const sessionPreserved = await page.evaluate(() => {
      const raw = localStorage.getItem("cartilla.student-session.v1");
      return raw ? JSON.parse(raw).studentId === "6d2b8f14-0c3e-4a55-9f77-1e8a3b6c2d90" : false;
    });
    await page.screenshot({ path: path.join(out, `${prefix}-l21-${size}.png`) });

    log({
      mode,
      size,
      case: "signed-in student",
      page1Arrow,
      demoButtonVisible,
      lessonJumperVisible,
      lesson21: lesson21Page ? `opens on page ${lesson21Page}` : `redirected to ${lesson21Path}`,
      sessionPreserved,
      bookmarkPreserved: JSON.stringify(resumeBefore) === JSON.stringify(await bookmarks(page)),
    });
    await saveVideo(page, `${prefix}-${size}`);
  }

  // 2) After-default: unsigned demo visitor (L21 p.76 unfinished, forward/back/refresh, no credit L21/L24, Rotafolio)
  if (mode === "after-default") {
    for (const size of [390, 1366]) {
      const sounds = [];
      const page = await newPage(browser, size, { video: videoTmp });
      page.on("request", (r) => {
        if (/\.(mp3|m4a|wav|ogg)(\?|$)/.test(r.url())) {
          sounds.push(new URL(r.url()).pathname);
        }
      });

      await page.goto(`${base}/cartilla/leccion/21`, { waitUntil: "domcontentloaded" });
      await book(page).waitFor({ timeout: 60000 });
      await page.waitForTimeout(2000);
      const opens = await now(page);
      const toPage76 = opens === "76" ? "opened there" : await pressArrow(page, "button-next");
      await page.waitForTimeout(1000);

      let wordsCircled = 0;
      let toPage77 = "";
      let backTo76 = "";
      let wordsAfterBack = 0;
      let afterRefresh = "";
      if ((await now(page)) === "76") {
        await circleWords(page, 2);
        wordsCircled = await circledCount(page);
        toPage77 = await pressArrow(page, "button-next");
        await page.waitForTimeout(600);
        backTo76 = await pressArrow(page, "button-prev");
        await page.waitForTimeout(600);
        wordsAfterBack = await circledCount(page);
        await page.screenshot({ path: path.join(out, `after-demo-visitor-l21-p76-${size}.png`) });
        await page.reload({ waitUntil: "domcontentloaded" });
        await book(page).waitFor({ timeout: 60000 });
        await page.waitForTimeout(2500);
        afterRefresh = `page ${await now(page)}, ${await circledCount(page)} words circled`;
      }

      const creditBefore = await credited(page);
      await page
        .getByRole("tab", { name: /Práctica/ })
        .or(page.getByRole("button", { name: /Práctica y/ }))
        .first()
        .click();
      await page.waitForTimeout(1000);
      for (let i = 0; i < 2; i++) {
        const f = page.getByRole("button", { name: "Terminar lección" });
        if (await f.count()) {
          await f.first().click();
          await page.waitForTimeout(1200);
        }
      }
      const creditAfterTerminar = await credited(page);
      const urlAfter = new URL(page.url()).pathname;
      await page.screenshot({ path: path.join(out, `after-demo-visitor-l21-after-terminar-${size}.png`) });

      log({
        mode,
        size,
        case: "demo visitor L21",
        opens,
        toPage76,
        wordsCircled,
        toPage77,
        backTo76,
        wordsAfterBack,
        afterRefresh,
        creditBefore,
        creditAfterTerminar,
        urlAfter,
        instructionRecordingsRequested: sounds.filter((s) => /instruc/i.test(s)),
      });
      await saveVideo(page, `after-demo-visitor-l21-${size}`);
    }

    // Lesson 24 zero pages -> Terminar lección
    for (const size of [390, 1366]) {
      const page = await newPage(browser, size);
      await page.goto(`${base}/cartilla/leccion/24?modo=review`, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(2500);
      for (let i = 0; i < 2; i++) {
        const f = page.getByRole("button", { name: "Terminar lección" });
        if (await f.count()) {
          await f.first().click();
          await page.waitForTimeout(1200);
        }
      }
      await page.screenshot({ path: path.join(out, `after-demo-visitor-l24-${size}.png`) });
      log({
        mode,
        size,
        case: "demo visitor L24 zero pages",
        credit: await credited(page),
        url: new URL(page.url()).pathname,
      });
      await page.context().close();
    }

    // Rotafolio open browsing for unsigned demo visitor
    for (const size of [390, 1366]) {
      const page = await newPage(browser, size);
      await page.goto(`${base}/cartilla/teacher/flipchart?lesson=21`, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(2500);
      const flipchartUrl = new URL(page.url()).pathname + new URL(page.url()).search;
      await page.screenshot({ path: path.join(out, `after-demo-visitor-rotafolio-${size}.png`) });
      await page.goto(`${base}/cartilla/presentar/21`, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(2000);
      const presentarUrl = new URL(page.url()).pathname;
      await page.screenshot({ path: path.join(out, `after-demo-visitor-presentar-${size}.png`) });
      log({ mode, size, case: "demo visitor Rotafolio", flipchartUrl, presentarUrl });
      await page.context().close();
    }

    // Explicit demo student session (real student untouched in localStorage)
    for (const size of [390, 1366]) {
      const page = await newPage(browser, size, {
        storage: { "cartilla.student-session.v1": STUDENT },
      });
      await mockStudentBackend(page);
      // Enter teacher classroom first so seed state is initialized in open mode
      await page.goto(`${base}/cartilla/teacher`, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(2000);
      const demoIds = await page.evaluate(() => {
        const raw = localStorage.getItem("cartilla.seed.state.v1");
        if (!raw) return null;
        const st = JSON.parse(raw);
        const cls = st.classes?.[0];
        const student = st.students?.find((s) => s.class_id === cls?.id);
        if (!cls || !student) return null;
        sessionStorage.setItem(
          "cartilla.demo-student-session.v1",
          JSON.stringify({ classId: cls.id, studentId: student.id }),
        );
        return { classId: cls.id, studentId: student.id, studentName: student.display_name };
      });
      await page.goto(`${base}/cartilla/leccion/21`, { waitUntil: "domcontentloaded" });
      await book(page).waitFor({ timeout: 60000 });
      await page.waitForTimeout(2000);
      const toPage76 = await pressArrow(page, "button-next");
      const bannerText = await page
        .getByRole("complementary", { name: /Alumno de demostración/i })
        .textContent()
        .catch(() => null);
      const realSessionStillIntact = await page.evaluate(() => {
        const raw = localStorage.getItem("cartilla.student-session.v1");
        return raw ? JSON.parse(raw).studentId === "6d2b8f14-0c3e-4a55-9f77-1e8a3b6c2d90" : false;
      });
      await page.screenshot({ path: path.join(out, `after-demo-student-l21-${size}.png`) });
      await page.goto(`${base}/cartilla/presentar/21`, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(1500);
      const presentarPath = new URL(page.url()).pathname;
      log({
        mode,
        size,
        case: "explicit demo student",
        demoIds,
        toPage76,
        bannerText: bannerText?.trim() ?? null,
        realSessionStillIntact,
        presentarPath,
      });
      await page.context().close();
    }
  }

  // 3) After-gated: unsigned visitor stays open (demo rule)
  if (mode === "after-gated") {
    for (const size of [390, 1366]) {
      const page = await newPage(browser, size);
      await page.goto(`${base}/cartilla/leccion/1`, { waitUntil: "domcontentloaded" });
      await book(page).waitFor({ timeout: 60000 });
      await page.waitForTimeout(2000);
      const page1Arrow = await pressArrow(page, "button-next");
      await page.goto(`${base}/cartilla/leccion/21`, { waitUntil: "domcontentloaded" });
      await book(page).waitFor({ timeout: 60000 });
      await page.waitForTimeout(2000);
      const lesson21 = `opens on page ${await now(page)}`;
      await page.screenshot({ path: path.join(out, `after-unsigned-gated-l21-${size}.png`) });
      log({ mode, size, case: "unsigned visitor (VITE_CRM_REVIEW=false)", page1Arrow, lesson21 });
      await page.context().close();
    }
  }
} finally {
  await browser.close();
}

fs.writeFileSync(path.join(out, `replay-${mode}.json`), JSON.stringify(rows, null, 2));
assert.equal(rows.length, { before: 2, "after-default": 10, "after-gated": 4 }[mode]);
for (const row of rows) {
  if (mode === "before") {
    assert.equal(row.page1Arrow, "1 -> 2");
    assert.equal(row.lesson21, "opens on page 75");
    continue;
  }
  switch (row.case) {
    case "signed-in student":
      assert.equal(row.page1Arrow, "1: arrow locked");
      assert.equal(row.lesson21, "redirected to /cartilla/lecciones");
      assert.equal(row.demoButtonVisible, false);
      assert.equal(row.lessonJumperVisible, false);
      assert.equal(row.sessionPreserved, true);
      assert.equal(row.bookmarkPreserved, true);
      break;
    case "demo visitor L21":
      assert.equal(row.toPage76, "75 -> 76");
      assert.equal(row.toPage77, "76 -> 77");
      assert.equal(row.backTo76, "77 -> 76");
      assert.equal(row.wordsAfterBack, 1);
      assert.equal(row.afterRefresh, "page 76, 1 words circled");
      assert.deepEqual(row.creditBefore, {});
      assert.deepEqual(row.creditAfterTerminar, {});
      assert.equal(row.urlAfter, "/cartilla/leccion/22");
      assert.deepEqual(row.instructionRecordingsRequested, []);
      break;
    case "demo visitor L24 zero pages":
      assert.deepEqual(row.credit, {});
      assert.equal(row.url, "/cartilla/lecciones");
      break;
    case "demo visitor Rotafolio":
      assert.equal(row.flipchartUrl, "/cartilla/teacher/flipchart?lesson=21");
      assert.equal(row.presentarUrl, "/cartilla/presentar/21");
      break;
    case "explicit demo student":
      assert.equal(row.toPage76, "75 -> 76");
      assert.match(row.bannerText, /Alumno de demostración/);
      assert.equal(row.realSessionStillIntact, true);
      break;
    case "unsigned visitor (VITE_CRM_REVIEW=false)":
      assert.equal(row.page1Arrow, "1 -> 2");
      assert.equal(row.lesson21, "opens on page 75");
      break;
    default:
      assert.fail(`Unexpected browser scenario: ${row.case}`);
  }
}
console.log(`Verified ${rows.length} browser scenarios for ${mode}.`);
