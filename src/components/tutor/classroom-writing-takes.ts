type WritingTake = { stem: string; lessons: readonly number[] };

// Register a take only after checking its slate, tool and contact in playback.
export const classroomWritingTakes: ReadonlyMap<string, WritingTake> = new Map();

export function classroomWritingFiles(stem: string) {
  const base = "/cartilla/images/gretel/tutor/classroom-review/writing/" + stem;
  return { video: base + ".webm", track: base + ".json" };
}
