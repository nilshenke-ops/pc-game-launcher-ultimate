// Ziegelbrecher (3.80): a brick breaker with endless levels, 3 lives and a high score.
// Paddle follows mouse/finger, or arrow keys; tap / space launches the ball.
import { useEffect, useRef, useState } from "react";
import { Heart, Play, RotateCcw } from "lucide-react";
import { t } from "../../lib/i18n";
import { Button } from "../../components/ui";
import { BK, bkLaunch, bkNew, bkStep, type Bk } from "../../lib/minigames2";
import { Shell } from "./Shell";
import { ScoreDuel } from "./ScoreDuel";
import { Result, Stat, buzz, useStored } from "./shared";
import { sfx } from "./fx";
import { focusField, prep, toField, useFit } from "./canvas";

type Phase = "ready" | "play" | "level" | "over";
const STEP = 1 / 120;
const HP = ["", "#38bdf8", "#a78bfa", "#f472b6"];
const ROW = ["#22d3ee", "#34d399", "#a3e635", "#facc15", "#fb923c", "#f87171", "#f472b6", "#c084fc", "#818cf8"];

export default function Breakout() {
  const [best, setBest] = useStored("pgl.mg.bk.best", 0);
  const [phase, setPhase] = useState<Phase>("ready");
  const [hud, setHud] = useState({ score: 0, lives: 3, level: 1 });
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { cw, ch } = useFit(wrap, BK.w, BK.h, 150);
  const st = useRef<Bk>(bkNew(1));
  const want = useRef<number | null>(null);
  const keys = useRef({ l: false, r: false });
  const phaseRef = useRef(phase); phaseRef.current = phase;
  const sparks = useRef<{ x: number; y: number; vx: number; vy: number; life: number; col: string }[]>([]);

  useEffect(() => {
    let raf = 0, last = performance.now(), acc = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (phaseRef.current === "play" && !document.hidden) {
        acc += dt;
        while (acc >= STEP) {
          acc -= STEP;
          let s = st.current;
          // paddle: pointer target or keys
          let x = s.pad;
          if (keys.current.l) x -= 110 * STEP;
          if (keys.current.r) x += 110 * STEP;
          if (want.current !== null && !keys.current.l && !keys.current.r) x += (want.current - x) * Math.min(1, STEP * 30);
          s = { ...s, pad: Math.min(BK.w - s.padW / 2, Math.max(s.padW / 2, x)) };
          const before = s.bricks;
          const r = bkStep(s, STEP);
          st.current = r.s;
          if (r.broke) {
            sfx(r.s.bricks.some((b, i) => b < before[i] && b === 0) ? "flip" : "tap");
            const bw = BK.w / BK.cols;
            r.s.bricks.forEach((b, i) => { if (b < before[i]) { const row = Math.floor(i / BK.cols), col = i % BK.cols; for (let k = 0; k < 8; k++) sparks.current.push({ x: col * bw + bw / 2, y: BK.top + row * BK.rowH + BK.rowH / 2, vx: (Math.random() - 0.5) * 60, vy: (Math.random() - 0.5) * 60, life: 1, col: ROW[row % ROW.length] }); } });
            setHud({ score: r.s.score, lives: r.s.lives, level: r.s.level });
          } else if (r.bounced) sfx("wall");
          if (r.lost) {
            sfx("lose"); buzz(120); setHud({ score: r.s.score, lives: r.s.lives, level: r.s.level });
            if (r.s.lives <= 0) { setPhase("over"); phaseRef.current = "over"; break; }
          }
          if (r.cleared) { setPhase("level"); phaseRef.current = "level"; break; }
        }
      } else acc = 0;
      sparks.current = sparks.current.filter((p) => (p.life -= dt * 2) > 0).map((p) => ({ ...p, x: p.x + p.vx * dt, y: p.y + p.vy * dt, vy: p.vy + 80 * dt }));
      draw();
    };
    const draw = () => {
      const c = canvas.current; if (!c) return;
      const ctx = prep(c, c.clientWidth || cw, c.clientHeight || ch, BK.w); if (!ctx) return;
      const s = st.current, W = BK.w, H = BK.h, bw = W / BK.cols;
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#0f0a24"); g.addColorStop(1, "#081322");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      // bricks: colour by row, brighter edge for stronger bricks
      for (let i = 0; i < s.bricks.length; i++) {
        const hp = s.bricks[i]; if (!hp) continue;
        const row = Math.floor(i / BK.cols), col = i % BK.cols, x = col * bw + 0.35, y = BK.top + row * BK.rowH + 0.35, w = bw - 0.7, h = BK.rowH - 0.7;
        ctx.fillStyle = ROW[row % ROW.length]; ctx.globalAlpha = 0.55 + hp * 0.15;
        ctx.beginPath(); ctx.roundRect(x, y, w, h, 0.9); ctx.fill(); ctx.globalAlpha = 1;
        if (hp > 1) { ctx.strokeStyle = HP[hp]; ctx.lineWidth = 0.5; ctx.stroke(); ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.font = "bold 2.6px system-ui"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(String(hp), x + w / 2, y + h / 2 + 0.1); }
        ctx.fillStyle = "rgba(255,255,255,.18)"; ctx.fillRect(x + 0.4, y + 0.3, w - 0.8, 0.6);
      }
      for (const p of sparks.current) { ctx.globalAlpha = p.life; ctx.fillStyle = p.col; ctx.fillRect(p.x - 0.4, p.y - 0.4, 0.8, 0.8); }
      ctx.globalAlpha = 1;
      // paddle
      ctx.save(); ctx.shadowColor = "#22d3ee"; ctx.shadowBlur = 5;
      const pg = ctx.createLinearGradient(0, BK.padY, 0, BK.padY + BK.padH); pg.addColorStop(0, "#67e8f9"); pg.addColorStop(1, "#0891b2");
      ctx.fillStyle = pg; ctx.beginPath(); ctx.roundRect(s.pad - s.padW / 2, BK.padY, s.padW, BK.padH, 1.3); ctx.fill(); ctx.restore();
      // ball
      ctx.save(); ctx.shadowColor = "#fff"; ctx.shadowBlur = 4; ctx.fillStyle = "#f8fafc";
      ctx.beginPath(); ctx.arc(s.ball.x, s.ball.y, BK.ballR, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      if (s.stuck && phaseRef.current === "play") { ctx.fillStyle = "rgba(255,255,255,.6)"; ctx.font = "3.4px system-ui"; ctx.textAlign = "center"; ctx.fillText(t("Tippen zum Abschießen"), W / 2, BK.padY - 12); }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [cw, ch]);

  useEffect(() => { if (phase === "over" && hud.score > best) setBest(hud.score); }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const start = () => { st.current = bkNew(1); setHud({ score: 0, lives: 3, level: 1 }); setPhase("play"); sfx("tap"); focusField(wrap.current); };
  const nextLevel = () => { const s = st.current; st.current = bkNew(s.level + 1, { lives: Math.min(5, s.lives + 1), score: s.score }); setHud({ score: s.score, lives: st.current.lives, level: s.level + 1 }); setPhase("play"); };
  const launch = () => { if (phaseRef.current === "play" && st.current.stuck) { st.current = bkLaunch(st.current); sfx("tap"); } };
  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => { const c = canvas.current; if (c) want.current = toField(c, e, BK.w, BK.h).x; };
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.key === "ArrowLeft" || e.key === "a") { keys.current.l = true; want.current = null; e.preventDefault(); }
      else if (e.key === "ArrowRight" || e.key === "d") { keys.current.r = true; want.current = null; e.preventDefault(); }
      else if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (phaseRef.current === "ready" || phaseRef.current === "over") start(); else if (phaseRef.current === "level") nextLevel(); else launch(); }
    };
    const up = (e: KeyboardEvent) => { if (e.key === "ArrowLeft" || e.key === "a") keys.current.l = false; if (e.key === "ArrowRight" || e.key === "d") keys.current.r = false; };
    window.addEventListener("keydown", down); window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
  });

  return (
    <Shell>
      <ScoreDuel game="bricks" path="/ziegel" score={hud.score} over={phase === "over"} limit={300} rule={t("Alle starten bei Level 1 mit drei Leben. Die meisten Punkte gewinnen.")} onStart={() => start()} />
      <div className="mg-side row">
        <Stat label={t("Punkte")} value={hud.score} accent /><Stat label={t("Level")} value={hud.level} />
        <Stat label={t("Leben")} value={<span className="bk-lives">{Array.from({ length: Math.max(0, hud.lives) }, (_, i) => <Heart key={i} size={14} fill="currentColor" />)}</span>} />
        <Stat label={t("Rekord")} value={best} />
      </div>
      <div className="cv-wrap" ref={wrap}>
        <div className="cv-box" style={{ width: cw, height: ch }}>
          <canvas ref={canvas} className="cv bk" style={{ width: cw, height: ch }} role="img" aria-label={t("Ziegelbrecher-Spielfeld")}
            onPointerMove={onMove} onPointerDown={(e) => { onMove(e); launch(); }} />
          {phase === "ready" && <div className="cv-over"><b>{t("Räume alle Ziegel ab")}</b><span>{t("Schläger mit Maus, Finger oder Pfeiltasten bewegen. Wo der Ball aufkommt, bestimmt den Winkel.")}</span><Button variant="primary" icon={<Play size={17} />} onClick={start}>{t("Start")}</Button></div>}
          {phase === "level" && <div className="cv-over"><Result kind="win" title={t("Level {n} geschafft!").replace("{n}", String(hud.level))} text={t("+1 Leben")} action={<Button variant="primary" icon={<Play size={17} />} onClick={nextLevel}>{t("Weiter")}</Button>} /></div>}
          {phase === "over" && <div className="cv-over"><Result kind="lose" title={t("Game Over")} text={hud.score >= best && hud.score > 0 ? t("Neuer Rekord: {n} Punkte!").replace("{n}", String(hud.score)) : t("{n} Punkte").replace("{n}", String(hud.score))}
            action={<Button variant="primary" icon={<RotateCcw size={17} />} onClick={start}>{t("Nochmal")}</Button>} /></div>}
        </div>
      </div>
    </Shell>
  );
}
