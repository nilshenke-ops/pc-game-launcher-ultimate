// Wandsprung (3.134, rebuilt 3.136): 1–4 ninjas cling to the walls of a shaft that narrows and widens. Tap your corner button to jump.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { t } from "../../lib/i18n";
import { useSearchParams } from "react-router-dom";
import { LogOut } from "lucide-react";
import { seeded } from "../../lib/minigames";
import { RaceCount, RaceLobby, useRace, type RaceGo } from "./race";
import { WJ, WJ_DIFFS, wjBotStep, wjHear, wjJump, wjNew, wjOver, wjScore, wjStep, wjX, wjY, type Wj, type WjDiff } from "../../lib/walljump";
import { GR_SKILLS, type GrSkill } from "../../lib/gravityrun";
import { DiffIntro } from "./DiffIntro";
import { PlayerPick } from "./PlayerPick";
import { Seg, buzz, portalRoot, useStored } from "./shared";
import { confetti } from "./fx";
import { sfx } from "./fx";
import { EndCard, LOSE_IMG, WIN_IMG, endLook } from "./EndCard";
import { prep, useFit } from "./canvas";
import { NINJA, NINJA_NAMES, cartoonSky, crate, ninja, wallBlock, type Theme } from "./cartoon";

const IDX = WJ_DIFFS.map((d) => d.id), CORNER = ["tl", "br", "tr", "bl"], KEYS = ["a", "l", "z", "m"], WIN_PTS = 5;
type Phase = "intro" | "play" | "round" | "over";
type Puff = { x: number; y: number; vx: number; vy: number; life: number; c: string; r: number };
const burst = (ps: Puff[], x: number, y: number, c: string, n: number, v: number) => { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, sp = v * (0.4 + Math.random()); ps.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - v * 0.3, life: 1, c, r: 0.8 + Math.random() * 1.6 }); } };
const NOTCH = 3; // the body centre sits this far off the wall so the feet touch it
/** Pose of a runner (canvas order: rotate first, then mirror): clinging, the feet touch the wall, the head points to the shaft and the face looks up on BOTH walls;
 * in flight it turns upright, faces the target wall and lands feet-first on the other side. */
