// Gravity Run (3.136): tap to flip gravity between floor and ceiling and run past the blocks. 1–4 players in their own lanes on the same course.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { t } from "../../lib/i18n";
import { Button } from "../../components/ui";
import { GR, GR_DIFFS, grBot, grFlip, grFrac, grNew, grOver, grScore, grStep, grY, type Gr, type GrDiff } from "../../lib/gravityrun";
import { DiffIntro } from "./DiffIntro";
import { Result, Seg, buzz, portalRoot, useStored } from "./shared";
import { sfx } from "./fx";
import { prep, useFit } from "./canvas";
import { NINJA, NINJA_NAMES, ninja } from "./cartoon";

const IDX = GR_DIFFS.map((d) => d.id), KEYS = ["a", "l", "z", "m"];
export default function GravityRun() {
  const [diff, setDiff] = useStored<GrDiff>("pgl.mg.gr.diff", "normal");
  const [count, setCount] = useStored<"1" | "2" | "3" | "4">("pgl.mg.gr.n", "1");
  const [best, setBest] = useStored<Record<string, number>>("pgl.mg.gr.best", {});
  const [phase, setPhase] = useState<"intro" | "play" | "over">("intro");
  const [scores, setScores] = useState<number[]>([0]), [winner, setWinner] = useState<number | null>(null);
  const n = Number(count) as 1 | 2 | 3 | 4, cpu = n === 1, lanes = (cpu ? 2 : n) as 1 | 2 | 3 | 4;
  const wrap = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const { cw, ch } = useFit(wrap, GR.w, GR.h * lanes, 0, phase);
  const st = useRef<Gr>(grNew("normal", 2)), ph = useRef<"intro" | "play" | "over">("intro");
  const setP = (p: "intro" | "play" | "over") => { ph.current = p; setPhase(p); };
  function start() { st.current = grNew(diff, lanes); setScores(Array(lanes).fill(0)); setWinner(null); setP("play"); }
  const flip = (i: number) => { if (ph.current === "play" && grFlip(st.current, i)) sfx("tap"); };

  useEffect(() => {
    if (phase === "intro") return;
    let raf = 0, last = performance.now(), acc = 0; const STEP = 1 / 120;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (ph.current === "play" && !document.hidden) {
        acc += dt;
        while (acc >= STEP && ph.current === "play") {
          acc -= STEP; const s = st.current; if (cpu) grBot(s, 1); const r = grStep(s, STEP), multi = s.players.length > 1;
          if (r.died.length) { sfx("hit"); buzz(70); }
          if (multi ? s.players.filter((q) => q.alive).length <= 1 : grOver(s)) {
            const sc = grScore(s); if (multi) setWinner(s.players.findIndex((q) => q.alive));
            setBest((b) => ({ ...b, [s.diff]: Math.max(b[s.diff] ?? 0, sc) })); setP("over"); sfx(multi && (!cpu || s.players[0].alive) ? "win" : "lose");
          }
        }
        const sc = grScore(st.current); setScores(st.current.players.map((q) => (q.alive ? sc : q.score)));
      } else acc = 0;
      draw(now);
    };
    const draw = (now: number) => {
      const c = canvas.current; if (!c) return;
      const ctx = prep(c, c.clientWidth || cw, c.clientHeight || ch, GR.w); if (!ctx) return;
      const s = st.current, off = ph.current === "play" ? s.dist : now / 20;
      s.players.forEach((p, i) => {
        ctx.save(); ctx.translate(0, i * GR.h); ctx.beginPath(); ctx.rect(0, 0, GR.w, GR.h); ctx.clip();
        const g = ctx.createLinearGradient(0, 0, 0, GR.h); g.addColorStop(0, "#7a4a78"); g.addColorStop(1, "#b9707a"); ctx.fillStyle = g; ctx.fillRect(0, 0, GR.w, GR.h);
        ctx.fillStyle = "rgba(255,255,255,.08)"; for (let k = 0; k < 5; k++) { const x = ((k * 53 - off * 0.25) % 270 + 270) % 270 - 40; ctx.beginPath(); ctx.arc(x, 24 + (k % 3) * 14, 11, 0, Math.PI * 2); ctx.arc(x + 12, 28 + (k % 3) * 14, 9, 0, Math.PI * 2); ctx.fill(); }
        // floor and ceiling
        ctx.fillStyle = "#7c3f4b"; ctx.fillRect(0, GR.h - 3, GR.w, 3); ctx.fillRect(0, 0, GR.w, 3);
        for (const b of s.blocks) {
          const up = b.side === 1; ctx.save(); if (up) { ctx.translate(0, GR.h); ctx.scale(1, -1); } // draw as if on the floor
          ctx.strokeStyle = "#0b0b12"; ctx.lineWidth = 1.2; ctx.lineJoin = "round";
          if (b.kind === "spike") {
            const n = Math.max(2, Math.round(b.w / 7)), sw = b.w / n; ctx.fillStyle = "#d7dbe6";
            for (let k = 0; k < n; k++) { ctx.beginPath(); ctx.moveTo(b.x + k * sw, GR.h); ctx.lineTo(b.x + (k + 0.5) * sw, GR.h - b.h); ctx.lineTo(b.x + (k + 1) * sw, GR.h); ctx.closePath(); ctx.fill(); ctx.stroke(); }
          } else {
            const y = GR.h - b.h; const g = ctx.createLinearGradient(0, y, 0, GR.h); g.addColorStop(0, "#9a5562"); g.addColorStop(1, "#7a3f4c");
            ctx.fillStyle = g; ctx.fillRect(b.x, y, b.w, b.h); ctx.strokeRect(b.x, y, b.w, b.h);
            ctx.fillStyle = "#d58a96"; ctx.fillRect(b.x + 1, y + 1, b.w - 2, 2.4);
            ctx.strokeStyle = "rgba(11,11,18,.35)"; ctx.lineWidth = 0.8; for (let yy = y + 9; yy < GR.h - 2; yy += 9) { ctx.beginPath(); ctx.moveTo(b.x + 1, yy); ctx.lineTo(b.x + b.w - 1, yy); ctx.stroke(); }
          }
          ctx.restore();
        }
        const sq = p.land > 0 ? 1 - Math.sin((p.land / 0.12) * Math.PI) * 0.16 : 1, flipY = p.g === -1 ? -1 : 1;
        ctx.save(); ctx.translate(GR.rx, grY(p)); ctx.rotate(Math.PI * grFrac(p)); ctx.scale(1 / sq * 1.0, sq); ctx.translate(-GR.rx, -grY(p)); void flipY;
        ninja(ctx, GR.rx, grY(p), i === 1 && cpu ? "#9ca3af" : NINJA[i], 1, 1, 0, !p.alive);
        ctx.restore();
        ctx.restore();
        if (i > 0) { ctx.fillStyle = "#0b0b12"; ctx.fillRect(0, i * GR.h - 0.6, GR.w, 1.2); }
      });
    };
    raf = requestAnimationFrame(frame); return () => cancelAnimationFrame(raf);
  }, [phase, cw, ch, setBest, lanes, cpu]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.key === " " || e.key === "ArrowUp" || e.key === "Enter") { e.preventDefault(); if (ph.current === "over") start(); else flip(0); return; }
      const i = KEYS.indexOf(e.key.toLowerCase()); if (i >= 0 && i < st.current.players.length) { e.preventDefault(); flip(i); }
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  });

  if (phase === "intro") return (
    <DiffIntro title="Gravity Run" text="Tippe, um die Schwerkraft zu wechseln. Lauf schnell! Allein gegen die CPU oder mit bis zu vier Spielern – jeder hat seine eigene Bahn." labels={GR_DIFFS.map((d) => d.label)}
      index={IDX.indexOf(diff)} onIndex={(i) => setDiff(IDX[i])} onPlay={start}
      extra={<Seg<"1" | "2" | "3" | "4"> value={count} label={t("Spieler")} onChange={setCount} options={[{ id: "1", label: "1" }, { id: "2", label: "2" }, { id: "3", label: "3" }, { id: "4", label: "4" }]} />} />
  );
  const multi = lanes > 1, sc = scores[0] ?? 0, bst = best[diff] ?? 0;
  return createPortal(
    <div className="imm">
      <div className="cv-wrap imm-wrap" ref={wrap}>
        <div className="cv-box wj-box" style={{ width: cw, height: ch }}>
          <canvas ref={canvas} className="cv" style={{ width: cw, height: ch }} role="img" aria-label={t("Gravity-Run-Bahn")} />
          {Array.from({ length: cpu ? 1 : n }, (_, i) => (
            <button key={i} type="button" className="gr-lane" style={{ top: `${(i / lanes) * 100}%`, height: `${cpu ? 100 : 100 / lanes}%`, touchAction: "none" }} aria-label={t("Schwerkraft wechseln") + " " + t(NINJA_NAMES[i])} onPointerDown={(e) => { e.preventDefault(); flip(i); }}>
              <span className="gr-score" style={{ color: NINJA[i] }}>{scores[i] ?? 0}</span>
            </button>
          ))}
          <button type="button" className="wj-x gr-x" onClick={() => setP("intro")} aria-label={t("Menü")}><X size={20} /></button>
          {phase === "over" && <div className="cv-over"><Result kind={cpu ? (winner === 0 ? "win" : "lose") : multi ? "info" : sc >= bst && sc > 0 ? "win" : "lose"} title={multi ? (winner !== null && winner >= 0 ? t("{n} gewinnt!", { n: cpu && winner === 1 ? "CPU" : t(NINJA_NAMES[winner]) }) : t("Unentschieden")) : t("Erwischt!")} text={multi ? t("{n} m weit", { n: sc }) : sc >= bst && sc > 0 ? t("Neuer Rekord: {n} m!", { n: sc }) : t("{n} m weit", { n: sc })} action={<Button variant="primary" onClick={start}>{t("Nochmal")}</Button>} /></div>}
        </div>
      </div>
    </div>,
    portalRoot(),
  );
}
