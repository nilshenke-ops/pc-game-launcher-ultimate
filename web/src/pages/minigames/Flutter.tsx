// Flatterflug (3.88): tap, click or press space to flap and fly through the gaps. The gaps get narrower the further you get.
import { useEffect, useRef, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import { t } from "../../lib/i18n";
import { Button } from "../../components/ui";
import { FF, ffFlap, ffGapSize, ffNew, ffStep, type Ff } from "../../lib/minigames7";
import { Shell } from "./Shell";
import { ScoreDuel, type DuelOut } from "./ScoreDuel";
import { seeded, type Rng } from "../../lib/minigames";
import type { DuelRow } from "../../lib/duel";
import { NINJA } from "./cartoon";
import { Result, Stat, buzz, useStored } from "./shared";
import { sfx } from "./fx";
import { focusField, prep, useFit } from "./canvas";

type Phase = "ready" | "play" | "over";
/** The bird (3.205): shaded round body, light belly, flapping wing, tail, big eye with shine and a two-part beak. */
function drawBird(ctx: CanvasRenderingContext2D, wing: number, dead: boolean) {
  ctx.lineJoin = "round"; ctx.lineWidth = 0.55; ctx.strokeStyle = "#7c2d12";
  // tail feathers
  ctx.fillStyle = "#f59e0b"; ctx.beginPath(); ctx.moveTo(-4.6, -0.6); ctx.lineTo(-8.2, -2.6); ctx.lineTo(-7.4, 0.2); ctx.lineTo(-8.4, 2.4); ctx.lineTo(-4.6, 1.4); ctx.closePath(); ctx.fill(); ctx.stroke();
  // body
  const body = ctx.createRadialGradient(-1.2, -2, 0.6, 0, 0, 6.2); body.addColorStop(0, "#fff7c2"); body.addColorStop(0.35, "#fde047"); body.addColorStop(1, "#f59e0b");
  ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(0, 0, 5.6, 4.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // belly
  ctx.fillStyle = "rgba(255,251,235,.9)"; ctx.beginPath(); ctx.ellipse(0.8, 2, 3.4, 2.1, 0.1, 0, Math.PI * 2); ctx.fill();
  // cheek
  ctx.fillStyle = "rgba(251,113,133,.55)"; ctx.beginPath(); ctx.ellipse(3, 1.4, 1.1, 0.7, 0, 0, Math.PI * 2); ctx.fill();
  // wing: swings up and down
  ctx.save(); ctx.translate(-1.6, 0.6); ctx.rotate(-wing * 0.18);
  const wg = ctx.createLinearGradient(0, -2, 0, 3); wg.addColorStop(0, "#fbbf24"); wg.addColorStop(1, "#d97706");
  ctx.fillStyle = wg; ctx.beginPath(); ctx.moveTo(1.6, -0.8); ctx.quadraticCurveTo(-1, -2.6 - wing * 0.5, -3.6, -0.6 - wing * 0.4); ctx.quadraticCurveTo(-2.2, 0.6, -3.2, 1.6); ctx.quadraticCurveTo(-0.4, 2.8, 1.8, 1.2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = "rgba(124,45,18,.45)"; ctx.beginPath(); ctx.moveTo(-0.6, 0.2); ctx.lineTo(-2.4, 0.4); ctx.moveTo(-0.2, 1); ctx.lineTo(-2, 1.4); ctx.stroke();
  ctx.restore();
  // eye
  ctx.strokeStyle = "#7c2d12"; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(2.7, -1.6, 1.9, 2.1, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  if (dead) { ctx.strokeStyle = "#111827"; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(2.1, -2.3); ctx.lineTo(3.5, -0.9); ctx.moveTo(3.5, -2.3); ctx.lineTo(2.1, -0.9); ctx.stroke(); }
  else { ctx.fillStyle = "#111827"; ctx.beginPath(); ctx.arc(3.3, -1.5, 0.95, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(3.6, -1.9, 0.35, 0, Math.PI * 2); ctx.fill(); }
  // beak: upper and lower half
  ctx.lineWidth = 0.5; ctx.strokeStyle = "#9a3412";
  ctx.fillStyle = "#fb923c"; ctx.beginPath(); ctx.moveTo(4.4, -0.3); ctx.quadraticCurveTo(7.8, 0, 8.3, 0.9); ctx.lineTo(4.6, 1); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#ea580c"; ctx.beginPath(); ctx.moveTo(4.6, 1); ctx.lineTo(7.6, 1.2); ctx.quadraticCurveTo(6.6, 2.3, 4.6, 2.1); ctx.closePath(); ctx.fill(); ctx.stroke();
}

export default function Flutter() {
  const [best, setBest] = useStored("pgl.mg.ff.best", 0);
  const [phase, setPhase] = useState<Phase>("ready");
  const [score, setScore] = useState(0);
  const wrap = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const { cw, ch } = useFit(wrap, FF.w, FF.h, 190);
  const st = useRef<Ff>(ffNew()), phaseRef = useRef<Phase>("ready");
  const feathers = useRef<{ x: number; y: number; vx: number; vy: number; life: number }[]>([]);
  const rng = useRef<Rng>(Math.random), others: DuelOut = useRef<DuelRow[]>([]), ghosts = useRef(new Map<number, { y: number; d: number }>());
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
          acc -= STEP; const r = ffStep(st.current, STEP, rng.current); st.current = r.s;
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
        ctx.fillStyle = "rgba(255,255,255,.28)"; ctx.fillRect(p.x + FF.pipeW * 0.22, -2, FF.pipeW * 0.12, p.gap + 2); ctx.fillRect(p.x + FF.pipeW * 0.22, p.gap + gap, FF.pipeW * 0.12, FF.ground - p.gap - gap);
        ctx.strokeStyle = "rgba(20,83,45,.85)"; ctx.lineWidth = 0.5; ctx.strokeRect(p.x, -2, FF.pipeW, p.gap + 2); ctx.strokeRect(p.x, p.gap + gap, FF.pipeW, FF.ground - p.gap - gap);
        for (const y of [p.gap - 5, p.gap + gap]) {
          const lip = ctx.createLinearGradient(p.x - 1.6, 0, p.x + FF.pipeW + 1.6, 0); lip.addColorStop(0, "#166534"); lip.addColorStop(0.4, "#86efac"); lip.addColorStop(1, "#15803d");
          ctx.fillStyle = lip; ctx.beginPath(); ctx.roundRect(p.x - 1.6, y, FF.pipeW + 3.2, 5, 1); ctx.fill(); ctx.strokeStyle = "#14532d"; ctx.stroke();
        }
      }
      ctx.fillStyle = "#d6a756"; ctx.fillRect(0, FF.ground, FF.w, FF.h - FF.ground);
      ctx.fillStyle = "#7c5a1e"; for (let x = -((scroll * FF.speed) % 8); x < FF.w; x += 8) ctx.fillRect(x, FF.ground, 4, 2);
      ctx.fillStyle = "#4ade80"; ctx.fillRect(0, FF.ground - 1.2, FF.w, 1.8);
      for (const p of feathers.current) { ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = "#fff"; ctx.fillRect(p.x, p.y, 1.4, 0.8); }
      ctx.globalAlpha = 1;
      // the others fly along: same gaps, see-through, with their name
      for (const o of others.current) {
        const v = o.v as { y?: number; vy?: number; t?: number } | undefined; if (!v || typeof v.y !== "number" || typeof v.t !== "number") continue;
        const g = ghosts.current.get(o.seat) ?? { y: v.y, d: 0 }; g.y += (v.y - g.y) * 0.25; g.d += ((v.t - s.t) * FF.speed - g.d) * 0.1; ghosts.current.set(o.seat, g);
        const x = FF.bx + (o.over ? (v.t - s.t) * FF.speed : g.d); if (x < -8 || x > FF.w + 8) continue;
        ctx.save(); ctx.globalAlpha = o.over ? 0.25 : 0.5; ctx.translate(x, g.y); ctx.rotate(Math.max(-0.5, Math.min(1.1, (v.vy ?? 0) / 130))); drawBird(ctx, Math.sin(now / 55 + o.seat) * 2.4, o.over); ctx.restore();
        ctx.globalAlpha = 0.85; ctx.fillStyle = NINJA[o.seat % 4]; ctx.font = "bold 4px system-ui"; ctx.textAlign = "center"; ctx.fillText(o.name.slice(0, 10), x, g.y - 7); ctx.globalAlpha = 1;
      }
      // the bird: tilts with its speed
      const tilt = Math.max(-0.5, Math.min(1.1, s.vy / 130)), wing = Math.sin(now / 55) * 2.4;
      ctx.save(); ctx.translate(FF.bx, s.y); ctx.rotate(tilt);
      drawBird(ctx, wing, phaseRef.current === "over");
      ctx.restore();
      ctx.fillStyle = "rgba(255,255,255,.95)"; ctx.font = "bold 12px system-ui"; ctx.textAlign = "center"; ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 1.2; ctx.strokeText(String(s.score), FF.w / 2, 18); ctx.fillText(String(s.score), FF.w / 2, 18);
    };
    raf = requestAnimationFrame(frame); return () => cancelAnimationFrame(raf);
  }, [cw, ch, setBest]);
  function begin(seed?: number) { rng.current = seed === undefined ? Math.random : seeded(seed); ghosts.current.clear(); st.current = ffFlap(ffNew(rng.current)); setScore(0); setPh("play"); sfx("tap"); focusField(wrap.current); }
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.target instanceof HTMLInputElement) return; if (e.key === " " || e.key === "ArrowUp" || e.key === "w") { e.preventDefault(); if (phaseRef.current === "over") begin(); else flap(); } };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  });
  return (
    <Shell>
      <ScoreDuel game="flutter" path="/flatterflug" score={score} over={phase === "over"} rule={t("Alle fliegen durch dieselben Lücken, die anderen siehst du durchsichtig mitfliegen. Wer weiter kommt, gewinnt.")} onStart={(x) => begin(x)} view={() => ({ y: Math.round(st.current.y * 10) / 10, vy: Math.round(st.current.vy), t: Math.round(st.current.t * 1000) / 1000 })} hz={20} out={others} />
      <div className="mg-side row"><Stat label={t("Punkte")} value={score} accent /><Stat label={t("Rekord")} value={Math.max(best, score)} /></div>
      <div className="cv-wrap" ref={wrap}>
        <div className="cv-box" style={{ width: cw, height: ch }}>
          <canvas ref={canvas} className="cv" style={{ width: cw, height: ch, touchAction: "none" }} role="img" aria-label={t("Flatterflug-Spielfeld")} onPointerDown={(e) => { e.preventDefault(); if (phaseRef.current !== "over") flap(); }} />
          {phase === "ready" && <div className="cv-over"><b>{t("Flatterflug")}</b><span>{t("Tippen, klicken oder Leertaste: flattern. Fliege durch die Lücken, ohne anzustoßen.")}</span><Button variant="primary" icon={<Play size={17} />} onClick={() => begin()}>{t("Start")}</Button></div>}
          {phase === "over" && <div className="cv-over"><Result kind="lose" title={t("Aufgeprallt!")} text={score >= best && score > 0 ? t("Neuer Rekord: {n} Punkte!", { n: score }) : t("{n} Punkte", { n: score })} action={<Button variant="primary" icon={<RotateCcw size={17} />} onClick={() => begin()}>{t("Nochmal")}</Button>} /></div>}
        </div>
      </div>
    </Shell>
  );
}
