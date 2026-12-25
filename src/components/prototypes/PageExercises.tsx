import { useEffect, useState, useRef, type ReactNode } from "react";
import {
  PAGE_1_ROWS as one,
  PAGE_2_ROWS as two,
  PAGE_3_ITEMS as pics,
  PAGE_3_VOWELS as vowels,
  PAGE_4_ITEMS as four,
  PAGE_5_GRID as wheel,
  PAGE_20_GROUPS as groups,
  PAGE_21_DATA as read,
  PAGE_22_CARDS as cards,
  MATCH_LINE_COLORS as colors,
  type MediaItem,
  type WorkbookPageNumber,
} from "./pageViewsData";
import type { useRecordedAudio } from "./useRecordedAudio";
import {
  Page6TracingPad,
  Page6DrawingPad,
  Page22SentenceWriter,
} from "./InteractiveDrawingCanvas";

// Existing, transcript-verified excerpts of the private owner master.
// See docs/tutor/recording/ISOLATED-VOWELS.md on the Tutor branch.
function vowelRecording(letter: string) {
  return "/audio/voz/tutor/leccion-0/l0-vowel-model-" + letter + ".mp3";
}

// Keep the original as a fallback. Use the original pixels for bitmap SVGs.
function picture(src?: string) {
  if (!src || !import.meta.env.PROD) return { src };
  const file = (size: number) => "/workbook-preview/" + size + src + ".webp";
  if (src.endsWith(".svg")) return { src, srcSet: file(0) + " 1x" };
  if (src.endsWith(".png")) return { src, srcSet: file(384) + " 1x, " + file(768) + " 2x" };
  return { src };
}

