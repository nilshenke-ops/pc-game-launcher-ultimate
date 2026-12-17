// Blockfall (3.88): falling blocks with hold, three upcoming pieces, ghost piece, levels and a high score.
// Keys: ←/→ move, ↑ or X turn, Z turn back, ↓ faster, Space drop, C or Shift hold, P pause. On phones: the buttons under the field.
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ChevronsDown, Pause, Play, RotateCcw, RotateCw, Archive } from "lucide-react";
import { t } from "../../lib/i18n";
import { Button } from "../../components/ui";
import { TT_H, TT_PIECES, TT_W, ttCells, ttDown, ttGhost, ttHard, ttHold, ttInterval, ttMove, ttNew, ttRotate, type Tt } from "../../lib/minigames6";
import { Shell } from "./Shell";
import { Result, Seg, Stat, buzz, useStored } from "./shared";
import { sfx } from "./fx";
import { focusField, prep, useFit } from "./canvas";

type Phase = "ready" | "play" | "pause" | "over";
const CELL = 10;

function drawCell(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, alpha = 1, size = CELL) {
  ctx.globalAlpha = alpha;
  const g = ctx.createLinearGradient(x, y, x + size, y + size);
  g.addColorStop(0, "#ffffffcc"); g.addColorStop(0.18, color); g.addColorStop(1, "#00000066");
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x + 0.35, y + 0.35, size - 0.7, size - 0.7, 1.4); ctx.fill();
  ctx.fillStyle = g; ctx.globalCompositeOperation = "overlay"; ctx.fill(); ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(x + 1.2, y + 1.1, size - 2.4, 1);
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

