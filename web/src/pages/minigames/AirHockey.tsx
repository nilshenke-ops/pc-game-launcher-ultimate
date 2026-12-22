// Air-Hockey (3.80, überarbeitet in 3.85): against the computer or two players on one device (multi-touch).
// "Großer Tisch" fills the whole screen; in landscape the table lies across (left against right), so an iPad on a
// table is a real air hockey table. After a goal the game pauses shortly. Mouse, finger or pen move the paddle.
import { useEffect, useRef, useState } from "react";
import { Bot, Globe2, Maximize2, Minimize2, Play, RotateCcw, Users, X } from "lucide-react";
import { createPortal } from "react-dom";
import { t } from "../../lib/i18n";
import { Button } from "../../components/ui";
import { AH, AH_AI_SPEED, ahAiTarget, ahClampPad, ahNew, ahStep, type Ah, type Lvl, type Vec } from "../../lib/minigames2";
import { OnlinePanel, Result, Seg, Stat, buzz, useStored, portalRoot } from "./shared";
import { useRoom } from "../../lib/play-online";
import { sfx } from "./fx";
import { focusField, prep, useFit } from "./canvas";

type Mode = "cpu" | "local" | "online";
// online (3.204): the room's first player (bottom, cyan) runs the table and streams it; the friend plays pink from the
// top but sees the table turned round, so their own goal is at the bottom too. Between snapshots the friend's device
// keeps simulating, so the puck glides and the own paddle reacts at once.
type Msg = { a: "start"; g: Goals } | { a: "t"; p: Vec | null } | { a: "st"; s: Ah };
type Phase = "ready" | "play" | "over";
type Goals = "5" | "7" | "10";
const STEP = 1 / 120;
const HAND_SPEED = 900; // a finger may move the paddle almost instantly – only teleporting through the puck is stopped
const PAUSE_MS = 1100;
const P1 = "#22d3ee", P2 = "#f472b6";
interface Spark { x: number; y: number; vx: number; vy: number; life: number; col: string }

