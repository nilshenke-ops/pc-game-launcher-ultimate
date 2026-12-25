// Watching: a recording or a match of bots. Lists of both teams, flying camera, map to draw on, timeline with rounds and kills.
import { useEffect, useMemo, useRef, useState } from "react";
import type { MutableRefObject, PointerEvent as PE } from "react";
import type { Engine } from "./client/engine";
import { WNAME } from "./client/engine";
import { icon } from "./client/icons";
import { dropTape, fetchTape, keepTape, shelve, tapes } from "./client/tapes";
import type { Tape } from "./client/tapes";
import { Replay, readHead, scenes } from "./sim/replay";
import { MAP_LIST, MODE_NAME } from "./ui";
import type { Lang } from "./ui";

type Eng = MutableRefObject<Engine | null>;
const mmss = (s: number) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s)) % 60).padStart(2, "0")}`;
const SPEEDS = [0.25, 0.5, 1, 2, 4], PENS = ["#f2c230", "#ff5a4a", "#5cf2a8", "#ffffff"], NADE: Record<string, string> = { nebel: "#dfe6ea", blitz: "#fff08a", spreng: "#ff8a5c", brand: "#ff5a4a", koeder: "#9fb2b8" };
type Hud = NonNullable<ReturnType<Engine["tvHud"]>>;
const Ico = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d={d} fill="currentColor" /></svg>;
const I = { play: "M7 4v16l13-8z", pause: "M6 4h4v16H6zM14 4h4v16h-4z", back: "M11 5v14L3 12zM20 5v14l-8-7z", fwd: "M13 5v14l8-7zM4 5v14l8-7z", first: "M5 5h3v14H5zM20 5v14L9 12z", last: "M16 5h3v14h-3zM4 5v14l11-7z" };

export function TvView({ L, eng, onClose, touch }: { L: Lang; eng: Eng; onClose: () => void; touch: boolean }) {
  const [h, setH] = useState<Hud | null>(() => eng.current?.tvHud() ?? null), [hud, setHud] = useState<ReturnType<Engine["hud"]>>(null), [map, setMap] = useState(false), [list, setList] = useState(false), [bare, setBare] = useState(false), drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const rep = eng.current?.tv?.replay ?? null, head = rep?.head, best = useMemo(() => (head ? scenes(head) : []), [head]);
  useEffect(() => { const id = setInterval(() => { const e = eng.current; setH(e?.tvHud() ?? null); setHud(e?.hud() ?? null); }, 100); return () => clearInterval(id); }, [eng]);
  const play = (on?: boolean) => { const e = eng.current, t = e?.tv; if (!e || !t) return; if (e.guest) return; const go = on ?? e.paused; if (go && t.replay?.done) e.seek(0); e.paused = !go; e.ensureAudio(); };
  const seek = (s: number) => { const e = eng.current; if (!e?.tv?.replay) return; const was = e.paused && !e.tv.replay.done; e.seek(Math.max(0, s)); e.paused = was; };
  const speed = (v: number) => { if (eng.current && !eng.current.guest) eng.current.timeScale = v; }, t0 = head?.t0 ?? 0;
  const jump = (k: "round" | "kill", dir: 1 | -1) => { if (!head || !rep) return; const pos = rep.pos, l = head.marks.filter((m) => m.k === k).map((m) => m.t - t0 - (k === "kill" ? 4 : 0)), to = dir > 0 ? l.find((x) => x > pos + 0.6) : [...l].reverse().find((x) => x < pos - 2.5); if (to !== undefined) seek(to); else if (dir < 0) seek(0); };
  const act = useRef({ play, seek, speed, jump }); act.current = { play, seek, speed, jump };
  useEffect(() => {
    const key = (ev: KeyboardEvent) => {
      const e = eng.current, t = e?.tv, a = act.current; if (!e || !t || ev.target instanceof HTMLInputElement && ev.target.type !== "range") return; const c = ev.code; let used = true;
      if (c === "KeyK" || (c === "Space" && !t.free)) a.play(); else if (c === "ArrowLeft") { if (ev.shiftKey) a.jump("kill", -1); else a.seek((t.replay?.pos ?? 0) - 5); } else if (c === "ArrowRight") { if (ev.shiftKey) a.jump("kill", 1); else a.seek((t.replay?.pos ?? 0) + 5); } else if (c === "PageUp") a.jump("round", -1); else if (c === "PageDown") a.jump("round", 1);
      else if (c === "KeyF") e.setFree(!t.free); else if (c === "KeyX") t.xray = !t.xray; else if (c === "KeyM") setMap((v) => !v); else if (c === "KeyH") setBare((v) => !v); else if (c === "Comma" || c === "Period") { const i = SPEEDS.indexOf(e.timeScale); a.speed(SPEEDS[Math.max(0, Math.min(SPEEDS.length - 1, (i < 0 ? 2 : i) + (c === "Period" ? 1 : -1)))]); }
      else if (/^Digit\d$/.test(c)) { const p = order(e.tvHud())[(Number(c[5]) + 9) % 10]; if (p) e.pov(p.id); } else if (c === "Tab") e.nextPov(ev.shiftKey ? -1 : 1); else used = false;
      if (used) { ev.preventDefault(); (document.activeElement as HTMLElement | null)?.blur?.(); }
    };
    window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key);
  }, [eng]);
  if (!h) return null;
  const down = (e: PE) => { drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId); }, move = (e: PE) => { const d = drag.current, g = eng.current; if (!d || d.id !== e.pointerId || !g?.tv) return; const x = e.clientX - d.x, y = e.clientY - d.y; if (!g.tv.free && Math.hypot(x, y) < 6) return; if (!g.tv.free) g.setFree(true); d.x = e.clientX; d.y = e.clientY; g.turn(x * 0.0045, y * 0.0045); }, up = () => { drag.current = null; };
  const on = h.people.find((p) => p.id === h.on), l = order(h);
  return <div className={`np-tv ${bare ? "bare" : ""}`}>
    <div className="np-tv-look" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
    <div className="np-tv-top"><b className={h.side[0] === 0 ? "dw" : "br"}>{h.score[0]}</b><span><strong>{h.kind === "replay" ? mmss(h.pos) : hud ? mmss(Math.ceil(hud.left)) : ""}</strong><small>{hud?.arena ? L("Laufendes Match", "Match running") : L(`Runde ${h.round}`, `Round ${h.round}`)}</small></span><b className={h.side[1] === 0 ? "dw" : "br"}>{h.score[1]}</b></div>
    {[0, 1].map((q) => <ul key={q} className={`np-tv-team q${q} ${h.side[q] === 0 ? "dw" : "br"}`}>{l.map((p, i) => p.squad !== q ? null : <li key={p.id} className={`${p.alive ? "" : "out"} ${p.id === h.on && !h.free ? "on" : ""}`}><button onClick={() => eng.current?.pov(p.id)} aria-label={L(`Sicht von ${p.name}`, `View of ${p.name}`)}>
      <u style={{ transform: `scaleX(${p.hp / 100})` }} /><i>{(i + 1) % 10}</i><b>{p.name}</b><span className="hp">{p.alive ? p.hp : "✕"}</span><span className="w">{p.alive && icon(p.w || p.w2) && <img src={icon(p.w || p.w2)} alt={WNAME(p.w || p.w2)} />}{p.nades.map((n, k) => <em key={k} style={{ background: NADE[n] }} title={WNAME(n)} />)}{p.armor > 0 && <s>{p.helmet ? "◆" : "◇"}</s>}{p.kit && <s title={L("Werkzeug", "Kit")}>⚒</s>}{p.res && <s className="res" title="Resonator">●</s>}</span><small>{p.money.toLocaleString("de-DE")} · {p.k}/{p.a}/{p.d}</small></button></li>)}</ul>)}
    <div className="np-tv-feed">{hud?.killfeed.slice(0, 5).map((k, i) => <div key={`${k.t}-${i}`}><span className={k.kTeam === 0 ? "dw" : "br"}>{k.killer}</span> {icon(k.w) ? <img src={icon(k.w)} alt={WNAME(k.w)} /> : <em>{WNAME(k.w)}</em>}{k.head && <em>◎</em>} <span className={k.vTeam === 0 ? "dw" : "br"}>{k.victim}</span></div>)}</div>
    {hud?.banner && <div className={`np-tv-news`}><b>{hud.banner.title}</b>{hud.banner.sub && <small>{hud.banner.sub}</small>}</div>}
    {map && <DrawMap L={L} eng={eng} h={h} onClose={() => setMap(false)} />}
    {list && head && <div className="np-tv-best np-panel"><header><b>{L("Beste Szenen", "Best scenes")}</b><button className="np-btn sm" onClick={() => setList(false)}>{L("Schließen", "Close")}</button></header>{best.length ? <ul>{best.map((s) => { const p = head.people.find((x) => x.id === s.by); return <li key={`${s.t0}-${s.by}`}><button onClick={() => { seek(s.t0 - t0 - 5); eng.current?.pov(s.by); play(true); setList(false); }}><b>{s.n}×</b><span>{p?.name}<small>{mmss(s.t0 - t0)} · {L(`in ${Math.max(1, Math.round(s.t1 - s.t0))} s`, `in ${Math.max(1, Math.round(s.t1 - s.t0))} s`)}{s.heads ? ` · ${s.heads} ${L("Kopftreffer", "headshots")}` : ""}</small></span></button></li>; })}</ul> : <p className="np-muted">{L("Kein Mehrfach-Abschuss in diesem Match.", "No multi kill in this match.")}</p>}</div>}
    <div className="np-tv-bar">
      {!h.free && on && <div className="np-tv-who"><b className={on.side === 0 ? "dw" : "br"}>{on.name}</b>{on.alive ? <><span>{on.hp} <small>{L("Leben", "health")}</small></span><span>{on.armor} <small>{L("Weste", "vest")}</small></span>{hud && hud.ammo >= 0 && <span>{hud.ammo}<small> / {hud.reserve}</small></span>}<small>{hud?.weapon}</small></> : <small>{L("ausgeschaltet", "taken out")}</small>}</div>}
      {h.free && <div className="np-tv-who"><small>{touch ? L("Ziehen: umsehen · Knöpfe: fliegen", "Drag: look around · buttons: fly") : L("Ziehen: umsehen · W A S D: fliegen · Leertaste/C: hoch/runter", "Drag: look · W A S D: fly · Space/C: up/down")}</small></div>}
      {head && <Timeline h={h} head={head} onSeek={seek} L={L} />}
      <div className="np-tv-keys">
        {head && <><button onClick={() => jump("round", -1)} aria-label={L("Runde zurück", "Previous round")}><Ico d={I.first} /></button><button onClick={() => jump("kill", -1)} aria-label={L("Abschuss zurück", "Previous kill")}><Ico d={I.back} /></button></>}
        {!h.net && <button className="main" onClick={() => play()} aria-label={h.paused ? L("Abspielen", "Play") : L("Anhalten", "Pause")}><Ico d={h.paused ? I.play : I.pause} /></button>}
        {head && <><button onClick={() => jump("kill", 1)} aria-label={L("Nächster Abschuss", "Next kill")}><Ico d={I.fwd} /></button><button onClick={() => jump("round", 1)} aria-label={L("Nächste Runde", "Next round")}><Ico d={I.last} /></button></>}
        {!h.net && <select value={h.speed} onChange={(e) => speed(Number(e.target.value))} aria-label={L("Tempo", "Speed")}>{SPEEDS.map((v) => <option key={v} value={v}>{String(v).replace(".", L(",", "."))}×</option>)}</select>}
        <button className={h.free ? "on" : ""} aria-pressed={h.free} onClick={() => eng.current?.setFree(!h.free)}>{L("Freie Kamera", "Free camera")}</button>
        <button className={h.xray ? "on" : ""} aria-pressed={h.xray} onClick={() => { const t = eng.current?.tv; if (t) t.xray = !t.xray; }}>{L("Durchblick", "X-ray")}</button>
        <button className={map ? "on" : ""} aria-pressed={map} onClick={() => setMap(!map)}>{L("Karte", "Map")}</button>
        {head && <button className={list ? "on" : ""} aria-pressed={list} onClick={() => setList(!list)}>{L("Beste Szenen", "Best scenes")}</button>}
        <button className="end" data-back onClick={onClose}>{h.net ? h.done ? L("Zur Lobby", "To the lobby") : L("Raum verlassen", "Leave room") : L("Beenden", "Close")}</button>
      </div>
      {h.free && touch && <FlyPad eng={eng} L={L} />}
    </div>
    {h.done && h.kind === "live" && <div className="np-tv-news"><b>{L("Match beendet", "Match over")}</b></div>}
  </div>;
}
/** First team first, always in the same order: the digits belong to people. */
const order = (h: Hud | null) => [...(h?.people ?? [])].sort((a, b) => a.squad - b.squad || a.id - b.id);

function FlyPad({ eng, L }: { eng: Eng; L: Lang }) {
  const set = (k: "mx" | "my" | "jump" | "crouch", v: number) => { const t = eng.current?.touch; if (!t) return; if (k === "mx" || k === "my") t[k] = v; else t[k] = !!v; }, b = (n: string, k: "mx" | "my" | "jump" | "crouch", v: number, label: string) => <button aria-label={label} onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); set(k, v); }} onPointerUp={() => set(k, 0)} onPointerCancel={() => set(k, 0)}>{n}</button>;
  useEffect(() => () => { for (const k of ["mx", "my", "jump", "crouch"] as const) set(k, 0); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <div className="np-tv-fly">{b("◀", "mx", -1, L("Nach links", "Left"))}{b("▲", "my", -1, L("Nach vorn", "Forward"))}{b("▼", "my", 1, L("Zurück", "Back"))}{b("▶", "mx", 1, L("Nach rechts", "Right"))}{b("⤒", "jump", 1, L("Höher", "Up"))}{b("⤓", "crouch", 1, L("Tiefer", "Down"))}</div>;
}
function Timeline({ h, head, onSeek, L }: { h: Hud; head: Replay["head"]; onSeek: (s: number) => void; L: Lang }) {
  const at = (t: number) => `${((t - head.t0) / Math.max(1, h.length)) * 100}%`, hold = useRef(0);
  return <div className="np-tv-line"><small>{mmss(h.pos)}</small><div>
    {head.marks.map((m, i) => m.k === "round" ? <i key={i} className="r" style={{ left: at(m.t) }} /> : m.k === "kill" ? <i key={i} className={`k q${m.s}`} style={{ left: at(m.t) }} /> : m.k === "end" ? null : <i key={i} className="p" style={{ left: at(m.t) }} />)}
    <u style={{ width: `${(h.pos / Math.max(1, h.length)) * 100}%` }} /><input type="range" min={0} max={h.length} step={0.5} value={h.pos} aria-label={L("Stelle im Match", "Place in the match")} onChange={(e) => { const v = Number(e.target.value), n = performance.now(); if (n - hold.current > 90) { hold.current = n; onSeek(v); } }} onPointerUp={(e) => onSeek(Number(e.currentTarget.value))} /></div><small>{mmss(h.length)}</small></div>;
}
/** The map from above with everybody on it. Pen for plans, tap to fly there. */
function DrawMap({ L, eng, h, onClose }: { L: Lang; eng: Eng; h: Hud; onClose: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null), lines = useRef<{ c: string; p: [number, number][] }[]>([]), [pen, setPen] = useState<string | null>(PENS[0]), [, again] = useState(0), live = useRef(false), pic = eng.current?.mapPicture;
  useEffect(() => {
    const c = ref.current; if (!c || !pic) return; const x = c.getContext("2d")!, S = 6; c.width = pic.w * S; c.height = pic.d * S; x.drawImage(pic.img, 0, 0, c.width, c.height); x.lineJoin = x.lineCap = "round";
    for (const k of h.clouds) { x.fillStyle = k.fire ? "rgba(255,110,50,0.55)" : "rgba(225,232,236,0.6)"; x.beginPath(); x.arc(k.x * S, k.z * S, (k.fire ? 2.2 : 3.4) * S, 0, 7); x.fill(); }
    if (h.res.state === "planted" || h.res.state === "dropped") { x.fillStyle = "#ff3b30"; x.beginPath(); x.arc(h.res.x * S, h.res.z * S, 8, 0, 7); x.fill(); }
    order(h).forEach((p, i) => { const X = p.x * S, Y = p.z * S, col = eng.current!.team2(p.side); if (!p.alive) { x.strokeStyle = col; x.globalAlpha = 0.55; x.lineWidth = 3; x.beginPath(); x.moveTo(X - 6, Y - 6); x.lineTo(X + 6, Y + 6); x.moveTo(X + 6, Y - 6); x.lineTo(X - 6, Y + 6); x.stroke(); x.globalAlpha = 1; return; }
      x.fillStyle = col; x.beginPath(); x.moveTo(X - Math.sin(p.yaw) * 22, Y - Math.cos(p.yaw) * 22); x.lineTo(X - Math.sin(p.yaw + 0.75) * 12, Y - Math.cos(p.yaw + 0.75) * 12); x.lineTo(X - Math.sin(p.yaw - 0.75) * 12, Y - Math.cos(p.yaw - 0.75) * 12); x.fill(); x.beginPath(); x.arc(X, Y, 12, 0, 7); x.fill(); if (p.id === h.on && !h.free) { x.strokeStyle = "#fff"; x.lineWidth = 3; x.stroke(); } x.fillStyle = "#0a1417"; x.font = "bold 15px Arial"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(String((i + 1) % 10), X, Y + 1); });
    if (h.eye) { const X = h.eye.x * S, Y = h.eye.z * S; x.fillStyle = "#f2c230"; x.beginPath(); x.moveTo(X - Math.sin(h.eye.yaw) * 16, Y - Math.cos(h.eye.yaw) * 16); x.lineTo(X - Math.sin(h.eye.yaw + 2.4) * 12, Y - Math.cos(h.eye.yaw + 2.4) * 12); x.lineTo(X - Math.sin(h.eye.yaw - 2.4) * 12, Y - Math.cos(h.eye.yaw - 2.4) * 12); x.fill(); }
    for (const l of lines.current) { x.strokeStyle = l.c; x.lineWidth = 5; x.beginPath(); l.p.forEach(([a, b], i) => (i ? x.lineTo(a * S, b * S) : x.moveTo(a * S, b * S))); x.stroke(); }
  });
  if (!pic) return null; const at = (e: PE): [number, number] => { const r = ref.current!.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * pic.w, ((e.clientY - r.top) / r.height) * pic.d]; };
  return <div className="np-tv-map np-panel"><header>{PENS.map((c) => <button key={c} className={`pen ${pen === c ? "on" : ""}`} style={{ background: c }} aria-label={L("Stift", "Pen")} aria-pressed={pen === c} onClick={() => setPen(c)} />)}<button className={`np-btn sm ${pen === null ? "on" : ""}`} aria-pressed={pen === null} onClick={() => setPen(null)}>{L("Hinfliegen", "Fly there")}</button><button className="np-btn sm" onClick={() => { lines.current.pop(); again((n) => n + 1); }}>{L("Rückgängig", "Undo")}</button><button className="np-btn sm" onClick={() => { lines.current = []; again((n) => n + 1); }}>{L("Leeren", "Clear")}</button><button className="np-btn sm" onClick={onClose}>{L("Schließen", "Close")}</button></header>
    <canvas ref={ref} onPointerDown={(e) => { const p = at(e); if (!pen) { eng.current?.flyTo(...p); return; } e.currentTarget.setPointerCapture(e.pointerId); live.current = true; lines.current.push({ c: pen, p: [p] }); again((n) => n + 1); }} onPointerMove={(e) => { if (!live.current) return; lines.current[lines.current.length - 1]?.p.push(at(e)); again((n) => n + 1); }} onPointerUp={() => { live.current = false; }} onPointerCancel={() => { live.current = false; }} /></div>;
}

/** Shelf of recordings, part of the career. */
export function TapeShelf({ L, onWatch }: { L: Lang; onWatch: (r: Replay) => void }) {
  const [l, setL] = useState<Tape[] | null>(null), [note, setNote] = useState(""), [busy, setBusy] = useState(""), file = useRef<HTMLInputElement>(null), load = () => { void tapes().then(setL); }; useEffect(load, []);
  const bad = () => setNote(L("Diese Aufnahme lässt sich nicht lesen.", "This recording cannot be read."));
  const watch = async (id: string) => { setBusy(id); const f = await fetchTape(id), r = f && await Replay.open(f); setBusy(""); if (r) onWatch(r); else bad(); };
  const save = async (t: Tape) => { const f = await fetchTape(t.id); if (!f) { bad(); return; } const u = URL.createObjectURL(new Blob([f as BlobPart], { type: "application/octet-stream" })), a = document.createElement("a"); a.href = u; a.download = `nullpegel-${t.head.cfg.map}-${new Date(t.head.date).toISOString().slice(0, 16).replace(/[:T]/g, "-")}.npr`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); };
  const bring = async (f: File | undefined) => { if (!f) return; if (f.size > 40e6) { bad(); return; } const b = new Uint8Array(await f.arrayBuffer()); if (!readHead(b) || !(await Replay.open(b))) { bad(); return; } setNote(""); await shelve(b); load(); };
  return <div className="np-tapes"><p className="np-note">{L("Jedes Match wird aufgenommen und bleibt in diesem Browser. Die letzten 15 liegen hier, mit Stern bleiben sie dauerhaft. Als Datei kannst du sie weitergeben.", "Every match is recorded and stays in this browser. The last 15 are kept here, starred ones stay for good. As a file you can pass them on.")} <button className="np-btn sm" onClick={() => file.current?.click()}>{L("Datei öffnen", "Open file")}</button><input ref={file} type="file" accept=".npr" hidden onChange={(e) => { void bring(e.target.files?.[0]); e.target.value = ""; }} /></p>
    {note && <p className="np-warn" role="alert">{note}</p>}
    {l && !l.length && <p className="np-muted">{L("Noch keine Aufnahme. Spiel ein Match, dann steht es hier.", "No recording yet. Play a match and it will show up here.")}</p>}
    <ul>{l?.map((t) => { const h = t.head, me = h.people.find((p) => p.id === h.me), s = me ? [h.score[me.squad], h.score[1 - me.squad]] : h.score, top = scenes(h, 1)[0]; return <li key={t.id}><button className="go" disabled={!!busy} onClick={() => void watch(t.id)}><b>{MAP_LIST.find((m) => m.v === h.cfg.map)?.name} <em>{s[0]}:{s[1]}</em></b><small>{L(...MODE_NAME[h.cfg.mode])} · {new Date(h.date).toLocaleString(L("de-DE", "en-GB"), { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })} · {mmss(h.t1 - h.t0)} · {t.size < 1e5 ? `${Math.ceil(t.size / 1e3)} KB` : `${(t.size / 1e6).toFixed(1).replace(".", L(",", "."))} MB`}{top ? ` · ${h.people.find((p) => p.id === top.by)?.name} ${top.n}×` : ""}</small></button>
      <button className={`np-btn sm ${t.keep ? "on" : ""}`} aria-pressed={t.keep} aria-label={L("Behalten", "Keep")} onClick={() => void keepTape(t.id, !t.keep).then(load)}>{t.keep ? "★" : "☆"}</button><button className="np-btn sm" onClick={() => void save(t)}>{L("Datei", "File")}</button><button className="np-btn sm" onClick={() => void dropTape(t.id).then(load)}>{L("Löschen", "Delete")}</button></li>; })}</ul></div>;
}
