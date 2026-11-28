#!/usr/bin/env node
import { chromium, expect } from "@playwright/test";

import { observeTeachingPhases } from "./tutor-board-observer.mjs";

const [base] = process.argv.slice(2);
if (!base) throw new Error("Usage: node scripts/verify-tutor-exchange.mjs <preview-url>");

const desktop = { width: 1366, height: 768 };
const phone = { width: 390, height: 844 };
const checks = [
  { lesson: 3, target: "a", next: "abanico", viewport: desktop, wrong: "o" },
  { lesson: 4, target: "e", next: "elefante", viewport: desktop, checkUnbrokenTarget: true },
  { lesson: 4, target: "e", next: "elefante", viewport: phone, checkDrawer: true, checkUnbrokenTarget: true },
  { lesson: 7, target: "ma", next: "me", viewport: phone, reducedMotion: true },
  { lesson: 14, target: "ña", next: "ñe", viewport: desktop, reducedMotion: true },
  { lesson: 18, target: "rra", next: "rre", viewport: desktop, reducedMotion: true },
  { lesson: 2, target: "o", next: "ola", viewport: desktop, interrupt: true },
];

const browser = await chromium.launch({
  executablePath: process.env.TUTOR_CHROME_PATH || undefined,
  proxy: process.env.TUTOR_PROXY_SERVER ? { server: process.env.TUTOR_PROXY_SERVER } : undefined,
});

async function expectCenteredCamera(camera) {
  await expect(camera).toHaveAttribute("data-classroom-camera", "call");
  await expect.poll(() => camera.evaluate((node) => {
    const frame = node.parentElement.getBoundingClientRect();
    const plate = node.getBoundingClientRect();
    // The approved face anchor is at 31.875% of the wide painted plate.
    return Math.abs((plate.left + plate.width * 0.31875 - frame.left) / frame.width - 0.5);
  })).toBeLessThan(0.04);
}

