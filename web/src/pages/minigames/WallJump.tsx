// Wandsprung (3.134, rebuilt 3.136): 1–4 ninjas cling to the walls of a shaft that narrows and widens. Tap your corner button to jump.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Home, RotateCcw, X } from "lucide-react";
import { t } from "../../lib/i18n";
import { WJ, WJ_DIFFS, wjBotStep, wjJump, wjNew, wjOver, wjScore, wjStep, wjX, wjY, type Wj, type WjDiff } from "../../lib/walljump";
import { DiffIntro } from "./DiffIntro";
import { PlayerPick } from "./PlayerPick";
import { Seg, buzz, portalRoot, useStored } from "./shared";
import { confetti } from "./fx";
import { sfx } from "./fx";
import win0 from "./ninja/win_blue.png";
import win1 from "./ninja/win_red.png";
import win2 from "./ninja/win_green.png";
import win3 from "./ninja/win_yellow.png";
import lose0 from "./ninja/lose_blue.png";
import lose1 from "./ninja/lose_red.png";
import lose2 from "./ninja/lose_green.png";
import lose3 from "./ninja/lose_yellow.png";
import { prep, useFit } from "./canvas";
import { NINJA, NINJA_NAMES, cartoonSky, crate, ninja, wallBlock, type Theme } from "./cartoon";

