import { boardField, chalkStrokes, type ChalkStroke } from "./classroom-writing";

const WIDTH = 1280;
const HEIGHT = 720;
const FPS = 24;
const CHALK_FRAME = 172;
const LAST_FRAME = 544;

type FeltTrack = { firstFrame: number; footprints: readonly number[][] };
type PaintFrame = (frame: number) => void;

function seek(video: HTMLVideoElement, time: number, signal: AbortSignal): Promise<boolean> {
  return new Promise((resolve) => {
    if (signal.aborted || video.error) return resolve(false);
    function finish(ok: boolean) {
      clearTimeout(timer);
      video.removeEventListener("loadeddata", ready);
      video.removeEventListener("seeked", ready);
      video.removeEventListener("error", fail);
      signal.removeEventListener("abort", fail);
      resolve(ok);
    }
    function ready() {
      if (!video.seeking && video.readyState >= 2) finish(true);
    }
    function fail() { finish(false); }
    const timer = window.setTimeout(fail, 8000);
    video.addEventListener("loadeddata", ready);
    video.addEventListener("seeked", ready);
    video.addEventListener("error", fail);
    signal.addEventListener("abort", fail, { once: true });
    try {
      video.currentTime = time;
      ready();
    } catch { fail(); }
  });
}

// A partially cached movie or contact file must release the teaching turn.
async function loadBoardTake(video: HTMLVideoElement, signal: AbortSignal): Promise<FeltTrack | null> {
  if (signal.aborted) return null;
  const pending = new AbortController();
  const cancel = () => pending.abort();
  signal.addEventListener("abort", cancel, { once: true });
  const deadline = window.setTimeout(cancel, 8000);
  try {
    const [track, ready] = await Promise.all([
      fetch(new URL("board-performance-v1.felt.json", video.src), { signal: pending.signal })
        .then((response) => response.ok ? response.json() as Promise<FeltTrack> : null),
      seek(video, 0, pending.signal),
    ]);
    return ready && track?.footprints?.length ? track : null;
  } catch {
    return null;
  } finally {
    clearTimeout(deadline);
    signal.removeEventListener("abort", cancel);
    cancel();
  }
}

// The media timestamp belongs to the decoded frame being painted. A display
// refresh or a fast playback rate need not deliver every source frame.
export function playFilmedFrames(
  video: HTMLVideoElement, through: number, rate: number,
  paint: PaintFrame, signal: AbortSignal,
): Promise<boolean> {
  return new Promise((resolve) => {
    if (signal.aborted || !video.requestVideoFrameCallback) return resolve(false);
    let id = 0;
    let done = false;
    let timer = window.setTimeout(fail, 8000);
    function finish(ok: boolean) {
      if (done) return;
      done = true;
      video.cancelVideoFrameCallback(id);
      clearTimeout(timer);
      video.removeEventListener("error", fail);
      video.removeEventListener("ended", end);
      signal.removeEventListener("abort", fail);
      video.pause();
      resolve(ok);
    }
    function fail() { finish(false); }
    function end() {
      if (through !== LAST_FRAME) return fail();
      try { paint(LAST_FRAME); finish(true); } catch { fail(); }
    }
    function tick(_: number, { mediaTime }: VideoFrameCallbackMetadata) {
      const frame = Math.round(mediaTime * FPS);
      try { paint(frame); } catch { return fail(); }
      if (frame >= through) return finish(true);
      clearTimeout(timer);
      timer = window.setTimeout(fail, 8000);
      id = video.requestVideoFrameCallback(tick);
    }
    signal.addEventListener("abort", fail, { once: true });
    video.addEventListener("error", fail);
    video.addEventListener("ended", end);
    video.playbackRate = rate;
    id = video.requestVideoFrameCallback(tick);
    void video.play().catch(fail);
  });
}

function holdExample(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve) => {
    if (signal.aborted) return resolve();
    const timer = window.setTimeout(finish, ms);
    function finish() {
      clearTimeout(timer);
      signal.removeEventListener("abort", finish);
      resolve();
    }
    signal.addEventListener("abort", finish, { once: true });
  });
}

function addStroke(ink: CanvasRenderingContext2D, stroke: ChalkStroke) {
  ink.beginPath();
  ink.moveTo(stroke[0].x, stroke[0].y);
  for (const point of stroke.slice(1)) ink.lineTo(point.x, point.y);
  ink.stroke();
}

