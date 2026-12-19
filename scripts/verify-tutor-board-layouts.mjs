#!/usr/bin/env node
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium, expect } from "@playwright/test";
import sharp from "sharp";

import { observeTeachingPhases } from "./tutor-board-observer.mjs";

const [base, proofDir, ...options] = process.argv.slice(2);
const requireWriting = options.includes("--require-writing");
const selectedLayout = options.find((option) => option !== "--require-writing");
if (!base || !proofDir) throw new Error(
  "Usage: node scripts/verify-tutor-board-layouts.mjs <url> <proof-folder> [layout] [--require-writing]",
);
const sizes = { desktop: { width: 1366, height: 768 }, phone: { width: 390, height: 844 } };
const layouts = ["call", "split", "flipchart-pip", "practice"];
const lessons = [{ n: 4, target: "e", next: "elefante" }, { n: 7, target: "ma", next: "me" }];

// At composition time compare with the same decoded frame underneath the ink.
// This avoids comparing two successive poses of a naturally moving performer.
function observeBoard() {
  window.boardSamples = [];
  const put = CanvasRenderingContext2D.prototype.putImageData;
  CanvasRenderingContext2D.prototype.putImageData = function (image, x, y, ...rest) {
    if (!this.canvas.matches?.(".tutor-classroom-board-action")) {
      return put.call(this, image, x, y, ...rest);
    }
    const raw = this.getImageData(x, y, image.width, image.height).data;
    const result = put.call(this, image, x, y, ...rest);
    const drawn = this.getImageData(x, y, image.width, image.height).data;
    window.tutorInkField = { x, y, width: image.width, height: image.height };
    let changed = 0;
    let offSlate = 0;
    for (let i = 0; i < raw.length; i += 4) {
      if (raw[i] === drawn[i] && raw[i + 1] === drawn[i + 1] && raw[i + 2] === drawn[i + 2]) continue;
      changed++;
      if (raw[i + 1] - raw[i] < 8 || raw[i + 1] - raw[i + 2] < 6 || raw[i + 1] > 145) offSlate++;
    }
    window.boardSamples.push({
      phase: this.canvas.dataset.boardPhase,
      rendering: this.canvas.dataset.boardRendering,
      changed,
      offSlate,
    });
    return result;
  };
}

// A screencast timestamp can fall just after a DOM update while its pixels
// still show the previous presentation. Check the ink in the screen image.
async function heldScreenshot(frames, phase, rect, field) {
  const left = Math.round(rect.left + rect.width * field.x / 1280);
  const top = Math.round(rect.top + rect.height * field.y / 720);
  const width = Math.round(rect.left + rect.width * (field.x + field.width) / 1280) - left;
  const height = Math.round(rect.top + rect.height * (field.y + field.height) / 720) - top;
  for (const frame of frames) {
    const pixels = await sharp(Buffer.from(frame.data, "base64")).extract({ left, top, width, height })
      .greyscale().raw().toBuffer();
    const split = Math.floor(height * 0.8) * width;
    const letter = pixels.subarray(0, split).some((value) => value > 135);
    const underline = pixels.subarray(split).some((value) => value > 135);
    if (letter && underline === (phase === "underlining")) return frame;
  }
  throw new Error("No presented screen frame shows the expected chalk for " + phase);
}

