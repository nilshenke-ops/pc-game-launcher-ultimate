// Gravity Run (3.144): 1–4 runners on ONE shared course. Tap = reverse gravity. Blocks are solid, spikes and holes kill, and the camera follows the front-most runner – whoever is pushed out of the picture is out.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { t } from "../../lib/i18n";
import { useSearchParams } from "react-router-dom";
import { LogOut } from "lucide-react";
import { seeded } from "../../lib/minigames";
import { RaceCount, RaceLobby, useRace, type RaceGo } from "./race";
import { GR, GR_DIFFS, GR_SKILLS, grBot, grFlip, grFrac, grHear, grNew, grSay, grScore, grSpeed, grStep, type Gr, type GrDiff, type GrSkill } from "../../lib/gravityrun";
import { DiffIntro } from "./DiffIntro";
import { PlayerPick } from "./PlayerPick";
import { Seg, buzz, portalRoot, useStored } from "./shared";
import { confetti, sfx } from "./fx";
import { EndCard, LOSE_IMG, WIN_IMG, endLook } from "./EndCard";
import { prep, useFit } from "./canvas";
import { NINJA, NINJA_NAMES, ninja } from "./cartoon";
import heroUrl from "./ninja/hero.jpg";
import spikeUrl from "./ninja/spike.png";
import blockUrl from "./ninja/block.png";
import sawUrl from "./ninja/saw.png";
import maceUrl from "./ninja/mace.png";

/** Blender-rendered obstacle tiles; null until loaded (the flat drawing is the fallback). */
const tiles: Record<string, HTMLImageElement> = {};
const tile = (k: "spike" | "block" | "saw" | "mace") => { let im = tiles[k]; if (!im) { im = new Image(); im.src = { spike: spikeUrl, block: blockUrl, saw: sawUrl, mace: maceUrl }[k]; tiles[k] = im; } return im.complete && im.naturalWidth ? im : null; };

