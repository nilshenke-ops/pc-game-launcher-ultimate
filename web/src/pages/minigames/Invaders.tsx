// Sternenwächter (3.88): a space shooter in waves. Arrow keys / A D and space, or drag with a finger (shoots by itself while you touch).
import { useEffect, useRef, useState } from "react";
import { Heart, Play, RotateCcw } from "lucide-react";
import { t } from "../../lib/i18n";
import { Button } from "../../components/ui";
import { SI, siFoeX, siFoeY, siNew, siStep, type Si } from "../../lib/minigames7";
import { Shell } from "./Shell";
import { ScoreDuel } from "./ScoreDuel";
import { seeded, type Rng } from "../../lib/minigames";
import { Result, Stat, buzz, useStored } from "./shared";
import { sfx } from "./fx";
import { focusField, prep, toField, useFit } from "./canvas";

type Phase = "ready" | "play" | "wave" | "over";
const ROWC = ["#f472b6", "#c084fc", "#818cf8", "#38bdf8", "#34d399", "#fbbf24"];

export default function Invaders() {
  const [best, setBest] = useStored("pgl.mg.si.best", 0);
  const [phase, setPhase] = useState<Phase>("ready");
  const [hud, setHud] = useState({ score: 0, lives: 3, wave: 1 });
  const wrap = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const { cw, ch } = useFit(wrap, SI.w, SI.h, 170);
  const st = useRef<Si>(siNew(1)), phaseRef = useRef<Phase>("ready"), keys = useRef({ l: false, r: false, f: false }), touch = useRef<{ x: number; down: boolean }>({ x: -1, down: false });
  const sparks = useRef<{ x: number; y: number; vx: number; vy: number; life: number; c: string }[]>([]);
  const stars = useRef(Array.from({ length: 60 }, () => ({ x: Math.random() * SI.w, y: Math.random() * SI.h, s: 0.2 + Math.random() * 0.8 })));
  const rng = useRef<Rng>(Math.random);
  const setPh = (p: Phase) => { phaseRef.current = p; setPhase(p); };

  useEffect(() => {
    let raf = 0, last = performance.now();
    const boom = (x: number, y: number, c: string, n = 10) => { for (let i = 0; i < n; i++) sparks.current.push({ x, y, vx: (Math.random() - 0.5) * 60, vy: (Math.random() - 0.5) * 60, life: 1, c }); };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      for (const s of stars.current) { s.y += s.s * 12 * dt; if (s.y > SI.h) { s.y = 0; s.x = Math.random() * SI.w; } }
      if (phaseRef.current === "play" && !document.hidden) {
        let move: -1 | 0 | 1 = keys.current.l ? -1 : keys.current.r ? 1 : 0;
        if (!move && touch.current.down && touch.current.x >= 0) { const dx = touch.current.x - st.current.x; move = Math.abs(dx) < 1.5 ? 0 : dx > 0 ? 1 : -1; }
        const r = siStep(st.current, dt, { move, fire: keys.current.f || touch.current.down }, rng.current);
        st.current = r.s;
        if (r.ev.shot) sfx("tap");
        if (r.ev.kills) { sfx("hit"); const f = r.s.foes.filter((q) => !q.alive); const lastDead = f[f.length - 1]; if (lastDead) boom(siFoeX(r.s, lastDead), siFoeY(r.s, lastDead), ROWC[lastDead.r % 6]); }
        if (r.ev.ufo) { sfx("win"); boom(50, 8, "#fb7185", 18); }
        if (r.ev.hit) { sfx("boom"); buzz(120); boom(r.s.x, SI.py, "#fb923c", 16); }
        if (r.ev.kills || r.ev.hit || r.ev.ufo) setHud({ score: r.s.score, lives: r.s.lives, wave: r.s.wave });
        if (r.s.over) { setPh("over"); setBest((b) => Math.max(b, r.s.score)); sfx("lose"); }
        else if (r.ev.cleared) { setPh("wave"); sfx("win"); }
      }
      sparks.current = sparks.current.filter((p) => (p.life -= dt * 1.6) > 0).map((p) => ({ ...p, x: p.x + p.vx * dt, y: p.y + p.vy * dt }));
      draw(now);
    };
    const draw = (now: number) => {
      const c = canvas.current; if (!c) return;
      const ctx = prep(c, c.clientWidth || cw, c.clientHeight || ch, SI.w); if (!ctx) return;
      const s = st.current;
      const bg = ctx.createLinearGradient(0, 0, 0, SI.h); bg.addColorStop(0, "#050816"); bg.addColorStop(1, "#150a2e"); ctx.fillStyle = bg; ctx.fillRect(0, 0, SI.w, SI.h);
      for (const q of stars.current) { ctx.globalAlpha = 0.3 + q.s * 0.6; ctx.fillStyle = "#fff"; ctx.fillRect(q.x, q.y, 0.5 + q.s * 0.4, 0.5 + q.s * 0.4); }
      ctx.globalAlpha = 1;
      const wob = Math.floor(now / 380) % 2;
      for (const f of s.foes) {
        if (!f.alive) continue; const x = siFoeX(s, f), y = siFoeY(s, f), col = ROWC[f.r % 6];
        ctx.save(); ctx.translate(x, y); ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 3;
        ctx.beginPath(); ctx.roundRect(-3.6, -2.2, 7.2, 4.4, 1.6); ctx.fill();
        ctx.fillRect(-4.6, wob ? 0.6 : -0.2, 1.4, 2.4); ctx.fillRect(3.2, wob ? 0.6 : -0.2, 1.4, 2.4);
        ctx.shadowBlur = 0; ctx.fillStyle = "#0b1020"; ctx.fillRect(-2, -0.9, 1.3, 1.3); ctx.fillRect(0.7, -0.9, 1.3, 1.3); ctx.restore();
      }
      if (s.ufo) { ctx.save(); ctx.translate(s.ufo.x, 8); ctx.fillStyle = "#fb7185"; ctx.shadowColor = "#fb7185"; ctx.shadowBlur = 4; ctx.beginPath(); ctx.ellipse(0, 0, 5, 1.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#fecdd3"; ctx.beginPath(); ctx.arc(0, -1.2, 2, Math.PI, 0); ctx.fill(); ctx.restore(); }
      ctx.fillStyle = "#fde68a"; for (const p of s.shots) { ctx.shadowColor = "#fde047"; ctx.shadowBlur = 3; ctx.fillRect(p.x - 0.4, p.y - 2, 0.8, 3.4); }
      ctx.fillStyle = "#fb7185"; for (const b of s.bombs) { ctx.shadowColor = "#f43f5e"; ctx.shadowBlur = 3; ctx.beginPath(); ctx.arc(b.x, b.y, 1, 0, Math.PI * 2); ctx.fill(); }
      ctx.shadowBlur = 0;
      if (!(s.hurt > 0 && Math.floor(now / 90) % 2) && phaseRef.current !== "ready") {
        ctx.save(); ctx.translate(s.x, SI.py); ctx.shadowColor = "#22d3ee"; ctx.shadowBlur = 5; ctx.fillStyle = "#67e8f9";
        ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(4.5, 3); ctx.lineTo(1.6, 2); ctx.lineTo(0, 4); ctx.lineTo(-1.6, 2); ctx.lineTo(-4.5, 3); ctx.closePath(); ctx.fill(); ctx.restore();
      }
      for (const p of sparks.current) { ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.c; ctx.fillRect(p.x - 0.5, p.y - 0.5, 1, 1); }
      ctx.globalAlpha = 1;
      ctx.strokeStyle = "rgba(103,232,249,.25)"; ctx.lineWidth = 0.3; ctx.beginPath(); ctx.moveTo(0, SI.py + 7); ctx.lineTo(SI.w, SI.py + 7); ctx.stroke();
    };
    raf = requestAnimationFrame(frame); return () => cancelAnimationFrame(raf);
  }, [cw, ch, setBest]);

  const begin = (seed?: number) => { rng.current = seed === undefined ? Math.random : seeded(seed); st.current = siNew(1); setHud({ score: 0, lives: 3, wave: 1 }); setPh("play"); sfx("tap"); focusField(wrap.current); };
  const nextWave = () => { const o = st.current; st.current = siNew(o.wave + 1, { lives: Math.min(5, o.lives + (o.wave % 2 === 0 ? 1 : 0)), score: o.score }); setHud({ score: o.score, lives: st.current.lives, wave: o.wave + 1 }); setPh("play"); };
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.key === "ArrowLeft" || e.key === "a") { keys.current.l = true; e.preventDefault(); }
      else if (e.key === "ArrowRight" || e.key === "d") { keys.current.r = true; e.preventDefault(); }
      else if (e.key === " " || e.key === "ArrowUp") { e.preventDefault(); keys.current.f = true; if (phaseRef.current === "ready" || phaseRef.current === "over") begin(); else if (phaseRef.current === "wave") nextWave(); }
    };
    const up = (e: KeyboardEvent) => { if (e.key === "ArrowLeft" || e.key === "a") keys.current.l = false; if (e.key === "ArrowRight" || e.key === "d") keys.current.r = false; if (e.key === " " || e.key === "ArrowUp") keys.current.f = false; };
    window.addEventListener("keydown", down); window.addEventListener("keyup", up); return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
  });
  const track = (e: React.PointerEvent<HTMLCanvasElement>) => { const c = canvas.current; if (c) touch.current.x = toField(c, e, SI.w, SI.h).x; };
  return (
    <Shell>
      <ScoreDuel game="invaders" path="/sternenwaechter" score={hud.score} over={phase === "over"} limit={300} rule={t("Alle starten bei Welle 1 mit drei Leben. Die meisten Punkte gewinnen.")} onStart={(x) => begin(x)} />
      <div className="mg-side row">
        <Stat label={t("Punkte")} value={hud.score} accent /><Stat label={t("Welle")} value={hud.wave} />
        <Stat label={t("Leben")} value={<span className="bk-lives">{Array.from({ length: Math.max(0, hud.lives) }, (_, i) => <Heart key={i} size={14} fill="currentColor" />)}</span>} /><Stat label={t("Rekord")} value={best} />
      </div>
      <div className="cv-wrap" ref={wrap}>
        <div className="cv-box" style={{ width: cw, height: ch }}>
          <canvas ref={canvas} className="cv" style={{ width: cw, height: ch, touchAction: "none" }} role="img" aria-label={t("Sternenwächter-Spielfeld")}
            onPointerDown={(e) => { (e.currentTarget as Element).setPointerCapture(e.pointerId); touch.current.down = true; track(e); }} onPointerMove={track} onPointerUp={() => { touch.current.down = false; touch.current.x = -1; }} onPointerCancel={() => { touch.current.down = false; touch.current.x = -1; }} />
          {phase === "ready" && <div className="cv-over"><b>{t("Halte die Sterne sauber")}</b><span>{t("Pfeiltasten oder A/D zum Fliegen, Leertaste zum Schießen. Am Handy: Finger ziehen – geschossen wird automatisch.")}</span><Button variant="primary" icon={<Play size={17} />} onClick={() => begin()}>{t("Start")}</Button></div>}
          {phase === "wave" && <div className="cv-over"><Result kind="win" title={t("Welle {n} geschafft!", { n: hud.wave })} action={<Button variant="primary" icon={<Play size={17} />} onClick={nextWave}>{t("Nächste Welle")}</Button>} /></div>}
          {phase === "over" && <div className="cv-over"><Result kind="lose" title={t("Game Over")} text={hud.score >= best && hud.score > 0 ? t("Neuer Rekord: {n} Punkte!", { n: hud.score }) : t("{n} Punkte", { n: hud.score })} action={<Button variant="primary" icon={<RotateCcw size={17} />} onClick={() => begin()}>{t("Nochmal")}</Button>} /></div>}
        </div>
      </div>
    </Shell>
  );
}
