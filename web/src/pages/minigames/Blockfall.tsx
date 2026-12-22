// Blockfall (3.88): falling blocks with hold, three upcoming pieces, ghost piece, levels and a high score.
// Keys: ←/→ move, ↑ or X turn, Z turn back, ↓ faster, Space drop, C or Shift hold, P pause. On phones: the buttons under the field.
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ChevronsDown, Pause, Play, RotateCcw, RotateCw, Archive, Crown } from "lucide-react";
import { t } from "../../lib/i18n";
import { Button } from "../../components/ui";
import { ttFits, TT_H, TT_PIECES, TT_W, ttCells, ttDown, ttGhost, ttHard, ttHold, ttInterval, ttMove, ttNew, ttRotate, ttGarbage, type Tt } from "../../lib/minigames6";
import { Shell } from "./Shell";
import { ScoreDuel, type DuelOut } from "./ScoreDuel";
import { seeded, type Rng } from "../../lib/minigames";
import type { DuelRow } from "../../lib/duel";
import { Seg, Stat, buzz, useStored } from "./shared";
import { sfx } from "./fx";
import { focusField, prep, useFit } from "./canvas";

type Phase = "ready" | "play" | "pause" | "over";
const CELL = 10;

function drawCell(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, alpha = 1, size = CELL) {
  ctx.globalAlpha = alpha;
  const b = size * 0.16;
  ctx.fillStyle = color; ctx.fillRect(x + 0.2, y + 0.2, size - 0.4, size - 0.4);
  ctx.fillStyle = "rgba(255,255,255,.42)"; ctx.beginPath(); ctx.moveTo(x + 0.2, y + 0.2); ctx.lineTo(x + size - 0.2, y + 0.2); ctx.lineTo(x + size - 0.2 - b, y + b); ctx.lineTo(x + b, y + b); ctx.lineTo(x + b, y + size - 0.2 - b); ctx.lineTo(x + 0.2, y + size - 0.2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,.34)"; ctx.beginPath(); ctx.moveTo(x + size - 0.2, y + size - 0.2); ctx.lineTo(x + 0.2, y + size - 0.2); ctx.lineTo(x + b, y + size - 0.2 - b); ctx.lineTo(x + size - 0.2 - b, y + size - 0.2 - b); ctx.lineTo(x + size - 0.2 - b, y + b); ctx.lineTo(x + size - 0.2, y + 0.2); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1;
}

function MiniPiece({ k, dim }: { k: number | null; dim?: boolean }) {
  if (k === null) return <div className="tt-mini empty" />;
  const p = TT_PIECES[k], n = p.n;
  return (
    <svg className={`tt-mini ${dim ? "dim" : ""}`} viewBox={`-0.4 -0.4 ${Math.max(n, 3) + 0.8} ${Math.max(n, 3) + 0.8}`} aria-label={p.name}>
      {p.cells.map(([x, y], i) => <rect key={i} x={x + (n === 2 ? 0.5 : 0) + (n === 4 ? 0 : 0)} y={y + (n === 4 ? 0 : 0.5)} width={0.9} height={0.9} rx={0.18} fill={p.color} />)}
    </svg>
  );
}

/** The others' boards next to the own one. */
function OtherBoards({ list }: { list: DuelRow[] }) {
  return <>{list.slice(0, 3).map((r) => { const b = typeof (r.v as View)?.b === "string" ? (r.v as View).b : ""; return (
    <div key={r.seat} className={`tt-box tt-other ${r.over || r.gone ? "out" : ""}`}><small>{r.name}</small>
      <svg viewBox={`0 0 ${TT_W} ${TT_H}`} role="img" aria-label={t("Feld von {n}", { n: r.name })}>{[...b].map((c, i) => c === "0" ? null : <rect key={i} x={i % TT_W} y={Math.floor(i / TT_W)} width={0.94} height={0.94} fill={TT_PIECES[+c - 1]?.color ?? "#64748b"} />)}</svg></div>); })}</>;
}
/** b: the board as digits, a: rows sent to the others so far in this match. */
interface View { b: string; a: number }

