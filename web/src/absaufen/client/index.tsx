// Page "/spiele/absaufen". Everything of the game (3D engine included) is loaded only here and is
// removed completely when the page is left.
import { useCallback, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import type * as THREE from "three";
import { useLocation, useNavigate } from "react-router-dom";
import { CODE_RX } from "../shared/balance";
import "./absaufen.css";
import { Assets } from "./engine/assets";
import { Sound } from "./engine/audio";
import { World } from "./engine/world";
import { detach, game, join } from "./game";
import { de } from "./i18n/de";
import { playerName } from "../../lib/play-online";
import { savedSession } from "./net";
import { settings, useSettings, type Quality } from "./settings";
import { resetUi, setUi, ui, useUi } from "./store";
import { Hud } from "./ui/Hud";
import { Lobby, Menu } from "./ui/Menu";
import { Chat, EmoteWheel, NetNotice, SettingsMenu } from "./ui/Overlays";
import { Briefing, Finale, Payday, Result, Shop } from "./ui/Phases";
import { TablePanel } from "./ui/TablePanel";
import { Touch } from "./ui/Touch";
import { usePad } from "./ui/pad";
import { Turn } from "./ui/Turn";
import { useAppIdentity } from "./download";

const BASE = import.meta.env.BASE_URL;

/** First guess from the device; the engine lowers the resolution later if the frame rate is poor. */
function guessQuality(gl: THREE.WebGLRenderer): Quality {
  const chosen = settings().quality;
  if (chosen !== "auto") return chosen;
  const info = gl.getContext().getExtension("WEBGL_debug_renderer_info");
  const name = info ? String(gl.getContext().getParameter(info.UNMASKED_RENDERER_WEBGL)).toLowerCase() : "";
  if (/swiftshader|llvmpipe|software|basic render/.test(name)) return "low";
  const phone = matchMedia("(pointer: coarse)").matches, cores = navigator.hardwareConcurrency || 4;
  if (phone) return /apple gpu|adreno \(tm\) [78]|mali-g7[1-9]|xclipse/.test(name) && cores >= 6 ? "medium" : "low";
  if (/nvidia|geforce|radeon rx|radeon pro|apple m\d/.test(name)) return "high";
  return "medium";
}

function Engine({ assets, sound }: { assets: Assets; sound: Sound }) {
  const gl = useThree((s) => s.gl), scene = useThree((s) => s.scene), camera = useThree((s) => s.camera), setDpr = useThree((s) => s.setDpr);
  const world = useRef<World | null>(null);
  useEffect(() => {
    const w = new World(gl, scene, camera as THREE.PerspectiveCamera, assets, sound, guessQuality(gl), setDpr);
    world.current = w; game.world = w; w.net = game.net;
    setUi({ ready3d: true });
    const s = savedSession();
    if (s && !game.net) join(s.code, playerName() || "Gast", false, s.solo); // reload in the middle of a run
    return () => { world.current = null; game.world = null; w.dispose(); };
  }, [gl, scene, camera, assets, sound, setDpr]);
  useFrame((_, dt) => world.current?.update(dt));
  return null;
}

function supported(): boolean {
  try { const c = document.createElement("canvas"), g = c.getContext("webgl2"); g?.getExtension("WEBGL_lose_context")?.loseContext(); return !!g; } catch { return false; }
}

export default function Absaufen() {
  const nav = useNavigate(), loc = useLocation(), root = useRef<HTMLDivElement>(null);
  const { screen, state, overlay, error, touch, pad, net, explore } = useUi();
  usePad(root); useAppIdentity();
  const quality = useSettings((s) => s.quality), aid = useSettings((s) => s.colorAid);
  const [kit, setKit] = useState<{ assets: Assets; sound: Sound } | null>(null);
  const param = (new URLSearchParams(loc.search).get("raum") ?? "").toUpperCase(), invited = CODE_RX.test(param) && savedSession()?.code !== param ? param : "";

  useEffect(() => {
    let dead = false, assets: Assets | null = null;
    const sound = new Sound(BASE);
    game.sound = sound;
    setUi({ touch: matchMedia("(pointer: coarse)").matches && !matchMedia("(any-pointer: fine)").matches });
    const title = document.title; document.title = de.title;
    if (!supported()) { setUi({ error: "nogl" }); }
    else {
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
  const exit = useCallback(() => nav("/games?filter=own"), [nav]);
  const phase = state?.phase, menuLike = screen !== "game" || phase === "lobby";

  return (
    <div ref={root} className={`absaufen ${touch ? "ab-is-touch" : ""} ${aid ? "ab-aid" : ""} ${pad ? "ab-is-pad" : ""}`} data-screen={screen} data-phase={phase ?? ""} lang="de">
      {kit && (
        // a new quality level needs new materials and shadows, so the scene is built again
        <Canvas key={quality} className="ab-canvas" gl={{ antialias: quality !== "low", powerPreference: "high-performance", stencil: false }} flat dpr={1} camera={{ fov: 80 }}>
          <Engine assets={kit.assets} sound={kit.sound} />
        </Canvas>
      )}
      {error === "nogl" || error === "assets" ? <div className="ab-shade"><section className="ab-plate ab-net"><p>{de.errors[error]}</p><button type="button" className="ab-btn ab-main" onClick={() => location.reload()}>{de.errors.reload}</button><button type="button" className="ab-btn ab-quiet" onClick={exit}>{de.menu.back}</button></section></div>
        : menuLike && screen !== "game" ? <Menu invited={invited} onExit={exit} download={loc.search.includes("laden=1")} /> : null}
      {screen === "game" && state && (
        <>
          <Hud />
          {phase === "lobby" && <Lobby />}
          {phase === "briefing" && overlay === "none" && <Briefing />}
          {phase === "payday" && <Payday />}
          {phase === "shop" && <Shop />}
          {phase === "finale" && <Finale />}
          {phase === "result" && <Result />}
          <TablePanel />
          {touch && (phase === "round" || phase === "briefing" || (phase === "lobby" && explore)) && <Touch />}
          {overlay === "emotes" && <EmoteWheel />}
          {overlay === "chat" && <Chat />}
          {overlay === "menu" && <SettingsMenu />}
        </>
      )}
      {net !== "ok" && <NetNotice />}
      <Turn />
    </div>
  );
}
