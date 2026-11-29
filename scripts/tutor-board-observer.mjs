// Installed only in the verification browser. Sample in the renderer, since a
// round trip to the test process can outlast a short classroom phase.
export function observeTeachingPhases() {
  const history = window.tutorBoardPhases = [];
  const sampleFrames = { turning: 100, writing: 0, underlining: 0, "taking-eraser": 254,
    erasing: 313, returning: 486, still: 0 };
  const now = () => performance.timeOrigin + performance.now();
  const face = [180, 100, 390, 410];
  const source = document.createElement("canvas");
  source.width = face[2];
  source.height = face[3];
  const reference = source.getContext("2d", { willReadFrequently: true });
  const filmedFrames = new WeakMap();
  const draw = CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage = function (media, ...args) {
    const result = draw.call(this, media, ...args);
    if (media instanceof HTMLVideoElement && this.canvas.matches(".tutor-classroom-board-action") &&
      this.canvas.dataset.boardRendering === "tracked-writing") {
      draw.call(reference, media, ...face, 0, 0, source.width, source.height);
      filmedFrames.set(this.canvas, media.currentTime);
    }
    return result;
  };
  window.tutorBoardSpeech = [];
  window.addEventListener("gretel:speak_start", () => {
    const camera = document.querySelector(".tutor-classroom-camera");
    if (camera) window.tutorBoardSpeech.push({ at: now(), camera: camera.dataset.classroomCamera });
  });
  let active = null;
  let raf = 0;
  new MutationObserver(() => {
    const node = document.querySelector(".tutor-classroom-board-action[data-board-phase]:not([hidden])");
    if (node && active?.phase === node.dataset.boardPhase && active.target === node.dataset.boardTarget) return;
    if (active) { active.end = now(); active = null; }
    cancelAnimationFrame(raf);
    if (!node?.dataset.boardTarget) return;
    const entry = { phase: node.dataset.boardPhase, target: node.dataset.boardTarget, start: now() };
    active = entry;
    history.push(entry);
    function sample() {
      if (active !== entry) return;
      const camera = node.parentElement;
      const film = camera.querySelector("video");
      const tracked = node.dataset.boardRendering === "tracked-writing";
      if (tracked && !filmedFrames.has(node)) {
        raf = requestAnimationFrame(sample);
        return;
      }
      if (film.currentTime * 24 < sampleFrames[entry.phase]) {
        raf = requestAnimationFrame(sample);
        return;
      }
      const crop = camera.parentElement.getBoundingClientRect();
      const plate = camera.getBoundingClientRect();
      const x = (pixel) => plate.left + plate.width * pixel / 1280;
      const y = (pixel) => plate.top + plate.height * pixel / 720;
      const visible = [[420, 265], [995, 380], [1020, 650]].every(([px, py]) =>
        camera.contains(document.elementFromPoint(x(px), y(py))));
      const framed = x(105) >= crop.left && x(1210) <= crop.right && y(3) >= crop.top && y(687) <= crop.bottom;
      const drawer = document.querySelector("[data-tutor-transcript-drawer]")?.getBoundingClientRect();
      const shot = entry.shot = { phase: entry.phase, mediaTime: tracked ? filmedFrames.get(node) : film.currentTime, at: now(),
        rendering: node.dataset.boardRendering ?? "still", rect: crop.toJSON(), visible, framed,
        camera: camera.dataset.classroomCamera, drawerBelow: drawer && drawer.top + 1 >= crop.bottom };
      if (!(node instanceof HTMLCanvasElement)) return;
      const live = node.getContext("2d");
      if (entry.phase === "writing" || entry.phase === "underlining") {
        if (!tracked) draw.call(reference, film, ...face, 0, 0, source.width, source.height);
        const expected = reference.getImageData(0, 0, source.width, source.height).data;
        const actual = live.getImageData(...face).data;
        let changed = 0;
        for (let i = 0; i < actual.length; i += 4) {
          if (actual[i] !== expected[i] || actual[i + 1] !== expected[i + 1] || actual[i + 2] !== expected[i + 2]) changed++;
        }
        shot.changedFacePixels = changed;
      }
      if (entry.phase === "taking-eraser") {
        const p = live.getImageData(822, 278, 1, 1).data;
        const neighbor = live.getImageData(822, 260, 1, 1).data;
        shot.cleanSlate = p[1] - p[0] >= 18 && p[1] - p[2] >= 16 && p[1] < 130 &&
          [0, 1, 2].every((i) => Math.abs(p[i] - neighbor[i]) <= 10);
      }
    }
    raf = requestAnimationFrame(sample);
  }).observe(document, { subtree: true, childList: true, attributes: true,
    attributeFilter: ["hidden", "data-board-phase", "data-board-target"] });
}
