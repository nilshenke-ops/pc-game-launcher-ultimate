// HÖHENRAUSCH: hub, round, online lobby. The climb itself lives in client/game.ts.
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Download, Maximize } from "lucide-react";
import { useNavigate } from "react-router-dom";
import "@fontsource/barlow-condensed/600.css"; import "@fontsource/barlow-condensed/800.css"; import "@fontsource/barlow/400.css"; import "@fontsource/barlow/600.css";
import "./hoehenrausch.css";
import { Game, loadAssets, type Assets, type Hud, type Result } from "./client/game";
import { Showroom } from "./client/showroom";
import { Net, newCode } from "./client/net";
import { loadProfile, loadRun, loadSettings, saveProfile, saveRun, saveSettings, type Profile as P, type Run, type Settings } from "./client/store";
import { preloadFigure } from "./client/figure";
import { BIOMES } from "./sim/biomes";
import { CODE_RX, DEFAULT_RUN, cleanName, type RunSet, type ToClient, type Who } from "./sim/protocol";
import { Dialog, Profile, Sign, clock, useSaved } from "./ui/Parts";
import { Lobby, Records, Rules, SettingsPage, SkinEditor } from "./ui/Pages";
import { HudView, PauseView, Shop, Touch, WinView } from "./ui/Play";
import { installable, StorePage, useIdentity } from "./ui/Store";
type Page = "home" | "solo" | "online" | "lobby" | "figure" | "settings" | "records" | "store";
interface Room { net: Net; code: string; me: number; host: number; who: Who[]; set: RunSet; start: number; hub: number }
const TITLE: Record<Page, string> = { home: "", solo: "Allein klettern", online: "Zusammen klettern", lobby: "Eure Runde", figure: "Deine Figur", settings: "Einstellungen", records: "Rekorde", store: "Herunterladen" };
export default function Hoehenrausch() {
  useIdentity(); const nav = useNavigate(), cv = useRef<HTMLCanvasElement>(null), [as, setAs] = useState<Assets | null>(null), [pct, setPct] = useState(0), [err, setErr] = useState(""), [page, setPage] = useState<Page>("home"), [playing, setPlaying] = useState(0), [hud, setHud] = useState<Hud | null>(null), [pause, setPause] = useState(false), [sub, setSub] = useState<"" | "settings" | "shop">(""), [won, setWon] = useState<Result | null>(null), [run, setRun] = useState<Run | null>(loadRun), [code, setCode] = useState(""), [msg, setMsg] = useState(""), [sure, setSure] = useState(false);
  const [profile, setP, pr] = useSaved<P>(loadProfile, saveProfile), [settings, setS, sr] = useSaved<Settings>(loadSettings, saveSettings), [set, setSet] = useState<RunSet>(DEFAULT_RUN), room = useRef<Room | null>(null), [, draw] = useState(0), show = useRef<Showroom | null>(null), game = useRef<Game | null>(null), next = useRef<{ run: Run | null; set: RunSet } | null>(null), touch = typeof matchMedia !== "undefined" && matchMedia("(pointer:coarse)").matches;
  const load = useCallback(() => { setErr(""); loadAssets(setPct).then(setAs, () => setErr("Die Welt konnte nicht geladen werden. Prüfe deine Verbindung.")); }, []); useEffect(() => { load(); }, [load]);
  // --- hub picture and round share one canvas, a new one for each round
  useEffect(() => {
    if (!as || !cv.current) return; const c = cv.current; let off = false; const size = () => { show.current?.size(); game.current?.size(); }, ro = new ResizeObserver(size); ro.observe(c);
    try {
      if (!playing) { show.current = new Showroom(c, as, pr.current.skin, sr.current.gfx, pr.current.world); }
      else {
        const r = room.current, n = next.current!; void preloadFigure(pr.current.skin.fig); const g = new Game(c, as, { set: n.set, profile: pr.current, settings: sr.current, run: n.run, net: r?.net ?? null, me: r?.me ?? 0, who: r?.who ?? [], start: r?.start ?? 0, hub: r?.hub ?? 0, hud: (h) => { if (!off) setHud(h); }, pause: () => { if (!off && !game.current?.paused) setPause(true); }, shop: () => { if (!off) setSub("shop"); }, win: (x) => { if (!off) setWon(x); }, profileChanged: () => setP({ ...pr.current }) }); game.current = g; g.pause(false); if (!touch) g.ctl.lock(); (window as unknown as { __hr?: unknown }).__hr = g;
      }
    } catch (e) { console.error(e); setErr("Dein Browser konnte die 3D-Grafik nicht starten. Aktualisiere ihn oder schalte die Hardwarebeschleunigung ein."); }
    return () => { off = true; ro.disconnect(); show.current?.dispose(); show.current = null; game.current?.dispose(); game.current = null; setHud(null); setRun(loadRun()); };
  }, [as, playing]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { void show.current?.wear(profile.skin); }, [profile.skin]); useEffect(() => { if (show.current) { show.current.view = page === "figure" ? "figure" : "home"; if (page !== "figure") show.current.emote = ""; } }, [page, playing, as]); useEffect(() => { game.current?.apply(settings); }, [settings]);
  const stop = pause || !!won || sub !== ""; useEffect(() => { const g = game.current; if (!g || !playing) return; if (stop !== g.paused) { g.pause(stop); if (!stop && !touch) g.ctl.lock(); } }, [stop, playing, touch]);
  useEffect(() => { const f = () => { if (document.hidden && game.current && !room.current) setPause(true); game.current?.save(); }; document.addEventListener("visibilitychange", f); window.addEventListener("pagehide", f); return () => { document.removeEventListener("visibilitychange", f); window.removeEventListener("pagehide", f); }; }, []);
  useEffect(() => { if (!playing) return; const f = (e: KeyboardEvent) => { const g = game.current; if (!g || (e.target as HTMLElement).closest?.("input")) return; if (e.code === "Escape" && !g.paused && !g.ctl.locked) setPause(true); if (e.code === "Enter" && !g.paused && room.current) { e.preventDefault(); document.querySelector<HTMLButtonElement>("[data-chat]")?.click(); } }; window.addEventListener("keydown", f); return () => { window.removeEventListener("keydown", f); }; }, [playing]);
  const begin = (r: Run | null, s: RunSet) => { next.current = { run: r, set: s }; setWon(null); setPause(false); setSub(""); if (!r) setP({ runs: pr.current.runs + 1 }); setPlaying((n) => n + 1); };
  const leave = (to: Page = "home") => { setPlaying(0); setPause(false); setSub(""); setWon(null); setPage(to); };
  const quitRoom = () => { room.current?.net.stop(); room.current = null; draw((n) => n + 1); leave("online"); };
  /** `auto`: from the friends list – whoever is first opens the round, the other one joins */
  const join = (c: string, create: boolean, auto = false) => {
    if (!CODE_RX.test(c)) { setMsg("Der Code hat sechs Zeichen."); return; } room.current?.net.stop(); setMsg("Verbinde …"); const name = cleanName(pr.current.name || "Kletterer");
    const net: Net = new Net(c, name, create, (m: ToClient) => {
      const r = room.current; if (m.t === "no" && auto && (m.why === "none" || m.why === "taken")) { join(c, m.why === "none", false); return; }
      if (m.t === "no") { setMsg({ full: "Diese Runde ist voll.", none: "Diese Runde gibt es nicht (mehr).", taken: "Dieser Code ist schon vergeben.", old: "Bitte lade die Seite neu, es gibt eine neue Version." }[m.why]); room.current = null; draw((n) => n + 1); return; }
      if (m.t === "welcome") { const first = !r; room.current = { net, code: m.code, me: m.you, host: m.host, who: m.who, set: m.set, start: m.start, hub: m.hub }; net.send({ t: "skin", skin: pr.current.skin }); setMsg(""); if (m.start && first) begin(null, m.set); else if (first) setPage("lobby"); draw((n) => n + 1); return; }
      if (!r) return; if (m.t === "who") { r.who = m.who; r.host = m.host; } else if (m.t === "set") r.set = m.set; else if (m.t === "go") { r.start = m.start; r.hub = 0; begin(null, r.set); } else if (m.t === "lobby") { r.start = 0; leave("lobby"); } game.current?.message(m); if (m.t !== "s") draw((n) => n + 1);
    }, (s) => { game.current?.net(s); if (s === "gone") { setMsg("Der Spielserver ist nicht erreichbar."); if (!game.current) { room.current = null; draw((n) => n + 1); } } });
  };
  useEffect(() => { const q = new URLSearchParams(location.hash.split("?")[1] ?? ""), c = q.get("room")?.toUpperCase(); if (c && CODE_RX.test(c)) { setCode(c); setPage("online"); if (q.get("auto") === "1") join(c, false, true); } else if (/[?&]laden=1/.test(location.hash)) setPage("store"); return () => { room.current?.net.stop(); room.current = null; }; }, []);
  const R = room.current, drag = useRef<number | null>(null), go = (p: Page) => { setMsg(""); setPage(p); };
  return <div className={`hr${playing ? " playing" : ""}`}>
    <canvas key={playing} ref={cv} className="hr-cv" aria-label="Höhenrausch" onPointerDown={(e) => { if (!playing) { drag.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); } }} onPointerMove={(e) => { if (drag.current !== null) { show.current?.rotate((e.clientX - drag.current) * -.011); drag.current = e.clientX; } }} onPointerUp={() => (drag.current = null)} onWheel={(e) => show.current?.wheel(-Math.sign(e.deltaY) * .15)} />
    {!as && <div className="hr-load"><h1>HÖHEN&shy;RAUSCH</h1>{err ? <><p role="alert">{err}</p><Sign onClick={load}>Noch einmal laden</Sign></> : <><div className="hr-bar" role="progressbar" aria-valuenow={Math.round(pct * 100)} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${8 + pct * 92}%` }} /></div><p>Steine werden gestapelt …</p></>}<button type="button" className="hr-plain" onClick={() => nav("/minispiele")}><ArrowLeft size={18} /> Zurück zur App</button></div>}
    {as && err && <Dialog title="Das hat nicht geklappt"><p>{err}</p><Sign onClick={() => location.reload()}>Seite neu laden</Sign></Dialog>}
    {as && !playing && <main className={`hr-hub p-${page}`}>
      {page === "home" ? <><header><h1>HÖHEN&shy;RAUSCH</h1><p>Acht Welten übereinander. Ein Weg nach oben, viele nach unten.</p></header>
        <nav className="hr-stack" aria-label="Hauptmenü">{run && <Sign id="resume" onClick={() => begin(run, { ...DEFAULT_RUN, fires: run.fires, flood: run.flood })} sub={`${BIOMES[Math.max(0, as.level.bands.filter((b) => run.y > b - 2).length - 1)].name}, ${clock(run.time)}`} right={`${Math.round(run.y)} m`}>Weiterklettern</Sign>}<Sign id="solo" onClick={() => go("solo")} sub="Neue Runde, eigene Regeln">Allein klettern</Sign><Sign id="online" onClick={() => go("online")} sub="Bis zu vier Leute, frei oder an der Kette">Zusammen klettern</Sign><Sign id="figure" tone="white" onClick={() => go("figure")}>Deine Figur</Sign><Sign id="records" tone="white" onClick={() => go("records")}>Rekorde</Sign><Sign id="settings" tone="white" onClick={() => go("settings")}>Einstellungen</Sign></nav>
        <aside className="hr-side"><h2>Dein höchster Punkt <b>{Math.round(profile.best)} m</b></h2><Profile level={as.level} best={profile.best} /></aside>
        <footer><button type="button" className="hr-plain" onClick={() => nav("/minispiele")}><ArrowLeft size={18} /> Zur App</button>{installable && <button type="button" className="hr-plain" onClick={() => go("store")}><Download size={18} /> Herunterladen</button>}{!touch && <button type="button" className="hr-plain" onClick={() => void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {})}><Maximize size={18} /> Vollbild</button>}</footer></>
      : <section className="hr-panel"><div className="hr-head"><button type="button" className="hr-plain" onClick={() => (page === "lobby" ? quitRoom() : go("home"))} aria-label="Zurück"><ArrowLeft size={22} /></button><h2>{TITLE[page]}</h2></div>
        {page === "solo" && <div className="hr-page"><div className="hr-scroll"><Rules set={set} change={setSet} online={false} /><label className="hr-row sw"><span>Echo zeigen<small>Dein bester Aufstieg klettert als Geist mit</small></span><input type="checkbox" role="switch" checked={profile.ghost} onChange={(e) => setP({ ghost: e.target.checked })} /></label></div><div className="hr-foot"><span>{run ? "Deine angefangene Runde wird ersetzt." : ""}</span><Sign id="go" onClick={() => (run && !sure ? setSure(true) : (setSure(false), saveRun(null), begin(null, { ...set, chain: "none" })))}>{sure ? "Ja, neu beginnen" : "Losklettern"}</Sign></div></div>}
        {page === "online" && <div className="hr-page"><div className="hr-scroll"><label className="hr-row"><span>Dein Name</span><input type="text" maxLength={16} value={profile.name} placeholder="Kletterer" onChange={(e) => setP({ name: e.target.value })} /></label><h3>Neue Runde</h3><Sign id="create" onClick={() => join(newCode(), true)} sub="Du bekommst einen Code zum Weitergeben">Runde gründen</Sign><h3>Mitklettern</h3><form className="hr-join" onSubmit={(e) => { e.preventDefault(); join(code.trim().toUpperCase(), false); }}><input value={code} onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6))} placeholder="CODE" aria-label="Rundencode" autoComplete="off" autoCapitalize="characters" /><Sign id="join" tone="white" onClick={() => join(code.trim().toUpperCase(), false)}>Beitreten</Sign></form>{msg && <p className="hr-msg" role="status">{msg}</p>}</div></div>}
        {page === "lobby" && R && <Lobby code={R.code} who={R.who} me={R.me} host={R.host} set={R.set} change={(s) => R.net.send({ t: "set", set: s })} go={() => R.net.send({ t: "go" })} leave={quitRoom} />}
        {page === "figure" && <SkinEditor profile={profile} change={setP} emote={(e) => { if (show.current) show.current.emote = show.current.emote === e ? "" : e; }} />}{page === "settings" && <SettingsPage s={settings} change={setS} />}{page === "records" && <Records p={profile} />}{page === "store" && <StorePage />}</section>}
    </main>}
    {as && !!playing && hud && game.current && <>
      {touch && !stop && <Touch game={game.current} h={hud} online={!!R && R.set.chain !== "none"} pause={() => setPause(true)} shop={() => setSub("shop")} />}<HudView h={hud} s={settings} level={as.level} game={game.current} online={!!R} onShop={() => setSub("shop")} />
      {sub === "shop" && <Shop h={hud} game={game.current} close={() => setSub("")} />}
      {pause && !sub && !won && <PauseView h={hud} level={as.level} best={profile.best} online={!!R} fires={next.current!.set.fires} resume={() => setPause(false)} settings={() => setSub("settings")} back={() => { game.current?.back(); setPause(false); }} leave={() => (R ? quitRoom() : leave())} />}
      {sub === "settings" && <Dialog title="Einstellungen" wide onClose={() => setSub("")}><SettingsPage s={settings} change={setS} /><div className="hr-end"><Sign onClick={() => setSub("")}>Fertig</Sign></div></Dialog>}
      {won && <WinView r={won} again={() => { if (R) { if (R.me === R.host) R.net.send({ t: "lobby" }); else quitRoom(); } else begin(null, next.current!.set); }} home={() => (R ? quitRoom() : leave())} />}</>}
  </div>;
}
