// Building blocks of the chess page (3.87): player bar with clock, evaluation bar and graph, move table, move navigation.
import { useEffect, useRef, type ReactNode } from "react";
import { ChevronFirst, ChevronLast, ChevronLeft, ChevronRight, FlipVertical2 } from "lucide-react";
import { t } from "../../../lib/i18n";
import { winPct, type Judgment } from "../../../lib/chess-pgn";
import { RATING_LABEL, type Rating } from "../../../lib/chess-rating";
import { RatingIcon } from "./rating";
import type { Side } from "../../../lib/minigames3";
import { pieceUrl, PIECE_NAMES } from "./Board";

const VAL: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9 };
export const MARK: Record<Judgment, string> = { inaccuracy: "?!", mistake: "?", blunder: "??" };
export const JUDGE_LABEL: Record<Judgment, string> = { inaccuracy: "Ungenauigkeit", mistake: "Fehler", blunder: "Patzer" };

export function clockText(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000)), m = Math.floor(s / 60);
  return ms < 10000 ? `${m}:${String(s % 60).padStart(2, "0")}.${Math.floor((Math.max(0, ms) % 1000) / 100)}` : `${m}:${String(s % 60).padStart(2, "0")}`;
}

/** The bar above/below the board: name, rating, captured pieces with material lead, clock. */
export function PlayerBar({ side, name, rating, took, lead, active, clock, extra }: { side: Side; name: ReactNode; rating?: number | string; took: string[]; lead: number; active?: boolean; clock?: number | null; extra?: ReactNode }) {
  return (
    <div className={`chx-pbar ${side} ${active ? "on" : ""}`}>
      <span className={`chx-dot ${side}`} aria-hidden="true" />
      <b className="chx-pname">{name}</b>{rating !== undefined && <span className="chx-rating">{rating}</span>}
      <span className="chx-took" aria-label={t("Geschlagen")}>{took.map((p, k) => <img key={k} src={pieceUrl(p)} alt={t(PIECE_NAMES[p.toLowerCase()])} draggable={false} />)}{lead > 0 && <em>+{lead}</em>}</span>
      {extra}
      {clock != null && <span className={`chx-clock ${active ? "run" : ""} ${clock < 20000 ? "low" : ""}`}>{clockText(clock)}</span>}
    </div>
  );
}
export const material = (took: { w: string[]; b: string[] }) => took.w.reduce((n, p) => n + VAL[p], 0) - took.b.reduce((n, p) => n + VAL[p.toLowerCase()], 0);

export function evalText(e: { cp?: number | null; mate?: number | null } | null | undefined) {
  if (!e) return "–";
  if (e.mate != null) return e.mate === 0 ? "#" : `${e.mate > 0 ? "" : "-"}M${Math.abs(e.mate)}`;
  const v = (e.cp ?? 0) / 100;
  return `${v > 0 ? "+" : ""}${v.toFixed(1)}`;
}

/** Vertical bar like Lichess: white share = White's winning chances. */
export function EvalBar({ e, flip }: { e: { cp?: number | null; mate?: number | null } | null; flip?: boolean }) {
  const w = e ? (e.mate ? (e.mate > 0 ? 100 : 0) : winPct(e.cp ?? 0)) : 50;
  return (
    <div className={`chx-evalbar ${flip ? "flip" : ""}`} role="img" aria-label={`${t("Bewertung")} ${evalText(e)}`}>
      <div className="chx-evalbar-w" style={{ "--w": `${w}%` } as React.CSSProperties} />
      <span className={`chx-evalbar-t ${w >= 50 ? "w" : "b"}`}>{evalText(e).replace("+", "")}</span>
    </div>
  );
}

