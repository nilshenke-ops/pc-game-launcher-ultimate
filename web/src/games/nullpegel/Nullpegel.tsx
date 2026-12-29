// NULLPEGEL – taktischer 5-gegen-5-Shooter im Browser. React owns menus and the HUD; the Engine owns rendering and the simulation.
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { BOT_LEVELS, GRENADES, MAX_GRENADES, POOL, WEAPONS } from "./sim/data";
import type { BotLevel, Loadout, WeaponId } from "./sim/data";
import type { MapId } from "./sim/map";
import { KIND_LABEL } from "./sim/game";
import type { BuyItem, Mode, Player, Side } from "./sim/game";
import { Engine, WNAME } from "./client/engine";
import type { Hud } from "./client/engine";
import { icon } from "./client/icons";
import { ABOUT, goods } from "./client/infos";
import { drawCross, fromCode, SHAPES, toCode } from "./client/xhair";
import { TouchControls, TouchEditor } from "./Touch";
import { LoadoutView } from "./Loadout";
import { ACTION_LABEL, DEFAULTS, DEFAULT_KEYS, TEAMS, hudSize, keyName, loadSettings, saveSettings } from "./client/settings";
import type { Action, Settings } from "./client/settings";
import { loadLoadout } from "./client/skins";
import { THINGS, loadProfile, saveProfile } from "./client/workshop";
import type { Profile } from "./client/workshop";
import { Workshop } from "./Workshop";
import { noWear } from "./sim/look";
import { accept, complete, loadBook, run as runLine, runStart, saveBook } from "./client/console";
import { loadAssets } from "./client/assets";
import { getLanguage } from "../../lib/i18n";
import { TaskList } from "./Tasks";
import { MODE_NAME, Tick, level } from "./ui";
import { CareerView, PremTag, RankChange, awardName } from "./Career";
import { DraftView } from "./Draft";
import { DraftRun } from "./client/draftrun";
import { drawnMap, sideOf } from "./sim/draft";
import type { Draft } from "./sim/draft";
import { loadRec } from "./client/record";
import { Asks, CAN_WARM, Row, Crew, DrillPanel, IntroPanel, FFA, ModePick, RankedNote, RulesForm, TeamActs } from "./Extras";
import { RATED, cleanRules } from "./sim/rules";
import type { Rules } from "./sim/rules";
import { LEVELS, LEVEL_LABEL, MAP_LIST, MapPlan, mapFor, mapsFor, Seg } from "./ui";
import { Lobby, NetNote, useOnline } from "./Online";
import { TvView } from "./Tv";
import type { Replay } from "./sim/replay";
import { StoreBox } from "./Store";
import { useAppIdentity } from "./client/store";
import { normalizeRoom } from "../../lib/play-online";
import "./nullpegel.css";

