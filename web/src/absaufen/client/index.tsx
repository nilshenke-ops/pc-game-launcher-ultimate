// Page "/spiele/absaufen". Everything of the game (3D engine included) is loaded only here and is
// removed completely when the page is left.
import { SportWindow } from "./ui/Sport";
import { DuelHud, SpiceLine, SpiceWindow } from "./ui/Spice";
import { FairHud } from "./ui/Fair";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import type * as THREE from "three";
import { useLocation, useNavigate } from "react-router-dom";
import { CODE_RX } from "../shared/balance";
import "./absaufen.css";
import "./hud.css";
import { Assets } from "./engine/assets";
import { Sound } from "./engine/audio";
import { World } from "./engine/world";
import { attach, detach, game, join } from "./game";
import { chooseLevel, finish, noteTrouble, probe, type Level } from "./graphics";
import { T, useTexts } from "./i18n";
import { readKeyboard } from "./keys";
import { useLanguageVersion } from "../../lib/i18n";
import { playerName } from "../../lib/play-online";
import { savedSession } from "./net";
import { language, reloadProfile, settings, useSettings } from "./settings";
import { useTextSize } from "./textsize";
import { trouble, watchTrouble } from "./trouble";
import { reloadTrips } from "./saves";
import { pushNote, resetUi, setUi, ui, useUi } from "./store";
import { Lost } from "./ui/Crew";
import { FeatCard, Hud } from "./ui/Hud";
import { Lobby, Menu } from "./ui/Menu";
import { Ask, Chat, EmoteWheel, NetNotice, PictureNotice } from "./ui/Overlays";
import { Tools } from "./ui/Tools";
import { SettingsMenu } from "./ui/Settings";
import { Folder } from "./ui/Folder";
import { Tour } from "./ui/Tour";
import { Film } from "./ui/Film";
import { Briefing, Finale, Payday, Result, Scene, Watch } from "./ui/Phases";
import { HarbourBar, HarbourWindow } from "./ui/Harbour";
import { TablePanel } from "./ui/TablePanel";
import { Touch } from "./ui/Touch";
import { useFocus } from "./ui/focus";
import { usePad } from "./ui/pad";
import { Turn } from "./ui/Turn";
import { inProgram, useAppIdentity, useAutoUpdate } from "./download";

const BASE = import.meta.env.BASE_URL;

/** Where the player looked, kept while the picture is rebuilt. */
let view: [number, number] = [0, 0];

function Engine({ assets, sound, level, setDpr, onLost }: { assets: Assets; sound: Sound; level: Level; setDpr: (d: number) => void; onLost: () => void }) {
  const gl = useThree((s) => s.gl), scene = useThree((s) => s.scene), camera = useThree((s) => s.camera);
  const world = useRef<World | null>(null);
  useEffect(() => {
    const canvas = gl.domElement;
    canvas.addEventListener("webglcontextlost", onLost);
    const w = new World(gl, scene, camera as THREE.PerspectiveCamera, assets, sound, level, setDpr);
    world.current = w;
    if (game.net) w.look(...view);
    attach(w);
    setUi({ ready3d: true });
    const s = savedSession();
    if (s && !game.net) join(s.code, playerName() || T.menu.guest, false, s.solo); // reload in the middle of a run
    return () => { canvas.removeEventListener("webglcontextlost", onLost); view = [w.input.yaw, w.input.pitch]; world.current = null; game.world = null; w.dispose(); };
  }, [gl, scene, camera, assets, sound, level, setDpr, onLost]);
  useFrame((_, dt) => world.current?.update(dt));
  return null;
}

/** Draws at most `limit` pictures per second: calmer fans and a longer battery. */
function Pace({ limit }: { limit: number }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const step = 1000 / limit; let id = 0, next = 0;
    const tick = (t: number) => { id = requestAnimationFrame(tick); if (t < next - 1) return; next = Math.max(next + step, t + step / 2); invalidate(); };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [limit, invalidate]);
  return null;
}

/** Starting the 3D picture can also fail outright; that must not take the whole page down. */
class Guard extends Component<{ onError: () => void; children: ReactNode }, { broken: boolean }> {
  state = { broken: false };
  static getDerivedStateFromError() { return { broken: true }; }
  componentDidCatch(e: unknown) { trouble(e); this.props.onError(); }
  render() { return this.state.broken ? null : this.props.children; }
}