/** The area chart of the game (White's winning chances per move); tap to jump. */
export function EvalGraph({ cps, cur, onPick, marks }: { cps: (number | null)[]; cur: number; onPick: (ply: number) => void; marks: (Judgment | null)[] }) {
  const n = Math.max(1, cps.length - 1), W = 600, H = 120;
  const pts = cps.map((c, i) => [(i / n) * W, c == null ? null : H - (winPct(c) / 100) * H] as const);
  const known = pts.filter((p): p is readonly [number, number] => p[1] != null);
  const line = known.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("");
  const area = known.length ? `${line}L${known[known.length - 1][0].toFixed(1)},${H}L0,${H}Z` : "";
  const pick = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    onPick(Math.max(0, Math.min(cps.length - 1, Math.round(((e.clientX - r.left) / r.width) * n))));
  };
  return (
    <svg className="chx-graph" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" onPointerDown={pick} onPointerMove={(e) => e.buttons && pick(e)} role="img" aria-label={t("Verlauf der Bewertung")}>
      <rect width={W} height={H} className="chx-graph-bg" />
      {area && <path d={area} className="chx-graph-area" />}
      <line x1="0" x2={W} y1={H / 2} y2={H / 2} className="chx-graph-mid" />
      {line && <path d={line} className="chx-graph-line" />}
      {marks.map((m, i) => { const p = pts[i + 1]; return m && p && p[1] != null && <circle key={i} cx={p[0]} cy={p[1]} r={m === "blunder" ? 5 : 4} className={`chx-graph-mark ${m}`} />; })}
      <line x1={(cur / n) * W} x2={(cur / n) * W} y1="0" y2={H} className="chx-graph-cur" />
    </svg>
  );
}

/** Moves in two columns like Lichess; the current one highlighted, judgments marked. */
export function MoveTable({ san, cur, onPick, marks = [], startBlack = false, firstNo = 1, empty }: { san: string[]; cur: number; onPick?: (ply: number) => void; marks?: (Rating | null)[]; startBlack?: boolean; firstNo?: number; empty?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { const box = ref.current, el = box?.querySelector(".cur") as HTMLElement | null;
    // only the list itself moves – scrollIntoView would drag the whole page along (the screen "wiped" down with every move on the phone)
    if (box && el) { const top = el.offsetTop - box.offsetTop; if (top < box.scrollTop) box.scrollTop = top; else if (top + el.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = top + el.offsetHeight - box.clientHeight; } }, [cur, san.length]);
  const cells: (number | null)[] = startBlack ? [null, ...san.map((_, i) => i)] : san.map((_, i) => i);
  const rows = Array.from({ length: Math.ceil(cells.length / 2) }, (_, k) => [cells[k * 2], cells[k * 2 + 1]]);
  const cell = (i: number | null | undefined) => {
    if (i == null) return <span className="chx-mv empty">{i === null ? "…" : ""}</span>;
    const m = marks[i];
    return <button type="button" className={`chx-mv ${cur === i + 1 ? "cur" : ""} ${m ?? ""}`} onClick={() => onPick?.(i + 1)} disabled={!onPick}>{san[i]}{m && m !== "good" && <RatingIcon r={m} size={14} title={t(RATING_LABEL[m])} />}</button>;
  };
  return (
    <div className="chx-moves" ref={ref} aria-label={t("Züge")}>
      {rows.length ? rows.map(([a, b], k) => <div key={k} className="chx-row"><i>{k + firstNo}</i>{cell(a)}{cell(b)}</div>) : <p className="chx-moves-empty">{empty ?? t("Noch keine Züge")}</p>}
    </div>
  );
}

/** ⏮ ◀ ▶ ⏭ and turning the board; arrow keys work too. */
export function MoveNav({ cur, max, onGo, onFlip, children }: { cur: number; max: number; onGo: (ply: number) => void; onFlip?: () => void; children?: ReactNode }) {
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest("input, textarea, select")) return;
      if (e.key === "ArrowLeft") { onGo(Math.max(0, cur - 1)); e.preventDefault(); }
      else if (e.key === "ArrowRight") { onGo(Math.min(max, cur + 1)); e.preventDefault(); }
      else if (e.key === "Home") onGo(0); else if (e.key === "End") onGo(max);
    };
    window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key);
  }, [cur, max, onGo]);
  return (
    <div className="chx-nav" role="group" aria-label={t("Durch die Züge blättern")}>
      <button type="button" onClick={() => onGo(0)} disabled={cur <= 0} aria-label={t("Zum Anfang")}><ChevronFirst size={18} /></button>
      <button type="button" onClick={() => onGo(cur - 1)} disabled={cur <= 0} aria-label={t("Zug zurück")}><ChevronLeft size={20} /></button>
      <button type="button" onClick={() => onGo(cur + 1)} disabled={cur >= max} aria-label={t("Zug vor")}><ChevronRight size={20} /></button>
      <button type="button" onClick={() => onGo(max)} disabled={cur >= max} aria-label={t("Zum Ende")}><ChevronLast size={18} /></button>
      {onFlip && <button type="button" onClick={onFlip} aria-label={t("Brett drehen")} title={t("Brett drehen")}><FlipVertical2 size={17} /></button>}
      {children}
    </div>
  );
}
