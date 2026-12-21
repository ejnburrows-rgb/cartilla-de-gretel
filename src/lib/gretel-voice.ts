import { claimSpeech, registerSpeechCleanup, releaseSpeech, speechIsCurrent, stopSpeech } from "./speech-playback";

/**
 * Gretel voice — authentic recorded-audio only with pluggable provider architecture.
 * Browser/device TTS is permanently removed; missing recordings stay silent.
 */
export type GretelVoiceHandlers = { onStart?: () => void; onEnd?: () => void };

export type GretelVoiceProviderType = "browser-tts" | "recorded-audio" | "cloud-tts" | "custom";

export interface GretelVoiceProviderConfig {
  type: GretelVoiceProviderType;
  name: string;
  primaryVoiceName?: string;
  fallbackVoiceName?: string;
  pitch?: number;
  rate?: number;
  speakFn?: (text: string, handlers: GretelVoiceHandlers) => Promise<void>;
}

const MUTE_KEY = "cartilla.gretel.voice.muted";
const FRIENDLY_HINTS = /child|niña|nina|girl|kids|junior|zira|samantha|karen|tessa|fiona|paulina|sabina|dalia|elvira|ximena|helena|monica|mónica|lucia|laura|sara|maria|soledad|esperanza|paloma|carmen/i;
const LATAM = new Set(["es-mx", "es-us", "es-419", "es-la"]);

export const GRETEL_PRIMARY_VOICE = "Leda";
export const GRETEL_FALLBACK_VOICE = "Sulafat";

const DEFAULT_PROVIDER_CONFIG: GretelVoiceProviderConfig = {
  type: "recorded-audio",
  name: "Authentic Gretel Audio (Recorded Kid-Voice)",
  primaryVoiceName: GRETEL_PRIMARY_VOICE,
  fallbackVoiceName: GRETEL_FALLBACK_VOICE,
  pitch: 1.1,
  rate: 0.94,
};

let activeProviderConfig: GretelVoiceProviderConfig = { ...DEFAULT_PROVIDER_CONFIG };
let lastSpokenVoiceName = "none";
let mutedMemory = false;

export function getGretelVoiceProviderConfig(): GretelVoiceProviderConfig {
  return { ...activeProviderConfig };
}

export function setGretelVoiceProviderConfig(config: GretelVoiceProviderConfig): void {
  activeProviderConfig = { ...config };
}

export function resetGretelVoiceProviderConfig(): void {
  activeProviderConfig = { ...DEFAULT_PROVIDER_CONFIG };
}

export function scoreVoice(voice: SpeechSynthesisVoice): number {
  const lang = (voice.lang || "").toLowerCase();
  if (!lang.startsWith("es")) return -1;
  let score = LATAM.has(lang) ? 100000 : 5000;
  const primary = activeProviderConfig.primaryVoiceName || GRETEL_PRIMARY_VOICE;
  const fallback = activeProviderConfig.fallbackVoiceName || GRETEL_FALLBACK_VOICE;

  // Voice labels are literal OS/browser strings, not regular expressions.
  const voiceName = voice.name.toLowerCase();
  if (voiceName.includes(primary.toLowerCase())) score += 1000000;
  else if (voiceName.includes(fallback.toLowerCase())) score += 900000;

  if (FRIENDLY_HINTS.test(voice.name)) score += 2500;
  if (/natural|neural|online|premium|enhanced/i.test(voice.name)) score += 300;
  if (/google/i.test(voice.name)) score += 200;
  if (/microsoft/i.test(voice.name)) score += 150;
  if (typeof navigator !== "undefined" && !navigator.onLine) score += voice.localService ? 3000 : -2000;
  return score;
}

export function pickVoice(): SpeechSynthesisVoice | null {
  return null;
}

export function getAvailableGretelVoices(): SpeechSynthesisVoice[] {
  return [];
}

export function isGretelVoiceMuted(): boolean {
  if (mutedMemory) return true;
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return mutedMemory;
  }
}

export function setGretelVoiceMuted(muted: boolean): void {
  mutedMemory = muted;
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
    } catch {
      /* memory flag remains authoritative */
    }
  }
  if (muted) cancelGretelSpeech();
  if (typeof window !== "undefined") window.dispatchEvent(new Event("cartilla:audio-settings"));
}

export function getSelectedGretelVoiceName(): string {
  return lastSpokenVoiceName;
}

export function cancelGretelSpeech(): void {
  stopSpeech();
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("gretel:speak_stop"));
}

export async function speakAsGretel(text: string, handlers: GretelVoiceHandlers = {}): Promise<void> {
  if (!text?.trim() || isGretelVoiceMuted()) {
    handlers.onEnd?.();
    return;
  }

  if (activeProviderConfig.type === "recorded-audio" || activeProviderConfig.type === "custom" || activeProviderConfig.speakFn) {
    if (activeProviderConfig.speakFn) {
      const token = claimSpeech("gretel");
      let started = false;
      let ended = false;
      const start = () => {
        if (started || ended || !speechIsCurrent(token)) return;
        started = true;
        window.dispatchEvent(new CustomEvent("gretel:speak_start"));
        handlers.onStart?.();
      };
      const finish = () => {
        if (ended) return;
        ended = true;
        if (speechIsCurrent(token)) releaseSpeech(token);
        if (started) window.dispatchEvent(new CustomEvent("gretel:speak_stop"));
        handlers.onEnd?.();
      };
      registerSpeechCleanup(token, finish);
      start();
      try {
        lastSpokenVoiceName = `${activeProviderConfig.name} (${activeProviderConfig.type})`;
        await activeProviderConfig.speakFn(text, { onStart: start, onEnd: finish });
      } catch {
        /* handled gracefully */
      } finally {
        finish();
      }
      return;
    }
  }

  // Per authentic audio policy: unrecorded lines and legacy browser-tts configs
  // remain completely silent (zero device/robot speech synthesis).
  stopSpeech();
  lastSpokenVoiceName = "none";
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("gretel:speak_stop"));
  handlers.onEnd?.();
}

export const speak = speakAsGretel;

export const HOME_GREETING = "Bienvenidos a la Cartilla de Gretel. Vamos a aprender a leer juntos.";
export function buildHomeIntroLines(): string[] { return [HOME_GREETING]; }

export type IntroCatalogSlice = {
  n: number;
  kind: string;
  title: string;
  subtitle?: string;
  letter?: string;
  vowel?: string;
};

export function buildLessonIntroLines(entry: IntroCatalogSlice): string[] {
  if (entry.kind === "intro") {
    return ["¡Hola! Vamos a conocer las vocales.", ...(entry.subtitle?.trim() ? [entry.subtitle.trim()] : [])];
  }
  if (entry.kind === "vowel" && entry.vowel) {
    return [`¡Hola! Vamos a la lección de la vocal ${entry.vowel.toUpperCase()}.`];
  }
  if (entry.kind === "consonant" && entry.letter) {
    return [`¡Hola! Vamos a la lección de la letra ${entry.letter}.`];
  }
  return [`¡Hola! ${entry.title}.`];
}

export function buildSuccessLine(): string {
  const options = ["¡Muy bien!", "¡Excelente!", "¡Lo lograste!", "¡Qué bien!"];
  return options[Math.floor(Math.random() * options.length)]!;
}

export function buildMissLine(): string {
  const options = ["Inténtalo otra vez.", "Casi. Prueba otra vez.", "Tú puedes."];
  return options[Math.floor(Math.random() * options.length)]!;
}