export default function Blockfall() {
  const [best, setBest] = useStored("pgl.mg.tt.best", 0);
  const [start, setStart] = useStored<number>("pgl.mg.tt.start", 1);
  const [phase, setPhase] = useState<Phase>("ready");
  const [view, setView] = useState<Tt>(() => ttNew());
  const st = useRef<Tt>(view), phaseRef = useRef<Phase>("ready"), acc = useRef(0), lockT = useRef(0), resets = useRef(0), [msg, setMsg] = useState<{ t: string; k: number } | null>(null), fx = useRef<{ x: number; y: number; vx: number; vy: number; life: number; c: string }[]>([]);
  const wrap = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const { cw, ch } = useFit(wrap, TT_W * CELL, TT_H * CELL, 330);
  const rng = useRef<Rng>(Math.random), holes = useRef<Rng>(Math.random), duelRef = useRef(false), [duel, setDuel] = useState(false), others: DuelOut = useRef<DuelRow[]>([]), [boards, setBoards] = useState<DuelRow[]>([]), sentRows = useRef(0), took = useRef(new Map<number, number>());
  useEffect(() => { const id = window.setInterval(() => setBoards((b) => (others.current.length || b.length ? [...others.current] : b)), 200); return () => window.clearInterval(id); }, []);
  /** Rows the others sent arrive when the own piece has landed. */
  const garbage = (s: Tt): Tt => {
    if (!duelRef.current || s.over) return s;
    let n = 0; for (const o of others.current) { const a = Number((o.v as View)?.a) || 0, had = took.current.get(o.seat) ?? 0; if (a > had) { n += a - had; took.current.set(o.seat, a); } }
    if (n) { sfx("boom"); buzz(60); setMsg({ t: `+${Math.min(n, 8)} ${t("Reihen")}`, k: Date.now() }); setTimeout(() => setMsg(null), 900); }
    return n ? ttGarbage(s, Math.min(n, 8), holes.current) : s;
  };
  const setPh = (p: Phase) => { phaseRef.current = p; setPhase(p); };

  const sync = (s: Tt) => { st.current = s; setView(s); };
  const after = useCallback((q: Tt, locked: boolean, cleared = false) => {
    let s = q; if (locked) { if (duelRef.current) sentRows.current += [0, 0, 1, 2, 4][Math.min(4, s.cleared.length)]; s = { ...garbage(s), cleared: q.cleared }; }
    sync(s);
    if (locked) {
      sfx(s.cleared.length ? (s.cleared.length >= 4 ? "win" : "flip") : "drop");
      if (s.cleared.length) { setMsg({ t: ["", t("Einfach"), t("Doppelt"), t("Dreifach"), "TETRIS!"][Math.min(4, s.cleared.length)] + (s.combo > 1 ? ` · ${t("Serie")} ×${s.combo - 1}` : ""), k: Date.now() }); setTimeout(() => setMsg(null), 900); buzz(30); for (const row of s.cleared) for (let i = 0; i < 14; i++) fx.current.push({ x: Math.random() * TT_W * CELL, y: row * CELL + 5, vx: (Math.random() - 0.5) * 60, vy: (Math.random() - 0.7) * 50, life: 1, c: ["#fde047", "#22d3ee", "#f472b6", "#fff"][i % 4] }); }
      if (s.over) { setPh("over"); sfx("lose"); buzz(180); setBest((b) => Math.max(b, s.score)); }
    }
    void cleared;
  }, [setBest]); // eslint-disable-line react-hooks/exhaustive-deps

  const bump = () => { if (resets.current < 15) { resets.current++; lockT.current = 0; } };
  const act = useCallback((a: "left" | "right" | "cw" | "ccw" | "soft" | "hard" | "hold") => {
    if (phaseRef.current !== "play") return;
    const s = st.current;
    if (a === "left" || a === "right") { const n = ttMove(s, a === "left" ? -1 : 1); if (n !== s) { sfx("tap"); sync(n); bump(); } }
    else if (a === "cw" || a === "ccw") { const n = ttRotate(s, a === "cw" ? 1 : -1); if (n !== s) { sfx("tap"); sync(n); bump(); } }
    else if (a === "soft") { const r = ttDown(s, rng.current, true); acc.current = 0; after(r.s, r.locked); }
    else if (a === "hard") { after(ttHard(s, rng.current), true); acc.current = 0; }
    else { const n = ttHold(s); if (n !== s) { sfx("flip"); sync(n); } }
  }, [after]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.metaKey || e.ctrlKey) return;
      const map: Record<string, Parameters<typeof act>[0]> = { ArrowLeft: "left", a: "left", ArrowRight: "right", d: "right", ArrowUp: "cw", w: "cw", x: "cw", z: "ccw", ArrowDown: "soft", s: "soft", " ": "hard", c: "hold", Shift: "hold" };
      if (e.key === "p" || e.key === "P" || e.key === "Escape") { e.preventDefault(); if (phaseRef.current === "play") { if (!duelRef.current) setPh("pause"); } else if (phaseRef.current === "pause") setPh("play"); return; }
      if ((e.key === " " || e.key === "Enter") && (phaseRef.current === "ready" || phaseRef.current === "over")) { e.preventDefault(); begin(); return; }
      const a = map[e.key]; if (a) { e.preventDefault(); act(a); }
    };
    window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key);
  });

  useEffect(() => {
    let raf = 0, last = performance.now();
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (phaseRef.current === "play" && !document.hidden) {
        acc.current += dt * 1000;
        const iv = ttInterval(st.current.level);
        const grounded = !ttFits(st.current.board, { ...st.current.piece, y: st.current.piece.y + 1 });
        if (grounded) { lockT.current += dt * 1000; acc.current = 0; if (lockT.current >= 500) { lockT.current = 0; resets.current = 0; const r = ttDown(st.current, rng.current); after(r.s, r.locked); } }
        else { lockT.current = 0; while (acc.current >= iv && phaseRef.current === "play") { acc.current -= iv; const r = ttDown(st.current, rng.current); after(r.s, r.locked); } }
      }
      fx.current = fx.current.filter((p) => (p.life -= dt * 1.8) > 0).map((p) => ({ ...p, x: p.x + p.vx * dt, y: p.y + p.vy * dt, vy: p.vy + 120 * dt }));
      draw();
    };
    const draw = () => {
      const c = canvas.current; if (!c) return;
      const ctx = prep(c, c.clientWidth || cw, c.clientHeight || ch, TT_W * CELL); if (!ctx) return;
      const s = st.current, W = TT_W * CELL, H = TT_H * CELL;
      const bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#050814"); bg.addColorStop(1, "#02030a"); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "rgba(140,160,255,.13)"; ctx.lineWidth = 0.12;
      for (let x = 1; x < TT_W; x++) { ctx.beginPath(); ctx.moveTo(x * CELL, 0); ctx.lineTo(x * CELL, H); ctx.stroke(); }
      for (let y = 1; y < TT_H; y++) { ctx.beginPath(); ctx.moveTo(0, y * CELL); ctx.lineTo(W, y * CELL); ctx.stroke(); }
      for (let i = 0; i < s.board.length; i++) if (s.board[i]) drawCell(ctx, (i % TT_W) * CELL, Math.floor(i / TT_W) * CELL, TT_PIECES[s.board[i] - 1]?.color ?? "#64748b");
      if (!s.over && phaseRef.current !== "ready") {
        const g = ttGhost(s);
        for (const [x, y] of ttCells(g)) if (y >= 0) { ctx.strokeStyle = TT_PIECES[s.piece.k].color; ctx.globalAlpha = 0.55; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.roundRect(x * CELL + 0.8, y * CELL + 0.8, CELL - 1.6, CELL - 1.6, 1.4); ctx.stroke(); ctx.globalAlpha = 1; }
        for (const [x, y] of ttCells(s.piece)) if (y >= 0) drawCell(ctx, x * CELL, y * CELL, TT_PIECES[s.piece.k].color);
      }
      for (const p of fx.current) { ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.c; ctx.fillRect(p.x - 0.7, p.y - 0.7, 1.4, 1.4); }
      ctx.globalAlpha = 1;
    };
    raf = requestAnimationFrame(frame); return () => cancelAnimationFrame(raf);
  }, [cw, ch, after]);

  function begin(seed?: number, from = start) {
    rng.current = seed === undefined ? Math.random : seeded(seed); if (seed !== undefined) { holes.current = seeded(seed ^ 0x5bd1e995); sentRows.current = 0; took.current.clear(); }
    const s = ttNew(rng.current); const lvl = Math.max(1, from); lockT.current = 0; resets.current = 0;
    sync({ ...s, level: lvl, lines: (lvl - 1) * 10 }); acc.current = 0; fx.current = []; setPh("play"); sfx("tap"); focusField(wrap.current);
  }
  const hold = (a: Parameters<typeof act>[0]) => ({ onPointerDown: (e: React.PointerEvent) => { e.preventDefault(); act(a); }, onClick: (e: React.MouseEvent) => { if (e.detail === 0) act(a); } });
  const g = useRef<{ x: number; y: number; cx: number; t: number; moved: boolean } | null>(null);
  const gest = {
    onPointerDown: (e: React.PointerEvent) => { if (e.pointerType === "mouse") return; g.current = { x: e.clientX, y: e.clientY, cx: e.clientX, t: performance.now(), moved: false }; },
    onPointerMove: (e: React.PointerEvent) => {
      const d = g.current; if (!d) return; const cell = (cw || 200) / TT_W;
      while (e.clientX - d.cx > cell) { act("right"); d.cx += cell; d.moved = true; }
      while (d.cx - e.clientX > cell) { act("left"); d.cx -= cell; d.moved = true; }
      if (e.clientY - d.y > cell * 1.1) { act("soft"); d.y += cell * 1.1; d.moved = true; }
    },
    onPointerUp: (e: React.PointerEvent) => {
      const d = g.current; g.current = null; if (!d) return;
      const dt = performance.now() - d.t, dy = e.clientY - d.y;
      if (!d.moved && Math.abs(e.clientX - d.x) < 8 && Math.abs(dy) < 8) act("cw");
      else if (dt < 260 && dy > 40 && Math.abs(e.clientX - d.x) < dy) act("hard");
    },
  };
  const s = view;
  return (
    <Shell>
      <ScoreDuel game="blocks" path="/blockfall" score={s.score} over={phase === "over"} rule={t("Alle bekommen dieselben Blöcke. Wer zwei oder mehr Reihen auf einmal löscht, schickt den anderen Reihen. Die meisten Punkte gewinnen.")}
        cfg={start} onStart={(x, c) => { setStart(Number(c)); begin(x, Number(c)); }} onActive={(on) => { duelRef.current = on; setDuel(on); }} view={() => ({ b: st.current.board.join(""), a: sentRows.current })} hz={6} out={others} />
      <div className="mg-controls">
        <Seg label={t("Startstufe")} value={String(start) as "1"} onChange={(v) => setStart(Number(v))} small disabled={duel || phase === "play" || phase === "pause"} options={["1", "4", "7", "10"].map((v) => ({ id: v as "1", label: `${t("Stufe")} ${v}` }))} />
      </div>
      <div className="tt-layout">
        <div className="tt-side">
          <div className="tt-box"><small>{t("Halten")}</small><MiniPiece k={s.hold} dim={!s.canHold} /></div>
          <Stat label={t("Punkte")} value={s.score} accent /><Stat label={t("Reihen")} value={s.lines} /><Stat label={t("Stufe")} value={s.level} /><Stat label={t("Rekord")} value={Math.max(best, s.score)} />
        </div>
        <div className="cv-wrap" ref={wrap}>
          <div className="cv-box" style={{ width: cw, height: ch }}>
            <canvas ref={canvas} className="cv" {...gest} style={{ width: cw, height: ch }} role="img" aria-label={t("Blockfall-Spielfeld")} />
            {msg && <div key={msg.k} className="tt-msg">{msg.t}</div>}
            {phase === "ready" && <div className="bp-end"><div className="bp-card"><div className="bp-card-t">{t("Blockfall")}</div><div className="bp-card-b"><Crown size={20} /> {best}</div><button type="button" className="bp-again" onClick={() => begin()}><Play size={18} /> {t("Start")}</button></div></div>}
            {phase === "pause" && <div className="bp-end"><div className="bp-card"><div className="bp-card-t">{t("Pause")}</div><button type="button" className="bp-again" onClick={() => setPh("play")}><Play size={18} /> {t("Weiter")}</button></div></div>}
            {phase === "over" && <div className="bp-end"><div className="bp-card"><div className="bp-card-t">{t("Game Over")}</div><div className="bp-card-n">{s.score}</div><div className="bp-stats"><span><b>{s.lines}</b>{t("Reihen")}</span><span><b>{s.level}</b>{t("Stufe")}</span></div><div className="bp-card-b"><Crown size={20} /> {Math.max(best, s.score)}{s.score >= best && s.score > 0 ? <em>{t("Neuer Rekord!")}</em> : null}</div><button type="button" className="bp-again" onClick={() => begin()}><RotateCcw size={18} /> {t("Nochmal")}</button></div></div>}
          </div>
        </div>
        <div className="tt-side">
          <div className="tt-box"><small>{t("Nächste")}</small>{s.queue.slice(0, 3).map((k, i) => <MiniPiece key={i} k={k} />)}</div>
          {boards.length > 0 && <OtherBoards list={boards} />}
          {phase === "play" && !duel && <Button size="sm" variant="ghost" icon={<Pause size={15} />} onClick={() => setPh("pause")}>{t("Pause")}</Button>}
        </div>
      </div>
      <div className="tt-pad tt-pad-keys" aria-label={t("Steuerung")}>
        <button type="button" {...hold("left")} aria-label={t("Links")}><ArrowLeft size={20} /></button>
        <button type="button" {...hold("ccw")} aria-label={t("Zurückdrehen")}><RotateCcw size={20} /></button>
        <button type="button" {...hold("cw")} aria-label={t("Drehen")}><RotateCw size={20} /></button>
        <button type="button" {...hold("right")} aria-label={t("Rechts")}><ArrowRight size={20} /></button>
        <button type="button" {...hold("hold")} aria-label={t("Halten")}><Archive size={20} /></button>
        <button type="button" {...hold("soft")} aria-label={t("Runter")}><ArrowDown size={20} /></button>
        <button type="button" {...hold("hard")} aria-label={t("Fallen lassen")}><ChevronsDown size={20} /></button>
      </div>
      <p className="tiny muted">{t("Pfeiltasten bewegen und drehen (↑ oder X), Z dreht zurück, Leertaste lässt fallen, C hält ein Teil zurück, P pausiert.")}</p>
    </Shell>
  );
}