type Picture = { state: "on"; run: number; level: Level } | { state: "restart" | "failed"; run: number };
const RETRY = [500, 1000, 2000, 4000];
/** Runs the 3D picture and brings it back with a simpler look when the browser drops it. */
function usePicture(quality: string, smooth: string) {
  const [pic, setPic] = useState<Picture>({ state: "restart", run: 0 }), [dpr, setDpr] = useState(1);
  const chip = useRef(""), timer = useRef(0), falls = useRef<number[]>([]), seen = useRef(0);
  const start = useCallback((tries: number) => {
    clearTimeout(timer.current);
    const again = () => { timer.current = window.setTimeout(() => start(tries + 1), RETRY[tries]); };
    if (document.hidden) { timer.current = window.setTimeout(() => start(tries), 500); return; } // no picture in the background
    const name = probe();
    if (name === null) { if (tries < RETRY.length) again(); else setPic((p) => ({ state: "failed", run: p.run })); return; }
    if (name) chip.current = name;
    const level = chooseLevel(name);
    setPic((p) => ({ state: "on", run: p.run + 1, level }));
  }, []);
  const lost = useCallback(() => {
    const now = performance.now();
    falls.current = [...falls.current.filter((t) => now - t < 60_000), now];
    // the system takes the picture away from pages in the background; that says nothing about the device
    const background = document.hidden || now - seen.current < 3000;
    if (!background) { noteTrouble(); pushNote(T.gfx.simpler, "info"); }
    clearTimeout(timer.current);
    if (falls.current.length > 4) { setPic((p) => ({ state: "failed", run: p.run })); return; }
    setPic((p) => ({ state: "restart", run: p.run }));
    timer.current = window.setTimeout(() => start(0), RETRY[0]);
  }, [start]);
  const retry = useCallback(() => { falls.current = []; setPic((p) => ({ state: "restart", run: p.run })); start(0); }, [start]);
  useEffect(() => {
    const back = () => { if (!document.hidden) seen.current = performance.now(); };
    document.addEventListener("visibilitychange", back);
    return () => { document.removeEventListener("visibilitychange", back); clearTimeout(timer.current); };
  }, []);
  // the first start, and again after another quality or edge smoothing was chosen: the materials or the whole canvas are built anew
  useEffect(() => { start(RETRY.length); }, [quality, smooth, start]);
  return { pic, dpr, setDpr, lost, retry, chip };
}

