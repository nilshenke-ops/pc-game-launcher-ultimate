// Kopfball-Fußball (3.135): run, jump and head the ball into the other goal. Against the computer or two players on one device.
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUp, RotateCcw } from "lucide-react";
import { t } from "../../lib/i18n";
import { Button } from "../../components/ui";
import { SO, SO_DIFFS, soCpu, soNew, soStep, type So, type SoDiff, type SoIn } from "../../lib/soccer";
import { DiffIntro } from "./DiffIntro";
import { Imm } from "./Imm";
import { Result, Seg, buzz, useStored } from "./shared";
import { sfx } from "./fx";
import { prep, useFit } from "./canvas";

const IDX = SO_DIFFS.map((d) => d.id), COLORS = ["#3b82f6", "#ef4444"], GOALS = 5;
type Phase = "intro" | "play" | "over";
export default function Soccer() {
  const [diff, setDiff] = useStored<SoDiff>("pgl.mg.so.diff", "normal");
  const [mode, setMode] = useStored<"cpu" | "2p">("pgl.mg.so.mode", "cpu");
  const [phase, setPhase] = useState<Phase>("intro");
  const [score, setScore] = useState<[number, number]>([0, 0]);
  const wrap = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const { cw, ch } = useFit(wrap, SO.w, SO.h, 260, phase);
  const st = useRef<So>(soNew("normal")), ph = useRef<Phase>("intro"), keys = useRef<[SoIn, SoIn]>([{ left: false, right: false, jump: false }, { left: false, right: false, jump: false }]), modeRef = useRef(mode);
  modeRef.current = mode;
  const setP = (p: Phase) => { ph.current = p; setPhase(p); };
  const press = (i: 0 | 1, k: keyof SoIn, v: boolean) => { keys.current[i][k] = v; };
  function start() { st.current = soNew(diff); keys.current = [{ left: false, right: false, jump: false }, { left: false, right: false, jump: false }]; setScore([0, 0]); setP("play"); }

  useEffect(() => {
    if (phase === "intro") return;
    let raf = 0, last = performance.now(), acc = 0; const STEP = 1 / 120;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (ph.current === "play" && !document.hidden) {
        acc += dt;
        while (acc >= STEP && ph.current === "play") {
          acc -= STEP; const s = st.current;
          const ins: [SoIn, SoIn] = [keys.current[0], modeRef.current === "cpu" ? soCpu(s) : keys.current[1]];
          const r = soStep(s, ins, STEP);
          if (r.touch) sfx("hit");
          if (r.goal !== null) { sfx("goal"); buzz(60); setScore([s.score[0], s.score[1]]); if (s.score[0] >= GOALS || s.score[1] >= GOALS) { setP("over"); sfx(s.score[0] > s.score[1] || modeRef.current === "2p" ? "win" : "lose"); } }
        }
      } else acc = 0;
      draw();
    };
    const draw = () => {
      const c = canvas.current; if (!c) return;
      const ctx = prep(c, c.clientWidth || cw, c.clientHeight || ch, SO.w); if (!ctx) return;
      const s = st.current;
      const sky = ctx.createLinearGradient(0, 0, 0, SO.h); sky.addColorStop(0, "#38bdf8"); sky.addColorStop(1, "#bae6fd"); ctx.fillStyle = sky; ctx.fillRect(0, 0, SO.w, SO.h);
      ctx.fillStyle = "#16a34a"; ctx.fillRect(0, SO.ground, SO.w, SO.h - SO.ground); ctx.fillStyle = "#15803d"; for (let x = 0; x < SO.w; x += 20) ctx.fillRect(x, SO.ground, 10, SO.h - SO.ground);
      ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(SO.w / 2, SO.ground); ctx.lineTo(SO.w / 2, SO.ground - 14); ctx.stroke();
      for (const side of [0, 1]) { // goals with nets
        const x = side === 0 ? 0 : SO.w - 12; ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.fillRect(x, SO.goalTop, 12, SO.ground - SO.goalTop);
        ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 0.5; for (let y = SO.goalTop; y < SO.ground; y += 5) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 12, y); ctx.stroke(); }
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.strokeRect(side === 0 ? -2 : SO.w - 12, SO.goalTop, 14, SO.ground - SO.goalTop);
      }
      s.p.forEach((p, i) => {
        ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.beginPath(); ctx.ellipse(p.x, SO.ground, SO.pr, 2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = COLORS[i]; ctx.beginPath(); ctx.arc(p.x, p.y, SO.pr, Math.PI, 0); ctx.fill(); ctx.fillRect(p.x - SO.pr, p.y, SO.pr * 2, SO.ground - p.y > 0 ? Math.min(6, SO.ground - p.y) : 0);
        const dir = i === 0 ? 1 : -1; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(p.x + dir * 3, p.y - 2, 2.3, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#111827"; ctx.beginPath(); ctx.arc(p.x + dir * 3.8, p.y - 2, 1.1, 0, Math.PI * 2); ctx.fill();
      });
      const b = s.ball; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(b.x, b.y, SO.br, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#111827"; ctx.lineWidth = 0.8; ctx.stroke();
      ctx.fillStyle = "#111827"; ctx.beginPath(); ctx.arc(b.x + Math.cos(b.x / 6) * 1.5, b.y + Math.sin(b.x / 6) * 1.5, 1.7, 0, Math.PI * 2); ctx.fill();
      if (s.pause > 0) { ctx.fillStyle = "rgba(255,255,255,.95)"; ctx.font = "bold 16px system-ui"; ctx.textAlign = "center"; ctx.strokeStyle = "rgba(0,0,0,.4)"; ctx.lineWidth = 2; ctx.strokeText(t("Tor!"), SO.w / 2, 40); ctx.fillText(t("Tor!"), SO.w / 2, 40); }
    };
    raf = requestAnimationFrame(frame); return () => cancelAnimationFrame(raf);
  }, [phase, cw, ch]);

  useEffect(() => {
    const map = (e: KeyboardEvent): [0 | 1, keyof SoIn] | null => {
      switch (e.key) { case "a": case "A": return [0, "left"]; case "d": case "D": return [0, "right"]; case "w": case "W": return [0, "jump"];
        case "ArrowLeft": return modeRef.current === "cpu" ? [0, "left"] : [1, "left"]; case "ArrowRight": return modeRef.current === "cpu" ? [0, "right"] : [1, "right"]; case "ArrowUp": return modeRef.current === "cpu" ? [0, "jump"] : [1, "jump"]; }
      return null;
    };
    const dn = (e: KeyboardEvent) => { if (e.target instanceof HTMLInputElement) return; const m = map(e); if (m) { e.preventDefault(); press(m[0], m[1], true); } };
    const up = (e: KeyboardEvent) => { const m = map(e); if (m) press(m[0], m[1], false); };
    window.addEventListener("keydown", dn); window.addEventListener("keyup", up); return () => { window.removeEventListener("keydown", dn); window.removeEventListener("keyup", up); };
  }, []);

  if (phase === "intro") return (
    <DiffIntro title="Kopfball-Fußball" text="Lauf, spring und köpfe den Ball ins gegnerische Tor. Wer zuerst fünf Tore hat, gewinnt – gegen den Computer oder zu zweit an einem Gerät." labels={SO_DIFFS.map((d) => d.label)}
      index={IDX.indexOf(diff)} onIndex={(i) => setDiff(IDX[i])} onPlay={start}
      extra={<Seg<"cpu" | "2p"> value={mode} label={t("Modus")} onChange={setMode} options={[{ id: "cpu", label: t("Gegen Computer") }, { id: "2p", label: t("Zu zweit") }]} />} />
  );
  const pad = (i: 0 | 1) => (
    <div className="so-pad" key={i} style={{ "--pc": COLORS[i] } as React.CSSProperties}>
      {([["left", ArrowLeft], ["jump", ArrowUp], ["right", ArrowRight]] as const).map(([k, Icon]) => (
        <button key={k} type="button" aria-label={t(k === "left" ? "Links" : k === "right" ? "Rechts" : "Springen")} onPointerDown={(e) => { e.preventDefault(); press(i, k, true); }} onPointerUp={() => press(i, k, false)} onPointerLeave={() => press(i, k, false)} onPointerCancel={() => press(i, k, false)}><Icon size={22} /></button>
      ))}
    </div>
  );
  return (
    <Imm onBack={() => setP("intro")} bg="#14532d">
    <div className="stack so">
      <div className="so-score"><b style={{ color: COLORS[0] }}>{score[0]}</b><span>:</span><b style={{ color: COLORS[1] }}>{score[1]}</b><Button icon={<RotateCcw size={16} />} onClick={() => setP("intro")} aria-label={t("Menü")} title={t("Menü")} /></div>
      <div className="cv-wrap" ref={wrap}>
        <div className="cv-box" style={{ width: cw, height: ch }}>
          <canvas ref={canvas} className="cv" style={{ width: cw, height: ch, touchAction: "none" }} role="img" aria-label={t("Fußballfeld")} />
          {phase === "over" && <div className="cv-over"><Result kind={mode === "2p" || score[0] > score[1] ? "win" : "lose"} title={mode === "2p" ? (score[0] > score[1] ? t("Blau gewinnt!") : t("Rot gewinnt!")) : score[0] > score[1] ? t("Du gewinnst!") : t("Der Computer gewinnt")} text={`${score[0]} : ${score[1]}`} action={<Button variant="primary" onClick={start} icon={<RotateCcw size={16} />}>{t("Nochmal")}</Button>} /></div>}
        </div>
      </div>
      <div className="so-pads">{mode === "2p" ? [pad(0), pad(1)] : pad(0)}</div>
      <p className="tiny muted" style={{ textAlign: "center", margin: 0 }}>{mode === "2p" ? t("Blau: A · D · W — Rot: Pfeiltasten (oder die Knöpfe)") : t("A · D · W oder Pfeiltasten (oder die Knöpfe)")}</p>
    </div>
    </Imm>
  );
}
