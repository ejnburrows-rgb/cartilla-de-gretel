import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { LivingIllustration } from "@/components/living/LivingIllustration";
import { getReplicaSheet, replicaReadingOrder, type ReplicaPanel, type ReplicaToken } from "@/lib/flipchart-replica";
import sourceColors from "@/data/flipchart-source-colors.json";
import bandColors from "@/data/flipchart-band-colors.json";
import ringColors from "@/data/flipchart-ring-colors.json";
import "@/styles/flipchart-replica-fonts.css";
import "@/styles/flipchart-replica.css";

type SourcePageColors = { panel?: string; crescentLight?: string; crescentEdge?: string };
const SOURCE_COLORS = (sourceColors as { pages: Record<string, SourcePageColors> }).pages;

type BandColors = { syllables: string[]; words?: string[] };
const BAND_COLORS = (bandColors as { pages: Record<string, BandColors> }).pages;

/** null: that sheet prints the letter with no circle around it. */
type RingColors = { ring: string; centre: string } | null;
const RING_COLORS = (ringColors as { pages: Record<string, Record<string, RingColors>> }).pages;

/** The printed colour of a syllable row (top, bottom) or of the glossy word band. */
function bandStyle(page: number, panel: ReplicaPanel, panels: ReplicaPanel[]): Record<string, string> {
  const printed = BAND_COLORS[String(page)];
  if (!printed || panel.kind === "card") return {};
  const rows = panels.filter((p) => p.kind === "band").sort((a, b) => a.y - b.y).slice(0, 2);
  const row = rows.indexOf(panel);
  if (row >= 0) return { "--band-edge": printed.syllables[row]!, "--band-mid": printed.syllables[row]! };
  return printed.words ? { "--band-edge": printed.words[0]!, "--band-mid": printed.words[1]! } : {};
}

function OriginalSheet({ src, width, height, decorative }: { src: string; width: number; height: number; decorative: boolean }) {
  const [failed, setFailed] = useState(false);
  // Never silently fall back to the rejected clipped scene on a missing source.
  return failed ? <p role={decorative ? undefined : "status"} className="fc-replica__source-error">La lámina original no está disponible.</p> : (
    <img className="fc-replica__full-source" src={src} width={width} height={height}
      alt="" loading={decorative ? "lazy" : "eager"} decoding="async" onError={() => setFailed(true)} />
  );
}

function box(x: number, y: number, w: number, h: number, extra?: Record<string, string | number>) {
  return { "--x": x, "--y": y, "--w": w, "--h": h, ...extra } as CSSProperties;
}

/** How far a text may grow past its printed size to fill its printed width. */
const MAX_GROW: Partial<Record<ReplicaToken["kind"], number>> = { letter: 1.18, vowel: 1.15, word: 1.08, syllable: 1.08, crescent: 1.2, verse: 1.5, title: 1.12 };
/** Largest font size, as a share of the printed line pitch, that keeps lines apart. */
const PITCH_SHARE = 0.92;

/** Reading lines are inked soft charcoal, as in the reference guides. */
function inkFor(token: ReplicaToken, color: string) {
  if (token.kind !== "verse") return color;
  const hex = color.replace("#", "");
  if (hex.length !== 6) return color;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return r! + g! + b! < 150 ? "var(--replica-verse-ink)" : color;
}

function Token({ token }: { token: ReplicaToken }) {
  const style = {
    "--x": token.align === "center" ? token.x + token.w / 2 : token.x,
    "--base": token.base,
    "--fs": token.fontSize,
    ...(token.chipW ? { "--chip-w": token.chipW } : {}),
    ...(token.justifyW ? { "--jw": token.justifyW } : {}),
  } as CSSProperties;
  return (
    <p
      className={`fc-replica__text fc-replica__text--${token.kind} fc-replica__text--${token.align}${token.italic ? " fc-replica__text--italic" : ""}${token.justifyW ? " fc-replica__text--justify" : ""}`}
      data-token-kind={token.kind}
      data-fit-w={token.fitW}
      data-fit-cap={token.fitCap}
      data-fit-group={token.fitGroup}
      data-fit-pitch={token.pitch ? (token.pitch * (token.pitchShare ?? PITCH_SHARE)) / token.fontSize : undefined}
      data-fit-max={token.fitMax ?? MAX_GROW[token.kind] ?? 1.04}
      style={style}
    >
      <span className="fc-replica__ink">
        {token.segments.map((segment, index) => (
          <span key={index} style={{ color: inkFor(token, segment.color) }} data-bold={segment.bold || undefined} data-emph={segment.emph || undefined}>
            {segment.text}
          </span>
        ))}
      </span>
    </p>
  );
}

