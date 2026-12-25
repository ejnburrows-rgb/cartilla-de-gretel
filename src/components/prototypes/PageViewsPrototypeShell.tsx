import { useState, useEffect } from "react";
import {
  BookOpen,
  ScanLine,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Check,
  ChevronDown,
} from "lucide-react";
import {
  PAGE_META,
  WORKBOOK_PAGE_ORDER as pages,
  type WorkbookPageNumber,
} from "./pageViewsData";
import { WorkbookPageFrame } from "./WorkbookChrome";
import { Exercises } from "./PageExercises";
import { useRecordedAudio } from "./useRecordedAudio";
import { InkContext } from "./InteractiveDrawingCanvas";
import "./pageViews.css";
export function PageViewsPrototypeShell() {
  const [pads] = useState(() => ({
    6: new Map<string, HTMLCanvasElement>(),
    22: new Map<string, HTMLCanvasElement>(),
  }));
  const params = new URLSearchParams(window.location.search);
  const [index, go] = useState(
    Math.max(
      0,
      pages.indexOf(Number(params.get("page")) as WorkbookPageNumber),
    ),
  );
  const [focus, setFocus] = useState(params.get("mode") === "focus");
  const [revision, reset] = useState(0);
  const [checked, check] = useState(false);
  const [msg, report] = useState("");
  const [progress, setProgress] = useState(0);
  const [all, showAll] = useState(false);
  const sound = useRecordedAudio();
  const n = pages[index],
    meta = PAGE_META[n];
  const ink = n === 6 || n === 22 ? pads[n] : null;
  const count = { 1: 5, 2: 5, 3: 5, 4: 4, 5: 3, 6: 2, 20: 5, 21: 6, 22: 3 }[n];
  function clear() {
    check(false);
    report("");
  }
  function start() {
    sound.stop();
    clear();
    setProgress(0);
    showAll(false);
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    const u = new URL(location.href);
    u.searchParams.set("page", String(n));
    u.searchParams.set("mode", focus ? "focus" : "faithful");
    history.replaceState(history.state, "", u);
  }, [n, focus]);
  const modes = ["Vista Página Completa", "Vista Enfoque Digital"];
  return (
    <div className={"pv " + (focus ? "guided" : "classic")} lang="es">
      <header>
        <div className="pvbrand">
          <BookOpen size={30} />
          La Cartilla de Gretel
        </div>
        <div className="modes">
          {modes.map((name, i) => (
            <button
              key={name}
              aria-label={name}
              aria-pressed={focus === !!i}
              onClick={() => {
                start();
                setFocus(!!i);
              }}
            >
              {i ? <ScanLine /> : <BookOpen />}
              <span>
                <small>Vista </small>
                {name.slice(6)}
              </span>
            </button>
          ))}
        </div>
      </header>
      <main>
        <aside>
          <div className="where">
            <span>Lección {meta.lesson}</span>
            <strong>{meta.title}</strong>
          </div>
          <div className="navrow">
            <button
              aria-label="Página anterior"
              disabled={!index}
              onClick={() => {
                start();
                go(index - 1);
              }}
            >
              <ChevronLeft />
            </button>
            <select
              aria-label="Página"
              value={index}
              onChange={(e) => {
                start();
                go(+e.target.value);
              }}
            >
              {pages.map((p, i) => (
                <option key={p} value={i}>
                  Página {p}
                </option>
              ))}
            </select>
            <button
              aria-label="Página siguiente"
              disabled={index === pages.length - 1}
              onClick={() => {
                start();
                go(index + 1);
              }}
            >
              <ChevronRight />
            </button>
          </div>
          {focus && n !== 6 && (
            <div className="steps">
              <div className="navrow">
                <button
                  disabled={all || progress === 0}
                  aria-label="Paso anterior"
                  onClick={() => setProgress(progress - 1)}
                >
                  <ChevronLeft />
                </button>
                <b>
                  {all
                    ? "Vista general"
                    : (n === 21 ? "Oración " : n === 22 ? "Paso " : "Fila ") +
                      (progress + 1) +
                      " de " +
                      count}
                </b>
                <button
                  disabled={all || progress === count - 1}
                  aria-label="Paso siguiente"
                  onClick={() => setProgress(progress + 1)}
                >
                  <ChevronRight />
                </button>
              </div>
              <progress value={all ? count : progress + 1} max={count} />
              <button aria-pressed={all} onClick={() => showAll(!all)}>
                {all ? "Volver al enfoque" : "Ver todo"}
              </button>
            </div>
          )}
          <div className="actions">
            <button onClick={() => check(true)}>
              <Check />
              Revisar respuestas
            </button>
            <button
              onClick={() => {
                start();
                ink?.clear();
                reset(revision + 1);
              }}
            >
              <RotateCcw />
              Reiniciar
            </button>
          </div>
          <div role="status">{checked && msg}</div>
          <details>
            <summary>
              Recomendaciones <ChevronDown size={18} />
            </summary>
            <ul>
              {meta.recommendations.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </details>
        </aside>
        <WorkbookPageFrame n={n} hideTrace={focus && n === 6 && progress === 1}>
          <InkContext.Provider value={ink}>
          <Exercises
            key={n + "-" + revision}
            {...{
              n,
              focus,
              sound,
              checked,
              report,
              clear,
              progress,
              setProgress,
            }}
            step={focus && !all ? progress : -1}
          />
          </InkContext.Provider>
        </WorkbookPageFrame>
      </main>
    </div>
  );
}