type Puff = { x: number; y: number; vx: number; vy: number; life: number; c: string; r: number };
const IDX = GR_DIFFS.map((d) => d.id), KEYS = ["a", "l", "z", "m"], WIN_PTS = 5, REACT = { easy: 0.05, normal: 0.1, hard: 0.25, extra: 0.5 } as const;
type Phase = "intro" | "play" | "round" | "over";
export default function GravityRun() {
  const [diff, setDiff] = useStored<GrDiff>("pgl.mg.gr.diff", "normal");
  const [count, setCount] = useStored<"1" | "2" | "3" | "4">("pgl.mg.gr.n3", "1");
  const [cpuSet, setCpuSet] = useStored<"0" | "1" | "2" | "3">("pgl.mg.gr.cpu", "0");
  const [mode, setMode] = useStored<"solo" | "duel" | "online">("pgl.mg.gr.mode", "solo");
  const [skillSet, setSkillSet] = useStored<"mix" | GrSkill>("pgl.mg.gr.skill", "mix");
  const [best, setBest] = useStored<Record<string, number>>("pgl.mg.gr.best", {});
  const [phase, setPhase] = useState<Phase>("intro");
  const [params] = useSearchParams(), online = mode === "online"; useEffect(() => { if (params.get("room")) setMode("online"); }, [params]); // eslint-disable-line react-hooks/exhaustive-deps
  const race = useRace("gravityrun", WIN_PTS, {
    prepare: (g, first) => { setMode("online"); setDiff(g.cfg as GrDiff); setRound(g.r); setScores([...g.pts]); if (first) { setWinner(null); setBanner(""); build(g); } else setBanner(g.won ? t("Punkt für {n}", { n: g.won }) : t("Unentschieden")); setP("round"); },
    start: (g) => { build(g); setP("play"); },
    over: (w, p) => { setScores([...p]); setWinner(w); setP("over"); if (w !== null && w === race.live.current.me) { sfx("win"); confetti(); } else sfx("lose"); },
    hear: (i, v, at) => grHear(st.current, i, v as ReturnType<typeof grSay>, at),
    closed: () => setP("intro"),
  });
  const told = useRef(0), dead = useRef("");
  const [scores, setScores] = useState<number[]>([0]), [alive, setAlive] = useState<boolean[]>([true]), [winner, setWinner] = useState<number | null>(null), [round, setRound] = useState(1), [banner, setBanner] = useState("");
  const solo = mode === "solo", humans = solo ? 1 : online ? Math.max(2, race.live.current.seats.length) : Number(count), bots = solo || online ? 0 : Math.max(humans === 1 ? 1 : 0, Math.min(Number(cpuSet), 4 - humans)), n = (humans + bots) as 1 | 2 | 3 | 4, multi = n > 1;
  const wrap = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const { cw, ch } = useFit(wrap, GR.w, GR.h, 0, phase);
  const st = useRef<Gr>(grNew("normal", 2)), ph = useRef<Phase>("intro"), pts = useRef<number[]>([]), pauseUntil = useRef(0), rnd = useRef(1), puffs = useRef<Puff[]>([]);
  const setP = (p: Phase) => { ph.current = p; setPhase(p); };
  const skills = useRef<GrSkill[]>([]);
  /** The same course on every device; the starting order changes every round so that nobody is always at the back. */
  function build(g: RaceGo) { const k = g.seats.length as 2 | 3 | 4, me = race.live.current.me, s = grNew(g.cfg as GrDiff, k, seeded(g.seed)); s.pace = 0; s.players.forEach((q, i) => { q.x = q.nx = GR.rx - ((i + g.r) % k) * 6; q.net = i !== me; if (race.live.current.out[i] !== null) q.alive = false; }); st.current = s; setAlive(s.players.map((x) => x.alive)); dead.current = ""; }
  function newRound() { st.current = grNew(diff, n); for (let i = humans; i < n; i++) st.current.players[i].skill = skills.current[i - humans] ?? "normal"; setAlive(Array(n).fill(true)); setP("play"); }
  function start() { if (online) { race.go(diff); return; } skills.current = Array.from({ length: bots }, () => { if (skillSet !== "mix") return skillSet; const q = Math.random(); return q < 0.3 ? "rookie" : q < 0.65 ? "normal" : q < 0.9 ? "pro" : "master"; }); pts.current = Array(n).fill(0); rnd.current = 1; setRound(1); setScores(Array(n).fill(0)); setWinner(null); setBanner(""); newRound(); }
  const flip = (i: number) => { if (online) { const s = st.current, me = race.live.current.me; if (ph.current === "play" && me >= 0 && grFlip(s, me)) { sfx("tap"); told.current = performance.now(); race.share(s.time, grSay(s.players[me])); } return; } if (ph.current === "play" && i < humans && grFlip(st.current, i)) sfx("tap"); };

  useEffect(() => {
    if (phase === "intro") return;
    let raf = 0, last = performance.now(), acc = 0; const STEP = 1 / 120;
    const endMatch = (w: number | null) => { setWinner(w); setP("over"); sfx(w === null || w >= humans ? "lose" : "win"); if (w !== null && w < humans) confetti(); };
    const boom = (i: number) => { const s = st.current, p = s.players[i]; for (let k = 0; k < 22; k++) { const a = Math.random() * Math.PI * 2, sp = 20 + Math.random() * 50; puffs.current.push({ x: Math.max(p.x, s.cam + 2), y: Math.min(GR.h - 4, Math.max(4, p.y)), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, c: NINJA[i], r: 0.8 + Math.random() * 1.6 }); } };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const raw = (now - last) / 1000, dt = Math.min(0.05, raw); last = now;
      if (online) {
        const l = race.live.current, s = st.current, me = l.me;
        if (ph.current === "play" && l.state === "play") {
          acc += Math.min(8, raw); // a hidden page catches up: the others did not wait either
          while (acc >= STEP) { acc -= STEP; const r = grStep(s, STEP); if (r.died.includes(me)) { race.fall(s.time); boom(me); sfx("hit"); buzz(80); } }
          l.out.forEach((o, i) => { if (o !== null && i !== me && s.players[i]?.alive) { s.players[i].alive = false; boom(i); sfx("hit"); } });
          if (now - told.current > (s.players[me]?.alive ? 45 : 250)) { told.current = now; const p = s.players[me]; race.share(s.time, p ? grSay(p) : null); }
          const key = s.players.map((q) => (q.alive ? 1 : 0)).join(""); if (key !== dead.current) { dead.current = key; setAlive(s.players.map((q) => q.alive)); setScores(race.points()); }
        } else acc = 0;
        draw(now); return;
      }
      if (ph.current === "round" && now >= pauseUntil.current) newRound();
      if (ph.current === "play" && !document.hidden) {
        acc += dt;
        while (acc >= STEP && ph.current === "play") {
          acc -= STEP; const s = st.current;
          for (let i = humans; i < n; i++) if (Math.random() < REACT[s.diff]) grBot(s, i);
          const r = grStep(s, STEP);
          if (r.died.length) { sfx("hit"); buzz(70); for (const i of r.died) { const p = s.players[i]; for (let k = 0; k < 22; k++) { const a = Math.random() * Math.PI * 2, sp = 20 + Math.random() * 50; puffs.current.push({ x: Math.max(p.x, s.cam + 2), y: Math.min(GR.h - 4, Math.max(4, p.y)), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, c: NINJA[i], r: 0.8 + Math.random() * 1.6 }); } } }
          if (!multi) {
            if (s.players.every((q) => !q.alive)) { const sc = grScore(s); setBest((b) => ({ ...b, [s.diff]: Math.max(b[s.diff] ?? 0, sc) })); setScores([sc]); endMatch(null); }
            continue;
          }
          const left = s.players.map((q, i) => (q.alive ? i : -1)).filter((i) => i >= 0);
          if (r.died.length && left.length) { for (const i of left) pts.current[i] += r.died.length; setScores([...pts.current]); } // each runner that falls gives a point to everyone still running
          if (left.length <= 1) {
            const top = Math.max(...pts.current), lead = pts.current.map((v, i) => (v === top ? i : -1)).filter((i) => i >= 0);
            if (top >= WIN_PTS && lead.length === 1) { endMatch(lead[0]); break; }
            rnd.current += 1; setRound(rnd.current);
            setBanner(left.length ? t("Punkt für {n}", { n: t(NINJA_NAMES[left[0]]) }) : t("Unentschieden")); pauseUntil.current = now + 1500; setP("round"); break;
          }
        }
        if (multi) setAlive(st.current.players.map((q) => q.alive)); else setScores([grScore(st.current)]);
      } else acc = 0;
      draw(now);
    };
    const draw = (now: number) => {
      const c = canvas.current; if (!c) return;
      const ctx = prep(c, c.clientWidth || cw, c.clientHeight || ch, GR.w); if (!ctx) return;
      const s = st.current, cam = s.cam, t0 = ph.current === "play" ? cam : now / 20;
      const g = ctx.createLinearGradient(0, 0, 0, GR.h); g.addColorStop(0, "#7a4a9a"); g.addColorStop(0.55, "#b9708a"); g.addColorStop(1, "#f0a272"); ctx.fillStyle = g; ctx.fillRect(0, 0, GR.w, GR.h);
      ctx.fillStyle = "rgba(255,255,255,.1)"; for (let k = 0; k < 6; k++) { const x = ((k * 61 - t0 * 0.2) % 330 + 330) % 330 - 50, y = 22 + (k % 3) * 16; ctx.beginPath(); ctx.arc(x, y, 12, 0, Math.PI * 2); ctx.arc(x + 14, y + 4, 10, 0, Math.PI * 2); ctx.arc(x - 12, y + 5, 8, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = "rgba(60,20,90,.22)"; for (let k = 0; k < 5; k++) { const x = ((k * 70 - t0 * 0.45) % 350 + 350) % 350 - 60; ctx.beginPath(); ctx.moveTo(x, GR.floor); ctx.lineTo(x + 38, GR.floor - 34 - (k % 2) * 12); ctx.lineTo(x + 76, GR.floor); ctx.fill(); }
      // floor and ceiling bands with the holes cut out
      const band = (side: 0 | 1) => {
        const holes = s.obs.filter((o) => o.kind === "hole" && o.side === side).map((o) => [o.x - cam, o.x - cam + o.w]).sort((a, b) => a[0] - b[0]); let x = -2;
        const seg = (x0: number, x1: number) => { if (x1 <= x0) return; const y = side === 0 ? GR.floor : 0, h = side === 0 ? GR.h - GR.floor : GR.ceil; ctx.fillStyle = "#3d2352"; ctx.fillRect(x0, y, x1 - x0, h); ctx.fillStyle = "#2dd4bf"; ctx.fillRect(x0, side === 0 ? GR.floor : GR.ceil - 1.3, x1 - x0, 1.3); ctx.fillStyle = "#0b0b12"; ctx.fillRect(x0, side === 0 ? GR.floor + 1.3 : GR.ceil, x1 - x0, 0.6); };
        for (const [h0, h1] of holes) { seg(x, h0); x = Math.max(x, h1); } seg(x, GR.w + 2);
        for (const [h0, h1] of holes) { ctx.fillStyle = "#0b0b12"; ctx.fillRect(h0 - 0.5, side === 0 ? GR.floor : 0, 1, side === 0 ? GR.h - GR.floor : GR.ceil); ctx.fillRect(h1 - 0.5, side === 0 ? GR.floor : 0, 1, side === 0 ? GR.h - GR.floor : GR.ceil); }
      };
      band(0); band(1);
      for (const b of s.obs) {
        if (b.kind === "hole") continue;
        const bx = b.x - cam; if (bx > GR.w + 4 || bx + b.w < -4) continue;
        ctx.save(); if (b.side === 1) { ctx.translate(0, GR.h); ctx.scale(1, -1); } // draw as if standing on the floor
        ctx.strokeStyle = "#0b0b12"; ctx.lineWidth = 1.2; ctx.lineJoin = "round";
        if (b.kind === "saw" || b.kind === "mace") {
          // spinning Blender hazard, centre on the surface line, half sunk into it
          const im = tile(b.kind), rd = b.w / 2, cx = bx + rd, cy = GR.floor, spin = s.time * (b.kind === "saw" ? 9 : -4) + b.x;
          ctx.save(); ctx.beginPath(); ctx.rect(bx - 2, 0, b.w + 4, GR.floor + 0.8); ctx.clip();
          ctx.translate(cx, cy); ctx.rotate(spin);
          if (im) ctx.drawImage(im, -rd * 1.18, -rd * 1.18, rd * 2.36, rd * 2.36); else { ctx.fillStyle = "#e5e7f0"; ctx.beginPath(); ctx.arc(0, 0, rd, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
          ctx.restore();
        } else if (b.kind === "spike") {
          const k = Math.max(2, Math.round(b.w / 7)), sw = b.w / k, im = tile("spike"); ctx.fillStyle = "#e5e7f0";
          for (let i = 0; i < k; i++) {
            if (im) ctx.drawImage(im, 52, 18, 150, 222, bx + i * sw - sw * 0.12, GR.floor - b.h - 0.6, sw * 1.24, b.h + 0.8);
            else { ctx.beginPath(); ctx.moveTo(bx + i * sw, GR.floor); ctx.lineTo(bx + (i + 0.5) * sw, GR.floor - b.h); ctx.lineTo(bx + (i + 1) * sw, GR.floor); ctx.closePath(); ctx.fill(); ctx.stroke(); }
          }
        } else {
          const y = GR.floor - b.h, im = tile("block");
          if (im) { ctx.save(); ctx.beginPath(); ctx.rect(bx, y, b.w, b.h); ctx.clip(); const u = Math.min(b.w, 18); for (let yy = GR.floor - u; yy > y - u; yy -= u) for (let xx = bx; xx < bx + b.w; xx += u) ctx.drawImage(im, 8, 8, 240, 240, xx, yy, u, u); ctx.restore(); ctx.strokeRect(bx, y, b.w, b.h); }
          else {
            const gg = ctx.createLinearGradient(0, y, 0, GR.floor); gg.addColorStop(0, "#b4606e"); gg.addColorStop(1, "#7a3f4c");
            ctx.fillStyle = gg; ctx.fillRect(bx, y, b.w, b.h); ctx.strokeRect(bx, y, b.w, b.h);
            ctx.fillStyle = "#e29aa6"; ctx.fillRect(bx + 1, y + 1, b.w - 2, 2.4);
          }
        }
        ctx.restore();
      }
      // danger glow at the left edge when somebody is about to be pushed out
      const lag = Math.min(...s.players.filter((q) => q.alive).map((q) => q.x - cam), 999);
      if (ph.current === "play" && lag < 22) { const a = Math.min(0.55, (22 - lag) / 22 * 0.6), eg = ctx.createLinearGradient(0, 0, 18, 0); eg.addColorStop(0, `rgba(239,68,68,${a})`); eg.addColorStop(1, "rgba(239,68,68,0)"); ctx.fillStyle = eg; ctx.fillRect(0, 0, 18, GR.h); }
      const ps = puffs.current; for (const q of ps) { q.x += q.vx / 60; q.y += q.vy / 60; q.life -= 0.025; }
      puffs.current = ps.filter((q) => q.life > 0);
      for (const q of puffs.current) { ctx.globalAlpha = Math.max(0, q.life); ctx.fillStyle = q.c; ctx.beginPath(); ctx.arc(q.x - cam, q.y, q.r * (0.5 + q.life), 0, Math.PI * 2); ctx.fill(); } ctx.globalAlpha = 1;
      s.players.forEach((p, i) => {
        const px = p.x - cam; if (!p.alive || px < -12 || px > GR.w + 12) return; // fallen runners vanish
        const sq = p.land > 0 ? 1 - Math.sin((p.land / 0.12) * Math.PI) * 0.16 : 1;
        ctx.save(); ctx.translate(px, p.y); ctx.rotate(Math.PI * grFrac(p)); ctx.scale(1 / sq, sq); ctx.translate(-px, -p.y);
        ninja(ctx, px, p.y, NINJA[i], 1, 1.05, 0, false, p.grounded && !p.stuck ? Math.floor(now / 62) + i : p.stuck ? 5 : 2); ctx.restore();
        if (s.players.length > 1) { ctx.fillStyle = NINJA[i]; ctx.strokeStyle = "#0b0b12"; ctx.lineWidth = 0.9; const up = p.g === 1; const ty = up ? p.y - 13 : p.y + 13; ctx.beginPath(); ctx.moveTo(px - 2.6, ty - (up ? 2.2 : -2.2)); ctx.lineTo(px + 2.6, ty - (up ? 2.2 : -2.2)); ctx.lineTo(px, ty + (up ? 1.4 : -1.4)); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      });
    };
    raf = requestAnimationFrame(frame); return () => cancelAnimationFrame(raf);
  }, [phase === "intro", cw, ch, setBest, n, humans, diff, online]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.key === "Escape" && ph.current !== "intro") { if (online && ph.current !== "over") race.leave(); setP("intro"); return; }
      if (e.key === " " || e.key === "ArrowUp" || e.key === "Enter") { e.preventDefault(); if (ph.current === "over") start(); else flip(0); return; }
      const i = KEYS.indexOf(e.key.toLowerCase()); if (i >= 0 && i < humans && !online) { e.preventDefault(); flip(i); }
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  });

  if (phase === "intro") return (
    <DiffIntro title="Gravity Run" text="Tippe, um die Schwerkraft zu wechseln. Solo: Lauf, so weit du kommst – am Ende gibt es einen Punktescore (Strecke plus ausgewichene Hindernisse). Duell: Alle laufen auf derselben Strecke, Stacheln, Sägen und Löcher sind tödlich, und wer hinter dem Bildrand hängen bleibt, ist raus. Für jeden Sturz eines Gegners gibt es einen Punkt." labels={GR_DIFFS.map((d) => d.label)} hero={heroUrl}
      index={IDX.indexOf(diff)} onIndex={(i) => setDiff(IDX[i])} onPlay={start} wait={online && !race.ready}
      extra={<>
        <Seg label={t("Spielmodus")} value={mode} onChange={setMode} options={[{ id: "solo", label: t("Solo – Punkte") }, { id: "duel", label: t("Duell") }, { id: "online", label: t("Online") }]} />
        {online && <RaceLobby race={race} path="/gravity-run" />}
        {mode === "duel" && <><PlayerPick value={humans} onChange={(k) => { setCount(String(k) as "1" | "2" | "3" | "4"); if (Number(cpuSet) > 4 - k) setCpuSet(String(4 - k) as "0" | "1" | "2" | "3"); }} />
        <Seg label={t("CPU-Gegner")} value={String(bots) as "0" | "1" | "2" | "3"} onChange={setCpuSet} options={(["0", "1", "2", "3"] as const).filter((v) => Number(v) <= 4 - humans && (humans > 1 || v !== "0")).map((v) => ({ id: v, label: v === "0" ? t("Keine") : `${v} CPU` }))} />
        {bots > 0 && <Seg label={t("CPU-Stärke")} value={skillSet} onChange={setSkillSet} options={[{ id: "mix" as const, label: t("Gemischt") }, ...GR_SKILLS.map((k) => ({ id: k.id, label: t(k.label) }))]} />}</>}
      </>} />
  );
  const sc = multi ? 0 : scores[0] ?? 0, bst = best[diff] ?? 0, record = !multi && sc >= bst && sc > 0, speed = grSpeed(st.current.diff, st.current.time) / grSpeed(st.current.diff, 0);
  const who = online ? race.live.current.names : [], mine = race.live.current.me;
  const look = online ? { img: winner === mine ? WIN_IMG[Math.max(0, mine)] : LOSE_IMG[Math.max(0, mine)], color: winner === null ? "#94a3b8" : NINJA[winner], key: winner === null ? "draw" as const : "win" as const, name: winner === null ? "" : who[winner] } : endLook(winner, humans, NINJA_NAMES, NINJA);
  return createPortal(
    <div className="imm">
      <div className="cv-wrap imm-wrap" ref={wrap}>
        <div className="cv-box wj-box" style={{ width: cw, height: ch }}>
          <canvas ref={canvas} className="cv" style={{ width: cw, height: ch, touchAction: "none" }} role="img" aria-label={t("Gravity-Run-Bahn")} onPointerDown={(e) => { e.preventDefault(); if (!multi || online) flip(0); }} />
          {!multi && <span className="gr-score gr-solo" style={{ color: NINJA[0] }}>{scores[0] ?? 0}</span>}
          {Array.from({ length: humans }, (_, i) => (online && i !== mine ? null :
            <button key={i} type="button" className={`wj-big ${multi ? ["tl", "tr", "bl", "br"][i] : "br"} ${multi && alive[i] === false ? "out" : ""}`} style={{ "--bc": multi ? NINJA[i] : "#ff5a52" } as React.CSSProperties} aria-label={t("Schwerkraft wechseln") + " " + t(NINJA_NAMES[i])} onPointerDown={(e) => { e.preventDefault(); e.stopPropagation(); flip(i); }} />
          ))}
          <span className="gr-tempo">⚡ ×{speed.toFixed(1)}</span>
          {multi && Array.from({ length: n }, (_, i) => (
            <div key={i} className={`wj-pill ${["tl", "tr", "bl", "br"][i]} gr-pill ${alive[i] === false ? "out" : ""}`}><b style={{ color: NINJA[i] }}>{scores[i] ?? 0}</b>{i >= humans && <em>CPU</em>}{online && <em>{i === mine ? t("Du") : who[i]}</em>}</div>
          ))}
          {multi && phase !== "over" && <div className="wj-rd">{t("Runde {n}", { n: round })} · {t("Erster bei {n} Punkten", { n: WIN_PTS })}</div>}
          {phase === "round" && <div className="wj-banner" role="status"><b>{banner}</b></div>}
          {phase === "over" && (
            <EndCard img={multi ? look.img : record ? WIN_IMG[0] : LOSE_IMG[0]} color={multi ? look.color : record ? "#facc15" : "#fb7185"}
              title={online && winner !== null && winner === mine ? t("Du gewinnst!") : multi ? (look.key === "draw" ? t("Unentschieden") : look.key === "cpu" ? t("CPU {n} gewinnt", { n: t(look.name) }) : t("{n} gewinnt!", { n: t(look.name) })) : record ? t("Neuer Rekord!") : t("Erwischt!")}
              rows={multi ? scores.map((v, i) => ({ color: NINJA[i], value: v, cpu: i >= humans })) : undefined} top={winner}
              text={multi ? (look.key === "cpu" ? t("Diesmal hat der Computer gewonnen") : undefined) : <>{t("{n} Punkte", { n: sc })}{!record && bst > 0 && <small> · {t("Rekord: {n} Punkte", { n: bst })}</small>}</>}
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
