import { AUDIO_POLICY } from "@/content/audio-manifest";
import { audioEngine } from "./audio-engine";
import { isGretelVoiceMuted } from "./gretel-voice";
import {
  claimSpeech,
  registerSpeechCleanup,
  releaseSpeech,
  speechIsCurrent,
} from "./speech-playback";

/**
 * Owner Decision #4 (Dec 23): play the authentic Gretel letter sound (phoneme)
 * ONCE when the child finishes tracing a full letter — never per stroke, and
 * ZERO TTS / synthesized speech.
 *
 * Current inventory: NO standalone Gretel letter-phoneme MP3 recordings exist
 * on disk under `public/audio/`. Every expected letter remains silent until
 * an owner-approved recording is placed in `public/audio/` and listed here.
 */
export const EXPECTED_LETTER_PHONEME_KEYS = [
  "o",
  "a",
  "e",
  "i",
  "u",
  "m",
  "p",
  "s",
  "t",
  "d",
  "l",
  "n",
  "ñ",
  "b",
  "v",
  "r",
  "rr",
  "g",
  "f",
  "j",
  "c",
  "y",
  "z",
] as const;

export const APPROVED_LETTER_PHONEMES: Readonly<Record<string, string>> = {};

export function normalizeLetterPhonemeKey(modelText: string): string {
  return modelText.normalize("NFC").trim().toLocaleLowerCase("es");
}

export function approvedLetterPhonemeSrc(modelText: string): string | undefined {
  const key = normalizeLetterPhonemeKey(modelText);
  return key ? APPROVED_LETTER_PHONEMES[key] : undefined;
}

function isMuted(): boolean {
  try {
    return audioEngine.isMuted() || audioEngine.getVolume() <= 0 || isGretelVoiceMuted();
  } catch {
    return false;
  }
}

/**
 * Plays an owner-approved letter phoneme recording once, if one exists on disk.
 * Returns `true` when playback started, or `false` (strictly silent, zero TTS)
 * when no approved recording exists or audio is muted.
 */
export function playLetterPhonemeOnce(modelText: string): boolean {
  if (typeof window === "undefined") return false;
  if (isMuted()) return false;
  const src = approvedLetterPhonemeSrc(modelText);
  if (!src && !AUDIO_POLICY.allowTts) return false;
  if (!src) return false;

  const token = claimSpeech("picture");
  try {
    const audio = new Audio(src);
    audio.volume = audioEngine.getVolume();
    const finish = () => {
      audio.onended = null;
      audio.onerror = null;
      audio.pause();
      audio.removeAttribute("src");
    };
    registerSpeechCleanup(token, finish);
    audio.onended = () => {
      finish();
      releaseSpeech(token);
    };
    audio.onerror = () => {
      if (!speechIsCurrent(token)) return;
      finish();
      releaseSpeech(token);
    };
    void audio.play().catch((err: unknown) => {
      if (!speechIsCurrent(token)) return;
      if ((err as { name?: string } | null)?.name === "AbortError") {
        releaseSpeech(token);
        return;
      }
      finish();
      releaseSpeech(token);
    });
    return true;
  } catch {
    releaseSpeech(token);
    return false;
  }
}