export default function Absaufen() {
  const nav = useNavigate(), loc = useLocation(), root = useRef<HTMLDivElement>(null);
  const { screen, state, overlay, error, touch, pad, net, explore, tour, film, scope } = useUi();
  usePad(root); useFocus(root); useAppIdentity(); useAutoUpdate(); useTextSize(root);
  useEffect(() => { void readKeyboard(); }, []);
  // texts follow the game's own setting, or else the language of the website
  useLanguageVersion(); useSettings((s) => s.lang); useEffect(watchTrouble, []);
  const lang = language(), [spoken, setSpoken] = useState("");
  useEffect(() => { let on = true; void useTexts(lang).then(() => { if (on) { setSpoken(lang); game.world?.placeTables(); } }); return () => { on = false; }; }, [lang]);
  const quality = useSettings((s) => s.quality), smooth = useSettings((s) => s.smooth), limit = useSettings((s) => s.limit), aid = useSettings((s) => s.colorAid);
  const { pic, dpr, setDpr, lost, retry, chip } = usePicture(quality, smooth);
  const [kit, setKit] = useState<{ assets: Assets; sound: Sound } | null>(null);
  const param = (new URLSearchParams(loc.search).get("raum") ?? "").toUpperCase(), invited = CODE_RX.test(param) && savedSession()?.code !== param ? param : "";

  useEffect(() => {
    let dead = false, assets: Assets | null = null;
    reloadProfile(); reloadTrips();
    const sound = new Sound();
    game.sound = sound;
    setUi({ touch: matchMedia("(pointer: coarse)").matches && !matchMedia("(any-pointer: fine)").matches });
    const title = document.title; document.title = T.title;
    {
      const fonts = Promise.all(["400 20px AbsaufenText", "700 20px AbsaufenText", "400 20px AbsaufenDisplay"].map((f) => document.fonts.load(f))).catch(() => undefined);
      Promise.all([Assets.load(BASE, (loaded) => setUi({ loaded })), fonts]).then(([a]) => { if (dead) { a.dispose(); return; } assets = a; setKit({ assets: a, sound }); }, () => { if (!dead) setUi({ error: "assets" }); });
    }
    const touched = (e: PointerEvent) => { const touch = e.pointerType === "touch"; if (touch !== ui().touch || ui().pad) setUi({ touch, pad: "" }); };
    const typed = () => { if (ui().pad) setUi({ pad: "" }); };
    window.addEventListener("pointerdown", touched, true); window.addEventListener("keydown", typed, true);
    return () => {
      dead = true;
      window.removeEventListener("pointerdown", touched, true); window.removeEventListener("keydown", typed, true);
      detach(); game.world = null; game.sound = null;
      sound.dispose(); resetUi(); document.title = title;
      // the canvas unmounts first; the shared models follow
      window.setTimeout(() => assets?.dispose(), 0);
    };
  }, []);
  const exit = useCallback(() => { if (inProgram()) window.close(); else nav("/games?filter=own"); }, [nav]);
  const phase = state?.phase, menuLike = screen !== "game" || phase === "lobby";

  return (
    <div ref={root} className={`absaufen ${touch ? "ab-is-touch" : ""} ${aid ? "ab-aid" : ""} ${pad ? "ab-is-pad" : ""}`} data-screen={screen} data-phase={phase ?? ""} lang={spoken || "de"}>
      {kit && pic.state === "on" && (
        <Guard key={pic.run} onError={lost}>
          <Canvas className="ab-canvas" frameloop={film && screen !== "game" ? "never" : limit ? "demand" : "always"} gl={{ antialias: finish(pic.level, settings(), devicePixelRatio).smooth, powerPreference: "high-performance", stencil: false }} flat dpr={dpr} camera={{ fov: 80 }}>
            <Engine assets={kit.assets} sound={kit.sound} level={pic.level} setDpr={setDpr} onLost={lost} />
            {limit > 0 && <Pace limit={limit} />}
          </Canvas>
        </Guard>
      )}
      {error === "assets" ? <div className="ab-shade"><section className="ab-plate ab-net"><p>{T.errors.assets}</p><button type="button" className="ab-btn ab-main" onClick={() => location.reload()}>{T.errors.reload}</button><button type="button" className="ab-btn ab-quiet" onClick={exit}>{T.menu.back}</button></section></div>
        : menuLike && screen !== "game" ? <Menu invited={invited} onExit={exit} download={loc.search.includes("laden=1")} /> : null}
      {screen === "game" && state && (
        <>
          <Hud /><Lost /><FeatCard /><Watch />
          {phase === "lobby" && <Lobby />}
          {phase === "briefing" && overlay === "none" && <Briefing />}
          {phase === "payday" && <Payday />}
          {(phase === "coin" || phase === "sinking") && <Scene />}
          {phase === "harbour" && <><HarbourBar /><HarbourWindow /><SportWindow /><SpiceWindow /><DuelHud /><FairHud />{scope && <div className="ab-scope" aria-hidden="true" />}</>}
          {phase === "finale" && <Finale />}
          {phase === "result" && <Result />}
          <TablePanel /><SpiceLine />
          {touch && (phase === "round" || phase === "briefing" || phase === "harbour" || (phase === "lobby" && explore)) && <Touch />}
          {overlay === "emotes" && <EmoteWheel />}
          {overlay === "chat" && <Chat />}
          {overlay === "tools" && state.rules.play && <Tools />}
          {tour && <Tour />}
          <Ask />
        </>
      )}
      {overlay === "book" && <Folder />}
      {overlay === "menu" && <SettingsMenu />}
      {net !== "ok" && <NetNotice />}
      {pic.state === "failed" && !(pic.run === 0 && error) || pic.state === "restart" && pic.run > 0 ? <PictureNotice failed={pic.state === "failed"} never={pic.run === 0} chip={chip.current} onRetry={retry} /> : null}
      {film && <Film then={film.then} />}
      <Turn />
    </div>
  );
}