export default function Blockfall() {
  const [best, setBest] = useStored("pgl.mg.tt.best", 0);
  const [start, setStart] = useStored<number>("pgl.mg.tt.start", 1);
  const [phase, setPhase] = useState<Phase>("ready");
  const [view, setView] = useState<Tt>(() => ttNew());
  const st = useRef<Tt>(view), phaseRef = useRef<Phase>("ready"), acc = useRef(0), fx = useRef<{ x: number; y: number; vx: number; vy: number; life: number; c: string }[]>([]);
  const wrap = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const { cw, ch } = useFit(wrap, TT_W * CELL, TT_H * CELL, 330);
  const setPh = (p: Phase) => { phaseRef.current = p; setPhase(p); };

  const sync = (s: Tt) => { st.current = s; setView(s); };
  const after = useCallback((s: Tt, locked: boolean, cleared = false) => {
    sync(s);
    if (locked) {
      sfx(s.cleared.length ? (s.cleared.length >= 4 ? "win" : "flip") : "drop");
      if (s.cleared.length) { buzz(30); for (const row of s.cleared) for (let i = 0; i < 14; i++) fx.current.push({ x: Math.random() * TT_W * CELL, y: row * CELL + 5, vx: (Math.random() - 0.5) * 60, vy: (Math.random() - 0.7) * 50, life: 1, c: ["#fde047", "#22d3ee", "#f472b6", "#fff"][i % 4] }); }
      if (s.over) { setPh("over"); sfx("lose"); buzz(180); setBest((b) => Math.max(b, s.score)); }
    }
    void cleared;
  }, [setBest]);

  const act = useCallback((a: "left" | "right" | "cw" | "ccw" | "soft" | "hard" | "hold") => {
    if (phaseRef.current !== "play") return;
    const s = st.current;
    if (a === "left" || a === "right") { const n = ttMove(s, a === "left" ? -1 : 1); if (n !== s) { sfx("tap"); sync(n); } }
    else if (a === "cw" || a === "ccw") { const n = ttRotate(s, a === "cw" ? 1 : -1); if (n !== s) { sfx("tap"); sync(n); } }
    else if (a === "soft") { const r = ttDown(s, Math.random, true); acc.current = 0; after(r.s, r.locked); }
    else if (a === "hard") { after(ttHard(s), true); acc.current = 0; }
    else { const n = ttHold(s); if (n !== s) { sfx("flip"); sync(n); } }
  }, [after]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.metaKey || e.ctrlKey) return;
      const map: Record<string, Parameters<typeof act>[0]> = { ArrowLeft: "left", a: "left", ArrowRight: "right", d: "right", ArrowUp: "cw", w: "cw", x: "cw", z: "ccw", ArrowDown: "soft", s: "soft", " ": "hard", c: "hold", Shift: "hold" };
      if (e.key === "p" || e.key === "P" || e.key === "Escape") { e.preventDefault(); if (phaseRef.current === "play") setPh("pause"); else if (phaseRef.current === "pause") setPh("play"); return; }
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
        while (acc.current >= iv && phaseRef.current === "play") { acc.current -= iv; const r = ttDown(st.current); after(r.s, r.locked); }
      }
      fx.current = fx.current.filter((p) => (p.life -= dt * 1.8) > 0).map((p) => ({ ...p, x: p.x + p.vx * dt, y: p.y + p.vy * dt, vy: p.vy + 120 * dt }));
      draw();
    };
    const draw = () => {
      const c = canvas.current; if (!c) return;
      const ctx = prep(c, c.clientWidth || cw, c.clientHeight || ch, TT_W * CELL); if (!ctx) return;
      const s = st.current, W = TT_W * CELL, H = TT_H * CELL;
      const bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#0d1330"); bg.addColorStop(1, "#070a1c"); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "rgba(140,160,255,.07)"; ctx.lineWidth = 0.15;
      for (let x = 1; x < TT_W; x++) { ctx.beginPath(); ctx.moveTo(x * CELL, 0); ctx.lineTo(x * CELL, H); ctx.stroke(); }
      for (let y = 1; y < TT_H; y++) { ctx.beginPath(); ctx.moveTo(0, y * CELL); ctx.lineTo(W, y * CELL); ctx.stroke(); }
      for (let i = 0; i < s.board.length; i++) if (s.board[i]) drawCell(ctx, (i % TT_W) * CELL, Math.floor(i / TT_W) * CELL, TT_PIECES[s.board[i] - 1].color);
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

  function begin() {
    const s = ttNew(); const lvl = Math.max(1, start);
    sync({ ...s, level: lvl, lines: (lvl - 1) * 10 }); acc.current = 0; fx.current = []; setPh("play"); sfx("tap"); focusField(wrap.current);
  }
  const hold = (a: Parameters<typeof act>[0]) => ({ onPointerDown: (e: React.PointerEvent) => { e.preventDefault(); act(a); }, onClick: (e: React.MouseEvent) => { if (e.detail === 0) act(a); } });
  const s = view;
  return (
    <Shell>
      <div className="mg-controls">
        <Seg label={t("Startstufe")} value={String(start) as "1"} onChange={(v) => setStart(Number(v))} small disabled={phase === "play" || phase === "pause"} options={["1", "4", "7", "10"].map((v) => ({ id: v as "1", label: `${t("Stufe")} ${v}` }))} />
      </div>
      <div className="tt-layout">
        <div className="tt-side">
          <div className="tt-box"><small>{t("Halten")}</small><MiniPiece k={s.hold} dim={!s.canHold} /></div>
          <Stat label={t("Punkte")} value={s.score} accent /><Stat label={t("Reihen")} value={s.lines} /><Stat label={t("Stufe")} value={s.level} /><Stat label={t("Rekord")} value={Math.max(best, s.score)} />
        </div>
        <div className="cv-wrap" ref={wrap}>
          <div className="cv-box" style={{ width: cw, height: ch }}>
            <canvas ref={canvas} className="cv" style={{ width: cw, height: ch }} role="img" aria-label={t("Blockfall-Spielfeld")} />
            {phase === "ready" && <div className="cv-over"><b>{t("Blockfall")}</b><span>{t("Teile drehen und lückenlos stapeln – volle Reihen verschwinden.")}</span><Button variant="primary" icon={<Play size={17} />} onClick={begin}>{t("Start")}</Button></div>}
            {phase === "pause" && <div className="cv-over"><b>{t("Pause")}</b><Button variant="primary" icon={<Play size={17} />} onClick={() => setPh("play")}>{t("Weiter")}</Button></div>}
            {phase === "over" && <div className="cv-over"><Result kind="lose" title={t("Game Over")} text={s.score >= best && s.score > 0 ? t("Neuer Rekord: {n} Punkte!", { n: s.score }) : t("{n} Punkte", { n: s.score })} action={<Button variant="primary" icon={<RotateCcw size={17} />} onClick={begin}>{t("Nochmal")}</Button>} /></div>}
          </div>
        </div>
        <div className="tt-side">
          <div className="tt-box"><small>{t("Nächste")}</small>{s.queue.slice(0, 3).map((k, i) => <MiniPiece key={i} k={k} />)}</div>
          {phase === "play" && <Button size="sm" variant="ghost" icon={<Pause size={15} />} onClick={() => setPh("pause")}>{t("Pause")}</Button>}
        </div>
      </div>
      <div className="tt-pad" aria-label={t("Steuerung")}>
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
