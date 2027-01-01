// The chess board (3.87), shared by playing, analysis, Lichess games and the daily puzzle. Looks and behaves like
// the Lichess board: tap a piece and a square, or drag it; the last move is green, moves slide, arrows show ideas.
import { ratingGlyph } from "./rating";
import { RATING_COLOR, type Rating } from "../../../lib/chess-rating";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { t } from "../../../lib/i18n";
import { chInCheck, chMoves, sqName, type ChMove, type Chess, type Promo, type Side } from "../../../lib/minigames3";
import { sfx } from "../fx";
import { portalRoot } from "../shared";

const BASE = location.href.split("#")[0].split("?")[0];
export const pieceUrl = (p: string) => new URL(`minigames/chess/${p === p.toUpperCase() ? "w" : "b"}${p.toLowerCase()}.svg`, BASE).href;
export const PIECE_NAMES: Record<string, string> = { p: "Bauer", n: "Springer", b: "Läufer", r: "Turm", q: "Dame (Figur)", k: "König" };
const sideOf = (p: string): Side | null => (p === "." ? null : p === p.toUpperCase() ? "w" : "b");

export interface Arrow { from: number; to: number; color?: "green" | "blue" | "red"; /** a small number at the arrow head (1 = best) */ n?: number }
interface Props {
  s: Chess; flip?: boolean;
  /** The side the user may move for (`"both"` on one device); omit for a board you can only look at. */
  moveFor?: Side | "both"; onMove?: (m: ChMove) => void;
  arrows?: Arrow[];
  /** A small badge on a square, e.g. "??" for a blunder. */
  badge?: { sq: number; text: string; tone: "inaccuracy" | "mistake" | "blunder" | "good" } | null;
  /** The side that may queue one premove while it is the opponent's turn (cancel: right-click or tap an empty square). */
  premove?: Side; pre?: { from: number; to: number } | null; onPremove?: (m: ChMove | null) => void;
  /** Pulsing rings on squares (what the explanation talks about). */
  marks?: { sq: number; tone: "good" | "bad" | "info" }[];
  /** Chess.com-style rating icon on the target square of the last move; the two squares of that move take its colour. */
  rating?: { sq: number; r: Rating } | null;
  className?: string;
}

