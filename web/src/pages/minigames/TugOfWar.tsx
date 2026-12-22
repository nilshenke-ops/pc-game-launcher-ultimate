// Tauziehen (3.135): tap your button faster than the other side. Against the computer or two players on one device.
import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { t } from "../../lib/i18n";
import { Button } from "../../components/ui";
import { TW_DIFFS, twDrift, twRate, twTap, twWinner, type TwDiff } from "../../lib/tugofwar";
import { DiffIntro } from "./DiffIntro";
import { Stage, useWide } from "./Stage";
import { prep } from "./canvas";
import blueUrl from "./ninja/tug_blue.png";
import redUrl from "./ninja/tug_red.png";
import flagUrl from "./ninja/tug_flag.png";
import { NetWait, OnlinePanel, Result, Seg, useStored } from "./shared";
import { useRoom } from "../../lib/play-online";
import { sfx } from "./fx";

// online (3.213): blue (seat 0) moves the rope. Red sends how often it has pulled in all, blue sends the rope – both keep repeating the newest state.
type Msg = { a: "start"; m: number } | { a: "again" } | { a: "n"; m: number; n: number } | { a: "pos"; m: number; p: number; n: number; w: 0 | 1 | null };
const IDX = TW_DIFFS.map((d) => d.id), COLORS = ["#3b82f6", "#ef4444"];
const imgs: Record<string, HTMLImageElement> = {};
const img = (k: string, url: string) => { if (typeof Image === "undefined") return null; let i = imgs[k]; if (!i) { i = new Image(); i.src = url; imgs[k] = i; } return i.complete && i.naturalWidth > 0 ? i : null; };
export default function TugOfWar() {
  const [diff, setDiff] = useStored<TwDiff>("pgl.mg.tw.diff", "normal");
  const [mode, setMode] = useStored<"cpu" | "2p" | "online">("pgl.mg.tw.mode", "cpu");
  const [phase, setPhase] = useState<"intro" | "count" | "play" | "over">("intro");
  const [, setPos] = useState(0), [count, setCount] = useState(3), [winner, setWinner] = useState<0 | 1>(0);
  const p = useRef(0), ph = useRef(phase), canvas = useRef<HTMLCanvasElement>(null), pulse = useRef([0, 0]), wide = useWide(), narrow = !wide && typeof window !== "undefined" && window.innerHeight > window.innerWidth;
  ph.current = phase;
  const no = useRef(0), pulls = useRef([0, 0]), heard = useRef(0), [wait, setWait] = useState(false);
  const { room, join, leave, send, fast } = useRoom<Msg>("tauziehen", (d) => {
    heard.current = performance.now();
    if (d.a === "start") { if (d.m !== no.current) { no.current = d.m; start(); } }
    else if (d.a === "again") { if (host && ph.current !== "play" && ph.current !== "count") begin(); }
    else if (d.a === "n") { if (host && d.m === no.current && ph.current === "play") { const more = Math.min(40, d.n - pulls.current[1]); if (more > 0) { pulls.current[1] = d.n; pulse.current[1] = heard.current; for (let i = 0; i < more && ph.current === "play"; i++) set(twTap(p.current, 1)); } } }
    else if (d.a === "pos" && !host) {
      if (d.m !== no.current) { if (d.w !== null) return; no.current = d.m; start(); setPhase("play"); }
      if (d.n > pulls.current[0]) { pulls.current[0] = d.n; pulse.current[0] = heard.current; }
      p.current = d.p; setPos(d.p);
      if (d.w !== null && ph.current !== "over") { ph.current = "over"; setWinner(d.w); setPhase("over"); sfx(d.w === 1 ? "win" : "lose"); }
    }
  });
  const online = mode === "online", ready = online && room.status === "open" && room.peers.length >= 2, host = room.seat === 0, mySide: 0 | 1 = online && !host ? 1 : 0;
  const set = (v: number) => { p.current = v; setPos(v); const w = twWinner(v); if (w !== null) { ph.current = "over"; setWinner(w); setPhase("over"); sfx(w === mySide || mode === "2p" ? "win" : "lose"); } };
  function start() { p.current = 0; pulls.current = [0, 0]; heard.current = performance.now(); setPos(0); setCount(3); setPhase("count"); }
  function begin() { if (online) { if (!ready) return; if (!host) { send({ a: "again" }); return; } no.current = Date.now(); send({ a: "start", m: no.current }); } start(); }
  useEffect(() => { if (online && room.status === "off" && phase !== "intro") setPhase("intro"); }, [online, room.status, phase]);
  const tap = (side: 0 | 1) => {
    if (ph.current !== "play") return; sfx("tap");
    if (online) { pulse.current[mySide] = performance.now(); pulls.current[mySide]++; if (host) set(twTap(p.current, 0)); else fast({ a: "n", m: no.current, n: pulls.current[1] }); return; }
    pulse.current[side] = performance.now(); set(twTap(p.current, side));
  };

  useEffect(() => {
    if (phase !== "count") return;
    if (count === 0) { setPhase("play"); return; }
    const id = setTimeout(() => setCount((c) => c - 1), 700); return () => clearTimeout(id);
  }, [phase, count]);
  const tick = useRef(() => {}); tick.current = () => {
    if (!ready) return;
    if (host) fast({ a: "pos", m: no.current, p: Math.round(p.current * 1000) / 1000, n: pulls.current[0], w: ph.current === "over" ? twWinner(p.current) : null }); else fast({ a: "n", m: no.current, n: pulls.current[1] });
    setWait(phase === "play" && performance.now() - heard.current > 1500);
  };
  useEffect(() => { if (!online || (phase !== "play" && phase !== "over")) return; const id = setInterval(() => tick.current(), phase === "play" ? 40 : 300); return () => clearInterval(id); }, [online, phase]);
  useEffect(() => {
    if (phase !== "play" || online) return;
    let last = performance.now(), acc = 0;
    const id = setInterval(() => {
      const now = performance.now(), dt = (now - last) / 1000; last = now;
      if (ph.current !== "play") return;
      if (mode === "cpu") { acc += dt * twRate(diff) * (0.7 + Math.random() * 0.6); while (acc >= 1) { acc -= 1; set(twTap(p.current, 1)); if (ph.current !== "play") return; } }
      set(twDrift(p.current, dt));
    }, 40);
    return () => clearInterval(id);
  }, [phase, mode, diff, online]);
  useEffect(() => { // online only blue lets the rope drift back
    if (phase !== "play" || !online || !host) return;
    const id = setInterval(() => { if (ph.current === "play") set(twDrift(p.current, 0.04)); }, 40); return () => clearInterval(id);
  }, [phase, online, host]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (phase === "intro") return;
    let raf = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const c = canvas.current; if (!c) return;
      const W = narrow ? 112 : 200, H = narrow ? 110 : 100, cw = c.clientWidth || 300, ch = c.clientHeight || 150;
      const ctx = prep(c, cw, ch, W); if (!ctx) return;
      const pos = p.current, G = H * 0.74, shift = pos * W * 0.17, hh = W * 0.12;
      const sky = ctx.createLinearGradient(0, 0, 0, G); sky.addColorStop(0, "#7cc8ff"); sky.addColorStop(1, "#e3f4ff"); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "rgba(255,255,255,.85)"; for (let i = 0; i < 3; i++) { const x = ((i * 70 + now / 400) % (W + 40)) - 20, y = 14 + i * 9; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.arc(x + 8, y - 3, 8, 0, 7); ctx.arc(x + 17, y, 5.5, 0, 7); ctx.fill(); }
      ctx.fillStyle = "#8fd6a5"; ctx.beginPath(); ctx.moveTo(0, G); for (let x = 0; x <= W; x += 6) ctx.lineTo(x, G - 12 - 9 * Math.sin(x / 19 + 1)); ctx.lineTo(W, G); ctx.fill();
      ctx.fillStyle = "#3fae4e"; ctx.fillRect(0, G, W, H - G); ctx.fillStyle = "#379a45"; for (let x = 0; x < W; x += 16) ctx.fillRect(x, G, 8, H - G);
      ctx.fillStyle = "#5b3a1e"; ctx.beginPath(); ctx.ellipse(W / 2, G + 3, W * 0.07, 3.2, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#7a5230"; ctx.beginPath(); ctx.ellipse(W / 2, G + 2.4, W * 0.06, 2.4, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 0.9; for (const lx of [W / 2 - W * 0.17, W / 2 + W * 0.17]) { ctx.beginPath(); ctx.moveTo(lx, G - 26); ctx.lineTo(lx, H); ctx.stroke(); ctx.fillStyle = lx < W / 2 ? COLORS[0] : COLORS[1]; ctx.fillRect(lx - 1.2, G - 28, 2.4, 6); }
      ctx.save(); ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.setLineDash([2, 2]); ctx.beginPath(); ctx.moveTo(W / 2, G - 20); ctx.lineTo(W / 2, H); ctx.stroke(); ctx.restore();
      const bi = img("b", blueUrl), ri = img("r", redUrl), fi = img("f", flagUrl);
      const sw = W * 0.3, ropeY = G - H * 0.17;
      const lean = (side: 0 | 1) => { const d = Math.max(0, 1 - (now - pulse.current[side]) / 160); return d; };
      const bx = W / 2 - hh + shift, rx = W / 2 + hh + shift;
      ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = 1.7; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(bx, ropeY); ctx.quadraticCurveTo(W / 2 + shift, ropeY + 1.5, rx, ropeY); ctx.stroke();
      ctx.strokeStyle = "rgba(255,230,180,.7)"; ctx.lineWidth = 0.4; ctx.setLineDash([1.2, 1.2]); ctx.beginPath(); ctx.moveTo(bx, ropeY); ctx.quadraticCurveTo(W / 2 + shift, ropeY + 1.5, rx, ropeY); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = "rgba(0,0,0,.2)"; for (const sx of [bx - sw * 0.55, rx + sw * 0.55]) { ctx.beginPath(); ctx.ellipse(sx, G + 1.5, sw * 0.38, 2.2, 0, 0, 7); ctx.fill(); }
      const draw = (im: HTMLImageElement | null, anchorX: number, mirror: boolean, who: 0 | 1, col: string) => {
        const w = sw, h = im ? (sw * im.naturalHeight) / im.naturalWidth : sw * 0.65, k = lean(who), tilt = (mirror ? -1 : 1) * (-0.04 - k * 0.07 + (who === 0 ? -pos : pos) * 0.03);
        ctx.save(); ctx.translate(anchorX, G + 1); if (mirror) ctx.scale(-1, 1); ctx.rotate(tilt * (mirror ? -1 : 1));
        if (im) ctx.drawImage(im, -w, -h, w, h); else { ctx.fillStyle = col; ctx.fillRect(-w * 0.5, -h, w * 0.4, h); }
        ctx.restore();
      };
      draw(bi, bx, false, 0, COLORS[0]); draw(ri, rx, true, 1, COLORS[1]);
      if (fi) { const fh = H * 0.3, fw = (fh * fi.naturalWidth) / fi.naturalHeight; ctx.drawImage(fi, W / 2 + shift - fw * 0.1, ropeY - fh * 0.72, fw, fh); }
    };
    raf = requestAnimationFrame(frame); return () => cancelAnimationFrame(raf);
  }, [phase === "intro", narrow]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.repeat || e.target instanceof HTMLInputElement) return; if (e.key === "a" || e.key === "A") tap(0); else if (e.key === "l" || e.key === "L") tap(1); else if (e.key === " " || e.key === "ArrowLeft" ) { e.preventDefault(); tap(0); } else if (e.key === "ArrowRight") tap(mode === "cpu" ? 0 : 1); };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  });

  if (phase === "intro") return (
    <DiffIntro title="Tauziehen" text="Tippe so schnell du kannst auf deinen Knopf – der Knoten wandert zu deiner Seite. Wer ihn über die Linie zieht, gewinnt." labels={TW_DIFFS.map((d) => d.label)}
      index={IDX.indexOf(diff)} onIndex={(i) => setDiff(IDX[i])} onPlay={begin}
      extra={<>
        <Seg<"cpu" | "2p" | "online"> value={mode} label={t("Modus")} onChange={setMode} options={[{ id: "cpu", label: t("Gegen Computer") }, { id: "2p", label: t("Zu zweit") }, { id: "online", label: t("Online") }]} />
        {online && <OnlinePanel path="/tauziehen" room={room} join={join} leave={leave}>
          <p className="tiny muted" style={{ margin: 0 }}>{!ready ? t("Teile den Raumcode – sobald dein Freund drin ist, kann es losgehen.") : host ? t("Du bist Blau. Jeder von euch kann mit „Spielen“ starten.") : t("Du bist Rot. Jeder von euch kann mit „Spielen“ starten.")}</p>
        </OnlinePanel>}
      </>} />
  );
  const tapBtn = (side: 0 | 1, full: boolean) => (
    <button type="button" className={`stg-tap ${full ? "full" : ""}`} style={{ background: COLORS[side] }} onPointerDown={(e) => { e.preventDefault(); tap(side); }}>{t("Ziehen")}</button>
  );
  return (
    <Stage onBack={() => setPhase("intro")} bg="#3b2a1a" aspect={(w) => (w || !narrow ? 2 : 112 / 110)}
      top={<span style={{ fontSize: "1rem", opacity: 0.85 }}>{online ? (host ? t("Du bist Blau – tippen oder Leertaste!") : t("Du bist Rot – tippen oder Leertaste!")) : mode === "2p" ? t("Blau: Taste A · Rot: Taste L (oder die Knöpfe)") : t("Tippen oder Taste A / Leertaste: ziehen.")}</span>}
      left={online ? (host ? tapBtn(0, true) : null) : tapBtn(0, mode === "cpu")} right={mode === "2p" ? tapBtn(1, false) : online && !host ? tapBtn(1, true) : null}>
      {(size) => (
        <div className="stg-box" style={{ width: size.w, height: size.h }}>
          <canvas ref={canvas} className="stg-canvas" style={{ width: size.w, height: size.h }} role="img" aria-label={t("Tauziehen")} />
          {phase === "count" && <div className="tw-count" style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", textShadow: "0 3px 12px rgba(0,0,0,.6)" }}>{count || t("Los!")}</div>}
          {online && phase === "play" && (wait || !ready) && <NetWait room={room} />}
          {phase === "over" && <div className="cv-over"><Result kind={mode === "2p" || winner === mySide ? "win" : "lose"} title={online ? (winner === mySide ? t("Du gewinnst!") : t("Dein Freund gewinnt")) : mode === "2p" ? (winner === 0 ? t("Blau gewinnt!") : t("Rot gewinnt!")) : winner === 0 ? t("Du gewinnst!") : t("Der Computer gewinnt")} action={<Button variant="primary" onClick={begin} disabled={online && !ready} icon={<RotateCcw size={16} />}>{t("Nochmal")}</Button>} silent /></div>}
        </div>
      )}
    </Stage>
  );
}