function pose(p: { side: 0 | 1; t: number }) {
  const from = p.side, to = p.side === 0 ? 1 : 0, d = (w: 0 | 1) => (w === 0 ? -1 : 1) as 1 | -1, CL = -Math.PI / 2;
  if (p.t < 0) return { dir: d(from), phi: CL, off: from === 0 ? NOTCH : -NOTCH };
  const w = p.t < 0.5 ? from : to, k = Math.abs(1 - 2 * p.t);
  return { dir: d(w), phi: CL + (Math.PI / 2) * Math.sin(p.t * Math.PI), off: (w === 0 ? NOTCH : -NOTCH) * k * k };
}
export default function WallJump() {
  const [diff, setDiff] = useStored<WjDiff>("pgl.mg.wj.diff", "normal");
  const [count, setCount] = useStored<"1" | "2" | "3" | "4">("pgl.mg.wj.n", "1");
  const [cpuSet, setCpuSet] = useStored<"0" | "1" | "2" | "3">("pgl.mg.wj.cpu", "0");
  const [mode, setMode] = useStored<"solo" | "duel" | "online">("pgl.mg.wj.mode", "solo");
  const [skillSet, setSkillSet] = useStored<"mix" | GrSkill>("pgl.mg.wj.skill", "mix");
  const [best, setBest] = useStored<Record<string, number>>("pgl.mg.wj.best", {});
  const [phase, setPhase] = useState<Phase>("intro");
  const [params] = useSearchParams(), online = mode === "online"; useEffect(() => { if (params.get("room")) setMode("online"); }, [params]); // eslint-disable-line react-hooks/exhaustive-deps
  const race = useRace("walljump", WIN_PTS, {
    prepare: (g, first) => { setMode("online"); setDiff(g.cfg as WjDiff); setRound(g.r); setScores([...g.pts]); if (first) { setWinner(null); setBanner(""); build(g); } else setBanner(g.won ? t("Punkt für {n}", { n: g.won }) : t("Unentschieden")); setP("round"); },
    start: (g) => { build(g); setP("play"); },
    over: (w, p) => { setScores([...p]); setWinner(w); setP("over"); if (w !== null && w === race.live.current.me) { sfx("win"); confetti(); } else sfx("lose"); },
    hear: (i, v, at) => wjHear(st.current, i, v as { s: 0 | 1; t: number }, at),
    closed: () => setP("intro"),
  });
  const told = useRef(0), dead = useRef("");
  const [scores, setScores] = useState<number[]>([0]), [alive, setAlive] = useState<boolean[]>([true]), [winner, setWinner] = useState<number | null>(null), [round, setRound] = useState(1), [banner, setBanner] = useState("");
  const wrap = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const { cw, ch } = useFit(wrap, WJ.w, WJ.h, 0, phase);
  const solo = mode === "solo", humans = solo ? 1 : online ? Math.max(2, race.live.current.seats.length) : Number(count), bots = solo || online ? 0 : Math.max(humans === 1 ? 1 : 0, Math.min(Number(cpuSet), 4 - humans)), n = humans + bots, multi = n > 1;
  const st = useRef<Wj>(wjNew("normal", 1)), ph = useRef<Phase>("intro"), theme = useRef<Theme>("desert"), pts = useRef<number[]>([]), pauseUntil = useRef(0), rnd = useRef(1), puffs = useRef<Puff[]>([]), skills = useRef<GrSkill[]>([]);
  const setP = (p: Phase) => { ph.current = p; setPhase(p); };

  function build(g: RaceGo) { const k = g.seats.length as 2 | 3 | 4, me = race.live.current.me, s = wjNew(g.cfg as WjDiff, k, seeded(g.seed)); s.players.forEach((q, i) => { q.net = i !== me; if (race.live.current.out[i] !== null) q.alive = false; }); st.current = s; const q = g.seed % 20; theme.current = q < 11 ? "space" : q < 16 ? "desert" : "forest"; setAlive(s.players.map((x) => x.alive)); dead.current = ""; }
  function newRound() { st.current = wjNew(diff, n as 1 | 2 | 3 | 4, Math.random, bots); for (let i = humans; i < n; i++) st.current.players[i].skill = skills.current[i - humans] ?? "normal"; { const q = Math.random(); theme.current = q < 0.55 ? "space" : q < 0.8 ? "desert" : "forest"; } setAlive(Array(n).fill(true)); setP("play"); }
  function start() { if (online) { race.go(diff); return; } skills.current = Array.from({ length: bots }, () => { if (skillSet !== "mix") return skillSet; const q = Math.random(); return q < 0.3 ? "rookie" : q < 0.65 ? "normal" : q < 0.9 ? "pro" : "master"; }); pts.current = Array(n).fill(0); rnd.current = 1; setRound(1); setScores(Array(n).fill(0)); setWinner(null); setBanner(""); newRound(); }
  const jump = (i: number) => { if (ph.current !== "play" || i >= humans) return; if (online) i = race.live.current.me; if (i < 0) return; { const s = st.current, p = s.players[i]; if (wjJump(s, i)) { sfx("tap"); burst(puffs.current, wjX(s, p) + (p.side === 0 ? -3 : 3), wjY(p) + 5, "#ffffff", 4, 14); if (online) { told.current = performance.now(); race.share(s.time, { s: p.side, t: p.t }); } } } };

  useEffect(() => {
    if (phase === "intro") return;
    let raf = 0, last = performance.now(), acc = 0;
    const STEP = 1 / 120;
    const endMatch = (w: number | null) => { setWinner(w); setP("over"); sfx(w === null || w >= humans ? "lose" : "win"); if (w !== null && w < humans) confetti(); };
    const boom = (i: number) => { const s = st.current, p = s.players[i]; burst(puffs.current, wjX(s, p), wjY(p), NINJA[i], 22, 46); };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const raw = (now - last) / 1000, dt = Math.min(0.05, raw); last = now;
      if (online) {
        const l = race.live.current, s = st.current, me = l.me;
        if (ph.current === "play" && l.state === "play") {
          acc += Math.min(8, raw); // a hidden page catches up: the others did not wait either
          while (acc >= STEP) { acc -= STEP; const r = wjStep(s, STEP); if (r.died.includes(me)) { race.fall(s.time); boom(me); sfx("hit"); buzz(80); } }
          l.out.forEach((o, i) => { if (o !== null && i !== me && s.players[i]?.alive) { s.players[i].alive = false; boom(i); sfx("hit"); } });
          if (now - told.current > (s.players[me]?.alive ? 45 : 250)) { told.current = now; const p = s.players[me]; race.share(s.time, p ? { s: p.side, t: Math.round(p.t * 1000) / 1000 } : null); }
          const key = s.players.map((q) => (q.alive ? 1 : 0)).join(""); if (key !== dead.current) { dead.current = key; setAlive(s.players.map((q) => q.alive)); setScores(race.points()); }
        } else acc = 0;
        draw(now); return;
      }
      if (ph.current === "round" && now >= pauseUntil.current) newRound();
      if (ph.current === "play" && !document.hidden) {
        acc += dt;
        while (acc >= STEP && ph.current === "play") {
          acc -= STEP; const s = st.current;
          wjBotStep(s, STEP);
          const r = wjStep(s, STEP);
          if (r.died.length) { sfx("hit"); buzz(80); for (const i of r.died) { const p = s.players[i]; burst(puffs.current, wjX(s, p), wjY(p), NINJA[i], 22, 46); } }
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
        else { ctx.fillStyle = theme.current === "space" ? "#4b5679" : "#a4553d"; ctx.fillRect(o.x, o.y, o.w, o.h); ctx.strokeStyle = "#0b0b12"; ctx.lineWidth = 1.2; ctx.strokeRect(o.x, o.y, o.w, o.h); }
      }
      const ps = puffs.current, dtp = 1 / 60;
      for (const q of ps) { q.x += q.vx * dtp; q.y += q.vy * dtp; q.vy += 60 * dtp; q.life -= dtp * 1.5; }
      puffs.current = ps.filter((q) => q.life > 0);
      for (const q of puffs.current) { ctx.globalAlpha = Math.max(0, q.life); ctx.fillStyle = q.c; ctx.beginPath(); ctx.arc(q.x, q.y, q.r * (0.5 + q.life), 0, Math.PI * 2); ctx.fill(); } ctx.globalAlpha = 1;
      s.players.forEach((p, i) => {
        if (!p.alive) return; // fallen runners vanish
        const q = pose(p);
        ninja(ctx, wjX(s, p) + q.off, wjY(p), NINJA[i], q.dir, 1, q.phi * q.dir, false, p.t >= 0 ? 2 : 0);
      });
    };
    raf = requestAnimationFrame(frame); return () => cancelAnimationFrame(raf);
  }, [phase === "intro", cw, ch, setBest, n, bots, diff, online]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.key === "Escape" && ph.current !== "intro") { if (online && ph.current !== "over") race.leave(); setP("intro"); return; }
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (ph.current === "over") start(); else jump(0); return; }
      const i = KEYS.indexOf(e.key.toLowerCase());
      if (i >= 0 && i < humans && !online) { e.preventDefault(); jump(i); } else if (((humans === 1 && !multi) || online) && (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "ArrowUp")) { e.preventDefault(); jump(0); }
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  });

  if (phase === "intro") return (
    <DiffIntro title="Wandsprung" text="Springe von Wand zu Wand und weiche Kisten und Säulen aus. Tippen = Sprung. Allein oder mit bis zu vier Spielern an einem Gerät, auf Wunsch mit CPU-Gegnern, oder online gegen Freunde. Im Duell gibt es für jeden Sturz eines Gegners einen Punkt." labels={WJ_DIFFS.map((d) => d.label)}
      index={IDX.indexOf(diff)} onIndex={(i) => setDiff(IDX[i])} onPlay={start} wait={online && !race.ready}
      extra={<>
        <Seg label={t("Spielmodus")} value={mode} onChange={setMode} options={[{ id: "solo", label: t("Solo – Punkte") }, { id: "duel", label: t("Duell") }, { id: "online", label: t("Online") }]} />
        {online && <RaceLobby race={race} path="/wandsprung" />}
        {mode === "duel" && <><PlayerPick value={humans} onChange={(k) => { setCount(String(k) as "1" | "2" | "3" | "4"); if (Number(cpuSet) > 4 - k) setCpuSet(String(4 - k) as "0" | "1" | "2" | "3"); }} />
        <Seg label={t("CPU-Gegner")} value={String(bots) as "0" | "1" | "2" | "3"} onChange={setCpuSet} options={(["0", "1", "2", "3"] as const).filter((v) => Number(v) <= 4 - humans && (humans > 1 || v !== "0")).map((v) => ({ id: v, label: v === "0" ? t("Keine") : `${v} CPU` }))} /><Seg label={t("CPU-Stärke")} value={skillSet} onChange={setSkillSet} options={[{ id: "mix" as const, label: t("Gemischt") }, ...GR_SKILLS.map((k) => ({ id: k.id, label: t(k.label) }))]} /></>}
      </>} />
  );
  const sc = scores[0] ?? 0, bst = best[diff] ?? 0, record = !multi && sc >= bst && sc > 0;
  const who = online ? race.live.current.names : [], mine = race.live.current.me;
  const look = online ? { img: winner === mine ? WIN_IMG[Math.max(0, mine)] : LOSE_IMG[Math.max(0, mine)], color: winner === null ? "#94a3b8" : NINJA[winner], key: winner === null ? "draw" as const : "win" as const, name: winner === null ? "" : who[winner] } : endLook(winner, humans, NINJA_NAMES, NINJA);
  return createPortal(
    <div className="imm">
      <div className="cv-wrap imm-wrap" ref={wrap}>
        <div className="cv-box wj-box" style={{ width: cw, height: ch }}>
          <canvas ref={canvas} className="cv" style={{ width: cw, height: ch, touchAction: "none" }} role="img" aria-label={t("Wandsprung-Spielfeld")} onPointerDown={(e) => { e.preventDefault(); if (!multi || online) jump(0); }} />
          {Array.from({ length: n }, (_, i) => (
            <div key={i} className={`wj-pill ${CORNER[i]} ${multi && alive[i] === false ? "out" : ""}`}><b style={{ color: NINJA[i] }}>{scores[i] ?? 0}</b>{i >= humans && <em>CPU</em>}{online && <em>{i === mine ? t("Du") : who[i]}</em>}</div>
          ))}
          {Array.from({ length: humans }, (_, i) => (online && i !== mine ? null :
            <button key={i} type="button" className={`wj-big ${CORNER[i]} ${multi && alive[i] === false ? "out" : ""}`} style={{ "--bc": multi ? NINJA[i] : "#ff5a52" } as React.CSSProperties} aria-label={t("Springen")} onPointerDown={(e) => { e.preventDefault(); e.stopPropagation(); jump(i); }} />
          ))}
          {multi && phase !== "over" && <div className="wj-rd">{t("Runde {n}", { n: round })} · {t("Erster bei {n} Punkten", { n: WIN_PTS })}</div>}
          {phase === "round" && <div className="wj-banner" role="status"><b>{banner}</b></div>}
          {phase === "over" && (
            <EndCard img={multi ? look.img : record ? WIN_IMG[0] : LOSE_IMG[0]} color={multi ? look.color : record ? "#facc15" : "#fb7185"}
              title={online && winner !== null && winner === mine ? t("Du gewinnst!") : multi ? (look.key === "draw" ? t("Unentschieden") : look.key === "cpu" ? t("CPU {n} gewinnt", { n: t(look.name) }) : t("{n} gewinnt!", { n: t(look.name) })) : record ? t("Neuer Rekord!") : t("Erwischt!")}
              rows={multi ? scores.map((v, i) => ({ color: NINJA[i], value: v, cpu: i >= humans })) : undefined} top={winner}
              text={multi ? (look.key === "cpu" ? t("Diesmal hat der Computer gewonnen") : undefined) : <>{t("{n} m weit", { n: sc })}{!record && bst > 0 && <small> · {t("Rekord: {n} m", { n: bst })}</small>}</>}
              onAgain={start} onMenu={() => setP("intro")} />
          )}
        </div>
      </div>
      <RaceCount n={race.count} />
      {online && phase !== "over" && <button type="button" className="race-exit" onClick={race.leave} aria-label={t("Raum verlassen")} title={t("Raum verlassen")}><LogOut size={18} /></button>}
    </div>,
    portalRoot(),
  );
}
