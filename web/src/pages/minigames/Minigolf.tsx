// Minigolf (3.171): 36 holes, easy to hard. Pull back from the ball and let go to putt. one shot per hole, a point per hole-in-one; first to 10 wins.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { t } from "../../lib/i18n";
import { MG, MG_COURSES, mgBall, mgHoles, mgShoot, mgStep, millEnds, type Ball, type Hole, type MgCourse, type Pt } from "../../lib/minigolf";
import { DiffIntro } from "./DiffIntro";
import { PlayerPick } from "./PlayerPick";
import { buzz, portalRoot, useStored } from "./shared";
import { confetti, sfx } from "./fx";
import { EndCard, LOSE_IMG, WIN_IMG } from "./EndCard";
import { prep, useFit } from "./canvas";
import { NINJA, NINJA_NAMES } from "./cartoon";
import { useSearchParams } from "react-router-dom";
import { LogOut } from "lucide-react";
import { seeded, type Rng } from "../../lib/minigames";
import { useRoom } from "../../lib/play-online";
import { OnlinePanel, NetWait, Seg } from "./shared";

const GOAL = 10, LIVES = 3, IDX = MG_COURSES.map((c) => c.id);
type Phase = "intro" | "play" | "over";
const shade = (hex: string, k: number) => { const n = parseInt(hex.slice(1), 16), f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
function path(ctx: CanvasRenderingContext2D, poly: Pt[]) { ctx.beginPath(); poly.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); }

/** Online: `k` counts the turns; whoever played sends the new state, the newer one always wins. */
interface Match { m: number; seats: number[]; names: string[] }
type Msg = { a: "go"; m: number; seed: number; course: MgCourse; seats: number[]; names: string[] }
  | { a: "st"; m: number; k: number; hi: number; turn: number; pts: number[]; over: number | null }
  | { a: "b"; m: number; k: number; x: number; y: number; mv: 0 | 1; s: 0 | 1; t: number; ev: string; aim: { a: Pt; b: Pt } | null } | { a: "k"; m: number; k: number };
const TURN_S = 60, GONE = 6000;