interface Props {
  n: WorkbookPageNumber;
  focus: boolean;
  step: number;
  progress: number;
  setProgress: (i: number) => void;
  checked: boolean;
  report: (s: string) => void;
  clear: () => void;
  sound: ReturnType<typeof useRecordedAudio>;
}
export function Exercises({
  n,
  focus,
  step,
  progress,
  setProgress,
  checked,
  report,
  clear,
  sound,
}: Props) {
  const [answers, set] = useState<Record<string, string>>({});
  const [selected, pick] = useState("");
  const [pair, pairWith] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const list = Object.keys(answers).filter((k) => answers[k]);
  const targets: Record<string, string> = {};
  if (n === 1 || n === 2)
    for (const row of n === 1 ? one : two)
      for (const a of row.options) if (a.correct) targets[a.id] = "1";
  if (n === 3) for (const item of pics) targets[item.id] = item.vowel;
  if (n === 4 || n === 5)
    for (const a of n === 4 ? four : wheel)
      if (!("isHub" in a) && a.correct && !a.isExample) targets[a.id] = "1";
  if (n === 20)
    for (const g of groups)
      for (const w of g.words)
        for (const i of w.correctIndices) targets[w.id + i] = "1";
  if (n === 22) for (const c of cards) targets[c.id] = c.correct;
  const hits = list.filter((k) => answers[k] === targets[k]).length,
    errors = list.length - hits;
  const total = Object.keys(targets).length;
  const score = errors
    ? "Revisa las marcas en rojo."
    : hits === total
      ? "¡Muy bien! Todas son correctas."
      : hits + " de " + total + " correctas. Sigue intentando.";
  useEffect(() => {
    if (!checked) return;
    const ink = Array.from(root.current?.querySelectorAll("canvas") ?? []).map(
      (c) =>
        c
          .getContext("2d")
          ?.getImageData(0, 0, c.width, c.height)
          .data.some((v, i) => i % 4 === 3 && v > 0),
    );
    report(
      n === 6
        ? ink.every(Boolean)
          ? "Revisa tus trazos y tu dibujo con tu maestro."
          : "Practica las letras y haz tu dibujo."
        : n === 21
          ? "Has repasado " +
            list.filter((k) => /^s\d/.test(k)).length +
            " de 6 oraciones."
          : score +
            (n === 22 && hits === 6 ? " Revisa también tus oraciones." : ""),
    );
  }, [checked, n, score, hits, report, answers]);
  useEffect(() => {
    if (step < 0 || n === 6) return;
    const el = root.current?.querySelector<HTMLElement>(".spot");
    if (el && el.getBoundingClientRect().bottom > window.innerHeight - 60)
      el.scrollIntoView({ block: "center" });
  }, [step, n]);
  function mark(id: string, value = "1") {
    clear();
    set({ ...answers, [id]: answers[id] === value ? "" : value });
  }
  function tone(id: string) {
    return (
      (sound.activeId === id ? " ripple" : "") +
      (answers[id]
        ? " marked" +
          (checked && n !== 21
            ? answers[id] === targets[id]
              ? " good"
              : " wrong"
            : "")
        : "")
    );
  }
  const row = (i: number) => (step < 0 ? "" : step === i ? " spot" : " quiet");
  function tile(item: MediaItem, anchor = false) {
    const { id, label, image, audio, isExample } = item;
    return (
      <button
        key={id}
        aria-label={label}
        aria-pressed={anchor || isExample ? undefined : !!answers[id]}
        className={"pic" + (anchor ? " model" : "") + tone(id)}
        onClick={() => {
          sound.play(id, audio);
          if (!anchor && !isExample) mark(id);
        }}
      >
        <img draggable={false} alt={label} {...picture(image)} />
      </button>
    );
  }
  function say(id: string, node: ReactNode, audio?: string, extra = "") {
    return (
      <button
        key={id}
        className={extra + tone(id)}
        onClick={() => {
          clear();
          sound.play(id, audio);
          set({ ...answers, [id]: "read" });
        }}
      >
        {node}
      </button>
    );
  }
  const loc = [
    [13, 21],
    [13, 77],
    [87, 12],
    [87, 50],
    [87, 88],
  ];
  const [line1, type1] = useState(""),
    [line2, type2] = useState("");
  return (
    <div ref={root} className="exercise">
      {n === 2 && focus && (
        <div className="pair">
          {["Vocal", "Con dibujo", "Solo dibujo"].map((s, i) => (
            <button
              key={s}
              aria-pressed={pair === i}
              onClick={() => pairWith(i)}
            >
              {s}
            </button>
          ))}
        </div>
      )}
      {(n === 1 || n === 2 || n === 4) && (
        <div className="matrix">
          {n === 1 &&
            one.map((r, i) => (
              <div className={"strip" + row(i)} key={r.id}>
                {tile(r.anchor, true)}
                {r.options.map((a) => tile(a))}
              </div>
            ))}
          {n === 2 &&
            two.map((r, i) => (
              <div className={"strip" + row(i)} key={r.id}>
                <button
                  aria-label={r.vowel}
                  className={"model vowel" + tone(r.id)}
                  onClick={() =>
                    sound.play(
                      r.id,
                      focus && pair === 2
                        ? r.anchorAudio
                        : vowelRecording(r.vowel),
                    )
                  }
                >
                  {(!focus || pair !== 2) && r.vowel}
                  {focus && pair > 0 && (
                    <img alt={r.anchorLabel} {...picture(r.anchorImage)} />
                  )}
                </button>
                {r.options.map((a) => tile(a))}
              </div>
            ))}
          {n === 4 &&
            [0, 1, 2, 3].map((i) => (
              <div key={i} className={"strip" + row(i)}>
                {four.slice(4 * i, 4 * i + 4).map((a) => tile(a))}
              </div>
            ))}
        </div>
      )}
      {n === 3 && (
        <div className="match">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            {pics.map((a, i) => {
              const v = answers[a.id];
              if (!v) return null;
              const left = i < 2;
              return (
                <line
                  key={a.id}
                  x1={left ? 39 : 61}
                  y1={"oaieu".indexOf(v) * 20 + 10}
                  x2={left ? 25 : 75}
                  y2={loc[i][1]}
                  stroke={checked && a.vowel !== v ? "#bc3526" : colors[v]}
                  strokeWidth="4"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              );
            })}
          </svg>
          <div className="bar">
            {vowels.map((v, i) => (
              <button
                key={v}
                className={
                  row(i) + (selected === v ? " chosen" : "") + tone("v" + v)
                }
                onClick={() => {
                  sound.play("v" + v, vowelRecording(v));
                  pick(selected === v ? "" : v);
                  if (step >= 0) setProgress(i);
                }}
              >
                {v}
              </button>
            ))}
          </div>
          {pics.map((a, i) => (
            <button
              key={a.id}
              className={"endpoint" + tone(a.id)}
              style={{ left: loc[i][0] + "%", top: loc[i][1] + "%" }}
              onClick={() => {
                sound.play(a.id, a.audio);
                clear();
                const next = { ...answers };
                if (selected) {
                  for (const k of list)
                    if (next[k] === selected) delete next[k];
                  next[a.id] = selected;
                } else delete next[a.id];
                set(next);
                pick("");
              }}
            >
              <img {...picture(a.image)} alt={a.label} />
            </button>
          ))}
        </div>
      )}
      {n === 5 && (
        <div className="radial">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            {wheel.map((a, i) =>
              "isHub" in a || (!a.isExample && !answers[a.id]) ? null : (
                <line
                  key={i}
                  x1="50"
                  y1="50"
                  x2={(i % 3) * 36 + 14}
                  y2={Math.floor(i / 3) * 36 + 14}
                  stroke={
                    a.isExample
                      ? "#2a7d4f"
                      : checked && !a.correct
                        ? "#b53026"
                        : "#d4541a"
                  }
                  strokeWidth="4"
                  vectorEffect="non-scaling-stroke"
                />
              ),
            )}
          </svg>
          {wheel.map((a, i) => (
            <div
              key={i}
              className={"cell" + ("isHub" in a ? "" : row(Math.floor(i / 3)))}
            >
              {"isHub" in a ? (
                <button
                  className={"hub" + tone("hub")}
                  onClick={() => sound.play("hub", vowelRecording("o"))}
                >
                  Oo
                </button>
              ) : (
                tile(a)
              )}
            </div>
          ))}
        </div>
      )}
      {n === 6 && (
        <div onPointerDown={clear}>
          {focus && (
            <div className="pair">
              {["1. Trazar O y o", "2. Dibujar"].map((s, i) => (
                <button
                  key={s}
                  aria-pressed={progress === i}
                  onClick={() => setProgress(i)}
                >
                  {s}
                </button>
              ))}
            </div>
          )}
          <div hidden={focus && progress === 1}>
            <Page6TracingPad resetKey={0} />
          </div>
          <div hidden={focus && progress === 0}>
            <p className="instructions">
              Haz un dibujo que represente una palabra que comienza con{" "}
              <strong>o</strong>.
            </p>
            <Page6DrawingPad resetKey={0} />
          </div>
        </div>
      )}
      {n === 20 &&
        groups.map((g, i) => (
          <div key={g.id} className={"branch" + row(i)}>
            <button
              className={"target" + tone(g.id)}
              onClick={() => sound.play(g.id)}
            >
              {g.target}
            </button>
            <svg viewBox="0 0 50 100" preserveAspectRatio="none">
              <path
                d="M2 43L48 25 M2 57L48 75"
                stroke="#2a7d4f"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <div className="words">
              {[0, 3].map((offset) => (
                <div key={offset} className="wordrow">
                  {g.words.slice(offset, offset + 3).map((w) => (
                    <span key={w.id}>
                      {w.syllables.map((s, j) => (
                        <button
                          key={j}
                          className={tone(w.id + j)}
                          aria-pressed={!!answers[w.id + j]}
                          aria-label={w.word + " · " + s}
                          onClick={() => {
                            sound.play(w.id + j, w.audio);
                            mark(w.id + j);
                          }}
                        >
                          <i>{s}</i>
                        </button>
                      ))}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      {n === 21 && (
        <>
          <div className="syllables">
            {say("mm", "Mm", undefined, "medal")}
            {[read.syllableBar1, read.syllableBar2].map((r, i) => (
              <div key={i}>{r.map((s) => say(i + s, s))}</div>
            ))}
          </div>
          <div className="readgrid">
            {read.wordGrid.flat().map((w) => say(w.label, w.label, w.audio))}
          </div>
          {say("link", read.sightWord, undefined, "sight")}
          <div className="sentences">
            {read.sentences.map((s, i) =>
              say(
                s.id,
                s.parts.map((a, j) =>
                  a.bold ? <b key={j}>{a.text}</b> : a.text,
                ),
                undefined,
                row(i),
              ),
            )}
          </div>
        </>
      )}
      {n === 22 && (
        <>
          {[0, 1].map((i) => (
            <div key={i} className={"trio" + row(i)}>
              {cards.slice(i * 3, i * 3 + 3).map((c) => (
                <div key={c.id} className={tone(c.id)}>
                  <button
                    className="example"
                    onClick={() => sound.play(c.id, c.audio)}
                  >
                    {c.word}
                  </button>
                  <div>
                    {c.prefix}
                    <span>{answers[c.id]}</span>
                    {c.suffix}
                  </div>
                  {c.options.map((s) => (
                    <button
                      key={s}
                      aria-pressed={answers[c.id] === s}
                      onClick={() => {
                        mark(c.id, s);
                        sound.play(c.id, c.audio);
                      }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          ))}
          <div className={"writing" + row(2)}>
            <p className="instructions">
              Escribe oraciones. Usa las sílabas que aprendiste.
            </p>
            <Page22SentenceWriter
              resetKey={0}
              line1={line1}
              line2={line2}
              onChangeLine1={type1}
              onChangeLine2={type2}
            />
          </div>
        </>
      )}
    </div>
  );
}
