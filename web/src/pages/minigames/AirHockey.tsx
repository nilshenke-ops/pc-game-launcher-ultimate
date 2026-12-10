// Air-Hockey (3.80): against the computer or two players on one device (top half / bottom half, multi-touch).
// First to 7 goals wins. Mouse, finger or pen move the paddle.
import { useEffect, useRef, useState } from "react";
import { Bot, Play, RotateCcw, Users } from "lucide-react";
import { t } from "../../lib/i18n";
import { Button } from "../../components/ui";
import { AH, AH_AI_SPEED, ahAiTarget, ahClampPad, ahNew, ahStep, type Ah, type Lvl, type Vec } from "../../lib/minigames2";
import { Result, Seg, Stat, buzz, useStored } from "./shared";
import { sfx } from "./fx";
import { focusField, prep, toField, useFit } from "./canvas";

type Mode = "cpu" | "local";
type Phase = "ready" | "play" | "over";
const STEP = 1 / 120;
const P1 = "#22d3ee", P2 = "#f472b6";

export default function AirHockey() {
  const [mode, setMode] = useStored<Mode>("pgl.mg.ah.mode", "cpu");
  const [level, setLevel] = useStored<Lvl>("pgl.mg.ah.level", "normal");
  const [wins, setWins] = useStored<[number, number]>("pgl.mg.ah.wins", [0, 0]);
  const [phase, setPhase] = useState<Phase>("ready");
  const [score, setScore] = useState<[number, number]>([0, 0]);
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { cw, ch } = useFit(wrap, AH.w, AH.h, 150);
  const st = useRef<Ah>(ahNew(1));
  const target = useRef<{ 1: Vec | null; 2: Vec | null }>({ 1: null, 2: null });
  const owner = useRef(new Map<number, 1 | 2>()); // pointerId → paddle
  const flashAt = useRef(0);
  const modeRef = useRef(mode); modeRef.current = mode;
  const levelRef = useRef(level); levelRef.current = level;
  const phaseRef = useRef(phase); phaseRef.current = phase;

  // physics + drawing loop
  useEffect(() => {
    let raf = 0, last = performance.now(), acc = 0, lastWall = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (phaseRef.current === "play" && !document.hidden) {
        acc += dt;
        while (acc >= STEP) {
          acc -= STEP;
          const s = st.current;
          for (const who of [1, 2] as const) {
            let want = target.current[who];
            if (who === 2 && modeRef.current === "cpu") want = ahAiTarget(s, levelRef.current);
            const key = who === 1 ? "p1" : "p2", vk = who === 1 ? "v1" : "v2";
            if (want) {
              const n = ahClampPad(want, who), o = s[key];
              // paddles move fast but not instantly – keeps hits believable and stops teleporting through the puck
              const max = (who === 2 && modeRef.current === "cpu" ? AH_AI_SPEED[levelRef.current] : 260) * STEP, dx = n.x - o.x, dy = n.y - o.y, d = Math.hypot(dx, dy), k = d > max ? max / d : 1;
              const p = { x: o.x + dx * k, y: o.y + dy * k };
              s[vk] = { x: (p.x - o.x) / STEP, y: (p.y - o.y) / STEP }; s[key] = p;
            } else s[vk] = { x: 0, y: 0 };
          }
          const r = ahStep(s, STEP);
          st.current = r.s;
          if (r.hit) { sfx("hit"); buzz(12); }
          else if (r.wall && now - lastWall > 90) { sfx("wall"); lastWall = now; }
          if (r.goal) {
            sfx("goal"); buzz([40, 40, 40]); flashAt.current = now;
            setScore([...r.s.score] as [number, number]);
            if (r.s.score[0] >= AH.win || r.s.score[1] >= AH.win) { setPhase("over"); phaseRef.current = "over"; break; }
          }
        }
      } else acc = 0;
      draw(now);
    };
    const draw = (now: number) => {
      const c = canvas.current; if (!c) return;
      const ctx = prep(c, c.clientWidth || cw, c.clientHeight || ch, AH.w); if (!ctx) return;
      const s = st.current, W = AH.w, H = AH.h;
      ctx.clearRect(0, 0, W, H);
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#1a1033"); g.addColorStop(0.5, "#0d1426"); g.addColorStop(1, "#0a1c2a");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      // markings
      ctx.lineWidth = 0.6; ctx.strokeStyle = "rgba(255,255,255,.16)";
      ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(W / 2, H / 2, 14, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "rgba(244,114,182,.35)"; ctx.beginPath(); ctx.arc(W / 2, 0, AH.goal / 2 + 4, 0, Math.PI); ctx.stroke();
      ctx.strokeStyle = "rgba(34,211,238,.35)"; ctx.beginPath(); ctx.arc(W / 2, H, AH.goal / 2 + 4, Math.PI, Math.PI * 2); ctx.stroke();
      // goals
      ctx.fillStyle = P2; ctx.fillRect(W / 2 - AH.goal / 2, 0, AH.goal, 1.4);
      ctx.fillStyle = P1; ctx.fillRect(W / 2 - AH.goal / 2, H - 1.4, AH.goal, 1.4);
      // goal flash
      const fl = Math.max(0, 1 - (now - flashAt.current) / 600);
      if (fl > 0) { ctx.fillStyle = `rgba(255,255,255,${0.18 * fl})`; ctx.fillRect(0, 0, W, H); }
      // scores, each one readable from its own side
      ctx.font = "bold 11px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(34,211,238,.35)"; ctx.fillText(String(s.score[0]), W - 9, H / 2 + 9);
      ctx.save(); ctx.translate(W - 9, H / 2 - 9); ctx.rotate(Math.PI); ctx.fillStyle = "rgba(244,114,182,.35)"; ctx.fillText(String(s.score[1]), 0, 0); ctx.restore();
      // paddles + puck with a soft glow
      const disc = (p: Vec, r: number, col: string, inner: string) => {
        ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = 6;
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        ctx.fillStyle = inner; ctx.beginPath(); ctx.arc(p.x, p.y, r * 0.45, 0, Math.PI * 2); ctx.fill();
      };
      disc(s.p2, AH.padR, P2, "rgba(255,255,255,.55)");
      disc(s.p1, AH.padR, P1, "rgba(255,255,255,.55)");
      disc(s.puck, AH.puckR, "#f8fafc", "#94a3b8");
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [cw, ch]);

  useEffect(() => {
    if (phase !== "over") return;
    const won1 = score[0] > score[1];
    setWins(([a, b]) => (won1 ? [a + 1, b] : [a, b + 1]));
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const start = () => { st.current = ahNew(1); target.current = { 1: null, 2: null }; owner.current.clear(); setScore([0, 0]); setPhase("play"); sfx("tap"); focusField(wrap.current); };
  const whoFor = (y: number): 1 | 2 => (modeRef.current === "cpu" || y > AH.h / 2 ? 1 : 2);
  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = canvas.current; if (!c) return;
    const p = toField(c, e, AH.w, AH.h), who = whoFor(p.y);
    owner.current.set(e.pointerId, who); target.current[who] = p;
    try { c.setPointerCapture(e.pointerId); } catch { /* fine */ }
    if (phaseRef.current === "ready") start();
  };
  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = canvas.current; if (!c) return;
    const p = toField(c, e, AH.w, AH.h);
    let who = owner.current.get(e.pointerId);
    if (!who && e.pointerType === "mouse") who = whoFor(p.y); // a mouse steers without holding a button
    if (who) target.current[who] = p;
  };
  const onUp = (e: React.PointerEvent<HTMLCanvasElement>) => { const who = owner.current.get(e.pointerId); owner.current.delete(e.pointerId); if (who && e.pointerType !== "mouse") target.current[who] = null; };

  const names: [string, string] = mode === "cpu" ? [t("Du"), t("Computer")] : [t("Unten"), t("Oben")];
  const winner = score[0] > score[1] ? 0 : 1;
  return (
    <div className="stack">
      <div className="mg-controls">
        <Seg label={t("Gegner")} value={mode} disabled={phase === "play"} onChange={(m) => { setMode(m); setPhase("ready"); st.current = ahNew(1); setScore([0, 0]); setWins([0, 0]); }} options={[{ id: "cpu", label: t("Computer"), icon: <Bot size={15} /> }, { id: "local", label: t("Zu zweit"), icon: <Users size={15} /> }]} />
        {mode === "cpu" && <Seg small label={t("Stufe")} value={level} disabled={phase === "play"} onChange={setLevel} options={[{ id: "easy", label: t("Leicht") }, { id: "normal", label: t("Mittel") }, { id: "hard", label: t("Schwer") }]} />}
      </div>
      <div className="mg-side row"><Stat label={names[0]} value={score[0]} accent /><Stat label={names[1]} value={score[1]} /><Stat label={t("Siege")} value={`${wins[0]} : ${wins[1]}`} /></div>
      <div className="cv-wrap" ref={wrap}>
        <div className="cv-box" style={{ width: cw, height: ch }}>
          <canvas ref={canvas} className="cv ah" style={{ width: cw, height: ch }} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
            aria-label={t("Air-Hockey-Spielfeld")} role="img" />
          {phase === "ready" && <div className="cv-over"><b>{t("Wer zuerst 7 Tore schießt, gewinnt")}</b><span>{mode === "local" ? t("Jeder steuert seinen Schläger in seiner Hälfte – mit dem Finger.") : t("Schläger mit Maus oder Finger bewegen.")}</span><Button variant="primary" icon={<Play size={17} />} onClick={start}>{t("Anstoß")}</Button></div>}
          {phase === "over" && <div className="cv-over"><Result kind={mode === "local" ? "win" : winner === 0 ? "win" : "lose"} title={mode === "local" ? t("{p} gewinnt!").replace("{p}", names[winner]) : winner === 0 ? t("Gewonnen!") : t("Verloren")} text={`${score[0]} : ${score[1]}`}
            action={<Button variant="primary" icon={<RotateCcw size={17} />} onClick={start}>{t("Revanche")}</Button>} /></div>}
        </div>
      </div>
      <p className="tiny muted center">{mode === "local" ? t("Tipp: Gerät flach auf den Tisch legen – oben und unten spielt je eine Person.") : t("Mit Schwung treffen gibt mehr Tempo. Tore zählen nur durch die Lücke.")}</p>
    </div>
  );
}