const IDX = WJ_DIFFS.map((d) => d.id), CORNER = ["tl", "br", "tr", "bl"], KEYS = ["a", "l", "z", "m"], WIN_PTS = 5, WIN_IMG = [win0, win1, win2, win3], LOSE_IMG = [lose0, lose1, lose2, lose3];
type Phase = "intro" | "play" | "round" | "over";
const NOTCH = 3; // the body centre sits this far off the wall so the feet touch it
/** Pose of a runner: clinging with the feet on the wall and the head towards the shaft, in flight it turns over to the other wall. */
function pose(p: { side: 0 | 1; t: number }) {
  const from = p.side, to = p.side === 0 ? 1 : 0, a = (w: 0 | 1) => (w === 0 ? Math.PI / 2 : -Math.PI / 2), d = (w: 0 | 1) => (w === 0 ? -1 : 1) as 1 | -1;
  if (p.t < 0) return { dir: d(from), phi: a(from), off: from === 0 ? NOTCH : -NOTCH };
  const e = p.t < 0.5 ? 2 * p.t * p.t : 1 - Math.pow(-2 * p.t + 2, 2) / 2, w = p.t < 0.5 ? from : to, k = Math.abs(1 - 2 * p.t);
  return { dir: d(w), phi: a(from) + (a(to) - a(from)) * e, off: (w === 0 ? NOTCH : -NOTCH) * k * k };
}
export default function WallJump() {
  const [diff, setDiff] = useStored<WjDiff>("pgl.mg.wj.diff", "normal");
  const [count, setCount] = useStored<"1" | "2" | "3" | "4">("pgl.mg.wj.n", "1");
  const [cpuSet, setCpuSet] = useStored<"0" | "1" | "2" | "3">("pgl.mg.wj.cpu", "0");
  const [best, setBest] = useStored<Record<string, number>>("pgl.mg.wj.best", {});
  const [phase, setPhase] = useState<Phase>("intro");
  const [scores, setScores] = useState<number[]>([0]), [alive, setAlive] = useState<boolean[]>([true]), [winner, setWinner] = useState<number | null>(null), [round, setRound] = useState(1), [banner, setBanner] = useState("");
  const wrap = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const { cw, ch } = useFit(wrap, WJ.w, WJ.h, 0, phase);
  const humans = Number(count), bots = Math.min(Number(cpuSet), 4 - humans), n = humans + bots, multi = n > 1;
  const st = useRef<Wj>(wjNew("normal", 1)), ph = useRef<Phase>("intro"), theme = useRef<Theme>("desert"), pts = useRef<number[]>([]), pauseUntil = useRef(0), rnd = useRef(1);
  const setP = (p: Phase) => { ph.current = p; setPhase(p); };

  function newRound() { st.current = wjNew(diff, n as 1 | 2 | 3 | 4, Math.random, bots); theme.current = Math.random() < 0.5 ? "desert" : "forest"; setAlive(Array(n).fill(true)); setP("play"); }
  function start() { pts.current = Array(n).fill(0); rnd.current = 1; setRound(1); setScores(Array(n).fill(0)); setWinner(null); setBanner(""); newRound(); }
  const jump = (i: number) => { if (ph.current !== "play" || i >= humans) return; if (wjJump(st.current, i)) sfx("tap"); };

  useEffect(() => {
    if (phase === "intro") return;
    let raf = 0, last = performance.now(), acc = 0;
    const STEP = 1 / 120;
    const endMatch = (w: number | null) => { setWinner(w); setP("over"); sfx(w === null ? "lose" : "win"); if (w !== null) confetti(); };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (ph.current === "round" && now >= pauseUntil.current) newRound();
      if (ph.current === "play" && !document.hidden) {
        acc += dt;
        while (acc >= STEP && ph.current === "play") {
          acc -= STEP; const s = st.current;
          wjBotStep(s, STEP);
          const r = wjStep(s, STEP);
          if (r.died.length) { sfx("hit"); buzz(80); }
          if (!multi) {
            if (wjOver(s)) { const sc = wjScore(s); setBest((b) => ({ ...b, [s.diff]: Math.max(b[s.diff] ?? 0, sc) })); setScores([sc]); endMatch(null); }
            continue;
          }
          const left = s.players.map((q, i) => (q.alive ? i : -1)).filter((i) => i >= 0);
          if (r.died.length && left.length) { for (const i of left) pts.current[i] += r.died.length; setScores([...pts.current]); } // everyone still running scores for each runner that falls
          if (left.length <= 1) {
            const top = Math.max(...pts.current), lead = pts.current.map((v, i) => (v === top ? i : -1)).filter((i) => i >= 0);
            if (top >= WIN_PTS && lead.length === 1) { endMatch(lead[0]); break; }
            rnd.current += 1; setRound(rnd.current);
            setBanner(left.length ? t("Punkt für {n}", { n: t(NINJA_NAMES[left[0]]) }) : t("Unentschieden")); pauseUntil.current = now + 1500; setP("round"); break;
          }
        }
        if (multi) setAlive(st.current.players.map((q) => q.alive)); else setScores([wjScore(st.current)]);
      } else acc = 0;
      draw(now);
    };
    const draw = (now: number) => {
      const c = canvas.current; if (!c) return;
      const ctx = prep(c, c.clientWidth || cw, c.clientHeight || ch, WJ.w); if (!ctx) return;
      const s = st.current, off = ph.current === "play" ? s.dist : now / 40;
      cartoonSky(ctx, WJ.w, WJ.h, theme.current, off);
      for (const g of s.segs) { wallBlock(ctx, 0, WJ.w, g.y, g.h, g.l, theme.current); wallBlock(ctx, 1, WJ.w, g.y, g.h, g.r, theme.current); }
      for (const o of s.obstacles) {
        if (o.kind === "crate") crate(ctx, o.x, o.y, o.w, o.h);
        else { ctx.fillStyle = "#a4553d"; ctx.fillRect(o.x, o.y, o.w, o.h); ctx.strokeStyle = "#0b0b12"; ctx.lineWidth = 1.2; ctx.strokeRect(o.x, o.y, o.w, o.h); }
      }
      s.players.forEach((p, i) => {
        if (!p.alive) return; // fallen runners vanish
        const q = pose(p);
        ninja(ctx, wjX(s, p) + q.off, wjY(p), NINJA[i], q.dir, 1, q.phi * q.dir, false, p.t >= 0 ? 2 : 0);
      });
    };
    raf = requestAnimationFrame(frame); return () => cancelAnimationFrame(raf);
  }, [phase === "intro", cw, ch, setBest, n, bots, diff]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (ph.current === "over") start(); else jump(0); return; }
      const i = KEYS.indexOf(e.key.toLowerCase());
      if (i >= 0 && i < humans) { e.preventDefault(); jump(i); } else if (humans === 1 && !multi && (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "ArrowUp")) { e.preventDefault(); jump(0); }
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  });

  if (phase === "intro") return (
    <DiffIntro title="Gravity Run" text="Springe von Wand zu Wand und weiche Kisten und Säulen aus. Tippen = Sprung. Allein oder mit bis zu vier Spielern an einem Gerät, auf Wunsch mit CPU-Gegnern. Im Duell gibt es für jeden Sturz eines Gegners einen Punkt." labels={WJ_DIFFS.map((d) => d.label)}
      index={IDX.indexOf(diff)} onIndex={(i) => setDiff(IDX[i])} onPlay={start}
      extra={<>
        <PlayerPick value={humans} onChange={(k) => { setCount(String(k) as "1" | "2" | "3" | "4"); if (Number(cpuSet) > 4 - k) setCpuSet(String(4 - k) as "0" | "1" | "2" | "3"); }} />
        <Seg label={t("CPU-Gegner")} value={String(bots) as "0" | "1" | "2" | "3"} onChange={setCpuSet} options={(["0", "1", "2", "3"] as const).filter((v) => Number(v) <= 4 - humans).map((v) => ({ id: v, label: v === "0" ? t("Keine") : `${v} CPU` }))} />
      </>} />
  );
  const sc = scores[0] ?? 0, bst = best[diff] ?? 0, record = !multi && sc >= bst && sc > 0, w = winner ?? 0;
  const endImg = multi ? (winner !== null ? WIN_IMG[w] : LOSE_IMG[0]) : record ? WIN_IMG[0] : LOSE_IMG[0];
  return createPortal(
    <div className="imm">
      <div className="cv-wrap imm-wrap" ref={wrap}>
        <div className="cv-box wj-box" style={{ width: cw, height: ch }}>
          <canvas ref={canvas} className="cv" style={{ width: cw, height: ch, touchAction: "none" }} role="img" aria-label={t("Wandsprung-Spielfeld")} onPointerDown={(e) => { e.preventDefault(); if (!multi) jump(0); }} />
          {Array.from({ length: n }, (_, i) => (
            <div key={i} className={`wj-pill ${CORNER[i]} ${multi && alive[i] === false ? "out" : ""}`}><b style={{ color: NINJA[i] }}>{scores[i] ?? 0}</b>{i >= humans && <em>CPU</em>}</div>
          ))}
          {Array.from({ length: humans }, (_, i) => (
            <button key={i} type="button" className={`wj-big ${CORNER[i]} ${multi && alive[i] === false ? "out" : ""}`} style={{ "--bc": multi ? NINJA[i] : "#ff5a52" } as React.CSSProperties} aria-label={t("Springen")} onPointerDown={(e) => { e.preventDefault(); e.stopPropagation(); jump(i); }} />
          ))}
          <button type="button" className="wj-x" onClick={() => setP("intro")} aria-label={t("Menü")} title={t("Zurück zum Menü")}><X size={16} /></button>
          {multi && phase !== "over" && <div className="wj-rd">{t("Runde {n}", { n: round })} · {t("Erster bei {n} Punkten", { n: WIN_PTS })}</div>}
          {phase === "round" && <div className="wj-banner" role="status"><b>{banner}</b></div>}
          {phase === "over" && (
            <div className="wj-end" role="status" style={{ "--ec": multi ? (winner !== null ? NINJA[w] : "#94a3b8") : record ? "#facc15" : "#fb7185" } as React.CSSProperties}>
              <div className="wj-card">
                <img className="wj-fig" src={endImg} alt="" draggable={false} />
                <h3>{multi ? (winner !== null ? t("{n} gewinnt!", { n: t(NINJA_NAMES[w]) }) : t("Unentschieden")) : record ? t("Neuer Rekord!") : t("Erwischt!")}</h3>
                {multi
                  ? <div className="wj-tab">{scores.map((v, i) => <span key={i} className={i === winner ? "top" : ""}><i style={{ background: NINJA[i] }} />{v}</span>)}</div>
                  : <p>{t("{n} m weit", { n: sc })}{!record && bst > 0 && <small> · {t("Rekord: {n} m", { n: bst })}</small>}</p>}
                <div className="wj-act">
                  <button type="button" className="wj-go" onClick={start}><RotateCcw size={18} />{t("Nochmal")}</button>
                  <button type="button" className="wj-home" onClick={() => setP("intro")}><Home size={18} />{t("Menü")}</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    portalRoot(),
  );
}