try {
  for (const check of checks) {
    const page = await browser.newPage({
      viewport: check.viewport,
      reducedMotion: check.reducedMotion ? "reduce" : "no-preference",
      ignoreHTTPSErrors: process.env.TUTOR_TEST_IGNORE_CERT_ERRORS === "1",
    });
    try {
      await page.addInitScript(observeTeachingPhases);
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.goto(new URL("/cartilla/lecciones", base).href);
      await page.getByRole("link", { name: "Aprender con Gretel", exact: true }).click();
      await page.getByRole("link", { name: new RegExp(`^Lección ${check.lesson}\\s`) }).click();
      const prompt = page.locator("[data-tutor-question-prompt]");
      const camera = page.locator(".tutor-classroom-camera");
      const expression = camera.locator("[data-classroom-expression]");
      await expect(prompt).toContainText(`«${check.target}»`, { timeout: 22000 });

      await expectCenteredCamera(camera);
      if (check.reducedMotion) {
        await expect(expression).toBeHidden();
      } else if (check.wrong) {
        await expect(expression).toHaveCSS("background-image", /expressions\.webp/);
        const spriteReady = await expression.evaluate(async (node) => {
          const image = new Image();
          image.src = getComputedStyle(node).backgroundImage.slice(5, -2);
          await image.decode();
          return image.naturalWidth === 990 && image.naturalHeight === 531;
        });
        expect(spriteReady).toBe(true);
        // A blink is shorter than the assertion's polling intervals.
        const blink = await expression.evaluate((node) => new Promise((resolve) => {
          const observer = new MutationObserver(() => {
            if (node.dataset.classroomExpression === "blink") {
              observer.disconnect();
              window.clearTimeout(deadline);
              resolve(true);
            }
          });
          const deadline = window.setTimeout(() => {
            observer.disconnect();
            resolve(false);
          }, 9000);
          observer.observe(node, { attributes: true, attributeFilter: ["data-classroom-expression"] });
        }));
        expect(blink).toBe(true);
      }
      await page.getByRole("button", { name: "Abrir transcripción", exact: true }).click();
      const input = page.getByRole("textbox", { name: "Escribir respuesta o pregunta", exact: true });
      const submit = page.getByRole("button", { name: "Enviar mensaje", exact: true });
      if (check.wrong) {
        await input.fill(check.wrong);
        await submit.click();
        await expect(page.getByText("Esa es la O.", { exact: true }).last()).toBeVisible();
        await input.fill(check.target);
        if (!(await submit.isEnabled())) {
          await input.press("Enter");
          await expect(input).toHaveValue(check.target);
        }
      } else {
        await input.fill(check.target);
      }
      const praiseRecording = check.checkDrawer
        ? page.waitForResponse((response) => response.url().endsWith("/l0-praise-01.mp3") && response.ok())
        : null;
      if (!check.reducedMotion) {
        await expression.evaluate((node) => {
          const observed = new MutationObserver(() => {
            if (node.dataset.classroomExpression !== "thinking") return;
            node.dataset.sawThinking = "true";
            observed.disconnect();
          });
          observed.observe(node, { attributes: true, attributeFilter: ["data-classroom-expression"] });
        });
      }
      await submit.click({ timeout: 18000 });
      if (!check.reducedMotion) {
        await expect(expression).toHaveAttribute("data-saw-thinking", "true");
        await expect(expression).toHaveAttribute("data-classroom-expression", "acknowledging");
      }
      if (praiseRecording) await praiseRecording;

      const phases = check.reducedMotion
        ? ["still"]
        : ["turning", "writing", "underlining", "taking-eraser", "erasing", "returning"];
      if (check.interrupt) {
        await page.locator('[data-board-phase="turning"]:visible').waitFor({ timeout: 24000 });
        await page.getByRole("button", { name: "Interrumpir a Gretel", exact: true }).click();
        await expect(page.locator("[data-board-target]:visible")).toHaveCount(0);
      } else {
        await page.waitForFunction((last) => window.tutorBoardPhases.some((p) => p.phase === last && p.end),
          phases.at(-1), { timeout: 45000 });
        const history = await page.evaluate(() => window.tutorBoardPhases);
        expect(history.map((p) => p.phase)).toEqual(phases);
        for (const { phase, target, shot } of history) {
          expect(target).toBe(check.target);
          expect(shot?.camera, phase).toBe("board");
          expect(shot.framed && shot.visible, phase + " face, tool and tray").toBe(true);
          if (check.checkDrawer) expect(shot.drawerBelow, phase).toBe(true);
          if (phase === "writing" || phase === "underlining") {
            expect(shot.changedFacePixels, phase + " face pixels modified after filming").toBe(0);
            console.log(JSON.stringify({ target, phase, facePixelsCompared: 159900,
              different: shot.changedFacePixels, rendering: shot.rendering }));
          }
          if (target === "e" && phase === "taking-eraser") expect(shot.cleanSlate).toBe(true);
        }
      }
      await expect(prompt).toContainText(`«${check.next}»`, { timeout: 22000 });
      await expectCenteredCamera(camera);
      if (check.checkUnbrokenTarget) {
        const targetWord = page.locator("[data-tutor-target-word]");
        await expect(targetWord).toHaveText(check.next);
        const layout = await targetWord.evaluate((el) => {
          const token = el.querySelector(".tutor-word-token");
          if (!token) return { ok: false, reason: "missing .tutor-word-token" };
          const spanTops = new Set(
            Array.from(token.querySelectorAll("span")).map((s) => Math.round(s.getBoundingClientRect().top)),
          );
          const tokenRect = token.getBoundingClientRect();
          const cardRect = el.closest("[data-tutor-word-card]").getBoundingClientRect();
          return {
            ok: spanTops.size === 1 && tokenRect.left >= cardRect.left && tokenRect.right <= cardRect.right,
            distinctTops: spanTops.size,
            tokenWidth: Math.round(tokenRect.width),
            cardWidth: Math.round(cardRect.width),
          };
        });
        expect(layout.ok, JSON.stringify(layout)).toBe(true);
      }
      if (check.reducedMotion) {
        const duration = await camera.evaluate((node) => Number.parseFloat(getComputedStyle(node).transitionDuration));
        expect(duration).toBeLessThan(0.001);
      }
      expect(errors).toEqual([]);
      console.log(JSON.stringify({ lesson: check.lesson, target: check.target, viewport: check.viewport, next: check.next }));
    } finally {
      await page.close();
    }
  }
} finally {
  await browser.close();
}
