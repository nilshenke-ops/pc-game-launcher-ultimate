// Flatterflug (3.88): tap, click or press space to flap and fly through the gaps. The gaps get narrower the further you get.
import { useEffect, useRef, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import { t } from "../../lib/i18n";
import { Button } from "../../components/ui";
import { FF, ffFlap, ffGapSize, ffNew, ffStep, type Ff } from "../../lib/minigames7";
import { Shell } from "./Shell";
import { ScoreDuel } from "./ScoreDuel";
import { Result, Stat, buzz, useStored } from "./shared";
import { sfx } from "./fx";
import { focusField, prep, useFit } from "./canvas";

type Phase = "ready" | "play" | "over";
export default function Flutter() {
  const [best, setBest] = useStored("pgl.mg.ff.best", 0);
  const [phase, setPhase] = useState<Phase>("ready");
  const [score, setScore] = useState(0);
  const wrap = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const { cw, ch } = useFit(wrap, FF.w, FF.h, 190);
  const st = useRef<Ff>(ffNew()), phaseRef = useRef<Phase>("ready");
  const feathers = useRef<{ x: number; y: number; vx: number; vy: number; life: number }[]>([]);
  const setPh = (p: Phase) => { phaseRef.current = p; setPhase(p); };

  const flap = () => {
    if (phaseRef.current === "ready") { begin(); }
    else if (phaseRef.current === "play") { st.current = ffFlap(st.current); sfx("tap"); for (let i = 0; i < 3; i++) feathers.current.push({ x: FF.bx - 3, y: st.current.y + 2, vx: -20 - Math.random() * 20, vy: Math.random() * 20, life: 1 }); }
  };
  useEffect(() => {
    let raf = 0, last = performance.now(), acc = 0;
    const STEP = 1 / 120;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (phaseRef.current === "play" && !document.hidden) {
        acc += dt;
        while (acc >= STEP && phaseRef.current === "play") {
          acc -= STEP; const r = ffStep(st.current, STEP); st.current = r.s;
          if (r.passed) { sfx("right"); setScore(r.s.score); }
          if (r.died) { sfx("boom"); buzz(150); setPh("over"); setBest((b) => Math.max(b, r.s.score)); }
        }
      } else acc = 0;
      feathers.current = feathers.current.filter((p) => (p.life -= dt * 2.2) > 0).map((p) => ({ ...p, x: p.x + p.vx * dt, y: p.y + p.vy * dt }));
      draw(now);
    };
    const draw = (now: number) => {
      const c = canvas.current; if (!c) return;
      const ctx = prep(c, c.clientWidth || cw, c.clientHeight || ch, FF.w); if (!ctx) return;
      const s = st.current, scroll = phaseRef.current === "play" ? s.t : now / 1000;
      const sky = ctx.createLinearGradient(0, 0, 0, FF.h); sky.addColorStop(0, "#38bdf8"); sky.addColorStop(0.7, "#bae6fd"); sky.addColorStop(1, "#fef3c7"); ctx.fillStyle = sky; ctx.fillRect(0, 0, FF.w, FF.h);
      // clouds and hills move slower than the pipes (parallax)
      ctx.fillStyle = "rgba(255,255,255,.75)";
      for (let i = 0; i < 5; i++) { const x = ((i * 47 - scroll * 6) % 260 + 260) % 260 - 30, y = 14 + (i * 23) % 50; ctx.beginPath(); ctx.ellipse(x, y, 11, 4, 0, 0, Math.PI * 2); ctx.ellipse(x + 7, y - 2, 7, 4, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = "#86efac";
      ctx.beginPath(); ctx.moveTo(0, FF.ground); for (let x = 0; x <= FF.w; x += 5) ctx.lineTo(x, FF.ground - 8 - Math.sin((x + scroll * 12) / 14) * 4 - Math.sin((x + scroll * 12) / 6) * 1.5); ctx.lineTo(FF.w, FF.ground); ctx.fill();
      const gap = ffGapSize(s.score);
      for (const p of s.pipes) {
        const g = ctx.createLinearGradient(p.x, 0, p.x + FF.pipeW, 0); g.addColorStop(0, "#15803d"); g.addColorStop(0.45, "#4ade80"); g.addColorStop(1, "#166534");
        ctx.fillStyle = g; ctx.fillRect(p.x, -2, FF.pipeW, p.gap + 2); ctx.fillRect(p.x, p.gap + gap, FF.pipeW, FF.ground - p.gap - gap);
        ctx.fillStyle = "#22c55e"; ctx.strokeStyle = "#14532d"; ctx.lineWidth = 0.5;
        for (const y of [p.gap - 4, p.gap + gap]) { ctx.fillRect(p.x - 1.4, y, FF.pipeW + 2.8, 4); ctx.strokeRect(p.x - 1.4, y, FF.pipeW + 2.8, 4); }
      }
      ctx.fillStyle = "#d6a756"; ctx.fillRect(0, FF.ground, FF.w, FF.h - FF.ground);
      ctx.fillStyle = "#7c5a1e"; for (let x = -((scroll * FF.speed) % 8); x < FF.w; x += 8) ctx.fillRect(x, FF.ground, 4, 2);
      ctx.fillStyle = "#4ade80"; ctx.fillRect(0, FF.ground - 1.2, FF.w, 1.8);
      for (const p of feathers.current) { ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = "#fff"; ctx.fillRect(p.x, p.y, 1.4, 0.8); }
      ctx.globalAlpha = 1;
      // the bird: tilts with its speed
      const tilt = Math.max(-0.5, Math.min(1.1, s.vy / 130)), wing = Math.sin(now / 55) * 2.4;
      ctx.save(); ctx.translate(FF.bx, s.y); ctx.rotate(tilt);
      ctx.fillStyle = "#fbbf24"; ctx.beginPath(); ctx.ellipse(0, 0, 5.4, 4.3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#f59e0b"; ctx.beginPath(); ctx.ellipse(-1.8, 1 + wing * 0.3, 3, 1.9 + Math.abs(wing) * 0.25, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(2.4, -1.4, 1.7, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#111827"; ctx.beginPath(); ctx.arc(2.9, -1.4, 0.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fb7185"; ctx.beginPath(); ctx.moveTo(4.8, 0.2); ctx.lineTo(8, 1.2); ctx.lineTo(4.8, 2.4); ctx.closePath(); ctx.fill(); ctx.restore();
      ctx.fillStyle = "rgba(255,255,255,.95)"; ctx.font = "bold 12px system-ui"; ctx.textAlign = "center"; ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 1.2; ctx.strokeText(String(s.score), FF.w / 2, 18); ctx.fillText(String(s.score), FF.w / 2, 18);
    };
    raf = requestAnimationFrame(frame); return () => cancelAnimationFrame(raf);
  }, [cw, ch, setBest]);
  function begin() { st.current = ffFlap(ffNew()); setScore(0); setPh("play"); sfx("tap"); focusField(wrap.current); }
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.target instanceof HTMLInputElement) return; if (e.key === " " || e.key === "ArrowUp" || e.key === "w") { e.preventDefault(); if (phaseRef.current === "over") begin(); else flap(); } };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  });
  return (
    <Shell>
      <ScoreDuel game="flutter" path="/flatterflug" score={score} over={phase === "over"} />
      <div className="mg-side row"><Stat label={t("Punkte")} value={score} accent /><Stat label={t("Rekord")} value={Math.max(best, score)} /></div>
      <div className="cv-wrap" ref={wrap}>
        <div className="cv-box" style={{ width: cw, height: ch }}>
          <canvas ref={canvas} className="cv" style={{ width: cw, height: ch, touchAction: "none" }} role="img" aria-label={t("Flatterflug-Spielfeld")} onPointerDown={(e) => { e.preventDefault(); if (phaseRef.current !== "over") flap(); }} />
          {phase === "ready" && <div className="cv-over"><b>{t("Flatterflug")}</b><span>{t("Tippen, klicken oder Leertaste: flattern. Fliege durch die Lücken, ohne anzustoßen.")}</span><Button variant="primary" icon={<Play size={17} />} onClick={begin}>{t("Start")}</Button></div>}
          {phase === "over" && <div className="cv-over"><Result kind="lose" title={t("Aufgeprallt!")} text={score >= best && score > 0 ? t("Neuer Rekord: {n} Punkte!", { n: score }) : t("{n} Punkte", { n: score })} action={<Button variant="primary" icon={<RotateCcw size={17} />} onClick={begin}>{t("Nochmal")}</Button>} /></div>}
        </div>
      </div>
    </Shell>
  );
}