type Screen = "menu" | "online" | "play" | "inventory" | "settings" | "buttons" | "game" | "over" | "loadout" | "draft" | "career" | "tv";
const REASON_EN: Record<string, string> = { "Kaufphase vorbei": "Buy time is over", "Andere Fraktion": "Other faction", "Immer dabei": "Always carried", "Nur Deichwacht": "Dyke Watch only", "Schon vorhanden": "Already owned", "Maximal 4 Bojen": "Max. 4 grenades", "Zu wenig Geld": "Not enough money", "Nicht in deiner Auswahl": "Not in your selection" };
const isCoarse = () => typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches;
const fmt = (s: number) => { const v = Math.max(0, Math.ceil(s)); return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, "0")}`; };

const PAD_HELP: [string, string, string][] = [["RT / R2", "schießen", "shoot"], ["LT / L2", "zielen", "aim"], ["A / ✕", "springen", "jump"], ["B / ○", "ducken", "crouch"], ["X / □", "nachladen", "reload"], ["Y / △", "Waffe wechseln", "switch weapon"], ["RB / R1", "anbringen, abschalten, aufheben", "plant, defuse, pick up"], ["LB / L1", "Bojen", "grenades"], ["↑", "Kaufmenü", "buy menu"], ["↓", "Messer", "knife"], ["←", "zeigen", "point"], ["→", "Resonator", "resonator"], ["L3", "leise gehen", "walk"], ["Menü", "Pause", "pause"]];

interface BuyCat { id: string; de: string; en: string; items: BuyItem[] }
/** The five columns: in a match the own selection of the side, in free modes simply everything. */
const buyCats = (load: Loadout, side: Side, free: boolean): BuyCat[] => {
  const g = (i: number) => free ? [...new Set([...POOL[0][i], ...POOL[1][i]])].sort((a, b) => WEAPONS[a].price - WEAPONS[b].price) : load[side][i];
  return [
    { id: "gear", de: "Ausrüstung", en: "Equipment", items: side === 0 ? ["vest", "vestHelmet", "zitterrochen", "kit"] : ["vest", "vestHelmet", "zitterrochen"] },
    { id: "pistol", de: "Pistolen", en: "Pistols", items: g(0) },
    { id: "mid", de: "Mittlere Klasse", en: "Mid-tier", items: g(1) },
    { id: "rifle", de: "Gewehre", en: "Rifles", items: g(2) },
    { id: "nade", de: "Bojen", en: "Grenades", items: ["nebel", "blitz", "spreng", "brand", "koeder"] },
  ];
};

export default function Nullpegel() {
  const nav = useNavigate(), loc = useLocation(); useAppIdentity();
  const [invited] = useState(() => normalizeRoom(new URLSearchParams(loc.search).get("room") ?? ""));
  const canvas = useRef<HTMLCanvasElement>(null), overlay = useRef<HTMLCanvasElement>(null), eng = useRef<Engine | null>(null);
  const [settings, setSettingsState] = useState<Settings>(() => { const s = loadSettings(); if (!localStorage.getItem("nullpegel.settings.v1")) s.lang = getLanguage() === "en" ? "en" : "de"; return s; });
  const [screen, setScreen] = useState<Screen>("menu");
  const [hud, setHud] = useState<Hud | null>(null);
  const [buyOpen, setBuyOpen] = useState(false), [scoreOpen, setScoreOpen] = useState(false), [paused, setPaused] = useState(false), [consoleOpen, setConsoleOpen] = useState(false);
  const [started, setStarted] = useState(false); // first click into the match
  const [profile, setProfile] = useState<Profile>(() => loadProfile());
  const [setup, setSetup] = useState<Setup>(() => { try { return { mode: "short", side: 1, level: "normal", map: "siel", ...JSON.parse(localStorage.getItem("nullpegel.setup.v1") ?? "{}") }; } catch { return { mode: "short", side: 1, level: "normal", map: "siel" }; } });
  const [xpBefore, setXpBefore] = useState(0);
  const [touch] = useState(isCoarse);
  const [glFail, setGlFail] = useState(false);
  const L = useCallback((de: string, en: string) => (settings.lang === "en" ? en : de), [settings.lang]);
  const net = useOnline({
    eng, wear: () => eng.current?.wear() ?? noWear(), L,
    prepare: () => { let e = eng.current; if (e && e.settings.quality !== settingsRef.current.quality) { build(); e = eng.current; } setXpBefore(loadProfile().xp); return e; },
    onGame: () => { const e = eng.current; if (!e) return; if (e.tv) { setPaused(false); setScreen("tv"); e.paused = false; e.ensureAudio(); return; } setScreen("game"); setStarted(touch); setPaused(false); setBuyOpen(false); setScoreOpen(false); setConsoleOpen(false); setHud(e.hud()); if (!touch) e.paused = true; else e.ensureAudio(); },
    onLobby: () => { eng.current?.commitXp(); eng.current?.toMenu(); setPaused(false); setBuyOpen(false); setConsoleOpen(false); setScoreOpen(false); setProfile(loadProfile()); setScreen("online"); },
  });
  const settingsRef = useRef(settings); settingsRef.current = settings;
  const uiBlock = buyOpen || paused || consoleOpen || !started;

  const mapRef = useRef<MapId>(setup.map); mapRef.current = setup.map;
  // create the engine once (rebuilt when the quality level changes outside a match)
  const build = useCallback(() => {
    if (!canvas.current || !overlay.current) return;
    eng.current?.destroy();
    try { eng.current = new Engine(canvas.current, overlay.current, loadSettings(), mapRef.current); } catch (e) { console.error(e); setGlFail(true); return; }
    const e = eng.current; let debug = import.meta.env.DEV; try { debug ||= !!localStorage.getItem("nullpegel.debug"); } catch { /* blocked */ } if (debug) (window as unknown as { __np: Engine }).__np = e; e.startLoop(); runStart(e, (de, en) => (e.settings.lang === "en" ? en : de)); setSettingsState(e.settings);
    e.onLockChange = (locked) => { if (locked) { setStarted(true); setPaused(false); e.paused = false; } else if (e.game && !e.menuMode && !e.uiOpen && e.game.phase !== "over") { setPaused(true); e.paused = true; } };
    e.onAction = (a) => { if (a === "settings") setSettingsState(e.settings); if (a === "buy") setBuyOpen((o) => !o); if (a === "score") setScoreOpen(true); if (a === "scoreUp") setScoreOpen(false); if (a === "pause") { setPaused(true); e.paused = true; if (document.pointerLockElement) document.exitPointerLock(); } };
    e.onMatchEnd = () => { setScreen("over"); setBuyOpen(false); setScoreOpen(false); setProfile(loadProfile()); void import("../../lib/design-account").then((m) => { if (m.session()) return m.saveNow(); }).catch(() => undefined); };
  }, []);
  const [load, setLoad] = useState<number | "error">(0), [tries, setTries] = useState(0); // models and textures; 1 = the engine runs
  useEffect(() => {
    let off = false; setLoad((v) => (v === "error" ? 0 : v));
    loadAssets((k) => { if (!off) setLoad(Math.min(0.99, k)); }).then(() => { if (off) return; build(); setLoad(1); }).catch((e) => { console.error(e); if (!off) setLoad("error"); });
    return () => { off = true; eng.current?.destroy(); eng.current = null; };
  }, [build, tries]);
  // an invitation opens the lobby at once
  useEffect(() => { if (load === 1 && invited.length === 6) setScreen("online"); }, [load, invited]);
  // browser autotest: #/spiele/nullpegel?autotest=1[&mode=dm&level=experte&speed=4] – a bot drives the local player, the match runs by itself
  useEffect(() => {
    const q = new URLSearchParams(location.hash.split("?")[1] ?? ""); if (!q.has("autotest") || load !== 1) return;
    const id = setTimeout(() => {
      const e = eng.current; if (!e) return; (window as unknown as { __np: Engine }).__np = e;
      e.startMatch({ mode: (q.get("mode") as Mode) ?? "short", map: (MAP_LIST.find((m) => m.v === q.get("map"))?.v ?? "siel"), humanSide: q.get("side") === "0" ? 0 : 1, seed: Number(q.get("seed") ?? 7), humans: 1 }, (q.get("level") as BotLevel) ?? "normal");
      e.enableAutopilot(); e.timeScale = Number(q.get("speed") ?? 1); e.paused = false; setScreen("game"); setStarted(true); setHud(e.hud());
    }, 400);
    return () => clearTimeout(id);
  }, [load]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const e = eng.current; if (e) e.uiOpen = buyOpen || consoleOpen || paused; if (e && (buyOpen || consoleOpen) && document.pointerLockElement) document.exitPointerLock(); }, [buyOpen, consoleOpen, paused]);
  // HUD polling
  useEffect(() => { if (screen !== "game") return; const id = setInterval(() => setHud(eng.current?.hud() ?? null), 66); return () => clearInterval(id); }, [screen]);
  // global keys: console, Esc closes menus
  useEffect(() => {
    const key = (ev: KeyboardEvent) => {
      if (screen !== "game") { if (ev.code === "Escape") { const all = document.querySelectorAll<HTMLElement>(".np-root [data-back]"); all[all.length - 1]?.click(); } return; }
      if (ev.code === "Escape" && paused && performance.now() - pausedAt.current > 1400) { resume(); return; } // browsers refuse to catch the mouse again right after Esc
      if (ev.code === "Backquote" || ev.code === "F8") { ev.preventDefault(); setConsoleOpen((o) => !o); return; }
      if (ev.code === "Escape" && (buyOpen || consoleOpen)) { setBuyOpen(false); setConsoleOpen(false); return; }
      if (ev.code === "Escape" && touch && !paused) { setPaused(true); if (eng.current) eng.current.paused = true; }
    };
    window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key);
  }, [screen, buyOpen, consoleOpen, paused, touch]); // eslint-disable-line react-hooks/exhaustive-deps
  const pausedAt = useRef(0); useEffect(() => { if (paused) pausedAt.current = performance.now(); }, [paused]);
  // closing a menu returns to the game on desktop (re-lock; keyboard events count as a user gesture)
  const resume = useCallback(() => { const e = eng.current; if (!e) return; setPaused(false); setBuyOpen(false); setConsoleOpen(false); e.uiOpen = false; e.paused = false; setStarted(true); if (!touch) e.lock(); }, [touch]);
  useEffect(() => { if (eng.current) eng.current.covered = screen === "inventory"; }, [screen]);
  useEffect(() => { if (!buyOpen && !consoleOpen && screen === "game" && started && !paused && !touch && !document.pointerLockElement) eng.current?.lock(); }, [buyOpen, consoleOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  const setSettings = (s: Settings) => { setSettingsState(s); saveSettings(s); eng.current?.applySettings(s); };
  // Premier against bots: the own team is number 0 here, the bots choose for the other one
  const draftRun = useRef<DraftRun | null>(null), [draft, setDraft] = useState<{ d: Draft; left: number } | null>(null);
  const endDraft = () => { draftRun.current?.stop(); draftRun.current = null; setDraft(null); };
  useEffect(() => () => draftRun.current?.stop(), []);
  const startMatch = () => {
    localStorage.setItem("nullpegel.setup.v1", JSON.stringify(setup));
    if (setup.mode !== "premier") { launch(setup.map, setup.side); return; }
    endDraft(); if (eng.current?.game) eng.current.toMenu(); setScreen("draft"); draftRun.current = new DraftRun((q) => q === 0, (d, left) => setDraft({ d, left }), (d) => { endDraft(); launch(drawnMap(d)!, sideOf(d, 0)); });
  };
  const launch = (map: MapId, side: Side) => {
    let e = eng.current; if (!e) return;
    if (e.settings.quality !== settings.quality) { build(); e = eng.current; if (!e) return; }
    setXpBefore(loadProfile().xp);
    e.startMatch({ mode: setup.mode, map, humanSide: side, seed: (Math.random() * 1e9) | 0, humans: 1, warmup: CAN_WARM.includes(setup.mode) && !!setup.warm, ...(setup.mode === "custom" ? { rules: cleanRules(setup.rules) } : RATED.includes(setup.mode) && setup.dry ? { rules: { flood: false } } : {}) }, setup.mode === "train" ? "normal" : setup.level);
    setScreen("game"); setStarted(touch); setPaused(false); setBuyOpen(false); setHud(e.hud());
    if (touch) { e.paused = false; e.ensureAudio(); } else e.paused = true;
  };
  /** The lesson; phones start at once, computers wait for the click that catches the mouse. */
  const startIntro = () => { const e = ready(); if (!e) return; e.startMatch({ mode: "train", school: true, map: "siel", humanSide: 0, seed: 11, humans: 1 }, "normal"); setScreen("game"); setStarted(touch); setPaused(false); setBuyOpen(false); setHud(e.hud()); e.paused = !touch; if (touch) e.ensureAudio(); };
  // recordings and matches of bots to look at
  const tvBack = useRef<Screen>("career");
  const ready = () => { let e = eng.current; if (e && e.settings.quality !== settings.quality) { build(); e = eng.current; } return e; };
  const watchTape = (r: Replay) => { const e = ready(); if (!e) return; tvBack.current = "career"; if (e.game) e.toMenu(); e.startReplay(r); e.paused = false; e.ensureAudio(); setScreen("tv"); };
  const watchBots = () => { const e = ready(); if (!e) return; tvBack.current = "play"; localStorage.setItem("nullpegel.setup.v1", JSON.stringify(setup)); e.startWatch({ mode: setup.mode, map: setup.map, seed: (Math.random() * 1e9) | 0, ...(setup.mode === "custom" ? { rules: cleanRules(setup.rules) } : {}) }, setup.level); e.paused = false; e.ensureAudio(); setScreen("tv"); };
  const watchLast = async () => { const e = eng.current, id = e?.lastTape; if (!id) return; const [{ fetchTape }, { Replay: R }] = await Promise.all([import("./client/tapes"), import("./sim/replay")]), f = await fetchTape(id), r = f && await R.open(f); if (!r) return; net.leave(); eng.current?.commitXp(); watchTape(r); };
  const keep = () => { void import("../../lib/design-account").then((m) => { if (m.session()) return m.saveNow(); }).catch(() => undefined); }; // the account takes the progress along
  const toMenu = () => { eng.current?.abandon(); net.leave(); eng.current?.commitXp(); eng.current?.toMenu(); setScreen("menu"); setPaused(false); setBuyOpen(false); setConsoleOpen(false); setProfile(loadProfile()); keep(); };
  const leave = () => { toMenu(); nav(window.matchMedia("(display-mode: standalone)").matches ? "/spiele/nullpegel" : "/games"); };

  const root = (
    <div className={`np-root ${touch ? "np-touch" : ""} ${settings.colorblind ? "np-cb" : ""}`} style={{ "--np-dw": TEAMS[settings.teamCol]?.[0], "--np-br": TEAMS[settings.teamCol]?.[1] } as React.CSSProperties} onContextMenu={(e) => e.preventDefault()}>
      <canvas ref={canvas} className="np-canvas" />
      <canvas ref={overlay} className="np-overlay" />
      {glFail && <div className="np-panel np-center"><h2>WebGL</h2><p>{L("Dein Browser kann hier kein 3D darstellen. Bitte Hardwarebeschleunigung aktivieren oder einen anderen Browser versuchen.", "Your browser cannot render 3D here. Please enable hardware acceleration or try another browser.")}</p><button className="np-btn" data-back onClick={() => nav("/games")}>{L("Zurück", "Back")}</button></div>}
      {load !== 1 && !glFail && <div className="np-load"><div className="np-kicker">NULLPEGEL</div>{load === "error"
        ? <><p>{L("Die Spielwelt konnte nicht geladen werden. Prüfe deine Verbindung.", "The game world could not be loaded. Check your connection.")}</p><button className="np-btn primary" onClick={() => setTries((n) => n + 1)}>{L("Nochmal versuchen", "Try again")}</button><button className="np-btn" data-back onClick={() => nav("/games")}>{L("Zurück", "Back")}</button></>
        : <><p>{L("Stadt wird aufgebaut", "Building the town")} · {Math.round(load * 100)} %</p><div className="np-loadbar" role="progressbar" aria-valuenow={Math.round(load * 100)} aria-valuemin={0} aria-valuemax={100}><i style={{ transform: `scaleX(${load})` }} /></div></>}</div>}
      {load === 1 && screen === "menu" && <MainMenu L={L} profile={profile} onPlay={() => setScreen("play")} onTrain={() => { setSetup({ ...setup, mode: "train", map: mapFor("train", setup.map) }); setScreen("play"); }} onIntro={startIntro} onInv={() => setScreen("inventory")} onLoadout={() => setScreen("loadout")} onCareer={() => { if (eng.current) eng.current.lastTv = false; setScreen("career"); }} onSettings={() => setScreen("settings")} onOnline={() => setScreen("online")} onQuit={leave} lang={settings.lang} openStore={loc.search.includes("laden=1")} />}
      {load === 1 && screen === "online" && <Lobby L={L} net={net} invited={invited} onBack={() => { net.leave(); setScreen("menu"); }} />}
      {screen === "play" && <PlaySetup L={L} setup={setup} setSetup={setSetup} onBack={() => { eng.current?.setMap(setup.map); setScreen("menu"); }} onStart={startMatch} onWatch={watchBots} />}
      {screen === "tv" && <TvView L={L} eng={eng} touch={touch} onClose={() => { const e = eng.current; if (net.playing) { if (e?.game?.phase === "over") net.again(); else { net.leave(); e?.toMenu(); setScreen("online"); } return; } if (e) { e.lastTv = true; e.toMenu(); e.paused = false; } setScreen(tvBack.current); }} />}
      {screen === "inventory" && <Workshop L={L} eng={eng} profile={profile} setProfile={(p) => { setProfile(p); saveProfile(p); eng.current?.refreshProfile(); }} onBack={() => setScreen("menu")} map={eng.current?.mapId ?? "siel"} />}
      {screen === "career" && <CareerView L={L} onBack={() => setScreen("menu")} onWatch={watchTape} first={tvBack.current === "career" && eng.current?.lastTv ? "tapes" : "rank"} />}
      {screen === "draft" && draft && <DraftView L={L} d={draft.d} left={draft.left} mine={0} onMap={(m) => draftRun.current?.map(0, m)} onSide={(v) => draftRun.current?.side(0, v)} onBack={() => { endDraft(); setScreen("play"); }} />}
      {net.draft && <DraftView L={L} d={net.draft.d} left={net.draft.left} mine={net.teams[net.room.seat] ?? -1} onMap={net.pickMap} onSide={net.pickSide} onBack={net.isHost ? net.stopDraft : () => { toMenu(); }} people={[0, 1].map((q) => net.room.peers.filter((p) => net.teams[p.seat] === q).map((p) => p.name)) as [string[], string[]]} />}
      {screen === "loadout" && <LoadoutView L={L} lang={settings.lang} onBack={() => setScreen("menu")} />}
      {screen === "settings" && <SettingsView L={L} s={settings} set={setSettings} eng={eng.current} onTouch={touch ? () => setScreen("buttons") : undefined} onBack={() => setScreen(eng.current?.game ? "game" : "menu")} />}
      {screen === "buttons" && <TouchEditor L={L} s={settings} set={setSettings} onBack={() => setScreen("settings")} />}
      {screen === "game" && hud && <HudView L={L} h={hud} s={settings} touch={touch} />}
      {screen === "game" && hud?.drill && !paused && !buyOpen && <DrillPanel L={L} h={hud} eng={eng.current} touch={touch} />}
      {screen === "game" && hud?.intro && !paused && !buyOpen && started && <IntroPanel L={L} h={hud} s={settings} eng={eng.current} touch={touch} onDone={toMenu} onBuy={() => setBuyOpen(true)} />}
      {screen === "game" && hud && !paused && !buyOpen && <Asks L={L} h={hud} s={settings} eng={eng.current} touch={touch} />}
      {screen === "game" && hud && touch && !uiBlock && !hud.intro?.done && <TouchControls eng={eng} s={settings} onBuy={() => setBuyOpen((o) => !o)} onScore={(v) => setScoreOpen(v)} onPause={() => { setPaused(true); if (eng.current) eng.current.paused = true; }} h={hud} />}
      {screen === "game" && buyOpen && hud && <BuyMenu L={L} eng={eng} h={hud} onClose={() => setBuyOpen(false)} lang={settings.lang} />}
      {screen === "game" && scoreOpen && <Scoreboard L={L} eng={eng} />}
      {screen === "game" && consoleOpen && <Console eng={eng} onClose={() => setConsoleOpen(false)} L={L} />}
      {screen === "game" && !started && !paused && <div className="np-click" data-pad tabIndex={-1} onClick={resume}><div className="np-panel np-center"><div className="np-kicker">{L("Bereit", "Ready")}</div><h2>{L("Klicken zum Spielen", "Click to play")}</h2><Keys L={L} s={settings} /></div></div>}
      {screen === "game" && paused && <PauseMenu L={L} onResume={resume} onSettings={() => setScreen("settings")} onMenu={toMenu} loses={!!eng.current?.losesByLeaving()} s={settings} online={net.playing} extra={<TeamActs L={L} h={hud} eng={eng.current} online={net.playing} done={resume} />} />}
      {(screen === "game" || screen === "tv") && net.playing && <NetNote L={L} eng={eng} net={net} />}
      {screen === "over" && <MatchOver L={L} eng={eng} xpBefore={xpBefore} onAgain={net.playing ? net.again : startMatch} againLabel={net.playing ? net.isHost ? undefined : L("Zur Lobby", "To the lobby") : undefined} onMenu={toMenu} lang={settings.lang} onTape={() => void watchLast()} />}
    </div>
  );
  return createPortal(root, document.body);
}

// ---------------------------------------------------------------- menus
function Brand({ small }: { small?: boolean }) {
  return <div className={`np-brand ${small ? "sm" : ""}`}><span className="np-gauge" aria-hidden="true"><i /><i /><i /><i /><i /></span><b>NULL<span>PEGEL</span></b></div>;
}
function MainMenu({ L, profile, onPlay, onTrain, onIntro, onInv, onLoadout, onCareer, onSettings, onOnline, onQuit, lang, openStore }: { L: (d: string, e: string) => string; profile: Profile; onPlay: () => void; onTrain: () => void; onIntro: () => void; onInv: () => void; onLoadout: () => void; onCareer: () => void; onSettings: () => void; onOnline: () => void; onQuit: () => void; lang: string; openStore: boolean }) {
  const [fresh] = useState(() => { try { return !localStorage.getItem("nullpegel.intro.v1") && !loadRec().sum.n; } catch { return false; } }), r = level(profile.xp), rec = loadRec(), prem = rec.prem.people.n ? rec.prem.people : rec.prem.bots;
  return (
    <div className="np-menu">
      <div className="np-menu-col">
        <Brand />
        <p className="np-tag">{L("Taktischer 5-gegen-5-Shooter an der Nordseeküste. Deichwacht gegen Brandung auf sieben gewerteten Karten und in elf weiteren Modi.", "Tactical 5v5 shooter on the North Sea coast. Dyke Watch versus Breakers on seven ranked maps and in eleven more modes.")}</p>
        {openStore && <StoreBox L={L} lang={lang} open />}
        <nav className="np-nav">
          <button className="np-btn big primary" onClick={onPlay}>{L("Spielen", "Play")}<small>{L("Match gegen Bots", "Match vs bots")}</small></button>
          <button className="np-btn big" onClick={onOnline}>{L("Mit Freunden", "With friends")}<small>{L("Online, 2 bis 8 Leute, Bots füllen auf", "Online, 2 to 8 people, bots fill up")}</small></button>
          <button className={`np-btn big ${fresh ? "hint" : ""}`} onClick={onIntro}>{L("Einführung", "Introduction")}<small>{L("Sieben Aufgaben, etwa 5 Minuten", "Seven tasks, about 5 minutes")}</small></button>
          <button className="np-btn big" onClick={onTrain}>{L("Training", "Training")}<small>{L("Ziele, Rückstoß, Bojen", "Targets, recoil, grenades")}</small></button>
          <button className="np-btn big" onClick={onInv}>{L("Inventar", "Inventory")}<small>{L("Lackierungen, Messer, Figuren, Werkstatt", "Finishes, knives, figures, workshop")}</small></button>
          <button className="np-btn big" onClick={onLoadout}>{L("Waffenauswahl", "Weapon selection")}<small>{L("15 Waffen je Seite fürs Kaufmenü", "15 weapons per side for the buy menu")}</small></button>
          <button className="np-btn big" onClick={onCareer}>{L("Karriere", "Career")}<small>{L("Rang, Statistik, Verlauf, Erfolge", "Rank, statistics, history, awards")}</small></button>
          <button className="np-btn big" onClick={onSettings}>{L("Einstellungen", "Settings")}<small>{L("Steuerung, Grafik, Ton, Fadenkreuz", "Controls, graphics, audio, crosshair")}</small></button>
          <button className="np-btn big ghost" onClick={onQuit}>{L("Beenden", "Quit")}<small>{L("Zurück zu den Spielen", "Back to the games")}</small></button>
        </nav>
        <div className="np-tasks-m"><TaskList L={L} /></div>
        {!openStore && <StoreBox L={L} lang={lang} open={false} />}
      </div>
      <div className="np-menu-side">
        <TaskList L={L} />
        <div className="np-card np-rank">
          <div className="np-kicker">{L("Dienstgrad", "Rank")}</div>
          <div className="np-rank-row"><b>{r.lvl}</b><div><div className="np-bar"><i style={{ width: `${Math.round(r.k * 100)}%` }} /></div><small>{profile.xp} XP · {r.max ? L("höchste Stufe", "highest level") : L(`noch ${r.next} bis Stufe ${r.lvl + 1}`, `${r.next} to level ${r.lvl + 1}`)}</small></div></div>{prem.n > 0 && <div className="np-rank-prem"><PremTag r={prem} L={L} /><small>{prem === rec.prem.people ? L("Premier gegen Menschen", "Premier against people") : L("Premier gegen Bots", "Premier against bots")}</small></div>}
        </div>
        <div className="np-card np-lore">
          <div className="np-kicker">{L("Lage", "Briefing")}</div>
          <p>{L("Die Brandung will den Resonator an einer der beiden Pumpstationen anbringen. Die Deichwacht hält Station A und B – im Dorf „Siel“, in der „Werft“, im „Speicher“ oder auf der „Plattform“. In den letzten 45 Sekunden steigt das Wasser im Kanal; nur auf der Plattform bleibt es unten.", "The Breakers want to plant the resonator at one of the two pump stations. The Dyke Watch holds stations A and B – in the village “Siel”, the shipyard “Werft”, the warehouses “Speicher” or on the oil rig “Plattform”. In the last 45 seconds the water in the channel rises; only on the rig it stays below.")}</p>
          <p>{L("Sturmlauf: 3 gegen 3 über sieben ausgeloste Arenen, an jedem Ende steht eine Festung. Wer den Turm hält, wenn die Gegner aus sind oder die Zeit abläuft, gewinnt die Runde, und die Front rückt eine Arena vor. Fällt die gegnerische Festung, ist das Match gewonnen. Steht es 7 zu 7, entscheidet eine Sonderarena.", "Storm run: 3 vs 3 over seven arenas drawn by lot, with a fortress at each end. Whoever holds the tower when the enemies are out or the time is up wins the round, and the front moves one arena. Take the enemy fortress and the match is won. At seven all a special arena decides.")}</p>
          <p>{L("Geiselrettung („Kurhaus“, „Fähre“): Die Deichwacht hält bei einer Geisel die Benutzen-Taste, trägt sie auf der Schulter und bringt sie in die grüne Zone. Die erste Aufnahme bringt 60 Sekunden mehr Zeit. Wer trägt, ist langsamer; fällt er, bleibt die Geisel liegen. Läuft die Zeit ab, gewinnt die Brandung.", "Hostage rescue (“Kurhaus”, “Fähre”): the Dyke Watch holds the use key next to a hostage, carries them on the shoulder and takes them to the green zone. The first pick-up adds 60 seconds. Carrying slows you down; if the carrier falls, the hostage stays there. When time runs out the Breakers win.")}</p>
        </div>
      </div>
    </div>
  );
}
interface Setup { mode: Mode; side: Side; level: BotLevel; map: MapId; rules?: Partial<Rules>; warm?: boolean; /** ranked modes without the flood */ dry?: boolean }
function PlaySetup({ L, setup, setSetup, onBack, onStart, onWatch }: { onWatch: () => void; L: (d: string, e: string) => string; setup: Setup; setSetup: (s: Setup) => void; onBack: () => void; onStart: () => void }) {
  return (
    <div className="np-screen">
      <div className="np-panel np-setup">
        <header><Brand small /><h2>{L("Spiel einrichten", "Set up a game")}</h2></header>
        <label className="np-label">{L("Modus", "Mode")}</label>
        <ModePick L={L} train value={setup.mode} onChange={(mode) => setSetup({ ...setup, mode, map: mapFor(mode, setup.map) })} />
        {setup.mode === "custom" && <RulesForm L={L} value={setup.rules ?? {}} onChange={(rules) => setSetup({ ...setup, rules })} />}
        {CAN_WARM.includes(setup.mode) && <Tick label={L("Vorher einspielen", "Warm up first")} value={!!setup.warm} onChange={(warm) => setSetup({ ...setup, warm })} />}
        {RATED.includes(setup.mode) && <RankedNote L={L} mode={setup.mode} flood={!setup.dry} onFlood={(v) => setSetup({ ...setup, dry: !v })} />}
        {setup.mode !== "premier" && <label className="np-label">{L("Karte", "Map")}</label>}
        <div className="np-maps" hidden={setup.mode === "premier"}>{mapsFor(setup.mode).map((m) => <button key={m.v} className={m.v === setup.map ? "on" : ""} aria-pressed={m.v === setup.map} onClick={() => setSetup({ ...setup, map: m.v })}><MapPlan id={m.v} /><span><b>{m.name}</b><small>{L(m.de, m.en)}</small></span></button>)}</div>
        {setup.mode !== "train" && setup.mode !== "premier" && !FFA.includes(setup.mode) && <>
          <label className="np-label">{L("Deine Seite zum Start", "Your starting side")}</label>
          <Seg value={setup.side} onChange={(side) => setSetup({ ...setup, side })} options={[
            { v: 1, label: "Brandung", sub: setup.mode === "team" ? L("Rot", "red") : setup.mode === "storm" ? L("Festung im Süden", "fortress in the south") : setup.mode === "rescue" ? L("Geiseln bewachen", "guard the hostages") : L("Angriff · Resonator anbringen", "attack · plant the resonator") },
            { v: 0, label: "Deichwacht", sub: setup.mode === "team" ? L("Türkis", "teal") : setup.mode === "storm" ? L("Festung im Norden", "fortress in the north") : setup.mode === "rescue" ? L("Geiseln befreien", "free the hostages") : L("Verteidigung · Stationen halten", "defence · hold the stations") },
          ]} />
        </>}
        {setup.mode !== "train" && <>
          <label className="np-label">{L("Bots", "Bots")}</label>
          <Seg value={setup.level} onChange={(level) => setSetup({ ...setup, level })} options={LEVELS.map((l) => { const r = BOT_LEVELS[l].react, ms = `${Math.round(r[0] * 1000)}–${Math.round(r[1] * 1000)} ms`; return { v: l, label: L(...LEVEL_LABEL[l]), sub: L(`Reaktion ${ms}`, `reaction ${ms}`) }; })} />
        </>}
        <footer><button className="np-btn ghost" data-back onClick={onBack}>{L("Zurück", "Back")}</button>{!["train", "premier"].includes(setup.mode) && <button className="np-btn" onClick={onWatch}>{L("Bots zuschauen", "Watch bots")}</button>}<button className="np-btn primary" onClick={onStart}>{L("Los geht's", "Start")}</button></footer>
      </div>
    </div>
  );
}
function Keys({ L, s }: { L: (d: string, e: string) => string; s: Settings }) {
  const k = (a: Action) => <kbd>{keyName(s.keys[a])}</kbd>;
  return <div className="np-keys">
    <span>{k("fwd")}{k("left")}{k("back")}{k("right")} {L("laufen", "move")}</span><span>{k("walk")} {L("leise", "walk")}</span><span>{k("crouch")} {L("ducken", "crouch")}</span><span>{k("jump")} {L("springen", "jump")}</span>
    <span>{k("buy")} {L("kaufen", "buy")}</span><span>{k("use")} {L("anbringen / abschalten", "plant / defuse")}</span><span>{k("reload")} {L("nachladen", "reload")}</span><span>{k("score")} {L("Punkte", "score")}</span><span>{k("ping")} {L("zeigen", "point")}</span><span><kbd>^</kbd> {L("Konsole", "console")}</span>
  </div>;
}
function PauseMenu({ L, onResume, onSettings, onMenu, loses, s, online, extra }: { L: (d: string, e: string) => string; onResume: () => void; onSettings: () => void; onMenu: () => void; loses: boolean; s: Settings; online: boolean; extra: React.ReactNode }) {
  return <div className="np-dim"><div className="np-panel np-center np-pause">
    <div className="np-kicker">{L("Pause", "Paused")}</div><h2>{online ? L("Das Spiel läuft weiter", "The match goes on") : L("Spiel angehalten", "Game paused")}</h2>
    <nav className="np-nav"><button className="np-btn primary" data-back onClick={onResume}>{L("Weiter", "Resume")}</button><button className="np-btn" onClick={onSettings}>{L("Einstellungen", "Settings")}</button><button className="np-btn ghost" onClick={onMenu}>{L("Match verlassen", "Leave match")}{loses && <small>{L("zählt als Niederlage", "counts as a defeat")}</small>}</button></nav>
    {extra}
    <TaskList L={L} />
    <Keys L={L} s={s} />
  </div></div>;
}

// ---------------------------------------------------------------- HUD
function HudView({ L, h, s, touch }: { L: (d: string, e: string) => string; h: Hud; s: Settings; touch: boolean }) {
  // on touch the buttons are labelled E and Kauf, so the hints name those instead of keyboard keys
  const kn = (k: string) => h.pad ? (k === s.keys.buy ? L("Steuerkreuz ↑", "D-pad ↑") : "RB / R1") : touch ? (k === s.keys.buy ? "Kauf" : "E") : keyName(k);
  const mine = h.mySide === 0 ? "dw" : "br", theirs = h.mySide === 0 ? "br" : "dw";
  const phase = h.phase === "buy" ? h.mode === "retake" || h.storm ? L("Ausrüstung", "Equipment") : L("Kaufphase", "Buy phase") : h.phase === "planted" ? L("Resonator aktiv", "Resonator active") : h.phase === "end" ? L("Rundenende", "Round over") : h.arena ? L(...MODE_NAME[h.mode]) : h.mode === "train" ? L("Training", "Training") : L(`Runde ${h.round}`, `Round ${h.round}`);
  const low = h.phase === "live" && h.left < 10 || h.phase === "planted" && h.left < 10;
  const lowHp = h.hp <= 25;
  let hint = "";
  if (h.alive && h.captiveHere && h.defuse === 0) hint = L(`[${kn(s.keys.use)}] halten: Geisel aufnehmen`, `Hold [${kn(s.keys.use)}] to pick up the hostage`);
  else if (h.alive && h.carry && !h.door) hint = L("Du trägst eine Geisel – bring sie in die grüne Zone", "You carry a hostage – take them to the green zone");
  else if (h.alive && h.storm?.on && h.phase === "live" && h.storm.owner !== h.storm.mine) hint = h.storm.both ? L("Gegner auf dem Turm – räumt ihn", "Enemy on the tower – clear it") : L("Bleib auf dem Turm, bis er euch gehört", "Stay on the tower until it is yours");
  else if (h.alive && h.resonator && h.inSite && h.phase === "live") hint = L(`[${kn(s.keys.use)}] halten: Resonator anbringen`, `Hold [${kn(s.keys.use)}] to plant the resonator`);
  else if (h.alive && h.resonator && h.phase === "live" && !h.door) hint = h.sites === 1 ? L("Du trägst den Resonator – bring ihn zur Station", "You carry the resonator – take it to the station") : L("Du trägst den Resonator – bring ihn zu A oder B", "You carry the resonator – take it to A or B");
  else if (h.alive && h.res === "planted" && h.mySide === 0 && h.defuse === 0) hint = h.resHere ? L(`Resonator ansehen und [${kn(s.keys.use)}] halten`, `Look at the resonator and hold [${kn(s.keys.use)}]`) : L(`Resonator finden und [${kn(s.keys.use)}] halten zum Abschalten`, `Find the resonator and hold [${kn(s.keys.use)}] to shut it down`);
  else if (h.alive && h.nearDrop) hint = L(`[${kn(s.keys.use)}] Waffe aufheben`, `[${kn(s.keys.use)}] pick up weapon`);
  else if (h.door) hint = h.door === 1 ? L(`[${kn(s.keys.use)}] Tür leise öffnen`, `[${kn(s.keys.use)}] open door quietly`) : L(`[${kn(s.keys.use)}] Tür schließen`, `[${kn(s.keys.use)}] close door`);
  else if (h.canBuy && (!h.intro || (h.intro.id === "money" && !touch)) && h.buyLeft > 0 && (h.phase === "buy" || h.money >= 200)) hint = L(`[${kn(s.keys.buy)}] Kaufmenü${h.buyLeft < 999 ? ` · noch ${Math.ceil(h.buyLeft)} s` : ""}`, `[${kn(s.keys.buy)}] buy menu${h.buyLeft < 999 ? ` · ${Math.ceil(h.buyLeft)} s left` : ""}`);
  const big = hudSize(s), wide = window.innerWidth / big > 1120; // a bigger display has no room for the faces next to the clock
  return (
    <div className={`np-hud ${h.recap ? "down" : ""} ${h.storm ? "storm" : ""}`} style={big === 1 ? undefined : { zoom: big }}>
      {h.captions.length > 0 && <Captions L={L} list={h.captions} />}
      <div className="np-top">
        {h.intro ? null : h.ffa || h.mode === "train" ? <div className="np-clock solo"><div className="np-clock-face"><b className={low ? "warn" : ""}>{h.mode === "train" ? "∞" : fmt(h.left)}</b><small>{phase}</small></div>{h.ffa && <div className="np-place"><b>{L(`Platz ${h.place}`, `#${h.place}`)}</b><small>{h.ladder ? L(`Stufe ${h.ladder.n} von ${h.ladder.of}`, `Step ${h.ladder.n} of ${h.ladder.of}`) : L(`${h.points} Punkte`, `${h.points} points`)}{h.ladder?.next && <> · {L("dann", "next")} {h.ladder.next}</>}</small></div>}</div> :
        <div className="np-clock-row">{!h.arena && wide && <Crew h={h} />}<div className="np-clock">
          <div className={`np-team ${mine}`}><b>{h.score[0]}</b>{!h.arena && <Pips n={h.aliveMine} of={h.crew.filter((p) => p.mine).length} side={mine} />}</div>
          <div className="np-clock-face"><b className={low ? "warn" : ""}>{fmt(h.left)}</b><small>{phase}</small>{h.res === "planted" && <i className="np-res-dot" />}</div>
          <div className={`np-team ${theirs}`}><b>{h.score[1]}</b>{!h.arena && <Pips n={h.aliveEnemy} of={h.crew.filter((p) => !p.mine).length} side={theirs} />}</div>
        </div>{!h.arena && wide && <Crew h={h} enemy />}</div>}
        {h.storm && <Row L={L} h={h} />}
        {h.flood > 0 && <div className="np-flood"><span>{L("Flutpegel", "Flood level")}</span><div className="np-bar water"><i style={{ width: `${Math.round(h.flood * 100)}%` }} /></div></div>}
      </div>
      {h.zone && <div className="np-zone"><span>{h.zone}</span></div>}
      {(s.showFps || s.showNet) && <div className="np-fps">{s.showFps && <span>{h.fps} FPS</span>}{s.showNet && <span className={h.net && (h.net.rtt > 120 || h.net.quiet > 0.4) ? "bad" : ""}>{h.net ? L(`${h.net.rtt} ms hin und zurück · ${h.net.buf} ms Puffer${h.net.quiet > 0.4 ? ` · seit ${h.net.quiet.toFixed(1)} s still` : ""}`, `${h.net.rtt} ms round trip · ${h.net.buf} ms buffer${h.net.quiet > 0.4 ? ` · silent for ${h.net.quiet.toFixed(1)} s` : ""}`) : L("läuft auf diesem Gerät", "runs on this device")}</span>}</div>}
      <div className="np-feed">{h.killfeed.map((k, i) => <div key={`${k.t}-${i}`} className={`np-kill ${k.me ? "me" : ""}`}><span className={k.kTeam === 0 ? "dw" : k.kTeam === 1 ? "br" : ""}>{k.killer}{k.help && <small> + {k.help}</small>}</span><em>{icon(k.w) ? <img className="np-ico" src={icon(k.w)} alt={WNAME(k.w)} /> : WNAME(k.w)}<KillMarks k={k} L={L} /></em><span className={k.vTeam === 0 ? "dw" : "br"}>{k.victim}</span></div>)}</div>
      <div className="np-radio">{h.radio.map((r, i) => <div key={`${r.t}-${i}`}>{r.who && <b>{r.who}:</b>} {r.text}</div>)}</div>
      {h.banner && <div className={`np-banner ${h.banner.tone}`} key={h.banner.t}><b>{h.banner.title}</b>{h.banner.sub && <small>{h.banner.sub}</small>}</div>}
      {h.medals.length > 0 && !h.recap && <div className="np-medals">{h.medals.map((m) => <div key={`${m.t}-${m.de}`}><b>{L(m.de, m.en)}</b><small>+{m.xp} XP</small></div>)}</div>}
      {h.recap && <div className="np-recap">
        <header>{h.recap.name ? <>{L("Ausgeschaltet von", "Taken out by")} <b className={h.recap.side === 0 ? "dw" : "br"}>{h.recap.name}</b></> : <b>{L("Ausgeschaltet", "Taken out")}</b>}{h.recap.hp > 0 && <span>{L(`noch ${h.recap.hp} Leben`, `${h.recap.hp} health left`)}</span>}</header>
        <p>{icon(h.recap.w) && <img className="np-ico" src={icon(h.recap.w)} alt="" />}{WNAME(h.recap.w)}{h.recap.head && ` · ${L("Kopftreffer", "headshot")}`}{h.recap.name && ` · ${Math.round(h.recap.dist)} m`}</p>
        {h.recap.name && <p className="np-muted">{L(`Bekommen: ${h.recap.got} in ${h.recap.gotN} Treffern · Ausgeteilt: ${h.recap.gave} in ${h.recap.gaveN}`, `Taken: ${h.recap.got} in ${h.recap.gotN} hits · Dealt: ${h.recap.gave} in ${h.recap.gaveN}`)}</p>}
        {(h.arena || h.spectating) && <footer>{h.arena ? L("Gleich wieder dabei …", "Respawning …") : <>{L("Zuschauen", "Spectating")}: <b>{h.name}</b></>}</footer>}
      </div>}
      {h.spectating && !h.recap && !h.arena && <div className="np-spec">{L("Zuschauen", "Spectating")}: <b>{h.name}</b> <small>{h.pad ? L("A / ✕: nächster Mitspieler", "A / ✕: next teammate") : touch ? L("⤒: nächster Mitspieler", "⤒: next teammate") : L("Klick: nächster Mitspieler", "Click: next teammate")}</small></div>}
      {!h.alive && !h.spectating && !h.recap && !h.arena && <div className="np-spec">{L("Ausgeschaltet – nächste Runde gehts weiter", "Eliminated – back next round")}</div>}
      {!h.alive && !h.recap && h.arena && <div className="np-spec">{L("Gleich wieder dabei …", "Respawning …")}</div>}
      {(h.plant > 0 || h.defuse > 0) && <div className="np-progress"><span>{h.plant > 0 ? L("Resonator wird angebracht", "Planting resonator") : h.mode === "rescue" ? L("Geisel wird aufgenommen", "Picking up hostage") : L("Resonator wird abgeschaltet", "Shutting down resonator")}</span><div className="np-bar"><i style={{ width: `${Math.round((h.plant || h.defuse) * 100)}%` }} /></div></div>}
      {hint && <div className="np-hint">{hint}</div>}
      <div className={`np-vitals ${lowHp ? "low" : ""}`}>
        <div className="np-stat hp" aria-label={L(`${h.hp} Leben`, `${h.hp} health`)}><small>{L("Leben", "Health")}</small><b>{h.hp}</b><i><u style={{ transform: `scaleX(${h.hp / 100})` }} /></i></div>
        <div className="np-stat ar" aria-label={L(`${h.armor} Weste`, `${h.armor} vest`)}><small>{L("Weste", "Vest")}{h.helmet && <svg className="np-helm" viewBox="0 0 20 16" role="img" aria-label={L("mit Helm", "with helmet")}><path d="M1 12a9 9 0 0 1 18 0v1.5H1z M12.5 13.5h6.5V16h-4.5z" fill="currentColor" /></svg>}</small><b>{h.armor}</b><i><u style={{ transform: `scaleX(${h.armor / 100})` }} /></i></div>
        {!h.arena && (h.mode !== "train" || h.intro?.id === "money") && h.mode !== "retake" && !h.storm && <div className={`np-money ${h.canBuy ? "on" : ""}`}>{h.money.toLocaleString("de-DE")} <small>Taler</small></div>}
        {h.kit && <div className="np-chip">{L("Werkzeug", "Kit")}</div>}{h.carry && <div className="np-chip">{L("Geisel", "Hostage")}</div>}
      </div>
      <div className="np-arms">
        <div className="np-slots">
          {h.resonator && <span className={`res ${h.slot === 5 ? "on" : ""}`}>Resonator<kbd>5</kbd></span>}
          {h.nades.length > 0 && <span className={h.slot === 4 ? "on" : ""}>{h.nades.map((n, i) => <i key={i} className={`np-nade ${n}`} title={GRENADES[n].name} />)}<kbd>4</kbd></span>}
          {h.shock && <span className={h.slot === 6 ? "on" : ""}>Zitterrochen<kbd>3 3</kbd></span>}
          <span className={h.slot === 3 ? "on" : ""}>{L("Messer", "Knife")}<kbd>3</kbd></span>
          {h.secondary && <span className={h.slot === 2 ? "on" : ""}>{h.secondary}<kbd>2</kbd></span>}
          {h.primary && <span className={h.slot === 1 ? "on" : ""}>{h.primary}<kbd>1</kbd></span>}
        </div>
        <div className="np-ammo"><small>{h.reloading ? (h.quiet ? L("lädt leise …", "quiet reload …") : L("lädt …", "reloading …")) : h.weapon}{h.charge > 0 && <i>{L(`lädt noch ${h.charge} s`, `charging ${h.charge} s`)}</i>}{!h.reloading && h.fn && <i>{h.fn}</i>}</small>{h.ammo >= 0 && <div><b className={h.ammo <= Math.ceil(h.mag * 0.2) ? "warn" : ""}>{h.ammo}</b><span>{h.perMag > 1 ? <><svg viewBox="0 0 10 14" aria-label={L("Magazine", "magazines")}><path d="M2 1h6l1 12H3z" fill="currentColor" /></svg>{Math.ceil(h.reserve / h.perMag)}</> : `/ ${h.reserve}`}</span></div>}{h.ammo >= 0 && <em className="np-fill"><i style={{ width: `${Math.min(100, (h.ammo / Math.max(1, h.mag)) * 100)}%` }} /></em>}</div>
      </div>
    </div>
  );
}
function Pips({ n, of, side }: { n: number; /** size of the team */ of: number; side: string }) { return <span className={`np-pips ${side}`}>{Array.from({ length: of }, (_, i) => <i key={i} className={i < n ? "on" : ""} />)}</span>; }