async function check(browser, size, layout, lesson) {
  const viewport = sizes[size];
  const page = await browser.newPage({ viewport, hasTouch: size === "phone" });
  try {
    const dir = path.join(proofDir, size + "-" + layout + "-L" + lesson.n);
    await mkdir(dir, { recursive: true });
    await page.addInitScript(observeBoard);
    await page.addInitScript(observeTeachingPhases);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(new URL("/cartilla/lecciones", base).href);
    await page.getByRole("link", { name: "Aprender con Gretel", exact: true }).click();
    await page.getByRole("link", { name: new RegExp("^Lección " + lesson.n + "\\s") }).click();
    const prompt = page.locator("[data-tutor-question-prompt]");
    await expect(prompt).toContainText("«" + lesson.target + "»", { timeout: 35000 });
    await page.locator('[data-layout-option="' + layout + '"]').click();
    const shell = page.locator(".tutor-call-shell");
    await expect(shell).toHaveAttribute("data-layout-mode", layout);
    await page.getByRole("button", { name: "Abrir transcripción", exact: true }).click();
    if (layout === "flipchart-pip" && lesson.n === 7) {
      const tile = page.locator("[data-tutor-avatar-slot]");
      const sizeBefore = await tile.getAttribute("data-pip-size");
      await page.getByRole("button", { name: "Cambiar tamaño de la ventana de Gretel" }).click();
      await expect(tile).not.toHaveAttribute("data-pip-size", sizeBefore);
      await page.getByRole("button", { name: "Acoplar ventana abajo a la izquierda" }).click();
      await expect(tile).toHaveAttribute("data-pip-corner", "bottom-left");
      const handle = await page.locator("[data-pip-drag-handle]").boundingBox();
      const oldTransform = await tile.evaluate((node) => getComputedStyle(node).transform);
      await page.mouse.move(handle.x + 9, handle.y + 10);
      await page.mouse.down();
      await page.mouse.move(handle.x + 30, handle.y + 2, { steps: 4 });
      await page.mouse.up();
      await expect.poll(() => tile.evaluate((node) => getComputedStyle(node).transform)).not.toBe(oldTransform);
    }
    await page.getByRole("textbox", { name: "Escribir respuesta o pregunta", exact: true }).fill(lesson.target);
    const cdp = await page.context().newCDPSession(page);
    const frames = [];
    cdp.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
      frames.push({ at: metadata.timestamp * 1000, data });
      void cdp.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
    });
    await cdp.send("Page.startScreencast", { format: "jpeg", quality: 86, everyNthFrame: 1 });
    await page.getByRole("button", { name: "Enviar mensaje", exact: true }).click({ timeout: 22000 });

    await page.waitForFunction(() => window.tutorBoardPhases.some((p) => p.phase === "returning" && p.end),
      undefined, { timeout: 45000 });
    await cdp.send("Page.stopScreencast");
    const { history, field } = await page.evaluate(() => ({
      history: window.tutorBoardPhases, field: window.tutorInkField,
    }));
    assert.deepEqual(history.map((p) => p.phase), ["turning", "writing", "underlining", "taking-eraser", "erasing", "returning"]);
    const shots = [];
    for (const { phase, target, start, end, shot } of history) {
      assert.equal(target, lesson.target);
      assert.ok(shot?.framed && shot.visible, size + " " + layout + " " + phase + ": face, slate and tray must be exposed");
      if (phase === "writing" || phase === "underlining") {
        if (requireWriting) assert.equal(shot.rendering, "tracked-writing", phase + " requires a tracked take");
        assert.equal(shot.changedFacePixels, 0);
      }
      const presented = frames.filter((f) => f.at >= start && f.at < end);
      assert.ok(presented.length, "A presented screen frame is required for " + phase);
      const held = phase === "writing" || phase === "underlining";
      const when = held ? (start + end) / 2 : shot.at;
      presented.sort((a, b) => Math.abs(a.at - when) - Math.abs(b.at - when));
      const nearest = held ? await heldScreenshot(presented, phase, shot.rect, field) : presented[0];
      await writeFile(path.join(dir, phase + ".jpg"), Buffer.from(nearest.data, "base64"));
      shots.push({ ...shot, presentedAt: nearest.at });
    }
    await expect(page.locator(".tutor-classroom-camera")).toHaveAttribute("data-classroom-camera", "call", { timeout: 18000 });
    // The call view owns the word card. Return to it after the full sequence
    // in the selected layout to verify the next audible/visible lesson item.
    if (layout !== "call") await page.locator('[data-layout-option="call"]').click();
    await expect(prompt).toContainText("«" + lesson.next + "»", { timeout: 30000 });
    await page.waitForFunction((end) => window.tutorBoardSpeech.some((p) => p.at > end && p.camera === "call"),
      history.at(-1).end, { timeout: 8000 });
    const samples = await page.evaluate(() => window.boardSamples);
    if (requireWriting) {
      for (const phase of ["writing", "underlining"]) {
        const ink = samples.filter((s) => s.phase === phase && s.rendering === "tracked-writing" && s.changed > 0);
        assert.ok(ink.some((s, i) => s.changed < ink.at(-1)?.changed && i < ink.length - 1),
          phase + " must build visible chalk over more than one frame");
      }
    }
    assert.ok(samples.some((s) => s.phase === "taking-eraser" && s.changed > 30), "Visible chalk before contact");
    assert.ok(samples.filter((s) => s.phase === "returning").length > 1, "Filmed return frames");
    assert.ok(samples.filter((s) => s.phase === "returning").every((s) => s.changed === 0), "Residual chalk after contact");
    assert.ok(samples.every((s) => s.offSlate === 0), "Ink must not change the tool, skin or sleeve");
    assert.deepEqual(errors, []);
    await writeFile(path.join(dir, "observed.json"), JSON.stringify({ size, viewport, lesson, layout, shots, samples }, null, 2));
    console.log(size, layout, lesson.target, "→", lesson.next, shots[1].rendering, samples.length, "frames sampled");
  } finally { await page.close(); }
}

const browser = await chromium.launch({ executablePath: process.env.TUTOR_CHROME_PATH || undefined });
try {
  if (selectedLayout && !layouts.includes(selectedLayout)) throw new Error("Unknown layout " + selectedLayout);
  for (const layout of selectedLayout ? [selectedLayout] : layouts) {
    for (const lesson of lessons) for (const size of Object.keys(sizes)) {
      await check(browser, size, layout, lesson);
    }
  }
} finally { await browser.close(); }