export default function Minigolf() {
  const [course, setCourse] = useStored<MgCourse>("pgl.mg.golf.course", "easy");
  const [count, setCount] = useStored<number>("pgl.mg.golf.n", 1);
  const [best, setBest] = useStored<Record<string, number>>("pgl.mg.golf.best1", {});
  const [mode, setMode] = useStored<"local" | "online">("pgl.mg.golf.mode", "local"), online = mode === "online";
  const [params] = useSearchParams(); useEffect(() => { if (params.get("room")) setMode("online"); }, [params]); // eslint-disable-line react-hooks/exhaustive-deps
  const [phase, setPhase] = useState<Phase>("intro");
  const [hi, setHi] = useState(0), [turn, setTurn] = useState(0), [points, setPoints] = useState<number[]>([]), [misses, setMisses] = useState(0), [msg, setMsg] = useState(""), [shot, setShot] = useState(false);
  const isLand = () => typeof window !== "undefined" && window.innerWidth > window.innerHeight * 1.1;
  const [land, setLand] = useState(isLand);
  useEffect(() => { const f = () => setLand(isLand()); window.addEventListener("resize", f); window.addEventListener("orientationchange", f); return () => { window.removeEventListener("resize", f); window.removeEventListener("orientationchange", f); }; }, []);
  const trail = useRef<[number, number][]>([]), wrap = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const { cw, ch } = useFit(wrap, land ? MG.h : MG.w, land ? MG.w : MG.h, 0, `${phase}${land}`);
  const holes = mgHoles(course), [match, setMatch] = useState<Match | null>(null), n = online ? match?.seats.length ?? 2 : count;
  const order = useRef<number[]>([0]), rng = useRef<Rng>(Math.random);
  const pick = (k: number) => { while (order.current.length <= k) { const prev = order.current[order.current.length - 1]; let q = Math.floor(rng.current() * holes.length); if (q === prev) q = (q + 1) % holes.length; order.current.push(q); } return holes[order.current[k]]; };
  const ball = useRef<Ball>(mgBall(holes[0])), aim = useRef<{ a: Pt; b: Pt } | null>(null), time = useRef(0), cur = useRef({ hi: 0, turn: 0, points: [] as number[], misses: 0, phase: "intro" as Phase });
  cur.current = { hi, turn, points, misses, phase };
  const hole: Hole = pick(hi);

  // ---------- online: the one whose turn it is plays, the others watch the same ball ----------
  const M = useRef({ m: 0, k: 0, seats: [] as number[], me: -1, since: 0, ev: "", over: null as number | null }), seen = useRef(new Map<number, number>()), said = useRef(0), helped = useRef(0), openAt = useRef(0), lastBall = useRef(0), ends = useRef<number | null>(null);
  const { room, join, leave, send, fast } = useRoom<Msg>("minigolf", (d, from) => {
    const o = M.current;
    if (d.a === "go") { if (d.m > o.m) begin(d); return; }
    if (d.m !== o.m || !o.m) { if (d.m < o.m && M.current.me >= 0 && Date.now() - helped.current > 1500 && goMsg.current) { helped.current = Date.now(); send(goMsg.current); send(state()); } return; }
    if (d.a === "st") { if (d.k > o.k) adopt(d); return; }
    if (d.k < o.k && Date.now() - helped.current > 1500 && Date.now() - o.since > 1200) { helped.current = Date.now(); send(state()); }
    if (d.a !== "b" || d.k !== o.k || from !== o.seats[cur.current.turn] || from === room.seat) return;
    const b = ball.current; lastBall.current = Date.now(); b.x = d.x; b.y = d.y; b.sunk = !!d.s; b.moving = !!d.mv; time.current += (d.t - time.current) * (Math.abs(d.t - time.current) > 0.3 ? 1 : 0.2); aim.current = d.aim;
    if (d.mv) setShot(true);
    if (d.ev !== o.ev) { o.ev = d.ev; if (d.ev) tell(d.ev); }
  });
  const goMsg = useRef<Msg | null>(null), myTurn = !online || match?.seats[turn] === room.seat, myTurnRef = useRef(myTurn); myTurnRef.current = myTurn;
  const tell = (ev: string) => { if (ev === "sink") { sfx("win"); setMsg(t("Hole in One! +1")); } else { sfx("lose"); setMsg(ev === "water" ? t("Ins Wasser!") : t("Daneben!")); } };
  const state = (): Msg => ({ a: "st", m: M.current.m, k: M.current.k, hi: cur.current.hi, turn: cur.current.turn, pts: cur.current.points, over: M.current.over });
  function begin(g: Extract<Msg, { a: "go" }>) {
    goMsg.current = g; setMode("online"); rng.current = seeded(g.seed); order.current = [0]; setCourse(g.course); setMatch({ m: g.m, seats: g.seats, names: g.names });
    M.current = { m: g.m, k: 0, seats: g.seats, me: g.seats.indexOf(room.seat), since: Date.now(), ev: "", over: null };
    setHi(0); setTurn(0); setPoints(g.seats.map(() => 0)); setShot(false); setMsg(""); aim.current = null; ball.current = mgBall(mgHoles(g.course)[0]); setPhase("play"); sfx("right");
    cur.current = { hi: 0, turn: 0, points: g.seats.map(() => 0), misses: 0, phase: "play" };
  }
  function adopt(d: Extract<Msg, { a: "st" }>) {
    const o = M.current; o.k = d.k; o.since = Date.now(); o.ev = ""; o.over = d.over; ends.current = d.over; aim.current = null;
    cur.current = { ...cur.current, hi: d.hi, turn: d.turn, points: d.pts }; setHi(d.hi); setTurn(d.turn); setPoints(d.pts); setShot(false); setMsg("");
    if (d.over !== null) { cur.current.phase = "over"; setPhase("over"); if (d.over === o.me) { confetti(); sfx("win"); } else sfx("lose"); return; }
    ball.current = mgBall(pick(d.hi)); if (o.seats[d.turn] === room.seat) { sfx("tap"); buzz(40); }
  }
  const pass = (pts: number[]) => { // the turn is over: next player, next hole or the end
    const c = cur.current; let tn = c.turn + 1, h = c.hi, over: number | null = null;
    if (tn >= pts.length) { tn = 0; h++; const top = Math.max(...pts); if (top >= GOAL && pts.filter((v) => v === top).length === 1) over = pts.indexOf(top); }
    const st: Extract<Msg, { a: "st" }> = { a: "st", m: M.current.m, k: M.current.k + 1, hi: h, turn: tn, pts, over }; send(st); adopt(st);
  };
  const ready = room.status === "open" && room.peers.length >= 2;
  const goOnline = () => { if (!ready) return; const ps = room.peers.slice(0, 4), g: Msg = { a: "go", m: Date.now(), seed: Math.floor(Math.random() * 2 ** 31), course, seats: ps.map((p) => p.seat), names: ps.map((p) => p.name) }; send(g); begin(g); };
  const beat = useRef(() => {}); beat.current = () => {
    const o = M.current, now = Date.now(); for (const p of room.peers) seen.current.set(p.seat, now);
    if (room.status !== "open") { openAt.current = 0; return; } openAt.current ||= now;
    if (!o.m) return;
    if (now - said.current > 500) { said.current = now; fast({ a: "k", m: o.m, k: o.k }); }
    if (cur.current.phase !== "play" || now - openAt.current < 2000) return;
    const here = o.seats.filter((s) => now - (seen.current.get(s) ?? 0) < GONE), who = o.seats[cur.current.turn];
    if (here.length < 2 && here[0] === room.seat) { const st: Extract<Msg, { a: "st" }> = { a: "st", m: o.m, k: o.k + 1, hi: cur.current.hi, turn: cur.current.turn, pts: cur.current.points, over: o.me }; send(st); adopt(st); return; }
    // whoever left or does not play for a minute is skipped
    const other = here.filter((s) => s !== who);
    if (Math.min(...other) === room.seat && (!here.includes(who) || (now - o.since > TURN_S * 1000 && !ball.current.moving))) pass(cur.current.points);
  };
  const connected = room.status !== "off";
  useEffect(() => { if (!connected) return; const id = window.setInterval(() => beat.current(), 250); return () => window.clearInterval(id); }, [connected]);
  useEffect(() => { if (room.status === "off" || room.status === "closed") { if (M.current.m) { M.current.m = 0; setMatch(null); setPhase("intro"); } } }, [room.status]);

  function start() { if (online) { goOnline(); return; } rng.current = Math.random; order.current = [0]; /* first hole: the easiest of the course; every later one is random */ setHi(0); setTurn(0); setPoints(Array(n).fill(0)); setMisses(0); setShot(false); ball.current = mgBall(pick(0)); setMsg(n > 1 ? t("{n} ist dran", { n: t(NINJA_NAMES[0]) }) : ""); setPhase("play"); }
  /** One shot per player and hole: a hit scores a point. First to 10 wins; on a tie at the top the match goes on until someone leads. Solo: three misses end the run. */
  function next(hit: boolean) {
    if (online) { pass(cur.current.points); return; }
    const c = cur.current, pts = [...c.points]; // a hit was already counted the moment the ball dropped
    const ms = c.misses + (hit ? 0 : 1); if (n === 1) setMisses(ms);
    let tn = c.turn + 1, h = c.hi;
    if (tn >= n) {
      tn = 0; h++;
      const top = Math.max(...pts);
      if (n > 1 && top >= GOAL && pts.filter((v) => v === top).length === 1) { setPhase("over"); confetti(); sfx("win"); return; }
      if (n === 1 && ms >= LIVES) { setPhase("over"); const old = best[course] ?? 0; if (pts[0] > old) { setBest({ ...best, [course]: pts[0] }); confetti(); sfx("win"); } else sfx("lose"); return; }
    }
    setTurn(tn); setHi(h); setShot(false); ball.current = mgBall(pick(h)); setMsg(n > 1 ? t("{n} ist dran", { n: t(NINJA_NAMES[tn]) }) : "");
  }

  // physics + drawing
  useEffect(() => {
    if (phase === "intro") return;
    let raf = 0, last = performance.now(), wait = 0, hit = false, sentAt = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000); last = now; time.current += dt;
      const b = ball.current, h = pick(cur.current.hi);
      if (online && cur.current.phase === "play" && !myTurnRef.current) wait = 0;
      if (online && cur.current.phase === "play" && myTurnRef.current && now - sentAt > 45) { sentAt = now; fast({ a: "b", m: M.current.m, k: M.current.k, x: Math.round(b.x * 100) / 100, y: Math.round(b.y * 100) / 100, mv: b.moving ? 1 : 0, s: b.sunk ? 1 : 0, t: Math.round(time.current * 1000) / 1000, ev: M.current.ev, aim: aim.current }); }
      if (cur.current.phase === "play" && myTurnRef.current) {
        const ev = mgStep(b, h, dt, time.current);
        if (ev === "wall") sfx("tap"); else if (ev && online) M.current.ev = ev;
        if (ev === "water") { sfx("lose"); buzz(80); setMsg(t("Ins Wasser!")); hit = false; wait = now + 1100; }
        if (ev === "sink") { const pp = [...cur.current.points]; pp[cur.current.turn]++; cur.current.points = pp; setPoints(pp); buzz(40); sfx("win"); setMsg(t("Hole in One! +1")); hit = true; wait = now + 1200; }
        if (ev === "stop") { sfx("lose"); setMsg(t("Daneben!")); hit = false; wait = now + 1000; }
        if (wait && now >= wait) { wait = 0; next(hit); }
      }
      const c = canvas.current; if (!c) return;
      const ctx = prep(c, cw, ch, land ? MG.h : MG.w); if (!ctx) return;
      if (land) { ctx.translate(MG.h, 0); ctx.rotate(Math.PI / 2); }
      ctx.fillStyle = "#2e9e3c"; ctx.fillRect(-5, -5, MG.w + 10, MG.h + 10);
      // white rim + black frame around the course (as in the reference)
      ctx.lineJoin = "round";
      path(ctx, h.outer); ctx.lineWidth = 22; ctx.strokeStyle = "#111"; ctx.stroke(); ctx.lineWidth = 14; ctx.strokeStyle = "#fff"; ctx.stroke();
      ctx.fillStyle = h.color; ctx.fill();
      ctx.save(); path(ctx, h.outer); ctx.clip(); ctx.strokeStyle = shade(h.color, 0.82); ctx.lineWidth = 6; ctx.translate(3, 3); path(ctx, h.outer); ctx.stroke(); ctx.restore();
      for (const s of h.sand) { path(ctx, s); ctx.fillStyle = "#f2dc9b"; ctx.fill(); ctx.fillStyle = "rgba(180,140,60,.35)"; for (let i = 0; i < 30; i++) { const x = s[0][0] + ((i * 37) % 97) / 97 * (s[1][0] - s[0][0]), y = s[0][1] + ((i * 53) % 89) / 89 * (s[2][1] - s[0][1]); ctx.fillRect(x, y, 0.8, 0.8); } }
      for (const w of h.water) { path(ctx, w); ctx.fillStyle = "#2f7fd6"; ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 0.7; for (let y = w[0][1] + 4; y < w[2][1]; y += 6) { ctx.beginPath(); for (let x = w[0][0] + 1; x < w[1][0]; x += 2) ctx.lineTo(x, y + Math.sin(x * 0.5 + time.current * 3) * 0.8); ctx.stroke(); } }
      path(ctx, h.outer); ctx.lineWidth = 4.5; ctx.strokeStyle = "#111"; ctx.stroke();
      for (const bl of h.blocks) { ctx.save(); ctx.translate(2.5, 2.5); path(ctx, bl); ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.fill(); ctx.restore(); path(ctx, bl); ctx.fillStyle = "#fff"; ctx.fill(); ctx.lineWidth = 3.6; ctx.strokeStyle = "#111"; ctx.stroke(); }
      for (const m of h.mills) { const [a, e] = millEnds(m, time.current); ctx.lineCap = "round"; ctx.strokeStyle = "#111"; ctx.lineWidth = 5.5; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(e[0], e[1]); ctx.stroke(); ctx.strokeStyle = "#e0523f"; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(m.c[0], m.c[1], 2.6, 0, 7); ctx.fill(); }
      ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(h.cup[0], h.cup[1], MG.cup + 0.4, 0, 7); ctx.fill();
      { // little waving flag on a pole in the cup
        const fx = h.cup[0], fy = h.cup[1], wv = Math.sin(time.current * 4) * 1.2;
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx, fy - 16); ctx.stroke();
        ctx.fillStyle = "#ef4444"; ctx.strokeStyle = "#111"; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(fx, fy - 16); ctx.quadraticCurveTo(fx + 5, fy - 15 + wv, fx + 9, fy - 13 + wv); ctx.lineTo(fx, fy - 10); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      // aim line + power
      const am = aim.current;
      if (am && !b.moving && !b.sunk) {
        const dx = am.a[0] - am.b[0], dy = am.a[1] - am.b[1], l = Math.hypot(dx, dy), p = Math.min(1, l / 55);
        if (l > 1) { // white wedge pointing back to the finger, like a stretched rubber band
          // the further you pull back, the longer, wider and redder the wedge gets
          const ux = -dx / l, uy = -dy / l, len = MG.r + 4 + 62 * p, R = MG.r + 2 + 3 * p, tx = b.x + ux * len, ty = b.y + uy * len, px = -uy, py = ux, col = `hsl(${120 - 120 * p},85%,48%)`;
          const g = ctx.createLinearGradient(b.x, b.y, tx, ty); g.addColorStop(0, "#fff"); g.addColorStop(1, p > 0.15 ? col : "#fff");
          ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(b.x, b.y, R, 0, 7); ctx.fill();
          ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(b.x + px * R, b.y + py * R); ctx.lineTo(tx, ty); ctx.lineTo(b.x - px * R, b.y - py * R); ctx.closePath(); ctx.fill();
          ctx.fillStyle = col; ctx.strokeStyle = "#111"; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(tx, ty, 1.6 + 1.6 * p, 0, 7); ctx.fill(); ctx.stroke();
        }
      }
      if (b.moving) { trail.current.push([b.x, b.y]); if (trail.current.length > 14) trail.current.shift(); } else trail.current = [];
      trail.current.forEach(([x, y], k) => { ctx.fillStyle = `rgba(255,255,255,${(k / trail.current.length) * 0.35})`; ctx.beginPath(); ctx.arc(x, y, MG.r * (0.4 + 0.6 * k / trail.current.length), 0, 7); ctx.fill(); });
      if (!b.sunk) { ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.beginPath(); ctx.ellipse(b.x + 1.2, b.y + 1.6, MG.r + 1.6, MG.r + 1.2, 0, 0, 7); ctx.fill(); }
      if (!b.sunk) { ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(b.x, b.y, MG.r + 1.8, 0, 7); ctx.fill(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(b.x, b.y, MG.r, 0, 7); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,.8)"; ctx.beginPath(); ctx.arc(b.x - 0.7, b.y - 0.8, 0.8, 0, 7); ctx.fill(); }
    };
    raf = requestAnimationFrame(frame); return () => cancelAnimationFrame(raf);
  }, [phase === "intro", cw, ch, land, course, n, online]); // eslint-disable-line react-hooks/exhaustive-deps

  const toCourse = (e: React.PointerEvent): Pt => { const r = canvas.current!.getBoundingClientRect(), u = (e.clientX - r.left) / r.width, v = (e.clientY - r.top) / r.height; return land ? [v * MG.w, (1 - u) * MG.h] : [u * MG.w, v * MG.h]; };
  const down = (e: React.PointerEvent) => { if (phase !== "play" || !myTurn || shot || ball.current.moving || ball.current.sunk) return; (e.target as Element).setPointerCapture?.(e.pointerId); const p = toCourse(e); aim.current = { a: p, b: p }; };
  const move = (e: React.PointerEvent) => { if (aim.current) aim.current.b = toCourse(e); };
  const up = () => {
    const am = aim.current; aim.current = null; if (!am || cur.current.phase !== "play") return;
    const dx = am.a[0] - am.b[0], dy = am.a[1] - am.b[1], l = Math.hypot(dx, dy); if (l < 2 || shot) return;
    if (mgShoot(ball.current, dx, dy, l / 55)) { sfx("tap"); setShot(true); setMsg(""); }
  };

  if (phase === "intro") return (
    <DiffIntro title="Minigolf" text="Ein Schlag pro Bahn! Ziehe vom Ball weg und lass los – je weiter, desto fester. Jedes Loch ist mit einem Schlag schaffbar, oft nur über die Bande. Für jeden Treffer gibt es einen Punkt; wer zuerst 10 Punkte hat, gewinnt – bei Gleichstand geht es weiter. Allein: Wie viele Löcher schaffst du mit 3 Fehlschüssen?" labels={MG_COURSES.map((c) => c.label)}
      index={IDX.indexOf(course)} onIndex={(i) => setCourse(IDX[i])} onPlay={start} wait={online && !ready} extra={<>
        <Seg label={t("Spielmodus")} value={mode} onChange={setMode} options={[{ id: "local", label: t("An einem Gerät") }, { id: "online", label: t("Online") }]} />
        {online ? <div className="di-online"><OnlinePanel path="/minigolf" room={room} join={join} leave={leave}>{ready && <p className="tiny muted" style={{ margin: 0 }}>{t("Alle da? Jeder von euch kann mit „Spielen“ starten – die Schwierigkeit gilt dann für alle. Bis zu vier spielen mit.")}</p>}</OnlinePanel></div> : <PlayerPick value={count} onChange={setCount} />}
      </>} />
  );
  const who = (i: number) => (online ? match?.names[i] ?? "" : t(NINJA_NAMES[i])), mine = online && match ? match.seats.indexOf(room.seat) : -1;
  const top = Math.max(0, ...points), win = online ? M.current.over ?? 0 : points.indexOf(top), bst = best[course] ?? 0;
  return createPortal(
    <div className="imm mgf-imm">
          <div className="mgf-board top">
            <div className="mgf-bhead"><span>{t("Bahn {n}", { n: hi + 1 })}</span><em>{t(hole.name)}</em></div>
            <div className="mgf-rows">
              {Array.from({ length: n }, (_, i) => <div key={i} className={`mgf-row ${phase === "play" && i === turn && n > 1 ? "on" : ""}`}><i style={{ background: NINJA[i] }} /><b key={points[i] ?? 0} className="mgf-bump">{points[i] ?? 0}</b>{online && <small className="mgf-who">{i === mine ? t("Du") : who(i)}</small>}</div>)}
              <div className="mgf-row mgf-aim">{n > 1 ? <>🏆<b>{GOAL}</b></> : <>❤<b>{LIVES - misses}</b></>}</div>
            </div>
          </div>

      {online && phase === "play" && <button type="button" className="race-exit" onClick={leave} aria-label={t("Raum verlassen")} title={t("Raum verlassen")}><LogOut size={18} /></button>}
      {online && phase === "play" && room.status !== "open" && <NetWait room={room} />}
      <div className="cv-wrap imm-wrap" ref={wrap}>
        <div className="cv-box wj-box" style={{ width: cw, height: ch }}>
          <canvas ref={canvas} className="cv" style={{ width: cw, height: ch, touchAction: "none" }} role="img" aria-label={t("Minigolf-Bahn")} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => (aim.current = null)} />
          {phase === "play" && n > 1 && !shot && <div className="mgf-turn" key={`t${hi}-${turn}`} style={{ background: NINJA[turn] }}><span>{myTurn ? t("Du bist dran!") : t("{n} ist dran", { n: who(turn) })}</span></div>}
          {msg && phase === "play" && !msg.includes(t(NINJA_NAMES[turn])) && <div className="mgf-msg" key={msg + hi + turn} style={{ background: n > 1 ? NINJA[turn] : "#22c3ee" }}>{msg}</div>}
          {phase === "over" && (
            <EndCard img={online ? (win === mine ? WIN_IMG : LOSE_IMG)[Math.max(0, mine)] : n > 1 || (points[0] ?? 0) >= bst ? WIN_IMG[0] : LOSE_IMG[0]} color={n > 1 ? NINJA[win] : "#facc15"}
              title={online && win === mine ? t("Du gewinnst!") : n > 1 ? t("{n} gewinnt!", { n: who(win) }) : t("{n} Löcher geschafft", { n: points[0] ?? 0 })}
              rows={n > 1 ? points.map((v, i) => ({ color: NINJA[i], value: v })) : undefined} top={n > 1 ? win : null}
              text={n > 1 ? undefined : <small>{t("Rekord: {n}", { n: Math.max(bst, points[0] ?? 0) })}</small>}
              onAgain={start} onMenu={() => { M.current.m = online ? M.current.m : 0; setPhase("intro"); }} />
          )}
        </div>
      </div>
    </div>,
    portalRoot(),
  );
}