export default function AirHockey() {
  const [mode, setMode] = useStored<Mode>("pgl.mg.ah.mode", "cpu");
  const [level, setLevel] = useStored<Lvl>("pgl.mg.ah.level", "normal");
  const [goals, setGoals] = useStored<Goals>("pgl.mg.ah.goals", "7");
  const [wins, setWins] = useStored<[number, number]>("pgl.mg.ah.wins", [0, 0]);
  const [big, setBig] = useState(false);
  const [phase, setPhase] = useState<Phase>("ready");
  const [score, setScore] = useState<[number, number]>([0, 0]);
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const fit = useFit(wrap, AH.w, AH.h, 150);
  const [view, setView] = useState({ w: window.innerWidth, h: window.innerHeight });
  useEffect(() => {
    const on = () => setView({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", on); return () => window.removeEventListener("resize", on);
  }, []);
  // the big table: across in landscape, upright in portrait
  const rot = big && view.w > view.h;
  const sc = big ? (rot ? Math.min((view.w - 24) / AH.h, (view.h - 24) / AH.w) : Math.min((view.w - 24) / AH.w, (view.h - 24) / AH.h)) : 0;
  const cw = big ? Math.floor((rot ? AH.h : AH.w) * sc) : fit.cw, ch = big ? Math.floor((rot ? AH.w : AH.h) * sc) : fit.ch;

  const st = useRef<Ah>(ahNew(1));
  const target = useRef<{ 1: Vec | null; 2: Vec | null }>({ 1: null, 2: null });
  const owner = useRef(new Map<number, 1 | 2>()); // pointerId → paddle
  const goalAt = useRef({ t: -1e9, who: 0 as 0 | 1 | 2 });
  const trail = useRef<Vec[]>([]);
  const sparks = useRef<Spark[]>([]);
  const modeRef = useRef(mode); modeRef.current = mode;
  const levelRef = useRef(level); levelRef.current = level;
  const phaseRef = useRef(phase); phaseRef.current = phase;
  const goalsRef = useRef(goals); goalsRef.current = goals;
  const rotRef = useRef(rot); rotRef.current = rot;
  const hostRef = useRef(true), sendRef = useRef<(m: Msg) => void>(() => {}), startRef = useRef<() => void>(() => {}), lastSend = useRef(0);
  const { room, join, leave, send } = useRoom<Msg>("airhockey", (d) => {
    if (room.seat === 0) { if (d.a === "t") target.current[2] = d.p; return; }
    if (d.a === "start") { setGoals(d.g); goalsRef.current = d.g; startRef.current(); }
    else if (d.a === "st" && phaseRef.current !== "ready") {
      const prev = st.current;
      // keep our own paddle where our finger is; everything else follows the host
      st.current = { ...d.s, p2: prev.p2, v2: prev.v2 }; target.current[1] = d.s.p1;
      if (d.s.score[0] !== prev.score[0] || d.s.score[1] !== prev.score[1]) {
        const who: 1 | 2 = d.s.score[0] > prev.score[0] ? 1 : 2, now = performance.now();
        sfx("goal"); buzz([40, 40, 40]); goalAt.current = { t: now, who }; trail.current = [];
        burst({ x: AH.w / 2, y: who === 1 ? 2 : AH.h - 2 }, who === 1 ? P1 : P2, 40, 90);
        setScore([d.s.score[0], d.s.score[1]]);
        const win = Number(goalsRef.current);
        if (d.s.score[0] >= win || d.s.score[1] >= win) { setPhase("over"); phaseRef.current = "over"; }
      }
    }
  });
  sendRef.current = send;
  const online = mode === "online", ready = online && room.status === "open" && room.peers.length >= 2, host = !online || room.seat === 0, mySide: 0 | 1 = host ? 0 : 1;
  hostRef.current = host;

  const burst = (p: Vec, col: string, n: number, speed: number) => {
    for (let k = 0; k < n; k++) {
      const a = Math.random() * Math.PI * 2, v = speed * (0.4 + Math.random() * 0.8);
      sparks.current.push({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, col });
    }
    if (sparks.current.length > 160) sparks.current.splice(0, sparks.current.length - 160);
  };

  // physics + drawing loop
  useEffect(() => {
    let raf = 0, last = performance.now(), acc = 0, lastWall = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const paused = now - goalAt.current.t < PAUSE_MS;
      if (phaseRef.current === "play" && !document.hidden && !paused) {
        acc += dt;
        while (acc >= STEP) {
          acc -= STEP;
          const s = st.current, guest = modeRef.current === "online" && !hostRef.current;
          for (const who of [1, 2] as const) {
            let want = target.current[who];
            const cpu = who === 2 && modeRef.current === "cpu";
            if (cpu) want = ahAiTarget(s, levelRef.current);
            const key = who === 1 ? "p1" : "p2", vk = who === 1 ? "v1" : "v2";
            if (want) {
              const n = ahClampPad(want, who), o = s[key];
              const max = (cpu ? AH_AI_SPEED[levelRef.current] : HAND_SPEED) * STEP, dx = n.x - o.x, dy = n.y - o.y, d = Math.hypot(dx, dy), k = d > max ? max / d : 1;
              const p = { x: o.x + dx * k, y: o.y + dy * k };
              s[vk] = { x: (p.x - o.x) / STEP, y: (p.y - o.y) / STEP }; s[key] = p;
            } else s[vk] = { x: 0, y: 0 };
          }
          const r = ahStep(s, STEP);
          if (guest && r.goal) break; // goals only count when the host's snapshot says so
          st.current = r.s;
          if (r.hit) { sfx("hit"); buzz(12); burst(r.s.puck, "#e0f2fe", 8, 40 + Math.hypot(r.s.v.x, r.s.v.y) * 0.3); }
          else if (r.wall && now - lastWall > 90) { sfx("wall"); lastWall = now; burst(r.s.puck, "rgba(255,255,255,.7)", 3, 25); }
          if (r.goal) {
            sfx("goal"); buzz([40, 40, 40]); goalAt.current = { t: now, who: r.goal };
            burst({ x: AH.w / 2, y: r.goal === 1 ? 2 : AH.h - 2 }, r.goal === 1 ? P1 : P2, 40, 90);
            trail.current = [];
            setScore([...r.s.score] as [number, number]);
            const win = Number(goalsRef.current);
            if (modeRef.current === "online") sendRef.current({ a: "st", s: r.s });
            if (r.s.score[0] >= win || r.s.score[1] >= win) { setPhase("over"); phaseRef.current = "over"; }
            break;
          }
        }
        if (modeRef.current === "online" && hostRef.current && now - lastSend.current > 33) { lastSend.current = now; sendRef.current({ a: "st", s: st.current }); }
        trail.current.push({ ...st.current.puck }); if (trail.current.length > 12) trail.current.shift();
      } else acc = 0;
      for (const p of sparks.current) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.92; p.vy *= 0.92; p.life -= dt * 1.8; }
      sparks.current = sparks.current.filter((p) => p.life > 0);
      draw(now);
    };
    const draw = (now: number) => {
      const c = canvas.current; if (!c) return;
      const R = rotRef.current, sw = c.clientWidth, shh = c.clientHeight;
      const ctx = prep(c, sw, shh, R ? AH.h : AH.w); if (!ctx) return;
      const s = st.current, W = AH.w, H = AH.h;
      ctx.save();
      if (R) ctx.transform(0, -1, 1, 0, 0, AH.w); // field (x, y) → screen (y, 100 − x): bottom player sits right
      if (modeRef.current === "online" && !hostRef.current) { ctx.translate(W, H); ctx.rotate(Math.PI); } // the friend sees their own goal at the bottom
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#1e1038"); g.addColorStop(0.5, "#0c1226"); g.addColorStop(1, "#08202e");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      // air holes
      ctx.fillStyle = "rgba(255,255,255,.05)";
      for (let y = 5; y < H; y += 6) for (let x = 5 + ((y / 6) % 2) * 3; x < W; x += 6) { ctx.beginPath(); ctx.arc(x, y, 0.45, 0, Math.PI * 2); ctx.fill(); }
      // markings
      ctx.lineWidth = 0.7; ctx.strokeStyle = "rgba(255,255,255,.18)";
      ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(W / 2, H / 2, 14, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "rgba(244,114,182,.45)"; ctx.beginPath(); ctx.arc(W / 2, 0, AH.goal / 2 + 6, 0, Math.PI); ctx.stroke();
      ctx.strokeStyle = "rgba(34,211,238,.45)"; ctx.beginPath(); ctx.arc(W / 2, H, AH.goal / 2 + 6, Math.PI, Math.PI * 2); ctx.stroke();
      // glowing rails and goals
      ctx.save(); ctx.shadowBlur = 5;
      ctx.shadowColor = P2; ctx.fillStyle = P2; ctx.fillRect(W / 2 - AH.goal / 2, 0, AH.goal, 1.6);
      ctx.shadowColor = P1; ctx.fillStyle = P1; ctx.fillRect(W / 2 - AH.goal / 2, H - 1.6, AH.goal, 1.6);
      ctx.restore();
      // goal flash in the scorer's colour
      const since = now - goalAt.current.t, fl = Math.max(0, 1 - since / 700);
      if (fl > 0) { ctx.fillStyle = goalAt.current.who === 1 ? `rgba(34,211,238,${0.22 * fl})` : `rgba(244,114,182,${0.22 * fl})`; ctx.fillRect(0, 0, W, H); }
      // big score in each half, readable from that player's side
      const num = (v: number, x: number, y: number, rotH: number, col: string) => {
        ctx.save(); ctx.translate(x, y); ctx.rotate(rotH); ctx.font = "bold 22px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillStyle = col; ctx.fillText(String(v), 0, 0); ctx.restore();
      };
      // in landscape each player looks along the table: turn the numbers towards them
      num(s.score[0], W / 2, H * 0.75, R ? -Math.PI / 2 : 0, "rgba(34,211,238,.13)");
      num(s.score[1], W / 2, H * 0.25, R ? Math.PI / 2 : Math.PI, "rgba(244,114,182,.13)");
      // puck trail
      trail.current.forEach((p, k) => {
        ctx.fillStyle = `rgba(226,232,240,${(k / trail.current.length) * 0.22})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, AH.puckR * (0.5 + 0.5 * k / trail.current.length), 0, Math.PI * 2); ctx.fill();
      });
      // sparks
      for (const p of sparks.current) { ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.col; ctx.fillRect(p.x - 0.6, p.y - 0.6, 1.2, 1.2); }
      ctx.globalAlpha = 1;
      // paddles (mallets with a handle) and the puck
      const mallet = (p: Vec, col: string) => {
        ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = 8;
        const rg = ctx.createRadialGradient(p.x - 2, p.y - 2, 1, p.x, p.y, AH.padR);
        rg.addColorStop(0, "#ffffff"); rg.addColorStop(0.25, col); rg.addColorStop(1, col);
        ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(p.x, p.y, AH.padR, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        ctx.strokeStyle = "rgba(0,0,0,.25)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(p.x, p.y, AH.padR * 0.62, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.beginPath(); ctx.arc(p.x, p.y, AH.padR * 0.38, 0, Math.PI * 2); ctx.fill();
      };
      mallet(s.p2, P2); mallet(s.p1, P1);
      ctx.save(); ctx.shadowColor = "#fff"; ctx.shadowBlur = 6; ctx.fillStyle = "#f8fafc"; ctx.beginPath(); ctx.arc(s.puck.x, s.puck.y, AH.puckR, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      ctx.fillStyle = "#475569"; ctx.beginPath(); ctx.arc(s.puck.x, s.puck.y, AH.puckR * 0.55, 0, Math.PI * 2); ctx.fill();
      // "TOR!" during the pause, towards both players
      if (phaseRef.current === "play" && since < PAUSE_MS) {
        const a = Math.min(1, since / 150) * Math.min(1, (PAUSE_MS - since) / 250), col = goalAt.current.who === 1 ? P1 : P2;
        ctx.save(); ctx.globalAlpha = a; ctx.font = "900 15px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 10;
        ctx.save(); ctx.translate(W / 2, H * 0.62); if (R) ctx.rotate(-Math.PI / 2); ctx.fillText(t("TOR!"), 0, 0); ctx.restore();
        ctx.save(); ctx.translate(W / 2, H * 0.38); ctx.rotate(R ? Math.PI / 2 : Math.PI); ctx.fillText(t("TOR!"), 0, 0); ctx.restore();
        ctx.restore();
      }
      ctx.restore();
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (phase !== "over") return;
    const won1 = score[0] > score[1];
    setWins(([a, b]) => (won1 ? [a + 1, b] : [a, b + 1]));
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  // Escape leaves the big table; the page behind must not scroll while it is open
  useEffect(() => {
    if (!big) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setBig(false); };
    window.addEventListener("keydown", key);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", key); document.body.style.overflow = ""; };
  }, [big]);

  const begin = () => { if (online) { if (!ready || !host) return; send({ a: "start", g: goals }); } start(); };
  const start = () => {
    st.current = ahNew(1); target.current = { 1: null, 2: null }; owner.current.clear(); trail.current = []; sparks.current = [];
    goalAt.current = { t: -1e9, who: 0 }; setScore([0, 0]); setPhase("play"); phaseRef.current = "play"; sfx("tap"); if (!big) focusField(wrap.current);
  };
  startRef.current = start;
  /** Pointer position in field units, also on the table that lies across. */
  const fieldPos = (e: { clientX: number; clientY: number }): Vec => {
    const c = canvas.current!, r = c.getBoundingClientRect();
    let p: Vec;
    if (!rotRef.current) p = { x: ((e.clientX - r.left) / r.width) * AH.w, y: ((e.clientY - r.top) / r.height) * AH.h };
    else { const X = ((e.clientX - r.left) / r.width) * AH.h, Y = ((e.clientY - r.top) / r.height) * AH.w; p = { x: AH.w - Y, y: X }; }
    return modeRef.current === "online" && !hostRef.current ? { x: AH.w - p.x, y: AH.h - p.y } : p;
  };
  const whoFor = (y: number): 1 | 2 => (modeRef.current === "online" ? (hostRef.current ? 1 : 2) : modeRef.current === "cpu" || y > AH.h / 2 ? 1 : 2);
  /** The friend's finger goes to the host as well; a lifted finger right away, moves at most every 16 ms. */
  const share = (who: 1 | 2, p: Vec | null, force = false) => {
    if (modeRef.current !== "online" || hostRef.current || who !== 2) return;
    const now = performance.now(); if (!force && now - lastSend.current < 16) return; lastSend.current = now; send({ a: "t", p });
  };
  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = canvas.current; if (!c) return;
    const p = fieldPos(e), who = whoFor(p.y);
    owner.current.set(e.pointerId, who); target.current[who] = p; share(who, p, true);
    try { c.setPointerCapture(e.pointerId); } catch { /* fine */ }
    if (phaseRef.current === "ready" && (!online || (host && ready))) begin();
  };
  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!canvas.current) return;
    const p = fieldPos(e);
    let who = owner.current.get(e.pointerId);
    if (!who && e.pointerType === "mouse") who = whoFor(p.y); // a mouse steers without holding a button
    if (who) { target.current[who] = p; share(who, p); }
  };
  const onUp = (e: React.PointerEvent<HTMLCanvasElement>) => { const who = owner.current.get(e.pointerId); owner.current.delete(e.pointerId); if (who && e.pointerType !== "mouse") { target.current[who] = null; share(who, null, true); } };

  const friend = room.peers.find((p) => p.seat !== room.seat)?.name || t("Gegner");
  const names: [string, string] = online ? (host ? [t("Du"), friend] : [friend, t("Du")]) : mode === "cpu" ? [t("Du"), t("Computer")] : big && rot ? [t("Rechts"), t("Links")] : [t("Unten"), t("Oben")];
  const winner = score[0] > score[1] ? 0 : 1;
  const table = (
    <div className="cv-box" style={{ width: cw, height: ch }}>
      <canvas ref={canvas} className="cv ah" style={{ width: cw, height: ch }} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
        aria-label={t("Air-Hockey-Spielfeld")} role="img" />
      {phase === "ready" && <div className="cv-over"><b>{t("Wer zuerst {n} Tore schießt, gewinnt").replace("{n}", goals)}</b><span>{mode === "local" ? t("Jeder steuert seinen Schläger in seiner Hälfte – mit dem Finger.") : t("Schläger mit Maus oder Finger bewegen.")}</span><Button variant="primary" icon={<Play size={17} />} onClick={begin} disabled={online && (!host || !ready)}>{online && !ready ? t("Warte auf deinen Freund …") : online && !host ? t("Dein Freund startet") : t("Anstoß")}</Button></div>}
      {phase === "over" && <div className="cv-over"><Result kind={mode === "local" ? "win" : winner === mySide ? "win" : "lose"} title={mode === "local" ? t("{p} gewinnt!").replace("{p}", names[winner]) : winner === mySide ? t("Gewonnen!") : t("Verloren")} text={`${score[0]} : ${score[1]}`}
        action={<Button variant="primary" icon={<RotateCcw size={17} />} onClick={begin} disabled={online && (!host || !ready)}>{online && !host ? t("Dein Freund startet die Revanche") : t("Revanche")}</Button>} /></div>}
    </div>
  );
  return (
    <div className="stack">
      <div className="mg-controls">
        <Seg label={t("Gegner")} value={mode} disabled={phase === "play"} onChange={(m) => { setMode(m); setPhase("ready"); st.current = ahNew(1); setScore([0, 0]); setWins([0, 0]); }} options={[{ id: "cpu", label: t("Computer"), icon: <Bot size={15} /> }, { id: "local", label: t("Zu zweit"), icon: <Users size={15} /> }, { id: "online", label: t("Online"), icon: <Globe2 size={15} /> }]} />
        {mode === "cpu" && <Seg small label={t("Stufe")} value={level} disabled={phase === "play"} onChange={setLevel} options={[{ id: "easy", label: t("Leicht") }, { id: "normal", label: t("Mittel") }, { id: "hard", label: t("Schwer") }]} />}
        <Seg small label={t("Tore bis zum Sieg")} value={goals} disabled={phase === "play" || (online && !host)} onChange={setGoals} options={[{ id: "5", label: "5" }, { id: "7", label: "7" }, { id: "10", label: "10" }]} />
        <Button size="sm" variant={big ? "primary" : "ghost"} icon={big ? <Minimize2 size={15} /> : <Maximize2 size={15} />} onClick={() => setBig(!big)}>{t("Großer Tisch")}</Button>
      </div>
      {online && <OnlinePanel path="/air-hockey" room={room} join={join} leave={leave}>
        <p className="tiny muted" style={{ margin: 0 }}>{!ready ? t("Teile den Raumcode – sobald dein Freund drin ist, kann es losgehen.") : host ? t("Du spielst Türkis. Tippe auf „Start“ oder aufs Feld.") : t("Du spielst Pink – dein Tor ist unten. Dein Freund startet.")}</p>
      </OnlinePanel>}
      <div className="mg-side row"><Stat label={names[0]} value={score[0]} accent /><Stat label={names[1]} value={score[1]} /><Stat label={t("Siege")} value={`${wins[0]} : ${wins[1]}`} /></div>
      <div className="cv-wrap" ref={wrap}>
        {big ? createPortal(
          <div className="ah-big" role="dialog" aria-modal="true" aria-label={t("Großer Tisch")}>
            {table}
            <button type="button" className="ah-close" onClick={() => setBig(false)} aria-label={t("Schließen")}><X size={20} /></button>
          </div>, portalRoot()
        ) : table}
      </div>
      <p className="tiny muted center">{mode === "local" ? t("Tipp: „Großer Tisch“ antippen und das Gerät flach hinlegen – im Querformat spielt links gegen rechts.") : t("Mit Schwung treffen gibt mehr Tempo. Tore zählen nur durch die Lücke.")}</p>
    </div>
  );
}