// ---------------------------------------------------------------- buy menu
const itemName = (it: BuyItem, lang: string, side?: number) => goods(it, lang === "en", side);
function itemSub(it: BuyItem, lang: string, values = false) {
  const en = lang === "en";
  if (it in WEAPONS && !values) return ABOUT[it as WeaponId][en ? 1 : 0];
  if (it in WEAPONS) { const w = WEAPONS[it as WeaponId]; return `${KIND_LABEL[w.kind][en ? 1 : 0]} · ${w.damage}${w.pellets > 1 ? `×${w.pellets}` : ""} ${en ? "dmg" : "Schaden"} · ${w.mag} ${en ? "rds" : "Schuss"}`; }
  if (it in GRENADES) return ({ nebel: ["16 s Sichtschutz, füllt Räume", "16 s cover, fills rooms"], blitz: ["blendet alle, die hinsehen", "blinds everyone looking"], spreng: ["Splitterschaden im Umkreis", "blast damage around it"], brand: ["7 s Feuerfläche, Nebel löscht", "7 s fire, smoke puts it out"], koeder: ["täuscht Schritte und Schüsse vor", "fakes steps and shots"] } as Record<string, [string, string]>)[it][en ? 1 : 0];
  return ({ vest: ["100 Panzerung", "100 armour"], vestHelmet: ["Panzerung und Kopfschutz", "armour and head protection"], kit: ["Abschalten in 5 s statt 10 s", "shut down in 5 s instead of 10 s"] } as Record<string, [string, string]>)[it][en ? 1 : 0];
}
function BuyMenu({ L, eng, h, onClose, lang }: { L: (d: string, e: string) => string; eng: React.MutableRefObject<Engine | null>; h: Hud; onClose: () => void; lang: string }) {
  const [cat, setCat] = useState<number | null>(null), [forId, setForId] = useState(-1), [, force] = useState(0), [values, setValues] = useState(false), [asking, setAsking] = useState(false);
  const catsRef = useRef<BuyCat[]>([]);
  useEffect(() => { if (!h.canBuy) onClose(); }, [h.canBuy]); // eslint-disable-line react-hooks/exhaustive-deps
  const e = eng.current, g = e?.game, me = e?.me;
  const mates = g && me ? g.players.filter((p) => p !== me && p.alive && p.squad === me.squad && !p.dummy && !g.arena) : [];
  const act = useCallback((it: BuyItem, sell = false) => { const e2 = eng.current; if (!e2?.game || !e2.me) return; if (asking) e2.wish(it); else if (sell) e2.sell(it, forId); else e2.buy(it, forId); force((x) => x + 1); }, [eng, forId, asking]);
  useEffect(() => {
    const key = (ev: KeyboardEvent) => {
      const n = /^Digit([1-9])$/.exec(ev.code)?.[1]; if (!n) { if (ev.code === "Backspace") setCat(null); return; }
      ev.preventDefault(); ev.stopPropagation(); const i = Number(n) - 1; if (cat === null && i === 7) { eng.current?.again(); force((x) => x + 1); return; } if (cat === null && i === 8) { eng.current?.auto(); force((x) => x + 1); return; }
      if (cat === null) { if (i < 5) setCat(i); } else { const it = catsRef.current[cat]?.items[i]; if (it) act(it); setCat(null); }
    };
    window.addEventListener("keydown", key, true); return () => window.removeEventListener("keydown", key, true);
  }, [cat, act]);
  if (!g || !me) return null;
  const to = mates.find((m) => m.id === forId) ?? me; // everything below is about this person: prices, what they have, what can be given back
  const owned = (it: BuyItem) => to.primary?.id === it || to.secondary?.id === it || (it === "vest" && to.armor >= 100) || (it === "vestHelmet" && to.armor >= 100 && to.helmet) || (it === "kit" && to.kit);
  const refundable = (it: BuyItem) => g.refundable(me, it, forId) >= 0;
  const free = g.arena || g.cfg.mode === "train", cats = catsRef.current = buyCats(me.load, g.side(me), free);
  return (
    <div className="np-dim" onMouseDown={(ev) => { if (ev.target === ev.currentTarget) onClose(); }}>
      <div className={`np-panel np-buy ${free ? "all" : ""}`}>
        <header>
          <div><div className="np-kicker">{L("Kaufmenü", "Buy menu")} · {g.side(me) === 0 ? "Deichwacht" : "Brandung"}</div><h2>{free ? L("Alles frei", "Everything free") : <>{me.money.toLocaleString("de-DE")} <small>Taler</small></>}</h2></div>
          <div className="np-buy-meta">
            {!free && g.minNext(me) > 0 && <span className="np-chip" title={L("Auch wenn ihr diese Runde verliert", "Even if you lose this round")}>{L(`Nächste Runde mindestens ${g.minNext(me).toLocaleString("de-DE")}`, `Next round at least ${g.minNext(me).toLocaleString("en-GB")}`)}</span>}
            {h.buyLeft > 0 && <span className="np-chip">{L(`Kaufzeit ${Math.ceil(h.buyLeft)} s`, `Buy time ${Math.ceil(h.buyLeft)} s`)}</span>}
            {mates.length > 0 && <button className={`np-btn ghost sm ${asking ? "on" : ""}`} aria-pressed={asking} onClick={() => setAsking(!asking)}>{asking ? L("Was wünschst du dir?", "What do you wish for?") : L("Wünschen", "Ask for")}</button>}
            {!free && <><button className="np-btn ghost sm" disabled={!e?.lastBuy.length} onClick={() => { e?.again(); force((x) => x + 1); }}>{L("Wie letzte Runde", "Same as last round")} <kbd>8</kbd></button><button className="np-btn ghost sm" onClick={() => { e?.auto(); force((x) => x + 1); }}>{L("Automatisch", "Auto buy")} <kbd>9</kbd></button></>}
            <button className={`np-btn ghost sm ${values ? "on" : ""}`} aria-pressed={values} onClick={() => setValues(!values)}>{L("Werte", "Values")}</button>
            <button className="np-btn ghost sm" data-back onClick={onClose}>{L("Schließen", "Close")} <kbd>B</kbd></button>
          </div>
        </header>
        {mates.length > 0 && <div className="np-crew" role="group" aria-label={L("Kaufen für", "Buy for")}>{[me, ...mates].map((m) => { const on = m === me ? to === me : to === m; return (
          <button key={m.id} className={`${on ? "on" : ""} ${m.wish ? "wish" : ""}`} aria-pressed={on} onClick={() => setForId(m === me ? -1 : m.id)} title={L(`Kaufen für ${m === me ? "mich" : m.name}`, `Buy for ${m === me ? "me" : m.name}`)}>
            <span><b>{m === me ? L("Ich", "Me") : m.name}</b><i>{m.money.toLocaleString("de-DE")}</i></span>
            <span className="g"><img src={icon((m.primary ?? m.secondary)?.id ?? "messer")} alt={(m.primary ?? m.secondary) ? WEAPONS[(m.primary ?? m.secondary)!.id].name : ""} /><em>{m.armor > 0 ? m.helmet ? "◆" : "◇" : ""}{m.kit ? "⚒" : ""}{"•".repeat(m.nades.length)}</em></span>
            {m.wish && <small>{m === me ? L("Dein Wunsch: ", "Your wish: ") : L("Wünscht: ", "Asks for: ")}{itemName(m.wish, lang)}{m !== me && !g.buyable(me, m.wish, m.id) && <u onClick={(ev) => { ev.stopPropagation(); e?.buy(m.wish!, m.id); force((x) => x + 1); }}>{L("Kaufen", "Buy")} {g.priceFor(m, m.wish)}</u>}</small>}
          </button>); })}</div>}
        <div className="np-buy-grid">
          {cats.map((c, ci) => (
            <section key={c.id} className={cat === ci ? "on" : ""}>
              <h3><kbd>{ci + 1}</kbd>{L(c.de, c.en)}</h3>
              {c.items.map((it, ii) => {
                const why = asking ? null : g.buyable(me, it, forId), own = owned(it), ref = refundable(it);
                const nadeCount = it in GRENADES ? to.nades.filter((n) => n === it).length : 0;
                return (
                  <button key={it} className={`np-item ${why ? "off" : ""} ${own ? "own" : ""} ${icon(it) ? "" : "plain"} ${me.wish === it ? "wished" : ""}`} onClick={() => act(it)} onContextMenu={(ev) => { ev.preventDefault(); if (ref) act(it, true); }} title={why ? (lang === "en" ? REASON_EN[why] ?? why : why) : ""}>
                    <span className="k">{cat === ci ? ii + 1 : ""}</span>
                    {icon(it) && <img className="np-ico" src={icon(it)} alt="" />}<span className="n">{itemName(it, lang, g.side(to))}{nadeCount > 0 && <em> ×{nadeCount}</em>}<small>{itemSub(it, lang, values)}</small></span>
                    <span className="p">{free ? "—" : g.priceFor(to, it)}</span>
                    {ref && <span className="r" onClick={(ev) => { ev.stopPropagation(); act(it, true); }} title={L("Zurückgeben", "Refund")}>↺</span>}
                  </button>
                );
              })}
            </section>
          ))}
        </div>
        <footer className="np-buy-foot">{L(`Ziffern: Gruppe, dann Gegenstand · Rechtsklick oder ↺: in der Kaufzeit zurückgeben · höchstens ${MAX_GRENADES} Bojen`, `Digits: group, then item · right-click or ↺: refund during buy time · max ${MAX_GRENADES} grenades`)}{!h.canBuy && !free && <b> · {L("Kaufzeit vorbei", "Buy time over")}</b>}</footer>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- scoreboard
function Scoreboard({ L, eng }: { L: (d: string, e: string) => string; eng: React.MutableRefObject<Engine | null> }) {
  const [, tick] = useState(0); useEffect(() => { const id = setInterval(() => tick((x) => x + 1), 250); return () => clearInterval(id); }, []);
  const g = eng.current?.game, me = eng.current?.me; if (!g || !me) return null;
  const rows = (ps: Player[]) => ps.sort((a, b) => g.tally(b) - g.tally(a) || a.stats.deaths - b.stats.deaths).map((p) => (
    <tr key={p.id} className={`${p === me ? "me" : ""} ${p.alive ? "" : "dead"}`}>
      <td className="nm">{p.name}{p.resonator && <i className="np-res-ico" title="Resonator" />}</td><td>{p.stats.kills}</td><td>{p.stats.assists}</td><td>{p.stats.deaths}</td>
      <td>{Math.round(p.stats.damage / Math.max(1, g.round - (g.phase === "buy" ? 1 : 0)))}</td><td>{p.stats.kills ? Math.round(p.stats.hs / p.stats.kills * 100) : 0}%</td><td>{p.stats.mvp ? `★${p.stats.mvp}` : ""}</td>
      <td>{p.squad === me.squad && !g.arena && !g.storm ? p.money.toLocaleString("de-DE") : ""}</td>
    </tr>
  ));
  const head = <thead><tr><th>{L("Name", "Name")}</th><th>K</th><th>A</th><th>T</th><th title={L("Schaden pro Runde", "Damage per round")}>SpR</th><th>{L("Kopf", "HS")}</th><th>MVP</th><th>{L("Geld", "Money")}</th></tr></thead>;
  if (g.ffa || g.cfg.mode === "train") return <div className="np-score np-panel"><h2>{g.ffa ? L(...MODE_NAME[g.cfg.mode]) : L("Training", "Training")}</h2><table>{head}<tbody>{rows(g.players.filter((p) => !p.dummy))}</tbody></table></div>;
  const squads: (0 | 1)[] = [me.squad, (1 - me.squad) as 0 | 1];
  return (
    <div className="np-score np-panel">
      <div className="np-score-head">{squads.map((s, i) => <div key={s} className={g.side({ squad: s } as Player) === 0 ? "dw" : "br"}><b>{g.score[s]}</b><span>{g.side({ squad: s } as Player) === 0 ? "Deichwacht" : "Brandung"}{i === 0 ? L(" · dein Team", " · your team") : ""}</span></div>)}</div>
      <div className="np-history">{g.history.map((r, i) => <i key={i} className={`${r.winner === me.squad ? "win" : "loss"} ${r.side === 0 ? "dw" : "br"}`} title={r.reason}>{({ elim: "✕", time: "⏱", boom: "✹", defuse: "✓", home: "⌂" } as Record<string, string>)[r.reason] ?? "·"}</i>)}</div>
      {squads.map((s) => <table key={s} className={g.side({ squad: s } as Player) === 0 ? "dw" : "br"}>{head}<tbody>{rows(g.players.filter((p) => p.squad === s))}</tbody></table>)}
    </div>
  );
}

// ---------------------------------------------------------------- match over
function MatchOver({ L, eng, xpBefore, onAgain, againLabel, onMenu, lang, onTape }: { onTape: () => void; L: (d: string, e: string) => string; eng: React.MutableRefObject<Engine | null>; xpBefore: number; onAgain: () => void; againLabel?: string; onMenu: () => void; lang: string }) {
  const g = eng.current?.game, me = eng.current?.me, p = loadProfile(), [tape, setTape] = useState(!!eng.current?.lastTape);
  useEffect(() => { const e = eng.current; if (!e) return; setTape(!!e.lastTape); e.onTape = () => setTape(!!e.lastTape); return () => { e.onTape = () => {}; }; }, [eng]);
  if (!g || !me) return null;
  const dm = g.ffa, won = g.won(me), draw = !dm && g.gaveUp < 0 && g.score[0] === g.score[1], place = g.place(me);
  const unlocks = THINGS.filter((t) => t.xp !== undefined && t.xp > xpBefore && t.xp <= p.xp && !p.own.includes(t.key)).map((t) => (lang === "en" ? t.en : t.name)), stars = eng.current?.stars ?? 0;
  const st = me.stats, res = eng.current?.recorder.result;
  return (
    <div className="np-dim"><div className={`np-panel np-over ${won ? "win" : draw || dm ? "draw" : "loss"}`}>
      <div className="np-kicker">{L("Match beendet", "Match over")}</div>
      <h1>{won ? L("Sieg", "Victory") : draw ? L("Unentschieden", "Draw") : dm ? L(`Platz ${place}`, `Place ${place}`) : L("Niederlage", "Defeat")}</h1>
      {!dm && <div className="np-final"><b>{g.score[me.squad]}</b><span>:</span><b>{g.score[1 - me.squad]}</b></div>}
      <div className="np-stats">
        <div><b>{st.kills}</b><small>{L("Ausgeschaltet", "Kills")}</small></div><div><b>{st.deaths}</b><small>{L("Tode", "Deaths")}</small></div><div><b>{st.assists}</b><small>{L("Vorlagen", "Assists")}</small></div>
        <div><b>{st.kills ? Math.round(st.hs / st.kills * 100) : 0}%</b><small>{L("Kopftreffer", "Headshots")}</small></div><div><b>{Math.round(st.damage / Math.max(1, g.round))}</b><small>{g.arena ? L("Schaden", "Damage") : L("Schaden/Runde", "Damage/round")}</small></div>{g.arena ? <div><b>{place}</b><small>{L("Platz", "Place")}</small></div> : <div><b>{st.mvp}</b><small>MVP</small></div>}
      </div>
      <div className="np-xp"><span>+{p.xp - xpBefore} XP{stars > 0 && <em className="np-stars" title={L("Für die Werkstatt", "For the workshop")}>+{stars} ★</em>}</span><div className="np-bar"><i style={{ width: `${Math.round(level(p.xp).k * 100)}%` }} /></div><small>{L(`Stufe ${level(p.xp).lvl}`, `Level ${level(p.xp).lvl}`)}</small></div>
      {res && <RankChange L={L} res={res} />}
      {res && res.news.length > 0 && <div className="np-unlocks"><div className="np-kicker">{L("Neue Erfolge", "New awards")}</div>{res.news.map((id) => <span key={id} className="np-chip gold">{awardName(id, L)}</span>)}</div>}
      <TaskList L={L} />
      {unlocks.length > 0 && <div className="np-unlocks"><div className="np-kicker">{L("Neu freigeschaltet", "Newly unlocked")}</div>{unlocks.map((u) => <span key={u} className="np-chip gold">{u}</span>)}</div>}
      <footer><button className="np-btn ghost" data-back onClick={onMenu}>{L("Hauptmenü", "Main menu")}</button>{tape && <button className="np-btn" onClick={onTape}>{L("Aufnahme ansehen", "Watch recording")}</button>}<button className="np-btn primary" onClick={onAgain}>{againLabel ?? L("Nochmal", "Play again")}</button></footer>
    </div></div>
  );
}

// ---------------------------------------------------------------- console
function Console({ eng, onClose, L }: { eng: React.MutableRefObject<Engine | null>; onClose: () => void; L: (d: string, e: string) => string }) {
  const [lines, setLines] = useState<string[]>([L("Konsole – „help“ für alle Befehle, Tab vervollständigt, Pfeil hoch holt den letzten Befehl", "Console – “help” for all commands, Tab completes, arrow up brings back the last command")]), [v, setV] = useState(""), [pick, setPick] = useState(0), [edit, setEdit] = useState(false), [start, setStart] = useState(() => loadBook().start);
  const inp = useRef<HTMLInputElement>(null), out = useRef<HTMLDivElement>(null), past = useRef<string[]>([]), at = useRef(-1); useEffect(() => { setTimeout(() => inp.current?.focus(), 0); }, []); useEffect(() => { out.current?.scrollTo(0, 1e6); }, [lines]);
  const words = complete(v).slice(0, 12), go = (text: string) => { const e = eng.current; if (!e || !text.trim()) return; past.current = [text, ...past.current.filter((x) => x !== text)].slice(0, 30); at.current = -1; const said = runLine(e, text, L); e.reread(); setLines((ls) => (text.trim() === "clear" ? [] : [...ls.slice(-120), `> ${text}`, ...(said ? [said] : [])])); setV(""); setPick(0); };
  return <div className="np-console"><div className="np-console-out" ref={out}>{lines.map((l, i) => <div key={i}>{l}</div>)}</div>
    {edit ? <div className="np-console-file"><label>{L("Startdatei: läuft bei jedem Öffnen des Spiels, ein Befehl je Zeile", "Start file: runs every time the game opens, one command per line")}<textarea value={start} maxLength={8000} spellCheck={false} onChange={(e) => setStart(e.target.value)} onKeyDown={(e) => e.stopPropagation()} placeholder={"// Beispiel\nshow_fps 1\nbind k \"radar_zoom 2\"\nalias leise \"volume 0.3; volume_music 0\""} /></label><div><button className="np-btn sm primary" onClick={() => { const b = loadBook(); b.start = start; saveBook(b); setEdit(false); go("exec"); }}>{L("Speichern und ausführen", "Save and run")}</button><button className="np-btn sm ghost" onClick={() => setEdit(false)}>{L("Abbrechen", "Cancel")}</button></div></div>
    : <form onSubmit={(e) => { e.preventDefault(); go(v); }}>
      <input ref={inp} value={v} onChange={(e) => { setV(e.target.value.replace(/[`^]/g, "")); setPick(0); }} onKeyDown={(e) => {
        if (e.code === "Backquote" || e.code === "Escape" || e.code === "F8") { e.preventDefault(); onClose(); }
        else if (e.key === "Tab" && words.length) { e.preventDefault(); setV(accept(v, words[pick % words.length])); setPick(0); }
        else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); const d = e.key === "ArrowDown" ? 1 : -1; if (words.length && at.current < 0) setPick((pick + d + words.length) % words.length); else { at.current = Math.max(-1, Math.min(past.current.length - 1, at.current - d)); setV(past.current[at.current] ?? ""); } }
        e.stopPropagation(); }} spellCheck={false} autoCapitalize="off" autoComplete="off" aria-label={L("Befehl", "Command")} placeholder="help · show_fps 1 · bind k jump" />
      <button type="button" className="np-btn sm ghost" onClick={() => setEdit(true)}>{L("Startdatei", "Start file")}</button><button type="button" className="np-btn sm ghost" onClick={onClose}>{L("Schließen", "Close")}</button>
    </form>}
    {!edit && words.length > 0 && <div className="np-console-words">{words.map((w, i) => <button key={w} type="button" className={i === pick % words.length ? "on" : ""} onClick={() => { setV(accept(v, w)); inp.current?.focus(); }}>{w}</button>)}</div>}</div>;
}

// ---------------------------------------------------------------- settings
function Slider({ label, value, min, max, step, onChange, fmt: f }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; fmt?: (v: number) => string }) {
  return <label className="np-slider"><span>{label}</span><input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} /><b>{f ? f(value) : value}</b></label>;
}
function Toggle({ label, value, onChange, sub }: { label: string; value: boolean; onChange: (v: boolean) => void; sub?: string }) {
  return <label className="np-toggle"><span>{label}{sub && <small>{sub}</small>}</span><button role="switch" aria-checked={value} className={value ? "on" : ""} onClick={() => onChange(!value)}><i /></button></label>;
}
/** Everything the quick-buy keys can stand for: equipment, grenades and the own selection of both sides. */
const quickItems = (): BuyItem[] => ["vest", "vestHelmet", "kit", "zitterrochen", "nebel", "blitz", "spreng", "brand", "koeder", ...new Set(loadLoadout().flat(2))];
function SettingsView({ L, s, set, eng, onTouch, onBack }: { L: (d: string, e: string) => string; s: Settings; set: (s: Settings) => void; eng: Engine | null; onTouch?: () => void; onBack: () => void }) {
  const [noTilt, setNoTilt] = useState(false);
  const [tab, setTab] = useState<"ctl" | "gfx" | "snd" | "xh" | "help" | "misc">("ctl"), [bind, setBind] = useState<Action | `+${string}` | null>(null);
  useEffect(() => {
    if (!bind) return;
    const key = (e: KeyboardEvent) => { e.preventDefault(); e.stopPropagation(); if (bind[0] === "+") { const it = bind.slice(1), buyKeys = Object.fromEntries(Object.entries(s.buyKeys).filter(([k, v]) => k !== it && v !== e.code)); if (e.code !== "Escape" && !Object.values(s.keys).includes(e.code)) buyKeys[it] = e.code; set({ ...s, buyKeys }); } else if (e.code !== "Escape") { const own = bind as Action, keys = { ...s.keys }; for (const a of Object.keys(keys) as Action[]) if (keys[a] === e.code) keys[a] = s.keys[own]; keys[own] = e.code; set({ ...s, keys }); } setBind(null); };
    window.addEventListener("keydown", key, true); return () => window.removeEventListener("keydown", key, true);
  }, [bind, s, set]);
  const tabs: [typeof tab, string][] = [["ctl", L("Steuerung", "Controls")], ["gfx", L("Grafik", "Graphics")], ["snd", L("Ton", "Audio")], ["xh", L("Fadenkreuz", "Crosshair")], ["help", L("Hilfen", "Accessibility")], ["misc", L("Sonstiges", "Other")]];
  return (
    <div className="np-screen">
      <div className="np-panel np-settings">
        <header><h2>{L("Einstellungen", "Settings")}</h2><nav className="np-tabs">{tabs.map(([k, l]) => <button key={k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{l}</button>)}</nav></header>
        <div className="np-settings-body">
          {tab === "ctl" && <>
            <Slider label={L("Mausempfindlichkeit", "Mouse sensitivity")} value={s.sens} min={0.1} max={4} step={0.05} onChange={(v) => set({ ...s, sens: v })} fmt={(v) => v.toFixed(2)} />
            <Slider label={L("Dasselbe in der Zählung anderer Taktik-Shooter (0,022° je Schritt)", "The same as other tactical shooters count it (0.022° per step)")} value={Math.round(s.sens * STEP / OTHER * 100) / 100} min={0.3} max={11} step={0.05} onChange={(v) => set({ ...s, sens: v * OTHER / STEP })} fmt={(v) => v.toFixed(2)} />
            <Slider label={L("Auflösung deiner Maus", "Resolution of your mouse")} value={s.dpi} min={400} max={3200} step={50} onChange={(v) => set({ ...s, dpi: v })} fmt={(v) => `${v} dpi`} />
            <p className="np-note">{L(`Eine ganze Drehung braucht ${(2 * Math.PI / (s.sens * STEP) / s.dpi * 2.54).toFixed(1).replace(".", ",")} cm Mausweg.`, `A full turn takes ${(2 * Math.PI / (s.sens * STEP) / s.dpi * 2.54).toFixed(1)} cm of mouse travel.`)}</p>
            <Slider label={L("Sichtfeld (horizontal)", "Field of view (horizontal)")} value={s.fov} min={70} max={110} step={1} onChange={(v) => set({ ...s, fov: v })} fmt={(v) => `${v}°`} />
            <Slider label={L("Empfindlichkeit im Zielfernrohr", "Telescope sensitivity")} value={s.scopeSens} min={0.2} max={2.5} step={0.05} onChange={(v) => set({ ...s, scopeSens: v })} fmt={(v) => v.toFixed(2)} />
            <Toggle label={L("Leises Nachladen umschalten statt halten", "Toggle quiet reload instead of holding")} sub={L("Beim Nachladen noch einmal tippen: leise. Noch einmal: wieder schnell.", "Tap again while reloading: quiet. Once more: fast again.")} value={s.quietToggle} onChange={(v) => set({ ...s, quietToggle: v })} />
            <Toggle label={L("Maus-Y umkehren", "Invert mouse Y")} value={s.invertY} onChange={(v) => set({ ...s, invertY: v })} />
            <Slider label={L("Waffenschwanken", "Weapon bob")} value={s.bob} min={0} max={1.5} step={0.05} onChange={(v) => set({ ...s, bob: v })} fmt={(v) => `${Math.round(v * 100)} %`} />
            <Slider label={L("Controller-Geschwindigkeit", "Controller speed")} value={s.padSens} min={0.3} max={2.5} step={0.05} onChange={(v) => set({ ...s, padSens: v })} fmt={(v) => v.toFixed(2)} />
            <Slider label={L("Kurve des rechten Sticks (höher = feiner in der Mitte)", "Curve of the right stick (higher = finer in the middle)")} value={s.padCurve} min={0.6} max={2.5} step={0.05} onChange={(v) => set({ ...s, padCurve: v })} fmt={(v) => v.toFixed(2)} />
            <Slider label={L("Totzone der Sticks", "Dead zone of the sticks")} value={s.padDead} min={0.03} max={0.4} step={0.01} onChange={(v) => set({ ...s, padDead: v })} fmt={(v) => `${Math.round(v * 100)} %`} />
            <Slider label={L("Zielhilfe für Handy und Controller", "Aim help for phone and controller")} value={s.aimHelp} min={0} max={1} step={0.1} onChange={(v) => set({ ...s, aimHelp: v })} fmt={(v) => v ? `${Math.round(v * 100)} %` : L("aus", "off")} />
            <p className="np-note">{L("Die Sicht wird auf sichtbaren Gegnern langsamer und folgt ein wenig. Sie wirkt nie mit der Maus und mit dem Controller nur, wenn Bots mitspielen.", "The view slows down on visible enemies and follows a little. It never works with the mouse, and with a controller only when bots play along.")}</p>
            <Slider label={L("Vibration", "Vibration")} value={s.rumble} min={0} max={1} step={0.1} onChange={(v) => set({ ...s, rumble: v })} fmt={(v) => v ? `${Math.round(v * 100)} %` : L("aus", "off")} />
            {onTouch && <><label className="np-label">{L("Handy und Tablet", "Phone and tablet")}</label>
              <button className="np-btn" onClick={onTouch}>{L("Knöpfe verschieben", "Move the buttons")}<small>{L("Platz und Größe, für hoch und quer getrennt", "Place and size, separate for upright and sideways")}</small></button>
              <Slider label={L("Deckkraft der Knöpfe", "Opacity of the buttons")} value={s.touchAlpha} min={0.25} max={1} step={0.05} onChange={(v) => set({ ...s, touchAlpha: v })} fmt={(v) => `${Math.round(v * 100)} %`} />
              <label className="np-label">{L("Zielen durch Neigen", "Aim by tilting")}</label>
              <Seg value={s.tilt} onChange={(v) => { set({ ...s, tilt: v }); if (v) void eng?.tilt.start().then((ok) => setNoTilt(!ok)); else eng?.tilt.stop(); }} options={[{ v: 0, label: L("Aus", "Off") }, { v: 1, label: L("Beim Zielen", "While aiming") }, { v: 2, label: L("Immer", "Always") }]} />
              {noTilt && <p className="np-note">{L("Der Browser gibt die Lage des Geräts nicht frei.", "The browser does not share the position of the device.")}</p>}
              {s.tilt > 0 && <Slider label={L("Empfindlichkeit beim Neigen", "Tilt sensitivity")} value={s.tiltSens} min={0.3} max={3} step={0.05} onChange={(v) => set({ ...s, tiltSens: v })} fmt={(v) => v.toFixed(2)} />}</>}
            <details className="np-padhelp"><summary>{L("Belegung des Controllers", "Controller layout")}</summary><ul>{PAD_HELP.map(([k, de, en]) => <li key={k}><kbd>{k}</kbd>{L(de, en)}</li>)}</ul></details>
            <div className="np-binds">{(Object.keys(ACTION_LABEL) as Action[]).map((a) => <div key={a} className="np-bind"><span>{L(...ACTION_LABEL[a])}</span><button className={bind === a ? "wait" : ""} onClick={() => setBind(a)}>{bind === a ? L("Taste drücken …", "Press a key …") : keyName(s.keys[a])}</button></div>)}</div>
            <details className="np-padhelp np-quick"><summary>{L("Schnellkauf: eigene Taste je Gegenstand", "Quick buy: own key per item")}</summary><p className="np-note">{L("Die Taste kauft in der Kaufzeit sofort, auch ohne Kaufmenü. Esc löscht die Belegung.", "The key buys at once during buy time, even without the menu. Esc clears it.")}</p>
              <div className="np-binds">{quickItems().map((it) => <div key={it} className="np-bind"><span>{itemName(it, s.lang)}</span><button className={bind === `+${it}` ? "wait" : ""} onClick={() => setBind(`+${it}`)}>{bind === `+${it}` ? L("Taste drücken …", "Press a key …") : s.buyKeys[it] ? keyName(s.buyKeys[it]) : "–"}</button></div>)}</div></details>
            <button className="np-btn ghost sm" onClick={() => set({ ...s, keys: { ...DEFAULT_KEYS } })}>{L("Tasten zurücksetzen", "Reset keys")}</button>
          </>}
          {tab === "gfx" && <>
            <label className="np-label">{L("Qualität", "Quality")}</label>
            <Seg value={s.quality} onChange={(q) => set({ ...s, quality: q })} options={[{ v: 0, label: L("Niedrig", "Low"), sub: L("ohne Schatten", "no shadows") }, { v: 1, label: L("Mittel", "Medium"), sub: L("Schatten", "shadows") }, { v: 2, label: L("Hoch", "High"), sub: L("4K-Schatten", "4K shadows") }, { v: 3, label: L("Extra hoch", "Ultra"), sub: L("+ Leuchteffekt, volle Auflösung", "+ bloom, full resolution") }]} />
            <p className="np-note">{L("Schattenauflösung und Lampenzahl gelten ab dem nächsten Match, der Rest sofort.", "Shadow resolution and lamp count apply from the next match, the rest right away.")}</p>
            <label className="np-label">{L("Eigene Waffe im Bild", "Your weapon in the picture")}</label>
            <Slider label={L("Blickwinkel", "Opening angle")} value={s.view.fov} min={46} max={68} step={1} onChange={(v) => set({ ...s, view: { ...s.view, fov: v } })} fmt={(v) => `${v}°`} />
            <Slider label={L("Abstand", "Distance")} value={s.view.dist} min={-6} max={10} step={1} onChange={(v) => set({ ...s, view: { ...s.view, dist: v } })} />
            <Slider label={L("Höhe", "Height")} value={s.view.height} min={-5} max={5} step={0.5} onChange={(v) => set({ ...s, view: { ...s.view, height: v } })} />
            <Slider label={L("Seite", "Side")} value={s.view.side} min={-6} max={6} step={0.5} onChange={(v) => set({ ...s, view: { ...s.view, side: v } })} />
            <Toggle label={L("Waffe in der linken Hand", "Weapon in the left hand")} value={s.view.left} onChange={(v) => set({ ...s, view: { ...s.view, left: v } })} />
            <Slider label={L("Renderauflösung", "Render scale")} value={s.scale} min={0.5} max={1} step={0.05} onChange={(v) => set({ ...s, scale: v })} fmt={(v) => `${Math.round(v * 100)} %`} />
            <Toggle label={L("Grafik automatisch anpassen, wenn es ruckelt", "Adjust graphics automatically when it stutters")} value={s.autoRes} onChange={(v) => set({ ...s, autoRes: v })} />
            <Toggle label={L("Schatten", "Shadows")} value={s.shadows} onChange={(v) => set({ ...s, shadows: v })} />
            <label className="np-label">{L("Bildrate begrenzen", "Frame rate limit")}</label>
            <Seg value={s.fpsCap} onChange={(v) => set({ ...s, fpsCap: v })} options={[{ v: 0, label: L("Bildschirm", "Display") }, { v: 30, label: "30" }, { v: 60, label: "60" }, { v: 120, label: "120" }]} />
            <label className="np-label">{L("Kleines Bild der eigenen Boje nach dem Wurf", "Small picture of your grenade after the throw")}</label>
            <Seg value={s.nadeCam} onChange={(v) => set({ ...s, nadeCam: v })} options={[{ v: 0, label: L("Aus", "Off") }, { v: 1, label: L("Im Training", "In training") }, { v: 2, label: L("Immer", "Always") }]} />
            <Toggle label={L("Matches aufnehmen", "Record matches")} sub={L("Zum Ansehen unter Karriere › Aufnahmen", "To watch under Career › Recordings")} value={s.record} onChange={(v) => set({ ...s, record: v })} />
            <Toggle label={L("Bildrate anzeigen", "Show frame rate")} value={s.showFps} onChange={(v) => set({ ...s, showFps: v })} />
            <Toggle label={L("Verbindung anzeigen", "Show connection")} value={s.showNet} onChange={(v) => set({ ...s, showNet: v })} />
            <label className="np-label">{L("Wurfstellen für Bojen in der Kaufphase", "Throwing spots for grenades in the buy phase")}</label>
            <Seg value={s.helps} onChange={(v) => set({ ...s, helps: v })} options={[{ v: 0, label: L("Nie", "Never") }, { v: 1, label: L("Erste 10 Matches", "First 10 matches") }, { v: 2, label: L("Immer", "Always") }]} />
          </>}
          {tab === "snd" && <>
            <Slider label={L("Gesamt", "Master")} value={s.vol.master} min={0} max={1} step={0.05} onChange={(v) => set({ ...s, vol: { ...s.vol, master: v } })} fmt={(v) => `${Math.round(v * 100)} %`} />
            <Slider label={L("Effekte", "Effects")} value={s.vol.sfx} min={0} max={1} step={0.05} onChange={(v) => set({ ...s, vol: { ...s.vol, sfx: v } })} fmt={(v) => `${Math.round(v * 100)} %`} />
            <Slider label={L("Musik", "Music")} value={s.vol.music} min={0} max={1} step={0.05} onChange={(v) => set({ ...s, vol: { ...s.vol, music: v } })} fmt={(v) => `${Math.round(v * 100)} %`} />
            <Slider label={L("Umgebung", "Ambience")} value={s.vol.amb} min={0} max={1} step={0.05} onChange={(v) => set({ ...s, vol: { ...s.vol, amb: v } })} fmt={(v) => `${Math.round(v * 100)} %`} />
            <Slider label={L("Funkstimme", "Radio voice")} value={s.vol.voice} min={0} max={1} step={0.05} onChange={(v) => set({ ...s, vol: { ...s.vol, voice: v } })} fmt={(v) => v < 0.02 ? L("aus", "off") : `${Math.round(v * 100)} %`} />
            <label className="np-label">{L("Ausgabe", "Output")}</label>
            <Seg value={s.sound.phones ? 1 : 0} onChange={(v) => set({ ...s, sound: { ...s.sound, phones: v === 1 } })} options={[{ v: 1, label: L("Kopfhörer", "Headphones") }, { v: 0, label: L("Lautsprecher", "Loudspeakers") }]} />
            <Slider label={L("Stärke der Richtung", "Strength of direction")} value={s.sound.dir} min={0.3} max={1} step={0.05} onChange={(v) => set({ ...s, sound: { ...s.sound, dir: v } })} fmt={(v) => `${Math.round(v * 100)} %`} />
            <Toggle label={L("Lautstärke ausgleichen", "Even out volume")} sub={L("Leises lauter, Lautes leiser – gut für abends", "Quiet things louder, loud things quieter – good for the evening")} value={s.sound.even} onChange={(v) => set({ ...s, sound: { ...s.sound, even: v } })} />
            <label className="np-label">{L("Musik je Anlass", "Music by occasion")}</label>
            {([["menu", "Menü", "Menu"], ["buy", "Kaufzeit und Rundenbeginn", "Buy time and start of round"], ["tense", "Letzte 10 Sekunden", "Last 10 seconds"], ["fuse", "Resonator läuft", "Resonator running"], ["end", "Sieg und Niederlage", "Won and lost"], ["mvp", "Beste Person", "Best person"]] as const).map(([k, de, en]) => <Slider key={k} label={L(de, en)} value={s.sound.music[k]} min={0} max={1} step={0.05} onChange={(v) => set({ ...s, sound: { ...s.sound, music: { ...s.sound.music, [k]: v } } })} fmt={(v) => v < 0.02 ? L("aus", "off") : `${Math.round(v * 100)} %`} />)}
            <p className="np-note">{L("Schritte, Nachladen und Bojen kommen aus ihrer Richtung, auch um Ecken und durch offene Türen. Wie weit man etwas hört, ist für alle gleich.", "Steps, reloading and grenades come from their direction, also round corners and through open doors. How far a sound carries is the same for everybody.")}</p>
          </>}
          {tab === "xh" && <CrosshairEditor L={L} s={s} set={set} />}
          {tab === "help" && <>
            <Toggle label={L("Untertitel", "Captions")} sub={L("Geräusche und Funk als Text, mit Pfeil zur Richtung", "Sounds and radio as text, with an arrow for the direction")} value={s.captions} onChange={(v) => set({ ...s, captions: v })} />
            <Toggle label={L("Geräusche um das Fadenkreuz", "Sounds around the crosshair")} sub={L("Zeigt nur, was du auch hören würdest. Größer heißt lauter.", "Shows only what you would hear as well. Bigger means louder.")} value={s.soundRing} onChange={(v) => set({ ...s, soundRing: v })} />
            <Slider label={L("Größe der Anzeige", "Size of the display")} value={s.hud} min={0.75} max={1.4} step={0.05} onChange={(v) => set({ ...s, hud: v })} fmt={(v) => `${Math.round(v * 100)} %`} />
            <label className="np-label">{L("Farben der Teams", "Team colours")}</label>
            <div className="np-teamcols">{TEAMS.map((c, i) => <button key={i} className={s.teamCol === i ? "on" : ""} aria-pressed={s.teamCol === i} onClick={() => set({ ...s, teamCol: i })}><i style={{ background: c[0] }} /><i style={{ background: c[1] }} />{[L("Üblich", "Usual"), L("Rot-Grün-Schwäche", "Red-green weakness"), L("Blau-Gelb-Schwäche", "Blue-yellow weakness"), L("Starker Kontrast", "Strong contrast")][i]}</button>)}</div>
            <Toggle label={L("Formen statt nur Farben", "Shapes, not only colours")} sub={L("Gegner sind weiß markiert, die Teams haben eigene Formen.", "Enemies are marked white, the teams have their own shapes.")} value={s.colorblind} onChange={(v) => set({ ...s, colorblind: v })} />
            <Toggle label={L("Gedämpfter Blitz", "Muted flash")} sub={L("dunkel statt weiß, blendet genauso lange", "dark instead of white, blinds just as long")} value={s.darkFlash} onChange={(v) => set({ ...s, darkFlash: v })} />
            <Slider label={L("Wackeln des Bildes", "Picture shake")} value={s.shake} min={0} max={1} step={0.1} onChange={(v) => set({ ...s, shake: v })} fmt={(v) => `${Math.round(v * 100)} %`} />
            <Toggle label={L("Kein Blut", "No blood")} sub={L("heller Staub zeigt Treffer", "pale dust shows hits")} value={s.noBlood} onChange={(v) => set({ ...s, noBlood: v })} />
            <label className="np-label">{L("Einmal drücken statt halten", "Press once instead of holding")}</label>
            {([["crouch", "Ducken", "Crouch"], ["walk", "Leise gehen", "Walk"], ["alt", "Zielen und zweite Funktion", "Aim and second function"], ["use", "Anbringen und Abschalten", "Plant and defuse"]] as const).map(([k, de, en]) => <Toggle key={k} label={L(de, en)} value={s.tog[k]} onChange={(v) => set({ ...s, tog: { ...s.tog, [k]: v } })} />)}
          </>}
          {tab === "misc" && <>
            <label className="np-label">{L("Sprache", "Language")}</label>
            <Seg value={s.lang} onChange={(v) => set({ ...s, lang: v })} options={[{ v: "de", label: "Deutsch" }, { v: "en", label: "English" }]} />
            <label className="np-label">{L("Radar", "Radar")}</label>
            <Seg value={s.radar.square ? 1 : 0} onChange={(v) => set({ ...s, radar: { ...s.radar, square: !!v } })} options={[{ v: 0, label: L("Rund", "Round") }, { v: 1, label: L("Eckig", "Square") }]} />
            <Toggle label={L("Radar steht fest", "Radar does not turn")} sub={L("Norden bleibt oben, dein Pfeil dreht sich.", "North stays up, your arrow turns.")} value={s.radar.fixed} onChange={(v) => set({ ...s, radar: { ...s.radar, fixed: v } })} />
            <Slider label={L("Vergrößerung des Radars", "Radar magnification")} value={s.radar.zoom} min={0.5} max={1.6} step={0.05} onChange={(v) => set({ ...s, radar: { ...s.radar, zoom: v } })} fmt={(v) => `${Math.round(v * 100)} %`} />
            <Slider label={L("Deckkraft des Radars", "Radar opacity")} value={s.radar.back} min={0.2} max={1} step={0.05} onChange={(v) => set({ ...s, radar: { ...s.radar, back: v } })} fmt={(v) => `${Math.round(v * 100)} %`} />
            <button className="np-btn ghost sm" onClick={() => set({ ...DEFAULTS, lang: s.lang })}>{L("Alles zurücksetzen", "Reset everything")}</button>
          </>}
        </div>
        <footer><button className="np-btn primary" data-back onClick={onBack}>{L("Fertig", "Done")}</button></footer>
      </div>
    </div>
  );
}
/** What is to be heard, as text; the arrow points to the place, as seen from the present view. */
function Captions({ L, list }: { L: (d: string, e: string) => string; list: Hud["captions"] }) {
  return <div className="np-captions">{list.map((c) => <div key={c.n}>{c.dir >= 0 && <svg viewBox="0 0 16 16" aria-hidden style={{ transform: `rotate(${c.dir * 45}deg)` }}><path d="M8 1.5 13.5 9H10v5.5H6V9H2.5z" /></svg>}<span>{c.who && <b>{c.who}: </b>}{L(c.de, c.en)}{c.level > 0 ? L(" (oben)", " (above)") : c.level < 0 ? L(" (unten)", " (below)") : ""}</span></div>)}</div>;
}
/** Small signs in the kill feed; every one has a name for screen readers and on hover. */
const MARKS: [string, string, string][] = [
  ["M8 2a5 5 0 0 0-5 5c0 2 1 3 2 4v3h6v-3c1-1 2-2 2-4a5 5 0 0 0-5-5zM6 8h1M9 8h1", "Kopftreffer", "Headshot"],
  ["M3 2v12M3 8h10M10 5l3 3-3 3M6 2v3M6 11v3", "Durch die Wand", "Through the wall"],
  ["M4 12a3 3 0 0 1 0-6 4 4 0 0 1 7-1 3 3 0 0 1 1 7z", "Durch den Rauch", "Through smoke"],
  ["M1 8s3-5 7-5 7 5 7 5-3 5-7 5-7-5-7-5zM2 14L14 2", "Geblendet geschossen", "Fired while blinded"],
  ["M8 13V3M4 7l4-4 4 4M3 15h10", "In der Luft", "In the air"],
  ["M8 3a5 5 0 1 0 0 10A5 5 0 0 0 8 3zM2 2l12 12", "Ohne Zielfernrohr", "Without telescope"],
  ["M8 1v3M8 12v3M1 8h3M12 8h3M3 3l2 2M11 11l2 2M13 3l-2 2M5 11l-2 2", "Mithilfe durch Blitz", "Flash assist"],
  ["M3 8a5 5 0 1 1 2 4M3 13V9h4", "Vergeltung", "Payback"],
];
function KillMarks({ k, L }: { k: { head: boolean; wall: boolean; how: number }; L: (d: string, e: string) => string }) {
  const on = [k.head, k.wall, ...[0, 1, 2, 3, 4, 5].map((i) => !!(k.how & (1 << i)))];
  return <>{MARKS.map(([d, de, en], i) => on[i] && <svg key={de} className="np-mark" viewBox="0 0 16 16" role="img" aria-label={L(de, en)}><title>{L(de, en)}</title><path d={d} /></svg>)}</>;
}
/** One step of the mouse turns by this many radians at sensitivity 1; the other scale is the 0.022° per step of common shooters. */
const STEP = 0.0011, OTHER = 0.022 * Math.PI / 180;
function CrossCode({ L, ch, take }: { L: (d: string, e: string) => string; ch: Settings["crosshair"]; take: (c: Settings["crosshair"]) => void }) {
  const [text, setText] = useState(""), [note, setNote] = useState(""), code = toCode(ch);
  return <div className="np-code">
    <label>{L("Dein Code", "Your code")}<input readOnly value={code} onFocus={(e) => e.target.select()} /></label>
    <button className="np-btn" onClick={() => { navigator.clipboard?.writeText(code).then(() => setNote(L("Kopiert.", "Copied.")), () => setNote(L("Bitte von Hand markieren und kopieren.", "Please select and copy by hand."))) ?? setNote(L("Bitte von Hand markieren und kopieren.", "Please select and copy by hand.")); }}>{L("Kopieren", "Copy")}</button>
    <label>{L("Anderen Code", "Another code")}<input value={text} placeholder="NP-…" onChange={(e) => setText(e.target.value)} /></label>
    <button className="np-btn" disabled={!text.trim()} onClick={() => { const c = fromCode(text); if (c) { take(c); setText(""); } setNote(c ? L("Übernommen.", "Applied.") : L("Diesen Code gibt es nicht.", "There is no such code.")); }}>{L("Übernehmen", "Apply")}</button>
    <p className="np-note" role="status">{note}</p>
  </div>;
}
function CrosshairEditor({ L, s, set }: { L: (d: string, e: string) => string; s: Settings; set: (s: Settings) => void }) {
  const ref = useRef<HTMLCanvasElement>(null), ch = s.crosshair, upd = (p: Partial<Settings["crosshair"]>) => set({ ...s, crosshair: { ...ch, ...p } });
  useEffect(() => {
    const c = ref.current; if (!c) return; let raf = 0;
    const draw = (t: number) => {
      raf = requestAnimationFrame(draw);
      const x = c.getContext("2d")!, W = c.width = c.clientWidth * 2, H = c.height = c.clientHeight * 2; x.scale(2, 2);
      // the same crosshair on bright sky, brick and in a dark room
      const w = W / 2, h = H / 2, spread = ch.dynamic ? (Math.sin(t / 500) * 0.5 + 0.5) * 12 : 0;
      [["#a9c4dc", "#dfe8ec"], ["#a0563f", "#8b4836"], ["#23292c", "#14181a"]].forEach(([a, b], i) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, a); gr.addColorStop(1, b); x.fillStyle = gr; x.fillRect(w / 3 * i, 0, w / 3 + 1, h); });
      for (const i of [0, 1, 2]) { x.save(); x.beginPath(); x.rect(w / 3 * i, 0, w / 3, h); x.clip(); drawCross(x, ch, w / 3 * (i + 0.5), h / 2, spread); x.restore(); }
    };
    raf = requestAnimationFrame(draw); return () => cancelAnimationFrame(raf);
  }, [ch]);
  const colors = ["#5cf2a8", "#f2c230", "#ffffff", "#ff4f6d", "#4fd7ff", "#ff9a3c", "#c77dff"];
  return <div className="np-xh">
    <canvas ref={ref} className="np-xh-prev" />
    <div>
      <div className="np-shapes">{SHAPES.map(([de, en], i) => <button key={de} className={ch.shape === i ? "on" : ""} aria-pressed={ch.shape === i} onClick={() => upd({ shape: i })}>{L(de, en)}</button>)}</div>
      <Slider label={L("Länge", "Length")} value={ch.size} min={1} max={20} step={1} onChange={(v) => upd({ size: v })} />
      <Slider label={L("Dicke", "Thickness")} value={ch.thick} min={1} max={6} step={0.5} onChange={(v) => upd({ thick: v })} />
      <Slider label={L("Abstand", "Gap")} value={ch.gap} min={0} max={14} step={1} onChange={(v) => upd({ gap: v })} />
      <Slider label={L("Deckkraft", "Opacity")} value={ch.alpha} min={0.2} max={1} step={0.05} onChange={(v) => upd({ alpha: v })} fmt={(v) => `${Math.round(v * 100)} %`} />
      <div className="np-colors">{colors.map((c) => <button key={c} style={{ background: c }} className={ch.color === c ? "on" : ""} aria-label={c} onClick={() => upd({ color: c })} />)}<input type="color" value={ch.color} onChange={(e) => upd({ color: e.target.value })} aria-label={L("Eigene Farbe", "Custom colour")} /></div>
      <Toggle label={L("Punkt in der Mitte", "Centre dot")} value={ch.dot} onChange={(v) => upd({ dot: v })} />
      <Toggle label={L("Umriss", "Outline")} value={ch.outline} onChange={(v) => upd({ outline: v })} />
      <Toggle label={L("Dynamisch (zeigt Streuung)", "Dynamic (shows spread)")} value={ch.dynamic} onChange={(v) => upd({ dynamic: v })} />
      <Toggle label={L("Rückstoß folgen", "Follow the recoil")} value={ch.recoil} onChange={(v) => upd({ recoil: v })} />
      <CrossCode L={L} ch={ch} take={(c) => set({ ...s, crosshair: c })} />
      <Toggle label={L("Streukreis einblenden", "Show spread circle")} value={s.showSpread} onChange={(v) => set({ ...s, showSpread: v })} />
    </div>
  </div>;
}