export function Board({ s, flip = false, moveFor, onMove, arrows = [], badge, rating, premove, pre, onPremove, marks, className = "" }: Props) {
  const [sel, setSel] = useState<number | null>(null);
  const [promo, setPromo] = useState<ChMove[] | null>(null);
  const [drag, setDrag] = useState<{ from: number; size: number } | null>(null);
  const dragEl = useRef<HTMLImageElement | null>(null);
  const dragPos = useRef({ x: 0, y: 0 });
  const dropped = useRef(-1), picked = useRef(-1), dragEnd = useRef(0);
  const canMove = !!moveFor && !s.over && (moveFor === "both" || moveFor === s.turn);
  const canPre = !canMove && !!premove && !!onPremove && !s.over && s.turn !== premove;
  const active = canMove || canPre;
  const legal = useMemo(() => (canMove ? chMoves(s) : canPre ? chMoves({ ...s, turn: premove!, ep: -1 }) : []), [s, canMove, canPre, premove]);
  useEffect(() => { setSel(null); setPromo(null); }, [s]);
  const targets = sel === null ? [] : legal.filter((m) => m.from === sel);
  const play = (m: ChMove) => { setSel(null); setPromo(null); if (canPre) onPremove?.(m); else onMove?.(m); };

  const squareAt = (x: number, y: number) => {
    const el = document.elementsFromPoint(x, y).find((e) => (e as HTMLElement).dataset?.sq !== undefined) as HTMLElement | undefined;
    return el ? Number(el.dataset.sq) : -1;
  };
  const startDrag = (e: React.PointerEvent<HTMLButtonElement>, i: number) => {
    if (promo || e.button > 0 || !legal.some((m) => m.from === i)) return;
    const size = e.currentTarget.getBoundingClientRect().width, x0 = e.clientX, y0 = e.clientY;
    picked.current = -1;
    if (sel !== i) { setSel(i); sfx("tap"); picked.current = i; }
    let on = false;
    const move = (ev: PointerEvent) => {
      if (!on && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return;
      on = true; dragPos.current = { x: ev.clientX, y: ev.clientY };
      // the lifted piece follows the finger directly (no re-render of 64 squares per pointer move – that was the lag)
      if (dragEl.current) { dragEl.current.style.left = ev.clientX + "px"; dragEl.current.style.top = ev.clientY + "px"; } else setDrag({ from: i, size });
    };
    const up = (ev: PointerEvent) => {
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up);
      setDrag(null); dragEl.current = null;
      if (!on) return;
      dragEnd.current = performance.now();
      const to = ev.type === "pointerup" ? squareAt(ev.clientX, ev.clientY) : -1;
      const ms = legal.filter((m) => m.from === i && m.to === to);
      if (ms.length > 1) { setPromo(ms); return; }
      if (ms.length === 1) { dropped.current = s.keys.length; play(ms[0]); return; }
      if (to !== i) setSel(null);
    };
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
  };
  const tap = (i: number) => {
    if (performance.now() - dragEnd.current < 350) return;
    if (picked.current === i) { picked.current = -1; return; }
    picked.current = -1;
    if (promo || !active) return;
    if (canPre && pre && sel === null && !legal.some((m) => m.from === i)) { onPremove?.(null); return; }
    if (sel !== null) {
      const ms = targets.filter((m) => m.to === i);
      if (ms.length > 1) { setPromo(ms); return; }
      if (ms.length === 1) { play(ms[0]); return; }
    }
    if (sel !== i && legal.some((m) => m.from === i)) { setSel(i); sfx("tap"); } else setSel(null);
  };

  const check = !s.over ? chInCheck(s) : s.over.why === "mate";
  const kingAt = s.b.indexOf(s.turn === "w" ? "K" : "k");
  // board coordinates in units of one square, for arrows and badges
  const at = (i: number) => { const r = i >> 3, c = i & 7; return flip ? { x: 7 - c + 0.5, y: 7 - r + 0.5 } : { x: c + 0.5, y: r + 0.5 }; };
  const animate = !!s.last && s.keys.length !== dropped.current + 1; // a dragged piece is already there

  return (
    <div className={`ch-board ${flip ? "flip" : ""} ${active ? "live" : ""} ${rating ? "rated" : ""} ${className}`} style={rating ? ({ "--lc": RATING_COLOR[rating.r] } as CSSProperties) : undefined} onContextMenu={pre ? (e) => { e.preventDefault(); onPremove?.(null); } : undefined}>
      {Array.from({ length: 64 }, (_, k) => {
        const i = flip ? 63 - k : k, p = s.b[i], r = i >> 3, c = i & 7;
        const tg = targets.find((m) => m.to === i);
        const last = s.last && (s.last.from === i || s.last.to === i);
        const moved = s.last?.to === i && animate;
        const style = moved ? { "--dx": ((s.last!.from & 7) - c) * (flip ? -1 : 1), "--dy": ((s.last!.from >> 3) - r) * (flip ? -1 : 1) } as CSSProperties : undefined;
        const canPick = active && legal.some((m) => m.from === i);
        return (
          <button key={i} type="button" className={`ch-sq ${(r + c) % 2 ? "d" : "l"} ${sel === i ? "sel" : ""} ${last ? "last" : ""} ${pre && (pre.from === i || pre.to === i) ? "pre" : ""} ${marks?.find((x) => x.sq === i) ? `mk mk-${marks.find((x) => x.sq === i)!.tone}` : ""} ${check && i === kingAt ? "check" : ""} ${tg ? (p !== "." || (s.ep === i && sel !== null && s.b[sel].toLowerCase() === "p") ? "cap" : "dot") : ""} ${canPick ? "pick" : ""}`}
            data-sq={i} onPointerDown={(e) => startDrag(e, i)} onClick={() => tap(i)} tabIndex={active ? 0 : -1}
            aria-label={`${sqName(i)}${p !== "." ? `: ${t(sideOf(p) === "w" ? "Weiß" : "Schwarz")} ${t(PIECE_NAMES[p.toLowerCase()])}` : ""}`}>
            {k % 8 === 0 && <small className="ch-rank">{8 - r}</small>}
            {k >= 56 && <small className="ch-file">{"abcdefgh"[c]}</small>}
            {p !== "." && <img key={moved ? `m${s.keys.length}` : "p"} className={`ch-piece ${moved ? "moved" : ""} ${drag && drag.from === i ? "ghost" : ""}`} style={style} src={pieceUrl(p)} alt="" draggable={false} />}
          </button>
        );
      })}
      {(arrows.length > 0 || badge || rating) && (
        <svg className="ch-arrows" viewBox="0 0 8 8" aria-hidden="true">
          <defs>{(["green", "blue", "red"] as const).map((c) => <marker key={c} id={`ch-ah-${c}`} markerUnits="userSpaceOnUse" viewBox="0 0 4 4" markerWidth=".5" markerHeight=".5" refX="2.6" refY="2" orient="auto"><path d="M0,0 L4,2 L0,4 z" className={`ch-ah ${c}`} /></marker>)}</defs>
          {arrows.map((a, k) => { const f = at(a.from), to = at(a.to), dx = to.x - f.x, dy = to.y - f.y, len = Math.hypot(dx, dy) || 1, cut = 0.3;
            return <line key={k} className={`ch-arrow ${a.color ?? "green"}`} x1={f.x} y1={f.y} x2={to.x - (dx / len) * cut} y2={to.y - (dy / len) * cut} markerEnd={`url(#ch-ah-${a.color ?? "green"})`} pathLength={1} />; })}
          {arrows.filter((a) => a.n).map((a, k) => { const to = at(a.to); return <g key={`n${k}`} className={`ch-an ${a.color ?? "green"}`}><circle cx={to.x} cy={to.y} r=".2" /><text x={to.x} y={to.y}>{a.n}</text></g>; })}
          {rating && (rating.r === "brilliant" || rating.r === "great") && (() => {
            const p = at(rating.sq), col = RATING_COLOR[rating.r], lab = t(rating.r === "brilliant" ? "Brillant" : "Großartig").toUpperCase() + (rating.r === "brilliant" ? " !!" : " !");
            const w = 0.17 * lab.length + 0.3, lx = Math.min(Math.max(p.x - w / 2, 0.05), 8 - w - 0.05), ly = p.y - 0.78 < 0.05 ? p.y + 0.55 : p.y - 0.78;
            return <g key={`${s.san.length}-${rating.sq}`} className="ch-ripple" style={{ "--rc": col } as CSSProperties}>
              <rect className="ch-dim" x="0" y="0" width="8" height="8" />
              {Array.from({ length: 64 }, (_, i) => { const x = flip ? 7 - (i & 7) : i & 7, y = flip ? 7 - (i >> 3) : i >> 3, d = Math.abs(x + 0.5 - p.x) + Math.abs(y + 0.5 - p.y);
                return <rect key={i} className="ch-rip" x={x} y={y} width="1" height="1" style={{ "--d": d } as CSSProperties} />; })}
              <g className="ch-tag"><rect x={lx} y={ly} width={w} height="0.4" rx="0.2" fill={col} /><text x={lx + w / 2} y={ly + 0.285} textAnchor="middle" fontSize="0.24" fontWeight="800" fill="#fff" fontFamily="system-ui,sans-serif">{lab}</text></g>
            </g>;
          })()}
          {rating && (rating.r === "best" || rating.r === "excellent" || rating.r === "only" || rating.r === "great" || rating.r === "brilliant") && (() => {
            const p = at(rating.sq), col = RATING_COLOR[rating.r], n = rating.r === "best" || rating.r === "excellent" ? 10 : 16;
            return <g key={`b${s.san.length}-${rating.sq}`} className="ch-burst" style={{ "--rc": col } as CSSProperties}>
              <circle className="ch-shock" cx={p.x} cy={p.y} r=".5" />
              {Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, d = 0.9 + (i % 3) * 0.35;
                return <circle key={i} className="ch-spark" cx={p.x} cy={p.y} r={i % 2 ? ".07" : ".1"} style={{ "--x": `${Math.cos(a) * d}px`, "--y": `${Math.sin(a) * d}px`, animationDelay: `${(i % 4) * 25}ms` } as CSSProperties} />; })}
            </g>;
          })()}
          {rating && (() => { const p = at(rating.sq); return <g transform={`translate(${p.x + 0.12} ${p.y - 0.62}) scale(${0.5 / 24})`}><g className="ch-rate"><circle cx="12" cy="12" r="13.5" fill="#fff" opacity=".92" />{ratingGlyph(rating.r)}</g></g>; })()}
          {badge && (() => { const p = at(badge.sq); return <g className={`ch-badge ${badge.tone}`}><circle cx={p.x + 0.36} cy={p.y - 0.36} r="0.2" /><text x={p.x + 0.36} y={p.y - 0.36}>{badge.text}</text></g>; })()}
        </svg>
      )}
      {promo && (
        <div className="ch-promo" role="dialog" aria-label={t("Umwandeln in")}>
          <b>{t("Umwandeln in")}</b>
          <div>{(["q", "r", "b", "n"] as Promo[]).map((q) => { const m = promo.find((x) => x.promo === q); const pc = (canPre ? premove : s.turn) === "w" ? q.toUpperCase() : q; return m && <button key={q} type="button" onClick={() => play(m)} aria-label={t(PIECE_NAMES[q])}><img src={pieceUrl(pc)} alt="" draggable={false} /></button>; })}</div>
          <button type="button" className="ch-promo-x" onClick={() => { setPromo(null); setSel(null); }}>{t("Abbrechen")}</button>
        </div>
      )}
      {drag && createPortal(<img ref={dragEl} className="ch-drag" src={pieceUrl(s.b[drag.from])} alt="" style={{ left: dragPos.current.x, top: dragPos.current.y, width: drag.size, height: drag.size }} />, portalRoot())}
    </div>
  );
}
