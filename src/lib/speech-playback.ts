/** One owner for recorded picture audio, browser speech and Gretel speech. */
export type SpeechOwner = 'picture' | 'gretel' | 'reading';
let generation = 0;
let owner: SpeechOwner | undefined;
let cleanup: (() => void) | undefined;
function stopCurrent(requestedOwner: SpeechOwner | undefined): void {
  if (requestedOwner && owner !== requestedOwner) return;
  generation += 1;
  const finish = cleanup; cleanup = undefined; owner = undefined;
  finish?.();
}
export function stopSpeech(requestedOwner?: SpeechOwner): void { stopCurrent(requestedOwner); }
/** Stop or claim a human recording without touching the browser speech API. */
export function stopRecordedPlayback(requestedOwner?: SpeechOwner): void { stopCurrent(requestedOwner); }
export function claimSpeech(nextOwner: SpeechOwner): number { stopSpeech(); owner = nextOwner; return generation; }
export function claimRecordedPlayback(nextOwner: SpeechOwner): number { stopRecordedPlayback(); owner = nextOwner; return generation; }
export function speechIsCurrent(token: number): boolean { return token === generation && owner !== undefined; }
export function registerSpeechCleanup(token: number, finish: () => void): void {
  if (!speechIsCurrent(token)) { finish(); return; }
  cleanup = finish;
}
export function releaseSpeech(token: number): void { if (speechIsCurrent(token)) { cleanup = undefined; owner = undefined; } }
