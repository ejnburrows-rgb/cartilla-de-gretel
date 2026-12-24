// Browser verification for the 4 CodeRabbit follow-up fixes on fix/open-browsing.
// Usage:
//   BASE=http://127.0.0.1:5172 node docs/proofs/fix-open-browsing-20261223/coderabbit-fixes/verify-coderabbit.mjs
import fs from "node:fs";
import path from "node:path";
import { launch, newPage } from "../../../review-2026-12-23/scripts/lib.mjs";

const base = process.env.BASE || "http://127.0.0.1:5172";
const out = path.resolve("docs/proofs/fix-open-browsing-20261223/coderabbit-fixes");
fs.mkdirSync(out, { recursive: true });

const STUDENT = {
  studentId: "6d2b8f14-0c3e-4a55-9f77-1e8a3b6c2d90",
  studentName: "Ana Ruiz",
  studentCode: "ANARU",
  classId: "3f1c9d6e-3a7a-4c4b-9a1e-7b2d5c8f4a10",
  className: "Clase de prueba",
};

async function mockStudentBackend(page, { lessonProgress = [], events = [] } = {}) {
  await page.route("**/auth/v1/**", (r) => r.fulfill({ json: {} }));
  await page.route("**/rest/v1/rpc/*", (r) => {
    const url = r.request().url();
    if (url.includes("get_student_progress")) {
      return r.fulfill({
        json: {
          student: { display_name: "Ana Ruiz", student_code: "ANARU" },
          class: { name: "Clase de prueba" },
          events,
          lessonProgress,
        },
      });
    }
    if (url.includes("assignments")) return r.fulfill({ json: [] });
    return r.fulfill({ json: null });
  });
}

const rows = [];
const browser = await launch();
try {
  for (const size of [390, 1366]) {
    // 1) Shared-browser student sign-out handoff from Mi progreso -> /cartilla/unirse -> Salir
    const page = await newPage(browser, size, {
      storage: { "cartilla.student-session.v1": STUDENT },
    });
    await mockStudentBackend(page);
    await page.goto(`${base}/cartilla/mi-progreso`, { waitUntil: "domcontentloaded" });
    await page.getByRole("link", { name: "Cambiar alumno / Salir" }).waitFor({ timeout: 30000 });
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(out, `mi-progreso-handoff-${size}.png`) });

    await page.getByRole("link", { name: "Cambiar alumno / Salir" }).click();
    await page.getByRole("button", { name: /Salir/i }).waitFor({ timeout: 30000 });
    await page.waitForTimeout(600);
    const unirseUrl = new URL(page.url()).pathname;
    await page.screenshot({ path: path.join(out, `unirse-signout-${size}.png`) });

    await page.getByRole("button", { name: /Salir/i }).click();
    await page.waitForURL("**/cartilla/lecciones", { timeout: 20000 });
    const signOutPath = new URL(page.url()).pathname;
    await page.waitForTimeout(800);
    const sessionAfterSignOut = await page.evaluate(() => localStorage.getItem("cartilla.student-session.v1"));
    await page.screenshot({ path: path.join(out, `after-signout-lecciones-${size}.png`) });

    // Confirm signed-in student also sees Cambiar alumno / Salir inside a lesson
    await page.evaluate((s) => localStorage.setItem("cartilla.student-session.v1", JSON.stringify(s)), STUDENT);
    await page.goto(`${base}/cartilla/leccion/1`, { waitUntil: "domcontentloaded" });
    await page.locator(".native-lesson-viewer").waitFor({ timeout: 30000 });
    await page.waitForTimeout(1000);
    const lessonHandoffVisible = await page.getByRole("link", { name: "Cambiar alumno / Salir" }).isVisible();
    await page.screenshot({ path: path.join(out, `lesson-handoff-${size}.png`) });

    rows.push({
      size,
      case: "shared-browser sign-out handoff",
      unirseUrl,
      redirectedAfterSignOut: signOutPath,
      sessionClearedAfterSignOut: sessionAfterSignOut === null,
      lessonHandoffVisible,
    });
    await page.context().close();

    // 2) Already-completed lesson revisit bypass (no local page flags, lesson 1 marked completed)
    const revisit = await newPage(browser, size, {
      storage: {
        "cartilla.student-session.v1": STUDENT,
        [`cartilla.lesson-progress.v1:student:${STUDENT.classId}:${STUDENT.studentId}`]: [1],
      },
    });
    await mockStudentBackend(revisit, {
      events: [{ event_kind: "lesson_completed", lesson_id: "1" }],
      lessonProgress: [{ lesson_id: "1", status: "completed", last_page: 2 }],
    });
    await revisit.goto(`${base}/cartilla/leccion/1?modo=review`, { waitUntil: "domcontentloaded" });
    await revisit.getByRole("button", { name: "Terminar lección" }).waitFor({ timeout: 30000 });
    await revisit.waitForTimeout(600);
    await revisit.getByRole("button", { name: "Terminar lección" }).click();
    await revisit.waitForTimeout(600);
    if (await revisit.getByRole("button", { name: "Terminar lección" }).count()) {
      await revisit.getByRole("button", { name: "Terminar lección" }).first().click();
      await revisit.waitForTimeout(1200);
    }
    const afterRevisitPath = new URL(revisit.url()).pathname;
    await revisit.screenshot({ path: path.join(out, `completed-revisit-advance-${size}.png`) });
    rows.push({
      size,
      case: "completed lesson revisit bypass",
      afterRevisitPath,
    });
    await revisit.context().close();
  }
} finally {
  await browser.close();
}

console.log(JSON.stringify(rows, null, 2));
fs.writeFileSync(path.join(out, "results.json"), JSON.stringify(rows, null, 2));
