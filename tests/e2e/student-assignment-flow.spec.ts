import { test, expect } from "@playwright/test";
import { drawLine } from "./support/draw-line";
import { installFakeSupabase } from "./support/fake-supabase";

// Student flow, end to end, driven through the real student screens:
//   join with the class code -> tap your name -> open the assigned lesson
//   -> finish it -> the progress is saved -> it survives a page reload
//
// Unlike the teacher lane, the student lane has no demo/seed branch:
// src/lib/student.functions.ts always talks to Supabase. So the screens,
// routing, session handling and RPC payloads here are all the real production
// code — only the database behind them is a fixture
// (tests/e2e/support/fake-supabase.ts explains why).

const CLASS = {
  joinCode: "E2E123",
  classId: "3f1c9d6e-3a7a-4c4b-9a1e-7b2d5c8f4a10",
  className: "Primaria 1° B",
  students: [
    { id: "6d2b8f14-0c3e-4a55-9f77-1e8a3b6c2d90", name: "Ana Ruiz", code: "ANARU" },
    { id: "9a4e7c22-5b18-4d63-8e0a-2f7c1d9b3e45", name: "Beto Lima", code: "BETOL" },
  ],
  assignments: [
    { id: "b81f0a53-6c9d-4e27-9a3f-8d5b2c7e1f64", lessonId: "1", title: "Repaso de las vocales" },
  ],
};

const LESSON_PROGRESS_KEY = "cartilla.lesson-progress.v1";

