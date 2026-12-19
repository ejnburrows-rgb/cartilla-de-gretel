/**
 * @vitest-environment jsdom
 */

import { afterEach, describe, expect, it, vi } from "vitest";
import { AUDIO_POLICY } from "@/content/audio-manifest";
import { speak, speakVowel } from "../speak";
import { createElement } from "react";
import { render, screen, fireEvent, cleanup, act } from "@testing-library/react";

describe("shared speech stays silent while device TTS is disabled", () => {
  afterEach(() => vi.restoreAllMocks());

  it("keeps normal and vowel lesson lines silent and resolves so the session continues", async () => {
    const nativeSpeak = vi.fn();
    Object.defineProperty(window, "speechSynthesis", {
      configurable: true,
      value: { speak: nativeSpeak, cancel: vi.fn(), getVoices: vi.fn(() => []) },
    });

    expect(AUDIO_POLICY.allowTts).toBe(false);
    await speak("Línea de tutor sin grabación aprobada.");
    await speakVowel("a");
    const nextSessionStep = vi.fn();
    await speak("Siguiente paso de la sesión.").then(nextSessionStep);

    expect(nativeSpeak).not.toHaveBeenCalled();
    expect(nextSessionStep).toHaveBeenCalledOnce();
  });
});


describe("Voces route — original recording policy", () => {
  it("stays silent without even reading the browser speech API", async () => {
    const speechDescriptor = Object.getOwnPropertyDescriptor(window, "speechSynthesis");
    const utteranceDescriptor = Object.getOwnPropertyDescriptor(window, "SpeechSynthesisUtterance");
    const speechAccess = vi.fn(() => { throw new Error("Browser speech must not be accessed"); });
    Object.defineProperty(window, "speechSynthesis", { configurable: true, get: speechAccess });
    Object.defineProperty(window, "SpeechSynthesisUtterance", { configurable: true, get: speechAccess });
    try {
      const { Route } = await import("@/routes/cartilla/voces");
      const Component = Route.options.component;
      if (!Component) throw new Error("Voces route has no component");
      await act(async () => { render(createElement(Component)); });
      expect((await screen.findByRole("status")).textContent).toContain("permanece en silencio");
      const audition = screen.getByRole("button", { name: /Escuchar grabación original/ });
      expect((audition as HTMLButtonElement).disabled).toBe(true);
      fireEvent.click(audition);
      expect(speechAccess).not.toHaveBeenCalled();
      expect(screen.queryByText(/ElevenLabs|Azure|Google Cloud|suscripción|premium/i)).toBeNull();
      expect(screen.getByText("Gretel_558674_Original.m4a")).toBeTruthy();
    } finally {
      cleanup();
      if (speechDescriptor) Object.defineProperty(window, "speechSynthesis", speechDescriptor);
      else Reflect.deleteProperty(window, "speechSynthesis");
      if (utteranceDescriptor) Object.defineProperty(window, "SpeechSynthesisUtterance", utteranceDescriptor);
      else Reflect.deleteProperty(window, "SpeechSynthesisUtterance");
    }
  });
});
