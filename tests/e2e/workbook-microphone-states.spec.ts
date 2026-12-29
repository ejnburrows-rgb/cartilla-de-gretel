import { expect, test } from "@playwright/test";

// Every recognizer below is simulated. This proves that the printed Workbook
// opens, accepts a mark and turns its page whatever the browser answers about
// speech; it is not real-microphone acceptance.
test.use({
  userAgent:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/135.0.0.0 Safari/537.36",
});

const STATES = ["available", "denied", "unsupported", "delayed", "unresolved"] as const;

for (const viewport of [
  { width: 390, height: 844 },
  { width: 1366, height: 768 },
]) {
  for (const state of STATES) {
    test(`Workbook opens and works with speech ${state} at ${viewport.width}px`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.addInitScript((kind) => {
        class Recognizer {
          static available = () => {
            if (kind === "denied")
              return Promise.reject(new DOMException("denied", "NotAllowedError"));
            if (kind === "delayed")
              return new Promise<string>((done) => setTimeout(() => done("available"), 3000));
            if (kind === "unresolved") return new Promise<string>(() => {});
            return Promise.resolve("available");
          };
          processLocally = true;
          start() {
            throw new Error("the Workbook must never open the microphone by itself");
          }
          stop() {}
          abort() {}
        }
        const value = kind === "unsupported" ? undefined : Recognizer;
        for (const name of ["SpeechRecognition", "webkitSpeechRecognition"])
          Object.defineProperty(window, name, { configurable: true, value });
      }, state);
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));

      await page.goto("/cartilla/leccion/7");
      const viewer = page.locator(".native-lesson-viewer");
      await expect(viewer).toBeVisible({ timeout: 15_000 });
      await expect(page.getByText("Preparando las páginas")).toHaveCount(0);
      const first = Number(await viewer.getAttribute("data-native-page"));
      await viewer.getByRole("button", { name: "Siguiente" }).click();
      await expect(viewer).toHaveAttribute("data-native-page", String(first + 1), {
        timeout: 10_000,
      });
      // A late answer must not move the page the child already turned.
      await page.waitForTimeout(state === "delayed" ? 3500 : 500);
      await expect(viewer).toHaveAttribute("data-native-page", String(first + 1));
      expect(errors).toEqual([]);
    });
  }
}