test("student joins a class, opens the assigned lesson, finishes it, and the progress survives a reload", async ({
  page,
}) => {
  test.setTimeout(180_000);
  const backend = await installFakeSupabase(page, CLASS);

  // Start with no local progress so lesson 1 is the open one.
  await page.addInitScript((key) => {
    if (!sessionStorage.getItem("__e2e_progress_seeded")) {
      sessionStorage.setItem("__e2e_progress_seeded", "1");
      localStorage.setItem(key, JSON.stringify([]));
    }
  }, LESSON_PROGRESS_KEY);

  // ---- 1. Join the class with the code the teacher handed out. ----
  await page.goto("/cartilla/unirse");
  await expect(page.getByRole("heading", { name: "Soy estudiante" })).toBeVisible({
    timeout: 20_000,
  });

  await page.locator("#join-code").fill(CLASS.joinCode);
  // ---- 2. The class code alone is not enough: the child's personal code
  //         protects their progress.
  await expect(page.getByRole("button", { name: "Entrar" })).toBeDisabled();
  await page.locator("#student-code").fill(CLASS.students[0].code);
  await page.getByRole("button", { name: "Entrar" }).click();

  // Entering the class lands the child on their lesson index.
  await expect(page).toHaveURL(/\/cartilla\/lecciones/, { timeout: 20_000 });

  // ---- 3. Open the lesson the teacher assigned and confirm the child is
  //         actually told it was assigned to them.
  await page.goto("/cartilla/leccion/1");
  await expect(page.getByText(/Tarea asignada/i).first()).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText(/Repaso de las vocales/i).first()).toBeVisible();

  await page.screenshot({ path: "tests/e2e/__screenshots__/student-assignment-banner.png" });

  // ---- 4. Finish the lesson by doing its three printed pages. Opening it
  //         earns nothing; wrong marks are erased and never complete a page.
  const viewer = page.locator(".native-lesson-viewer");
  const next = page.getByRole("button", { name: /Página siguiente|Siguiente/i }).first();
  expect(
    backend.callsTo("log_student_progress").filter((c) => c.p_event_kind === "lesson_completed"),
  ).toHaveLength(0);
  for (const printed of [1, 2]) {
    await expect(viewer).toHaveAttribute("data-native-page", String(printed));
    await expect(viewer).toHaveAttribute("data-page-complete", "false");
    // A signed-in student cannot leave an unfinished page.
    await expect(next).toHaveAttribute("aria-disabled", "true");
    const pictures = page.locator(printed === 1 ? ".fp-ix-grid button" : ".fp-ix-pick button");
    for (let i = 0; i < (await pictures.count()); i++) {
      if ((await viewer.getAttribute("data-page-complete")) === "true") break;
      const picture = pictures.nth(i);
      if ((await picture.isEnabled()) && (await picture.getAttribute("aria-pressed")) !== "true") {
        await picture.click();
        await page.waitForTimeout(900);
      }
    }
    await expect(viewer).toHaveAttribute("data-page-complete", "true", { timeout: 10_000 });
    await next.click();
  }
  await expect(viewer).toHaveAttribute("data-native-page", "3", { timeout: 10_000 });
  await page.waitForTimeout(1_500);
  // Each vowel goes to the picture that starts with it, wherever it is printed.
  const answers = { o: "ocho", a: "araña", i: "iglesia", e: "escoba", u: "uno" };
  for (const [vowel, picture] of Object.entries(answers)) {
    const target = viewer.getByRole("button", { name: picture, exact: true });
    await drawLine(page, viewer.getByRole("button", { name: `Vocal ${vowel}`, exact: true }), target);
    await expect(target).toHaveAttribute("aria-pressed", "true");
  }
  await expect(viewer).toHaveAttribute("data-page-complete", "true", { timeout: 10_000 });
  // The book hands over to the final review, which is where the lesson ends.
  await page.getByRole("button", { name: "Terminar lección" }).click();
  await page
    .getByRole("region", { name: "Repaso final de la lección" })
    .getByRole("button", { name: "Terminar lección" })
    .click();

  // ---- 5. The save really went to the backend, with the right shape. ----
  await expect
    .poll(
      () =>
        backend
          .callsTo("log_student_progress")
          .filter((c) => c.p_event_kind === "lesson_completed").length,
      { timeout: 10_000 },
    )
    .toBeGreaterThan(0);

  const completions = backend
    .callsTo("log_student_progress")
    .filter((c) => c.p_event_kind === "lesson_completed");
  expect(completions).toHaveLength(1);
  expect(completions[0]).toMatchObject({
    p_student_id: CLASS.students[0].id,
    p_student_code: CLASS.students[0].code,
    p_lesson_id: "1",
    p_event_kind: "lesson_completed",
  });

  // ---- 6. A real started lesson stays distinct from both completed and
  //         pending. Spend enough time in lesson 2 to create the backend's
  //         authoritative "started" row, then return through the real index.
  await page.goto("/cartilla/leccion/2");
  await expect(viewer).toBeVisible({ timeout: 20_000 });
  await page.waitForTimeout(5_200);
  await page.getByRole("link", { name: "Mis lecciones", exact: true }).click();
  await expect
    .poll(
      () =>
        backend
          .callsTo("log_student_progress")
          .some((c) => c.p_lesson_id === "2" && c.p_event_kind === "time"),
      { timeout: 10_000 },
    )
    .toBe(true);

  await page.reload();
  await expect(page.getByRole("link", { name: "Continuar lección 2", exact: true })).toBeVisible({
    timeout: 20_000,
  });

  await page.goto("/cartilla/mi-progreso");
  const lessonTwo = page.locator("a").filter({ hasText: /vocal O/i }).first();
  await expect(lessonTwo).toContainText(/en progreso/i, { timeout: 20_000 });

  // ---- 7. Survives a reload — and specifically from the backend, not from
  //         the browser. Wiping the local progress key first means the only
  //         way lesson 1 can still read as done is the rehydrate that
  //         /cartilla/lecciones does from get_student_progress. The real
  //         lesson-2 "started" state must survive too.
  await page.evaluate((key) => localStorage.removeItem(key), LESSON_PROGRESS_KEY);
  await page.goto("/cartilla/lecciones");
  await page.reload();

  await expect(
    page.getByRole("link", { name: /^Lección 1:/ }).getByLabel("Completada"),
  ).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole("link", { name: "Continuar lección 2", exact: true })).toBeVisible({
    timeout: 20_000,
  });
  expect(backend.callsTo("get_student_progress").length).toBeGreaterThan(0);

  await page.screenshot({
    path: "tests/e2e/__screenshots__/student-progress-after-reload.png",
    fullPage: true,
  });
});
