// Wandsprung (3.134): one or two ninjas cling to the walls of a shaft. Tap to jump to the other wall and dodge crates and bars.
import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { t } from "../../lib/i18n";
import { Button } from "../../components/ui";
import { WJ, WJ_DIFFS, wjJump, wjNew, wjOver, wjScore, wjStep, wjX, type Wj, type WjDiff } from "../../lib/walljump";
import { DiffIntro } from "./DiffIntro";
import { Result, Seg, Stat, buzz, useStored } from "./shared";
import { sfx } from "./fx";
import { prep, useFit } from "./canvas";

const IDX = WJ_DIFFS.map((d) => d.id), COLORS = ["#3b82f6", "#ef4444"];
export default function WallJump() {
  const [diff, setDiff] = useStored<WjDiff>("pgl.mg.wj.diff", "normal");
  const [mode, setMode] = useStored<"1" | "2">("pgl.mg.wj.mode", "1");
  const [best, setBest] = useStored<Record<string, number>>("pgl.mg.wj.best", {});
  const [phase, setPhase] = useState<"intro" | "play" | "over">("intro");
  const [score, setScore] = useState(0), [winner, setWinner] = useState<number | null>(null);
  const wrap = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const { cw, ch } = useFit(wrap, WJ.w, WJ.h, 260);
  const st = useRef<Wj>(wjNew("normal", 1)), ph = useRef<"intro" | "play" | "over">("intro"), bestRef = useRef(best), alive = useRef<boolean[]>([true]);
  bestRef.current = best;
  const setP = (p: "intro" | "play" | "over") => { ph.current = p; setPhase(p); };

  function start() { st.current = wjNew(diff, mode === "2" ? 2 : 1); alive.current = st.current.players.map(() => true); setScore(0); setWinner(null); setP("play"); }
  const jump = (i: number) => { if (ph.current !== "play") return; if (wjJump(st.current, i)) sfx("tap"); };

  useEffect(() => {
    if (phase === "intro") return;
    let raf = 0, last = performance.now(), acc = 0;
    const STEP = 1 / 120;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (ph.current === "play" && !document.hidden) {
        acc += dt;
        while (acc >= STEP && ph.current === "play") {
          acc -= STEP; const r = wjStep(st.current, STEP);
          if (r.died.length) { sfx("hit"); buzz(80); }
          const sx = st.current, two = sx.players.length > 1;
          if (two ? sx.players.some((q) => !q.alive) : wjOver(sx)) {
            const sc = wjScore(sx);
            if (two) { const w = sx.players.findIndex((q) => q.alive); setWinner(w); }
            setScore(sc); setBest((b) => ({ ...b, [sx.diff]: Math.max(b[sx.diff] ?? 0, sc) })); setP("over"); sfx(two ? "win" : "lose");
          }
        }
        setScore(wjScore(st.current));
      } else acc = 0;
      draw(now);
    };
    const draw = (now: number) => {
      const c = canvas.current; if (!c) return;
      const ctx = prep(c, c.clientWidth || cw, c.clientHeight || ch, WJ.w); if (!ctx) return;
      const s = st.current, off = ph.current === "play" ? s.dist : now / 40;
      const bg = ctx.createLinearGradient(0, 0, 0, WJ.h); bg.addColorStop(0, "#1e1b4b"); bg.addColorStop(1, "#312e81"); ctx.fillStyle = bg; ctx.fillRect(0, 0, WJ.w, WJ.h);
      ctx.strokeStyle = "rgba(255,255,255,.06)"; ctx.lineWidth = 1;
      for (let y = -((off * 0.6) % 24); y < WJ.h; y += 24) { ctx.beginPath(); ctx.moveTo(14, y); ctx.lineTo(WJ.w - 14, y); ctx.stroke(); }
      // brick walls
      for (const side of [0, 1]) {
        const x0 = side === 0 ? 0 : WJ.w - 5; ctx.fillStyle = "#0f172a"; ctx.fillRect(x0, 0, 5, WJ.h);
        ctx.fillStyle = "#475569"; for (let y = -((off) % 10); y < WJ.h; y += 10) ctx.fillRect(x0 + (side === 0 ? 3.4 : 0), y, 1.6, 10);
      }
      for (const o of s.obstacles) {
        const x = o.side === 0 ? 5 : WJ.w - 5 - o.len, w = o.len - 0;
        if (o.len > 30) { ctx.fillStyle = "#94a3b8"; ctx.fillRect(x, o.y, w, o.h); ctx.fillStyle = "#cbd5e1"; ctx.fillRect(x, o.y, w, 1.8); ctx.fillStyle = "#475569"; for (let k = 4; k < w; k += 9) ctx.fillRect(x + k, o.y + 2.5, 2, o.h - 4); }
        else { ctx.fillStyle = "#b45309"; ctx.fillRect(x, o.y, w, o.h); ctx.strokeStyle = "#78350f"; ctx.lineWidth = 1.6; ctx.strokeRect(x + 0.8, o.y + 0.8, w - 1.6, o.h - 1.6); ctx.beginPath(); ctx.moveTo(x, o.y); ctx.lineTo(x + w, o.y + o.h); ctx.moveTo(x + w, o.y); ctx.lineTo(x, o.y + o.h); ctx.stroke(); }
      }
      s.players.forEach((p, i) => {
        if (!p.alive && ph.current === "over") ctx.globalAlpha = 0.35;
        const x = wjX(p), y = WJ.py, face = p.t >= 0 ? (p.side === 0 ? 1 : -1) : p.side === 0 ? 1 : -1, spin = p.t >= 0 ? p.t * Math.PI * 2 * (p.side === 0 ? 1 : -1) : 0;
        ctx.save(); ctx.translate(x, y); ctx.rotate(spin);
        ctx.fillStyle = "#111827"; ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = COLORS[i]; ctx.fillRect(-5, -2.3, 10, 2.4);
        ctx.fillStyle = "#fde68a"; ctx.fillRect(face * 0.4 - 2.2, -0.2, 4.4, 2); ctx.fillStyle = "#fff"; ctx.fillRect(face * 1.6 - 0.7, 0.2, 1.2, 1.2);
        ctx.restore(); ctx.globalAlpha = 1;
      });
    };
    raf = requestAnimationFrame(frame); return () => cancelAnimationFrame(raf);
  }, [phase, cw, ch, setBest]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      const two = st.current.players.length > 1;
      if (e.key === " " || e.key === "ArrowUp") { e.preventDefault(); if (ph.current === "over") start(); else if (!two) jump(0); }
      else if (e.key === "a" || e.key === "A" || e.key === "ArrowLeft") { e.preventDefault(); jump(0); }
      else if (e.key === "l" || e.key === "L" || e.key === "ArrowRight") { e.preventDefault(); jump(two ? 1 : 0); }
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  });

  if (phase === "intro") return (
    <DiffIntro title="Wandsprung" text="Springe von Wand zu Wand und weiche Kisten und Balken aus. Tippen = Sprung. Allein oder zu zweit an einem Gerät." labels={WJ_DIFFS.map((d) => d.label)}
      index={IDX.indexOf(diff)} onIndex={(i) => setDiff(IDX[i])} onPlay={start}
      extra={<Seg<"1" | "2"> value={mode} label={t("Spieler")} onChange={setMode} options={[{ id: "1", label: t("1 Spieler") }, { id: "2", label: t("2 Spieler") }]} />} />
  );
  const two = mode === "2", bst = best[diff] ?? 0;
  return (
    <div className="stack wj">
      <div className="wj-top">
        {two ? <><span className="wj-pill" style={{ background: COLORS[0] }}>{t("Blau")}</span><Stat label={t("Strecke")} value={score} accent /><span className="wj-pill" style={{ background: COLORS[1] }}>{t("Rot")}</span></> : <><Stat label={t("Strecke")} value={score} accent /><Stat label={t("Rekord")} value={Math.max(bst, score)} /></>}
        <Button icon={<RotateCcw size={16} />} onClick={() => setP("intro")} aria-label={t("Menü")} title={t("Menü")} />
      </div>
      <div className="cv-wrap" ref={wrap}>
        <div className="cv-box" style={{ width: cw, height: ch }}>
          <canvas ref={canvas} className="cv" style={{ width: cw, height: ch, touchAction: "none" }} role="img" aria-label={t("Wandsprung-Spielfeld")} onPointerDown={(e) => { e.preventDefault(); if (!two) jump(0); }} />
          {phase === "over" && <div className="cv-over"><Result kind={two ? "info" : score >= bst && score > 0 ? "win" : "lose"} title={two ? (winner === 0 ? t("Blau gewinnt!") : winner === 1 ? t("Rot gewinnt!") : t("Unentschieden")) : t("Erwischt!")} text={two ? t("{n} m weit", { n: score }) : score >= bst && score > 0 ? t("Neuer Rekord: {n} m!", { n: score }) : t("{n} m weit", { n: score })} action={<Button variant="primary" onClick={start} icon={<RotateCcw size={16} />}>{t("Nochmal")}</Button>} /></div>}
        </div>
      </div>
      {two && <div className="wj-btns"><button type="button" style={{ background: COLORS[0] }} onPointerDown={(e) => { e.preventDefault(); jump(0); }}>{t("Springen")}</button><button type="button" style={{ background: COLORS[1] }} onPointerDown={(e) => { e.preventDefault(); jump(1); }}>{t("Springen")}</button></div>}
      <p className="tiny muted" style={{ textAlign: "center", margin: 0 }}>{two ? t("Blau: Taste A · Rot: Taste L (oder die beiden Knöpfe)") : t("Tippen, klicken oder Leertaste: springen.")}</p>
    </div>
  );
}