export function eraseFilmedContact(
  ink: CanvasRenderingContext2D, track: FeltTrack, previous: number, current: number,
) {
  const first = Math.max(0, previous + 1 - track.firstFrame);
  const last = Math.min(track.footprints.length - 1, current - track.firstFrame);
  if (first > last) return;
  ink.save();
  ink.globalCompositeOperation = "destination-out";
  for (let i = first; i <= last; i++) {
    const [ax, ay, bx, by, cx, cy, dx, dy] = track.footprints[i];
    ink.beginPath();
    ink.moveTo(ax, ay);
    ink.lineTo(bx, by);
    ink.lineTo(cx, cy);
    ink.lineTo(dx, dy);
    ink.closePath();
    ink.fill();
  }
  ink.restore();
}

function showChalk(scene: CanvasRenderingContext2D, ink: CanvasRenderingContext2D) {
  const { x, y, width, height } = boardField;
  const image = scene.getImageData(x, y, width, height);
  const pixels = image.data;
  const marks = ink.getImageData(0, 0, width, height).data;
  for (let i = 0; i < pixels.length; i += 4) {
    if (!marks[i + 3]) continue;
    const r = pixels[i];
    const g = pixels[i + 1];
    const b = pixels[i + 2];
    if (g - r < 8 || g - b < 6 || g > 145) continue;
    const alpha = marks[i + 3] / 255;
    for (let channel = 0; channel < 3; channel++) {
      pixels[i + channel] += (marks[i + channel] - pixels[i + channel]) * alpha;
    }
  }
  scene.putImageData(image, x, y);
}

export async function playClassroomWriting(
  video: HTMLVideoElement, output: HTMLCanvasElement,
  target: string, signal: AbortSignal, onPhase: (phase: string) => void,
): Promise<boolean> {
  const strokes = chalkStrokes(target);
  if (!strokes.length || !video.requestVideoFrameCallback || signal.aborted) return false;
  const surface = document.createElement("canvas");
  surface.width = boardField.width;
  surface.height = boardField.height;
  const ink = surface.getContext("2d", { willReadFrequently: true });
  const scene = output.getContext("2d", { willReadFrequently: true });
  if (!ink || !scene) return false;

  const track = await loadBoardTake(video, signal);
  if (!track || signal.aborted) return false;
  output.width = WIDTH;
  output.height = HEIGHT;
  ink.translate(-boardField.x, -boardField.y);
  ink.strokeStyle = "rgba(248, 240, 218, .95)";
  ink.lineWidth = 4.5;
  ink.lineJoin = "round";
  ink.lineCap = "round";

  const film = () => scene.drawImage(video, 0, 0, WIDTH, HEIGHT);
  film();
  output.dataset.boardRendering = "film";
  onPhase("turning");
  if (!(await playFilmedFrames(video, CHALK_FRAME, 2.2, film, signal))) return false;
  if (!(await seek(video, (CHALK_FRAME + 0.25) / FPS, signal))) return false;

  // The clean take ends with raised chalk. Show two still examples until the
  // matching filmed letter and underline takes are available.
  output.dataset.boardRendering = "still-example";
  for (const stroke of strokes.slice(0, -1)) addStroke(ink, stroke);
  film();
  showChalk(scene, ink);
  onPhase("writing");
  await holdExample(950, signal);
  if (signal.aborted) return false;
  addStroke(ink, strokes[strokes.length - 1]);
  film();
  showChalk(scene, ink);
  onPhase("underlining");
  await holdExample(750, signal);
  if (signal.aborted) return false;

  output.dataset.boardRendering = "film";
  let phase = "taking-eraser";
  onPhase(phase);
  let previous = CHALK_FRAME;
  return playFilmedFrames(video, LAST_FRAME, 1.65, (frame) => {
    eraseFilmedContact(ink, track, previous, frame);
    previous = frame;
    film();
    showChalk(scene, ink);
    const next = frame < track.firstFrame ? "taking-eraser"
      : frame < track.firstFrame + track.footprints.length ? "erasing" : "returning";
    if (next !== phase) { phase = next; onPhase(phase); }
  }, signal);
}