/**
 * One Flip Chart sheet as an exact positional replica of the printed sheet,
 * finished in the owner's reference style (paper, spiral, embossed letter
 * medallion) with each sheet's printed colours. See src/lib/flipchart-replica.ts.
 */
export function FlipchartReplicaSheet({ pageNumber, decorative = false }: { pageNumber: number; decorative?: boolean }) {
  const sheet = useMemo(() => getReplicaSheet(pageNumber), [pageNumber]);
  const sheetRef = useRef<HTMLDivElement>(null);

  // Fit every text to the width the printed sheet gives it. The ratio is
  // independent of the on-screen size (everything scales by --u), so it is
  // measured once per sheet and again when web fonts finish loading.
  useLayoutEffect(() => {
    const root = sheetRef.current;
    if (!root) return;
    const fit = () => {
      const unit = root.clientWidth / 1000;
      if (!unit) return;
      const texts = [...root.querySelectorAll<HTMLElement>(".fc-replica__text[data-fit-w]")];
      texts.forEach((el) => el.style.removeProperty("--fit"));
      // Measure layout widths (offsetWidth ignores the page-turn transform),
      // text only: chips' padding/min-width are switched off while measuring.
      root.classList.add("fc-replica__sheet--measuring");
      const naturals = new Map<HTMLElement, number>();
      for (const el of texts) {
        const ink = el.firstElementChild as HTMLElement | null;
        if (ink) naturals.set(el, ink.offsetWidth);
      }
      root.classList.remove("fc-replica__sheet--measuring");
      const ratios = new Map<HTMLElement, number>();
      const caps = new Map<HTMLElement, number>();
      for (const el of texts) {
        const natural = naturals.get(el) ?? 0;
        const target = Number(el.dataset.fitW) * unit;
        if (!(natural > 0) || !(target > 0)) continue;
        const cap = Number(el.dataset.fitCap) * unit;
        const ratio = Math.max(0.6, Math.min(Number(el.dataset.fitMax) || 1, target / natural));
        ratios.set(el, ratio);
        const pitchCap = Number(el.dataset.fitPitch) || Infinity;
        if (cap > 0 || pitchCap < Infinity) caps.set(el, Math.min(cap > 0 ? cap / natural : Infinity, pitchCap));
      }
      // One size per group (median), never wider than the card allows.
      const groups = new Map<string, number[]>();
      for (const [el, ratio] of ratios) {
        const key = el.dataset.fitGroup;
        if (key) groups.set(key, [...(groups.get(key) ?? []), ratio]);
      }
      const groupRatio = new Map<string, number>();
      for (const [key, list] of groups) groupRatio.set(key, [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)]!);
      const final = new Map<HTMLElement, number>();
      for (const [el, ratio] of ratios) {
        const key = el.dataset.fitGroup;
        final.set(el, Math.min(key ? groupRatio.get(key)! : ratio, caps.get(el) ?? Infinity));
      }
      // Keep a group even: if a cap forced one line smaller, use that size for all.
      const groupMin = new Map<string, number>();
      for (const [el, ratio] of final) {
        const key = el.dataset.fitGroup;
        if (key && caps.has(el)) groupMin.set(key, Math.min(groupMin.get(key) ?? Infinity, ratio));
      }
      for (const [el, ratio] of final) {
        const key = el.dataset.fitGroup;
        el.style.setProperty("--fit", String(Math.min(ratio, key ? groupMin.get(key) ?? Infinity : Infinity)));
      }
    };
    fit();
    let cancelled = false;
    document.fonts?.ready.then(() => { if (!cancelled) fit(); }).catch(() => undefined);
    return () => { cancelled = true; };
  }, [sheet]);

  if (!sheet) return null;
  const colors = SOURCE_COLORS[String(pageNumber)] ?? {};
  const crescentLight = colors.crescentLight ?? "#e6dcef";
  const crescentEdge = colors.crescentEdge ?? colors.crescentLight ?? "#c9b8dc";
  const gradientId = `fc-replica-crescent-${pageNumber}${decorative ? "-thumb" : ""}`;
  const fadeId = `${gradientId}-fade`;
  const fade = sheet.crescent?.fade;

  if (sheet.fullSheet) {
    const original = sheet.fullSheet;
    return (
      <div className="fc-replica" data-replica-page={pageNumber} aria-hidden={decorative || undefined}>
        <div ref={sheetRef} className="fc-replica__sheet fc-replica__sheet--full-source"
          data-testid="flipchart-replica-sheet" data-source-sha256={original.sha256}
          style={{ "--sheet-h": sheet.height } as CSSProperties}>
          <OriginalSheet key={original.src} {...original} decorative={decorative} />
          {!decorative && <div className="sr-only" data-source-transcript="true">
            {sheet.tokens.map(token => <p key={token.id}>{token.text}</p>)}
          </div>}
        </div>
      </div>
    );
  }

  return (
    <div className="fc-replica" data-replica-page={pageNumber}>
      <div
        ref={sheetRef}
        className="fc-replica__sheet"
        data-testid="flipchart-replica-sheet"
        style={{ "--sheet-h": sheet.height } as CSSProperties}
      >
        <div className="fc-replica__spiral" aria-hidden="true" />
        <div className="fc-replica__canvas">
          {sheet.panels.map((panel) => (
            <div
              key={`panel-${panel.id}`}
              aria-hidden="true"
              className={`fc-replica__panel fc-replica__panel--${panel.kind}`}
              data-tone={panel.tone}
              style={box(panel.x, panel.y, panel.w, panel.h, { "--panel": panel.color, ...bandStyle(pageNumber, panel, sheet.panels) })}
            />
          ))}

          {sheet.dividers.map((bar, index) => (
            <div
              key={`divider-${index}`}
              aria-hidden="true"
              className="fc-replica__divider"
              style={box(bar.x, bar.y, bar.w, bar.h, {
                "--bar": `linear-gradient(180deg, ${bar.stops.map((stop, i) => `${stop} ${[4, 15, 35, 50, 65, 85, 96][i] ?? 100}%`).join(", ")})`,
              })}
            />
          ))}

          {sheet.crescent && (
            <svg
              className="fc-replica__crescent"
              aria-hidden="true"
              focusable="false"
              viewBox={`${sheet.crescent.x} ${sheet.crescent.y} ${sheet.crescent.w} ${sheet.crescent.h}`}
              style={box(sheet.crescent.x, sheet.crescent.y, sheet.crescent.w, sheet.crescent.h)}
            >
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0.2" stopColor={crescentLight} />
                  <stop offset="1" stopColor={crescentEdge} />
                </linearGradient>
                {fade && (
                  <>
                    {/* The printed moon's ends fade into the paper. */}
                    <linearGradient id={`${fadeId}-ramp`} gradientUnits="userSpaceOnUse" x1="0" y1={fade[0]} x2="0" y2={fade[1]}>
                      <stop offset="0" stopColor="#000" />
                      <stop offset="0.09" stopColor="#fff" />
                      <stop offset="0.91" stopColor="#fff" />
                      <stop offset="1" stopColor="#000" />
                    </linearGradient>
                    <mask id={fadeId} maskUnits="userSpaceOnUse" x={sheet.crescent.x} y={fade[0]} width={sheet.crescent.w} height={fade[1] - fade[0]}>
                      <rect x={sheet.crescent.x} y={fade[0]} width={sheet.crescent.w} height={fade[1] - fade[0]} fill={`url(#${fadeId}-ramp)`} />
                    </mask>
                  </>
                )}
              </defs>
              <path d={sheet.crescent.path} fill={`url(#${gradientId})`} mask={fade ? `url(#${fadeId})` : undefined} />
            </svg>
          )}

          {sheet.medallions.map((medallion) => {
            const letter = sheet.tokens.find((token) => token.id === medallion.tokenId)?.text.trim() ?? "";
            const printed = RING_COLORS[String(pageNumber)]?.[letter];
            if (!printed) return null;
            return (
            <div
              key={`medallion-${medallion.tokenId}`}
              aria-hidden="true"
              className={`fc-replica__medallion fc-replica__medallion--${medallion.kind}`}
              style={box(
                medallion.cx - medallion.d / 2,
                medallion.cy - medallion.d / 2,
                medallion.d,
                medallion.d,
                { "--ring": printed.ring, "--centre": printed.centre },
              )}
            />
            );
          })}

          {/* Pictures and texts share one DOM sequence in reading order, so a
              screen reader meets each picture beside its word; CSS z-index
              keeps the pictures under the text. */}
          {replicaReadingOrder(sheet).map((item) =>
            item.kind === "token" ? (
              <Token key={item.token.id} token={item.token} />
            ) : (
              <figure
                key={item.art.src}
                className={`fc-replica__art${item.art.scene ? " fc-replica__art--scene" : ""}`}
                style={box(item.art.x, item.art.y, item.art.w, item.art.h, {
                  "--clip-t": item.art.clip[0],
                  "--clip-r": item.art.clip[1],
                  "--clip-b": item.art.clip[2],
                  "--clip-l": item.art.clip[3],
                })}
              >
                <LivingIllustration
                  src={item.art.src}
                  alt={decorative ? "" : item.art.word}
                  static={decorative || item.art.motionDisabled}
                  loading={decorative ? "lazy" : "eager"}
                  className="fc-replica__living"
                />
              </figure>
            ),
          )}
        </div>
        {!decorative && (
          <div className="fc-native-board__pagenum fc-replica__pagenum" aria-hidden="true">
            {pageNumber - 2}
          </div>
        )}
      </div>
    </div>
  );
}
