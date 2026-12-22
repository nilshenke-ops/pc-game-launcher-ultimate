// Kopfball-Fußball (3.135): run, jump and head the ball into the other goal. Against the computer or two players on one device.
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUp, RotateCcw } from "lucide-react";
import { t } from "../../lib/i18n";
import { Button } from "../../components/ui";
import { SO, SO_DIFFS, soCpu, soNew, soStep, type So, type SoDiff, type SoIn } from "../../lib/soccer";
import { DiffIntro } from "./DiffIntro";
import { HoldBtn, Stage, useWide } from "./Stage";
import { addKeys, soCatchUp, type KeyLog } from "../../lib/soccer-net";
import { Glide, NetClock, type Stamp } from "../../lib/net-sync";
import { NetWait, OnlinePanel, Result, Seg, buzz, useStored } from "./shared";
import { useRoom } from "../../lib/play-online";
import { sfx } from "./fx";
import { prep } from "./canvas";
import { NINJA, ninja, NINJA_FRAMES } from "./cartoon";
import ballUrl from "./ninja/ball.png";
import goalUrl from "./ninja/goal.png";

const IDX = SO_DIFFS.map((d) => d.id), COLORS = ["#3b82f6", "#ef4444"], GOALS = 5;
type Phase = "intro" | "play" | "over";
type Mode = "cpu" | "2p" | "online";
// online (3.213, soccer-net.ts): blue (room seat 0) runs the match and sends it 30 times a second; red sends its buttons just as
// often and sees the match without waiting for the line. Every packet stands for itself, so a lost one does no harm.
type Msg = { a: "in"; c: Stamp; k: SoIn; m: number } | { a: "st"; c: Stamp; s: So; k: SoIn; m: number } | { a: "again" };
const NONE: SoIn = { left: false, right: false, jump: false };
const imgs: Record<string, HTMLImageElement> = {};
const img = (k: string, url: string) => { if (typeof Image === "undefined") return null; let i = imgs[k]; if (!i) { i = new Image(); i.src = url; imgs[k] = i; } return i.complete && i.naturalWidth > 0 ? i : null; };
const BALL_NAME = "ball";
export default function Soccer() {
  const [diff, setDiff] = useStored<SoDiff>("pgl.mg.so.diff", "normal");
  const [mode, setMode] = useStored<Mode>("pgl.mg.so.mode", "cpu");
  const [phase, setPhase] = useState<Phase>("intro");
  const [score, setScore] = useState<[number, number]>([0, 0]);
  const canvas = useRef<HTMLCanvasElement>(null), wide = useWide(), zoom = !wide && typeof window !== "undefined" && window.innerHeight > window.innerWidth, view = useRef({ w: SO.w, h: 110, cam: 0 });
  view.current.w = zoom ? 100 : SO.w;
  const st = useRef<So>(soNew("normal")), ph = useRef<Phase>("intro"), keys = useRef<[SoIn, SoIn]>([{ left: false, right: false, jump: false }, { left: false, right: false, jump: false }]), modeRef = useRef(mode);
  modeRef.current = mode;
  const remote = useRef<SoIn>({ ...NONE }), hostRef = useRef(true), fastRef = useRef<(m: Msg) => void>(() => {}), clock = useRef(new NetClock()), log = useRef<KeyLog[]>([]), matchNo = useRef(0), sent = useRef(0), readyRef = useRef(false), waitRef = useRef(false);
  const glides = useRef([new Glide(), new Glide(), new Glide()]), [wait, setWait] = useState(false);
  const setP = (p: Phase) => { ph.current = p; setPhase(p); };
  const press = (i: 0 | 1, k: keyof SoIn, v: boolean) => {
    if (keys.current[i][k] === v) return; keys.current[i][k] = v;
    if (modeRef.current === "online" && !hostRef.current && i === 0) { log.current = addKeys(log.current, performance.now(), keys.current[0]); sent.current = 0; }
  };
  const { room, join, leave, send, fast } = useRoom<Msg>("kopfball", (d) => {
    const now = performance.now();
    if (d.a === "again") { if (hostRef.current && ph.current !== "play") begin(); return; }
    if (d.a === "in") { if (hostRef.current) { clock.current.hear(d.c, now); if (d.m === matchNo.current) remote.current = d.k; } return; }
    if (d.a !== "st" || hostRef.current) return;
    clock.current.hear(d.c, now);
    if (d.m !== matchNo.current) { matchNo.current = d.m; start(d.s.diff); for (const g of glides.current) g.clear(); }
    const old = st.current, spots = (x: So) => [x.ball, x.p[0], x.p[1]], was = spots(old).map((q, i) => ({ x: q.x + glides.current[i].x, y: q.y + glides.current[i].y }));
    remote.current = d.k; st.current = d.s.pause > 0 ? d.s : soCatchUp(d.s, d.k, log.current, now, clock.current.rtt);
    spots(st.current).forEach((q, i) => glides.current[i].fix(was[i], q, 26));
    if (d.s.score[0] !== old.score[0] || d.s.score[1] !== old.score[1]) {
      setScore([d.s.score[0], d.s.score[1]]);
      if (d.s.score[0] + d.s.score[1] > 0) { sfx("goal"); buzz(60); }
    }
    if (ph.current === "play" && (d.s.score[0] >= GOALS || d.s.score[1] >= GOALS)) { setP("over"); sfx(d.s.score[1] > d.s.score[0] ? "win" : "lose"); }
  }, () => { sent.current = 0; });
  fastRef.current = fast;
  const online = mode === "online", ready = online && room.status === "open" && room.peers.length >= 2, host = !online || room.seat === 0, mySide: 0 | 1 = host ? 0 : 1;
  hostRef.current = host; readyRef.current = ready;
  function begin() {
    if (online) { if (!ready) return; if (!host) { send({ a: "again" }); return; } matchNo.current = Date.now(); clock.current.hear({ t: 0, e: 0, h: 0 }, performance.now()); }
    start();
  }
  function start(d: SoDiff = diff) { remote.current = { ...NONE }; log.current = []; st.current = soNew(d); keys.current = [{ left: false, right: false, jump: false }, { left: false, right: false, jump: false }]; setScore([0, 0]); setP("play"); }
  useEffect(() => { if (online && room.status === "off" && phase !== "intro") setP("intro"); }, [online, room.status, phase]);

  useEffect(() => {
    if (phase === "intro") return;
    let raf = 0, last = performance.now(), acc = 0; const STEP = 1 / 120;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const onl = modeRef.current === "online";
      if (onl) {
        const w = ph.current === "play" && (!readyRef.current || clock.current.quiet(now) > 1500); if (w !== waitRef.current) { waitRef.current = w; setWait(w); }
        for (const g of glides.current) g.tick(dt, 11);
        if (readyRef.current && now - sent.current > 30) { sent.current = now; const c = clock.current.stamp(now), k = keys.current[0], m = matchNo.current; fastRef.current(hostRef.current ? { a: "st", c, s: st.current, k, m } : { a: "in", c, k, m }); }
      }
      if (ph.current === "play" && !document.hidden && !(onl && waitRef.current)) {
        acc += dt;
        while (acc >= STEP && ph.current === "play") {
          acc -= STEP; const s = st.current;
          const m = modeRef.current;
          if (m === "online" && !hostRef.current) {
            // guest: predict with blue's last buttons and our own until the next snapshot lands; goals only count from snapshots
            const sc: [number, number] = [s.score[0], s.score[1]], r = soStep(s, [remote.current, keys.current[0]], STEP); s.score = sc; if (r.goal !== null) s.pause = 0.05; if (r.touch) sfx("hit"); continue;
          }
          const ins: [SoIn, SoIn] = [keys.current[0], m === "cpu" ? soCpu(s) : m === "online" ? remote.current : keys.current[1]];
          const r = soStep(s, ins, STEP);
          if (r.touch) sfx("hit");
          if (r.goal !== null) { sfx("goal"); buzz(60); setScore([s.score[0], s.score[1]]); if (s.score[0] >= GOALS || s.score[1] >= GOALS) { setP("over"); sfx(s.score[0] > s.score[1] || m === "2p" ? "win" : "lose"); } }
        }
      } else acc = 0;
      draw();
    };
    const draw = () => {
      const c = canvas.current; if (!c) return;
      const v = view.current, cw = c.clientWidth || 300, ch = c.clientHeight || 160;
      const ctx = prep(c, cw, ch, v.w); if (!ctx) return;
      const s0 = st.current, gl = modeRef.current === "online" && !hostRef.current ? glides.current : null, tm = s0.time;
      const s = gl ? { ...s0, ball: { ...s0.ball, x: s0.ball.x + gl[0].x, y: Math.min(SO.ground - SO.br, s0.ball.y + gl[0].y) }, p: s0.p.map((q, i) => ({ ...q, x: q.x + gl[i + 1].x, y: Math.min(SO.ground - SO.pr, q.y + gl[i + 1].y) })) } : s0, b = s.ball;
      const tgt = Math.max(v.w / 2, Math.min(SO.w - v.w / 2, b.x)); v.cam += (tgt - v.cam) * 0.12; if (!Number.isFinite(v.cam) || v.w >= SO.w) v.cam = SO.w / 2;
      const cx = v.cam - v.w / 2; ctx.save(); ctx.translate(-cx, 0);
      const sky = ctx.createLinearGradient(0, 0, 0, SO.ground); sky.addColorStop(0, "#38bdf8"); sky.addColorStop(1, "#c9ecff"); ctx.fillStyle = sky; ctx.fillRect(cx - 2, 0, v.w + 4, SO.h);
      ctx.fillStyle = "rgba(255,255,255,.75)"; for (let i = 0; i < 4; i++) { const x = ((i * 63 + tm * 2 - cx * 0.2) % 260) - 30 + cx; ctx.beginPath(); ctx.arc(x, 20 + (i % 2) * 14, 7, 0, 7); ctx.arc(x + 9, 17 + (i % 2) * 14, 9, 0, 7); ctx.arc(x + 19, 21 + (i % 2) * 14, 6, 0, 7); ctx.fill(); }
      ctx.fillStyle = "#7dd3a8"; ctx.beginPath(); ctx.moveTo(cx - 5, SO.ground); for (let x = -5; x <= v.w + 5; x += 8) ctx.lineTo(cx + x, SO.ground - 14 - 8 * Math.sin((x + cx * 0.6) / 24)); ctx.lineTo(cx + v.w + 5, SO.ground); ctx.fill();
      ctx.fillStyle = "#16a34a"; ctx.fillRect(cx - 2, SO.ground, v.w + 4, SO.h - SO.ground); ctx.fillStyle = "#15803d"; for (let x = 0; x < SO.w; x += 20) ctx.fillRect(x, SO.ground, 10, SO.h - SO.ground);
      ctx.fillStyle = "rgba(255,255,255,.8)"; ctx.fillRect(SO.w / 2 - 0.5, SO.ground, 1, SO.h - SO.ground);
      // goals: solid Blender frame, net drawn on top of the dark mouth
      const gim = img("goal", goalUrl), GH = SO.ground - SO.goalTop;
      for (const side of [0, 1]) {
        const x0 = side === 0 ? 0 : SO.w - SO.gw;
        ctx.fillStyle = "rgba(15,40,70,.28)"; ctx.fillRect(x0, SO.goalTop, SO.gw, GH);
        ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 0.4; ctx.beginPath(); for (let y = SO.goalTop + 4; y < SO.ground; y += 4) { ctx.moveTo(x0, y); ctx.lineTo(x0 + SO.gw, y); } for (let x = x0 + 3; x < x0 + SO.gw; x += 3) { ctx.moveTo(x, SO.goalTop); ctx.lineTo(x, SO.ground); } ctx.stroke();
        if (gim) { ctx.save(); ctx.translate(side === 0 ? SO.gw : SO.w - SO.gw, 0); if (side === 0) ctx.scale(-1, 1); ctx.drawImage(gim, 0, SO.goalTop - 3, SO.gw, GH + 3); ctx.restore(); }
        else { ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.strokeRect(x0, SO.goalTop, SO.gw, GH); }
      }
      s.p.forEach((p, i) => {
        ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.beginPath(); ctx.ellipse(p.x, SO.ground + 1, SO.pr * (0.8 + 0.2 * Math.max(0, 1 - (SO.ground - SO.pr - p.y) / 60)), 2.2, 0, 0, Math.PI * 2); ctx.fill();
        const fr = Math.abs(p.vx) > 6 ? Math.floor(tm * 14) % NINJA_FRAMES : 0, dir = (i === 0 ? 1 : -1) as 1 | -1;
        ninja(ctx, p.x, p.y + 1, NINJA[i], Math.abs(p.vx) > 8 ? (Math.sign(p.vx) as 1 | -1) : dir, SO.pr / 5.4, Math.max(-0.35, Math.min(0.35, p.vx / 260)) * (Math.abs(p.vx) > 8 ? Math.sign(p.vx) : dir), false, fr);
      });
      const bim = img(BALL_NAME, ballUrl), bs = SO.br * 2 * 1.04;
      ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.beginPath(); ctx.ellipse(b.x, SO.ground + 1, SO.br * 0.9, 1.8, 0, 0, Math.PI * 2); ctx.fill();
      if (bim) { ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.x / SO.br); ctx.drawImage(bim, -bs / 2, -bs / 2, bs, bs); ctx.restore(); }
      else { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(b.x, b.y, SO.br, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#111827"; ctx.lineWidth = 0.8; ctx.stroke(); }
      ctx.restore();
      if (s.pause > 0) { ctx.fillStyle = "rgba(255,255,255,.95)"; ctx.font = "bold 18px system-ui"; ctx.textAlign = "center"; ctx.strokeStyle = "rgba(0,0,0,.45)"; ctx.lineWidth = 3; ctx.strokeText(t("Tor!"), v.w / 2, 40); ctx.fillText(t("Tor!"), v.w / 2, 40); }
    };
    raf = requestAnimationFrame(frame); return () => cancelAnimationFrame(raf);
  }, [phase]);

  useEffect(() => {
    const map = (e: KeyboardEvent): [0 | 1, keyof SoIn] | null => {
      switch (e.key) { case "a": case "A": return [0, "left"]; case "d": case "D": return [0, "right"]; case "w": case "W": return [0, "jump"];
        case "ArrowLeft": return modeRef.current !== "2p" ? [0, "left"] : [1, "left"]; case "ArrowRight": return modeRef.current !== "2p" ? [0, "right"] : [1, "right"]; case "ArrowUp": return modeRef.current !== "2p" ? [0, "jump"] : [1, "jump"]; }
      return null;
    };
    const dn = (e: KeyboardEvent) => { if (e.target instanceof HTMLInputElement) return; const m = map(e); if (m) { e.preventDefault(); press(m[0], m[1], true); } };
    const up = (e: KeyboardEvent) => { const m = map(e); if (m) press(m[0], m[1], false); };
    window.addEventListener("keydown", dn); window.addEventListener("keyup", up); return () => { window.removeEventListener("keydown", dn); window.removeEventListener("keyup", up); };
  }, []);

  if (phase === "intro") return (
    <DiffIntro title="Kopfball-Fußball" text="Lauf, spring und köpfe den Ball ins gegnerische Tor. Wer zuerst fünf Tore hat, gewinnt – gegen den Computer, zu zweit an einem Gerät oder online." labels={SO_DIFFS.map((d) => d.label)}
      index={IDX.indexOf(diff)} onIndex={(i) => setDiff(IDX[i])} onPlay={begin}
      extra={<>
        <Seg<Mode> value={mode} label={t("Modus")} onChange={setMode} options={[{ id: "cpu", label: t("Gegen Computer") }, { id: "2p", label: t("Zu zweit") }, { id: "online", label: t("Online") }]} />
        {online && <OnlinePanel path="/kopfball" room={room} join={join} leave={leave}>
          <p className="tiny muted" style={{ margin: 0 }}>{!ready ? t("Teile den Raumcode – sobald dein Freund drin ist, kann es losgehen.") : host ? t("Du bist Blau. Jeder von euch kann mit „Spielen“ starten.") : t("Du bist Rot. Jeder von euch kann mit „Spielen“ starten.")}</p>
        </OnlinePanel>}
      </>} />
  );
  const bs: "s" | "m" = mode === "2p" ? "s" : "m";
  const pad = (i: 0 | 1, jumpToo: boolean) => ([["left", ArrowLeft], ["right", ArrowRight], ...(jumpToo ? [["jump", ArrowUp]] : [])] as [keyof SoIn, typeof ArrowUp][]).map(([k, Icon]) => (
    <HoldBtn key={`${i}${k}`} color={COLORS[online ? mySide : i]} size={k === "jump" ? (mode === "2p" ? "s" : "l") : bs} label={t(k === "left" ? "Links" : k === "right" ? "Rechts" : "Springen")} onDown={() => press(i, k, true)} onUp={() => press(i, k, false)}><Icon size={k === "jump" ? 34 : 28} /></HoldBtn>
  ));
  return (
    <Stage onBack={() => setP("intro")} bg="#14532d" aspect={(w) => (w || !zoom ? SO.w / 110 : 100 / 110)}
      top={<><b style={{ color: COLORS[0] }}>{score[0]}</b><span>:</span><b style={{ color: COLORS[1] }}>{score[1]}</b></>}
      left={mode === "2p" ? pad(0, true) : pad(0, false)}
      right={mode === "2p" ? pad(1, true) : <HoldBtn color={COLORS[mySide]} size="l" label={t("Springen")} onDown={() => press(0, "jump", true)} onUp={() => press(0, "jump", false)}><ArrowUp size={38} /></HoldBtn>}>
      {(size) => (
        <div className="stg-box" style={{ width: size.w, height: size.h }}>
          <canvas ref={canvas} className="stg-canvas" style={{ width: size.w, height: size.h }} role="img" aria-label={t("Fußballfeld")} />
          {online && phase === "play" && wait && <NetWait room={room} />}
          {phase === "over" && <div className="cv-over"><Result kind={mode === "2p" || score[mySide] > score[1 - mySide] ? "win" : "lose"} title={online ? (score[mySide] > score[1 - mySide] ? t("Du gewinnst!") : t("Dein Freund gewinnt")) : mode === "2p" ? (score[0] > score[1] ? t("Blau gewinnt!") : t("Rot gewinnt!")) : score[0] > score[1] ? t("Du gewinnst!") : t("Der Computer gewinnt")} text={`${score[0]} : ${score[1]}`} action={<Button variant="primary" onClick={begin} disabled={online && !ready} icon={<RotateCcw size={16} />}>{t("Nochmal")}</Button>} /></div>}
        </div>
      )}
    </Stage>
  );
}
