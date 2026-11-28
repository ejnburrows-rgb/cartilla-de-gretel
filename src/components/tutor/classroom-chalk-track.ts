import type { ChalkStroke } from "./classroom-writing";

export const CHALK_WIDTH = 4.5;

// One entry per decoded frame. A null frame has no contact with the slate.
type ChalkContact = readonly [stroke: number, point: number, x: number, y: number];
export type ChalkTrack = readonly (ChalkContact | null)[];

function pointAt(stroke: ChalkStroke, index: number) {
  const before = stroke[Math.floor(index)];
  const after = stroke[Math.ceil(index)];
  const fraction = index % 1;
  return {
    x: before.x + (after.x - before.x) * fraction,
    y: before.y + (after.y - before.y) * fraction,
  };
}

export function readChalkTrack(value: unknown, strokes: readonly ChalkStroke[]): ChalkTrack | null {
  if (!Array.isArray(value) || !value.length || !strokes.length) return null;

  const track: (ChalkContact | null)[] = [];
  let strokeIndex = 0;
  let previousPoint = -1;
  for (const frame of value) {
    if (frame === null) {
      if (previousPoint >= 0) {
        if (previousPoint !== strokes[strokeIndex].length - 1) return null;
        strokeIndex++;
        previousPoint = -1;
      }
      track.push(null);
      continue;
    }

    if (!Array.isArray(frame) || frame.length !== 4 || !frame.every(Number.isFinite)) return null;
    const [stroke, point, x, y] = frame;
    const path = strokes[strokeIndex];
    if (!path || stroke !== strokeIndex || point < Math.max(0, previousPoint) ||
      point > path.length - 1 || (previousPoint < 0 && point !== 0)) return null;
    const expected = pointAt(path, point);
    if (Math.hypot(x - expected.x, y - expected.y) > CHALK_WIDTH / 2) return null;
    track.push([stroke, point, x, y]);
    previousPoint = point;
  }

  // The final lift can fall just after the last decoded contact frame.
  const complete = strokeIndex === strokes.length ||
    (strokeIndex === strokes.length - 1 && previousPoint === strokes[strokeIndex].length - 1);
  return complete ? track : null;
}

export function drawChalkThroughFrame(
  ink: CanvasRenderingContext2D, strokes: readonly ChalkStroke[], track: ChalkTrack,
  previousFrame: number, currentFrame: number,
): boolean {
  let reachedUnderline = false;
  for (let frame = previousFrame + 1; frame <= Math.min(currentFrame, track.length - 1); frame++) {
    const contact = track[frame];
    if (!contact) continue;
    const [strokeIndex, point] = contact;
    const stroke = strokes[strokeIndex];
    reachedUnderline ||= strokeIndex === strokes.length - 1;
    const previous = track[frame - 1];
    const end = pointAt(stroke, point);
    ink.beginPath();
    if (!previous) {
      ink.arc(end.x, end.y, CHALK_WIDTH / 2, 0, 2 * Math.PI);
      ink.fill();
    } else if (previous[1] < point) {
      const start = pointAt(stroke, previous[1]);
      ink.moveTo(start.x, start.y);
      for (let index = Math.floor(previous[1]) + 1; index < point; index++) {
        ink.lineTo(stroke[index].x, stroke[index].y);
      }
      ink.lineTo(end.x, end.y);
      ink.stroke();
    }
  }
  return reachedUnderline;
}
