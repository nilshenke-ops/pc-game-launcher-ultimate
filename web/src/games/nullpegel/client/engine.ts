// NULLPEGEL client engine: owns the renderer, runs the fixed-tick simulation, turns sim events into sound and effects.
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { DISPLAY, POST } from "./surface";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { HEAR, FN, GRENADES, RESCUE, THROW, TIMES, WEAPONS, LADDER } from "../sim/data";
import type { BotLevel, GrenadeId, WeaponId } from "../sim/data";
import { Game, emptyInput } from "../sim/game";
import type { Act, BuyItem, Config, Ev, Gun, Player, Seat } from "../sim/game";
import { PARTS } from "../sim/parts";
import type { Piece } from "./tunes";
import { Taper } from "../sim/replay";
import type { Replay } from "../sim/replay";
import { shelve } from "./tapes";
import { NetGuest, NetHost } from "../sim/net";
import type { GuestMsg, HostMsg, NetCfg } from "../sim/net";
import { AoPass } from "./ao";
import { BotDirector } from "../sim/bots";
import { MAPS, World, findPath } from "../sim/map";
import type { MapId } from "../sim/map";
import { picture, skyEnv, weaponReady } from "./assets";
import { goods } from "./infos";
import { LOOKS } from "./looks";
import { MapView } from "./mapview";
import { stormSky } from "./storm";
import { Actors, decoOf, ready } from "./actors";
import { drawCross } from "./xhair";
import { CALLS } from "../sim/chatter";
import { Hearing, bearing } from "./hear";
import { Tilt } from "./tilt";
import { Drill, POSES } from "../sim/drill";
import { Intro } from "../sim/intro";
import { kindName, mapHelps, ON_AIM, ON_SPOT, POWERS, ThrowLog, type Help } from "../sim/helps";
import { addHelp, ownHelps } from "./helpbook";
import { loadBook, run as runLine } from "./console";
import { Fx, SCREEN } from "./fx";
import { ViewModel } from "./viewmodel";
import { Audio } from "./audio";
import { character, figureFile } from "./models";
import { finish } from "./finishes";
import type { Settings } from "./settings";
import { saveSettings } from "./settings";
import { Pad } from "./pad";
import { Track } from "./track";
import { TEAMS, hudSize } from "./settings";
import { Recorder, addYear, loadRec } from "./record";
import { RATED } from "../sim/rules";
import { loadLoadout, tickSkins } from "./skins";
import { lookFor, packDeco, readDeco, readLook } from "../sim/look";
import type { Wear } from "../sim/look";
import { KNIVES, dayOf, loadProfile, musicOf, reward, saveProfile, starsFor, wear as wearOf } from "./workshop";
import type { Profile } from "./workshop";

export type DrillAct = "again" | "back" | "place" | "pose" | "react" | "fly" | "reset";
/** Keys of the training aids; the own key settings go first. */
export const DRILL_KEYS: [DrillAct, string, string, string][] = [["again", "KeyJ", "Letzten Wurf wiederholen", "Repeat last throw"], ["back", "KeyK", "Zurück zum Wurfplatz", "Back to the throwing spot"], ["place", "KeyL", "Ziel hier aufstellen", "Set up a target here"], ["pose", "KeyO", "Art des Ziels", "Kind of target"], ["react", "KeyP", "Reaktionstest", "Reaction test"], ["fly", "KeyM", "Fliegen", "Fly"], ["reset", "KeyU", "Alles zurücksetzen", "Reset everything"]];
export interface KillEntry { t: number; killer: string; kTeam: 0 | 1 | -1; victim: string; vTeam: 0 | 1; w: string; head: boolean; wall: boolean; how: number; help: string; me: boolean }
export interface Banner { t: number; title: string; sub: string; tone: "win" | "loss" | "info" }
const rad = Math.PI / 180, NONE = { x: 0, y: 0, z: 0 };
/** The marked spots show up in this many first matches. */ const FIRST = 10;
const HELP_COL: Record<GrenadeId, string> = { nebel: "#d5dee0", blitz: "#ffe27a", spreng: "#ff8a5c", brand: "#ff6a3a", koeder: "#9ad27a" };
const WNAME = (w: string) => (w in WEAPONS ? WEAPONS[w as WeaponId].name : w in GRENADES ? GRENADES[w as GrenadeId].name : w === "fall" ? "Sturz" : w === "boom" ? "Resonator" : w);

export class Engine {
  canvas: HTMLCanvasElement; overlay: HTMLCanvasElement; octx: CanvasRenderingContext2D;
  renderer: THREE.WebGLRenderer; scene = new THREE.Scene(); camera: THREE.PerspectiveCamera; composer: EffectComposer | null = null; bloom: UnrealBloomPass | null = null;
  world: World; mapView: MapView; actors: Actors; fx: Fx; vm = new ViewModel(); audio: Audio | null = null;
  game: Game | null = null; bots: BotDirector | null = null; me: Player | null = null; settings: Settings; profile: Profile;
  yaw = 0; pitch = 0; keys = new Set<string>(); mouse = [false, false]; mdx = 0; mdy = 0; pendingSlot = 0; nadeIdx = 0; lastSlot = 2;
  touch = { mx: 0, my: 0, fire: false, alt: false, jump: false, crouch: false, use: false, reload: false };
  acc = 0; last = 0; raf = 0; running = false; paused = false; uiOpen = false; menuMode = true; /** a screen with its own 3D view hides the map: one picture per second is enough */ covered = false; timeScale = 1; frameT = 0; fps = 0; fpsAcc = 0; fpsN = 0;
  killfeed: KillEntry[] = []; radio: { t: number; who: string; text: string; team: boolean }[] = []; banner: Banner | null = null;
  hitT = -9; hitHead = false; hitKill = false; hitShow = false; dmgDirs: { a: number; t: number }[] = []; shake = 0; spectate = -1; xpGain = 0; sounds: { at: number; key: string }[] = [];
  autopilot = false; noclip = false; showNav = false; showHits = false; navMesh: THREE.Object3D | null = null; hitMarks: THREE.Mesh[] = [];
  showcase: THREE.Group[] = []; onLockChange: (locked: boolean) => void = () => {}; onAction: (a: "buy" | "score" | "scoreUp" | "pause" | "settings") => void = () => {}; onMatchEnd: () => void = () => {};
  envMap: THREE.Texture | null = null; spotted = new Map<number, number>(); private lastAt = new Map<number, [number, number, number]>(); lastSpot = 0;
  pad = new Pad(this); padT = -99; touchT = -99; pings: { t: number; x: number; y: number; z: number; foe: boolean; name: string }[] = [];
  recorder = new Recorder();
  track = new Track((xp) => { this.xpGain += xp; }, (de, en) => { if (this.game) this.banner = { t: this.game.time, title: this.L(de, en), sub: "", tone: "info" }; });
  /** Online match: this device runs it for everybody … */ host: NetHost | null = null; /** … or follows the one that does. */ guest: NetGuest | null = null;
  mapId: MapId = "siel"; private sky: THREE.Mesh | null = null;
  constructor(canvas: HTMLCanvasElement, overlay: HTMLCanvasElement, settings: Settings, map: MapId = "siel") {
    this.canvas = canvas; this.overlay = overlay; this.octx = overlay.getContext("2d")!; this.settings = settings; this.profile = loadProfile();
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance", stencil: false });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace; this.renderer.toneMapping = THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = settings.quality > 0; this.renderer.shadowMap.type = THREE.PCFShadowMap; this.renderer.shadowMap.autoUpdate = false;
    this.camera = new THREE.PerspectiveCamera(70, 16 / 9, 0.05, 900); this.camera.rotation.order = "YXZ";
    this.world = new World(MAPS[map]()); this.mapId = map;
    this.buildSky();
    this.mapView = new MapView(this.world, this.scene, settings.quality);
    this.actors = new Actors(this.scene); this.fx = new Fx(this.scene, this.world); this.fx.sky(this.mapView.look, this.scene, settings.quality > 0);
    this.fx.noBlood = settings.noBlood; this.fx.onShellBounce = (x, y, z) => this.audio?.play("shell", { x, y, z, vol: 0.5, range: 10, noOcclude: true });
    this.vm.setEnv(this.envMap);
    this.setupPost(); this.applySettings(settings); this.buildShowcase();
    this.bindInput(); this.resize();
  }
  /** Switch the visible map (menu background and matches). */
  setMap(id: MapId) {
    if (id === this.mapId) return; this.mapId = id;
    this.mapView.dispose(); this.world = new World(MAPS[id]()); this.fx.world = this.world; this.buildSky();
    this.mapView = new MapView(this.world, this.scene, this.settings.quality); this.fx.sky(this.mapView.look, this.scene, this.settings.quality > 0); this.mapView.sun.castShadow = this.settings.quality > 0 && this.settings.shadows;
    if (this.navMesh) { this.scene.remove(this.navMesh); this.navMesh = null; this.showNav = false; } for (const m of this.hitMarks.splice(0)) this.scene.remove(m);
    this.vm.setEnv(this.envMap); this.placeShowcase(); POST.value = this.composer ? 1 : 0;
  }
  private envRT: THREE.WebGLRenderTarget | null = null;
  /** Sky picture and matching light for reflections, turned so that the sun in the picture is the sun of the map. */
  private buildSky() {
    const look = LOOKS[this.mapId], dusk = look.sky === "dusk", turn = (dusk ? 0.607 : 0.595) - (Math.atan2(look.sun[2], look.sun[0]) / (Math.PI * 2) + 0.5);
    if (this.sky) { this.scene.remove(this.sky); this.sky.geometry.dispose(); (this.sky.material as THREE.Material).dispose(); this.envRT?.dispose(); }
    if (look.storm) { // own sky and the light that comes from it
      const sky = this.sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), stormSky(look, false)); sky.frustumCulled = false; sky.renderOrder = -1; this.scene.add(sky); this.scene.fog = new THREE.Fog(...look.fog);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), stormSky(look, true)), room = new THREE.Scene(); room.add(dome); const pm = new THREE.PMREMGenerator(this.renderer); this.envRT = pm.fromScene(room, 0.02); this.envMap = this.envRT.texture; this.scene.environment = this.envMap; this.scene.environmentIntensity = look.ambient; pm.dispose(); dome.geometry.dispose(); (dome.material as THREE.Material).dispose(); return;
    }
    const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, uniforms: { uPost: POST, map: { value: picture(look.sky ?? "sky") }, turn: { value: turn }, veil: { value: look.smog ? 0.42 : 0 }, haze: { value: look.smog ? new THREE.Vector4(...look.smog, 0.95) : dusk ? new THREE.Vector4(0.86, 0.66, 0.47, 0.42) : new THREE.Vector4(0.80, 0.87, 0.93, 0.75) } },
      vertexShader: `varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position.z = gl_Position.w; }`,
      fragmentShader: `${DISPLAY} uniform sampler2D map; uniform float turn; uniform vec4 haze; uniform float veil; varying vec3 vD; void main(){ vec3 d = normalize(vD); float u = atan(d.z, d.x) * 0.15915494 + 0.5 + turn, v = acos(clamp(d.y, -1.0, 1.0)) * 0.31830989 / 0.54;
        vec3 c = pow(textureGrad(map, vec2(u, 1.0 - min(v, 0.995)), vec2(0.0002, 0.0), vec2(0.0, 0.0008)).rgb, vec3(1.0 / 2.2)); c = mix(c, haze.rgb, max(smoothstep(mix(0.16, 0.5, step(0.01, veil)), -0.02, d.y) * haze.a, veil)); c = mix(c, c * vec3(0.86, 1.05, 1.08), smoothstep(0.02, 0.25, c.b - c.r)); gl_FragColor = vec4(npDisplay(c, 0.93), 1.0); }`,
    }));
    sky.frustumCulled = false; sky.renderOrder = -1; this.scene.add(sky); this.sky = sky; this.scene.fog = new THREE.Fog(...look.fog);
    const src = skyEnv(look.sky ?? "sky"), W = src.image.width, H = src.image.height, from = src.image.data as unknown as Uint16Array, to = new Uint16Array(from.length), off = Math.round((((turn % 1) + 1) % 1) * W);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, k = (y * W + (x + off) % W) * 4; for (let c = 0; c < 4; c++) to[i + c] = from[k + c]; }
    const t = new THREE.DataTexture(to, W, H, THREE.RGBAFormat, THREE.HalfFloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.flipY = src.flipY; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
    const pm = new THREE.PMREMGenerator(this.renderer); this.envRT = pm.fromEquirectangular(t); this.envMap = this.envRT.texture; this.scene.environment = this.envMap; this.scene.environmentIntensity = look.ambient; pm.dispose(); t.dispose();
  }
  private setupPost() {
    if (this.composer) { for (const p of this.composer.passes) p.dispose(); this.composer.dispose(); this.composer = null; this.bloom = null; this.ao = null; }
    const on = this.settings.quality >= 3 && this.stage < 4; POST.value = on ? 1 : 0; if (!on) return;
    const size = this.renderer.getDrawingBufferSize(new THREE.Vector2());
    const rt = new THREE.WebGLRenderTarget(size.x, size.y, { samples: 4, type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(size.x, size.y) });
    this.composer = new EffectComposer(this.renderer, rt); this.composer.addPass(new RenderPass(this.scene, this.camera)); this.ao = new AoPass(this.camera); this.ao.enabled = this.stage < 1; this.composer.addPass(this.ao);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(size.x, size.y), 0.09, 0.4, 1.0); this.composer.addPass(this.bloom); this.composer.addPass(new OutputPass());
  }
  private buildShowcase() {
    for (const s of this.showcase) this.scene.remove(s); this.showcase = []; const w = this.wear();
    for (const [f, id] of [[0, "lotse"], [1, "brecher"]] as [0 | 1, WeaponId][]) { const r = character(f, Math.max(0, w.figure[f]), w.patch); ready(r, id, lookFor(w.skins, f, id) ?? 0, lookFor(w.deco, f, id) ?? ""); r.root.visible = this.menuMode; this.scene.add(r.root); this.showcase.push(r.root); }
    this.placeShowcase();
  }
  private worn = "";
  /** The two figures in the menu wear what the person has chosen. */
  private showcaseWear() { const w = this.wear(), k = JSON.stringify([w.figure, w.patch, w.skins, w.deco]); for (const f of [0, 1] as const) weaponReady(figureFile(f, Math.max(0, w.figure[f]))); weaponReady("charms"); const have = k + weaponReady("charms") + [0, 1].map((f) => weaponReady(figureFile(f, Math.max(0, w.figure[f])))); if (have === this.worn) return; this.worn = have; this.buildShowcase(); }
  private placeShowcase() { const m = LOOKS[this.mapId].menu; [m.a, m.b].forEach(([x, z, ry], i) => { const o = this.showcase[i]; if (o) { o.position.set(x, m.y ?? 0, z); o.rotation.y = ry; } }); }
  ao: AoPass | null = null;
  /** Automatic adjustment while the frame rate stays low, one step at a time, dearest and least visible first:
   *  1 no corner shadows · 2 sun shadows drawn less often · 3 lower resolution · 4 no post chain (glow, 4× smoothing) · 5–6 still lower resolution.
   *  When two steps in a row change nothing, something else is the brake (e.g. a 30 Hz power-saving mode) and everything goes back. */
  stage = 0; private dynLow = 0; private dynBefore = 0; private dynVain = 0; private dynOff = false;
  private get dyn() { return [1, 1, 1, 0.8, 0.8, 0.64, 0.5][this.stage]; }
  private adapt() {
    if (!this.settings.autoRes || this.dynOff || this.autopilot || !this.game || this.paused || document.hidden) { this.dynLow = 0; return; }
    const want = this.settings.fpsCap > 0 ? Math.min(50, this.settings.fpsCap * 0.8) : 50;
    this.dynLow = this.fps < want ? this.dynLow + 1 : 0; if (this.dynLow < 5) return; this.dynLow = 0;
    this.dynVain = this.dynBefore && this.fps < this.dynBefore * 1.04 ? this.dynVain + 1 : 0; if (this.dynVain >= 3) { this.dynOff = true; this.setStage(0); return; }
    if (this.stage >= 6) return; this.dynBefore = this.fps; const q3 = this.settings.quality >= 3; let n = this.stage + 1; if (!q3 && n === 1) n = 2; if (!q3 && n === 4) n = 5; this.setStage(n);
  }
  setStage(n: number) { const post = (this.stage < 4) !== (n < 4); this.stage = n; if (this.ao) this.ao.enabled = n < 1; if (post) { this.setupPost(); } this.applyRes(); this.resize(); }
  private applyRes() { const s = this.settings; this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, s.quality >= 3 ? 2 : s.quality === 2 ? 1.5 : 1) * s.scale * this.dyn); }
  applySettings(s: Settings) { this.vm.setView(s.view);
    const qChanged = this.settings.quality !== s.quality || this.stage >= 4; this.settings = s;
    this.stage = this.dynLow = this.dynBefore = this.dynVain = 0; this.dynOff = false; if (this.ao) this.ao.enabled = true; this.applyRes(); this.renderer.shadowMap.enabled = s.quality > 0 && s.shadows; this.mapView.sun.castShadow = s.quality > 0 && s.shadows;
    this.audio?.setVolumes(s.vol, s.sound); if (this.game && this.audio && !this.menuMode) this.audio.loadVoices(s.lang, this.mapId); this.fx.noBlood = s.noBlood; this.actors.colorblind = s.colorblind;
    if (qChanged) this.setupPost();
    this.resize();
  }
  resize() {
    const w = this.canvas.clientWidth || window.innerWidth, h = this.canvas.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false); SCREEN.value = h * this.renderer.getPixelRatio() / 2; this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.vm.resize(w / h);
    const dpr = Math.min(window.devicePixelRatio || 1, 2); this.overlay.width = w * dpr; this.overlay.height = h * dpr; this.octx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (this.composer) { const s = this.renderer.getDrawingBufferSize(new THREE.Vector2()); this.composer.setPixelRatio(this.renderer.getPixelRatio()); this.composer.setSize(w, h); this.bloom?.setSize(s.x, s.y); this.ao?.setSize(s.x, s.y); }
  }
  ears = new Hearing();
  tilt = new Tilt((yaw, pitch) => { const s = this.settings, me = this.me; if (!s.tilt || !me?.alive || this.paused || this.uiOpen || this.menuMode || !this.game || (s.tilt === 1 && !this.touch.alt && !this.isScoped())) return; const k = s.tiltSens * 1.4 * this.zoomSens(); this.yaw += yaw * k; this.pitch = Math.max(-1.5, Math.min(1.5, this.pitch + pitch * k)); this.touchT = this.frameT; });
  team2(side: 0 | 1) { return TEAMS[this.settings.teamCol]?.[side] ?? TEAMS[0][side]; }
  /** Marks around the crosshair: where the sounds come from, bigger = louder. */
  private drawHeard(c: CanvasRenderingContext2D, cx: number, cy: number, R: number) {
    const g = this.game!, l = this.camera.position; c.save(); c.lineWidth = 2; c.strokeStyle = "rgba(4,14,17,0.8)";
    for (const h of this.ears.list) { const age = g.time - h.t; if (age > 1 || age < -0.1) continue; const a = bearing(l, h, this.yaw), s = 5 + Math.min(1, h.loud) * 9; c.globalAlpha = Math.min(1, (1 - age) * 1.6); c.fillStyle = h.kind.col; c.save(); c.translate(cx + Math.sin(a) * R, cy - Math.cos(a) * R); c.rotate(a); c.beginPath();
      if (h.kind.shape === "dot") c.arc(0, 0, s * 0.6, 0, Math.PI * 2); else if (h.kind.shape === "tri") { c.moveTo(0, -s); c.lineTo(s * 0.8, s * 0.6); c.lineTo(-s * 0.8, s * 0.6); c.closePath(); } else if (h.kind.shape === "box") c.rect(-s * 0.55, -s * 0.55, s * 1.1, s * 1.1); else c.rect(-s, -s * 0.25, s * 2, s * 0.5);
      c.fill(); c.stroke(); c.restore(); }
    c.restore();
  }
  private togOn: Record<string, boolean> = {}; private togWas: Record<string, boolean> = {}; private useAt = 0;
  /** Setting "press once": every press switches between on and off. */
  private keep(k: "crouch" | "walk" | "alt" | "use", raw: boolean) { if (!this.settings.tog[k]) { this.togOn[k] = false; return raw; } if (raw && !this.togWas[k]) { this.togOn[k] = !this.togOn[k]; if (k === "use") this.useAt = this.frameT; } this.togWas[k] = raw; return !!this.togOn[k]; }
  private tiltAsked = false;
  ensureAudio() { if (this.settings.tilt && !this.tiltAsked) { this.tiltAsked = true; void this.tilt.start(); } if (!this.audio) { this.audio = new Audio(this.settings.vol, this.settings.sound); void this.audio.loadSounds(); this.audio.onHear = (k, x, y, z, vol, walls) => { if ((this.settings.captions || this.settings.soundRing) && this.game) this.ears.add(this.game.time, k, { x, y, z }, this.camera.position, vol, walls); }; this.audio.startAmbience(); this.audio.setPack(musicOf(this.profile)); } this.audio.resume(); this.audio.setWorld(this.world); if (!this.menuMode) this.audio.loadVoices(this.settings.lang, this.mapId); }

  // ---------- lifecycle ----------
  private warmN = 0;
  /** Unpacks early what the own hands will need: first what is carried, then the own selection, one weapon at a time. */
  private unpack(me: Player) {
    for (const g of [me.primary, me.secondary, me.shock]) if (g && !weaponReady(g.id)) return;
    if (this.game && this.game.cfg.mode !== "ladder") { for (const id of me.load[this.game.side(me)].flat()) if (!weaponReady(id)) return; } else for (const id of LADDER) if (!weaponReady(id)) return;
  }
  startLoop() { if (this.running) return; this.running = true; this.last = performance.now(); const loop = (now: number) => { this.raf = requestAnimationFrame(loop); this.frame(now); }; this.raf = requestAnimationFrame(loop); }
  /** Run an online match for everybody in the room. `seat` = own seat. */
  startHost(cfg: NetCfg, roster: Seat[], seat: number, fast: (m: HostMsg) => void, send: (m: HostMsg, to?: number) => void) {
    this.startMatch({ mode: cfg.mode, map: cfg.map, seed: cfg.seed, rules: cfg.rules, warmup: cfg.warmup, rate: cfg.rate, humanSide: 1, roster }, cfg.level); const g = this.game!;
    this.host = new NetHost(g, this.bots!, seat, fast, send); this.film(cfg, g); this.begin(g.players.find((p) => p.seat === seat) ?? null); this.background();
  }
  /** Follow a match that runs on another device. */
  startGuest(cfg: NetCfg, id: number, seat: number, fast: (m: GuestMsg) => void, send: (m: GuestMsg) => void) {
    this.leaveNet(); this.actors.clear(); this.fx.clearSprays(); for (const s of this.showcase) s.visible = false; this.setMap(cfg.map);
    this.tv = id < 0 ? { kind: "live", replay: null, free: false, xray: true, deadT: 0, people: "all" } : null; this.timeScale = 1;
    this.guest = new NetGuest(cfg, id, seat, fast, send); this.tape = this.settings.record ? new Taper(cfg) : null; this.game = this.guest.g; this.bots = null; this.acc = 0; this.begin(null);
  }
  /** The host is gone: the match goes on from here. `here` = seats still in the room. */
  takeOver(seat: number, here: number[], fast: (m: HostMsg) => void, send: (m: HostMsg, to?: number) => void) {
    const n = this.guest; if (!n?.me) return false; const g = n.promote(); this.guest = null; this.game = g; this.me = n.me; this.bots = new BotDirector(g, g.cfg.level);
    this.host = new NetHost(g, this.bots, seat, fast, send, here); this.camera2(g); this.bots.adopt(); this.background(); return true;
  }
  // ---------- recording ----------
  private tape: Taper | null = null; private reel: NetHost | null = null; /** number of the last recording on the shelf */ lastTape: string | null = null; onTape = () => {};
  /** From now on everything that happens is written down. */
  private film(cfg: NetCfg, g: Game) { this.tape = this.reel = null; this.lastTape = null; if (this.tv || !this.settings.record || g.cfg.mode === "train") return; this.tape = new Taper(cfg); this.camera2(g); }
  private camera2(g: Game) { const t = this.tape; if (t) this.reel = new NetHost(g, this.bots!, -1, (m) => t.feed(m), (m) => t.feed(m), undefined, true); }
  /** A guest hears the match from outside: message by message, also for the recording. */
  receive(m: HostMsg) { const n = this.guest; if (!n) return; n.message(m, performance.now() / 1000); this.tape?.feed(m); }
  /** Puts the recording on the shelf; matches that hardly began are not worth it. */
  private wrap() { const t = this.tape, me = this.tv ? -1 : this.me?.id ?? -1; this.tape = this.reel = null; if (!t || t.seconds < 40) return; void t.file(me, Date.now()).then(shelve).then((id) => { this.lastTape = id; this.onTape(); }).catch(() => undefined); }

  // ---------- watching: a recording or a match of bots ----------
  /** the watching screen was open: the career starts with the recordings */ lastTv = false;
  tv: { kind: "replay" | "live"; replay: Replay | null; /** flying camera instead of somebody's eyes */ free: boolean; /** figures shine through walls */ xray: boolean; deadT: number; people: "all" } | null = null;
  startReplay(r: Replay) {
    this.leaveNet(); this.tape = this.reel = null; this.tv = { kind: "replay", replay: r, free: false, xray: true, deadT: 0, people: "all" }; this.timeScale = 1; this.setMap(r.head.cfg.map); this.reseat(r.head.me);
  }
  /** Ten bots play, one watches. */
  startWatch(cfg: Partial<Config>, level: BotLevel) { this.tv = { kind: "live", replay: null, free: false, xray: true, deadT: 0, people: "all" }; this.timeScale = 1; this.startMatch({ ...cfg, humans: 0 }, level); this.begin(this.game!.players[0]); }
  /** A recording builds its match anew at every jump. */
  private reseat(id: number) { const g = this.tv!.replay!.game; this.actors.clear(); this.fx.clearSprays(); for (const s of this.showcase) s.visible = false; this.game = g; this.bots = null; this.acc = 0; this.drill = null; this.begin(g.byId(id) ?? g.players[0] ?? null); this.follow2(); }
  seek(t: number) { const r = this.tv?.replay; if (!r) return; const id = this.me?.id ?? r.head.me; r.seek(r.head.t0 + t); this.reseat(id); }
  /** Look through the eyes of somebody. */
  pov(id: number) { const p = this.game?.byId(id); if (!this.tv || !p) return; this.tv.free = false; this.tv.deadT = 0; if (this.me !== p) { this.me = p; this.dmgDirs = []; this.hitT = -9; this.dress(); } this.follow2(); }
  nextPov(d: number) { const g = this.game, me = this.me; if (!g) return; const l = [...g.players].sort((a, b) => a.squad - b.squad || a.id - b.id), i = l.findIndex((p) => p === me); for (let k = 1; k <= l.length; k++) { const p = l[(i + d * k + l.length * 2) % l.length]; if (p.alive) { this.pov(p.id); return; } } }
  setFree(on: boolean) { const t = this.tv; if (!t || t.free === on) return; t.free = on; if (on) { const c = this.camera; this.eyeAt.copy(c.position); this.yaw = c.rotation.y; this.pitch = c.rotation.x; } else this.follow2(); }
  private eyeAt = new THREE.Vector3();
  private follow2() { if (this.tv && !this.tv.free && this.me) { this.yaw = this.me.yaw; this.pitch = this.me.pitch; } }
  /** Places the flying camera above a point of the map. */
  flyTo(x: number, z: number) { this.setFree(true); this.eyeAt.set(x, this.world.ground(x, z) + 9, z + 6); this.pitch = -0.9; this.yaw = 0; }
  private fly(dt: number) {
    const t = this.tv; if (!t?.free) return; const k = (a: keyof Settings["keys"]) => (this.keys.has(this.settings.keys[a]) ? 1 : 0), q = this.pad.state, f = Math.max(-1, Math.min(1, k("fwd") - k("back") - this.touch.my - q.my)), r = Math.max(-1, Math.min(1, k("right") - k("left") + this.touch.mx + q.mx)), up = Math.max(k("jump"), Number(this.touch.jump || q.jump)) - Math.max(k("crouch"), Number(this.touch.crouch || q.crouch)), v = (k("walk") ? 4 : 11) * dt, cp = Math.cos(this.pitch), e = this.eyeAt, m = this.world;
    e.x = Math.max(-20, Math.min(m.w + 20, e.x + (-Math.sin(this.yaw) * cp * f + Math.cos(this.yaw) * r) * v)); e.z = Math.max(-20, Math.min(m.d + 20, e.z + (-Math.cos(this.yaw) * cp * f - Math.sin(this.yaw) * r) * v)); e.y = Math.max(-3, Math.min(60, e.y + (Math.sin(this.pitch) * f + up) * v));
  }
  /** Everything the panels for people who watch need. */
  tvHud() {
    const t = this.tv, g = this.game; if (!t || !g) return null; const r = t.replay;
    return { kind: t.kind, /** friends play on other devices: no pause, no speed */ net: !!this.guest, free: t.free, xray: t.xray, paused: this.paused, speed: this.timeScale, pos: r?.pos ?? g.time, length: r?.length ?? 0, done: r?.done ?? g.phase === "over", on: this.me?.id ?? -1, phase: g.phase, round: g.round, score: [g.score[0], g.score[1]] as [number, number], side: [g.swapped ? 1 : 0, g.swapped ? 0 : 1] as [0 | 1, 0 | 1],
      people: g.players.filter((p) => !p.dummy).map((p) => ({ id: p.id, name: p.name, squad: p.squad, side: g.side(p), alive: p.alive, hp: Math.max(0, Math.round(p.hp)), armor: Math.round(p.armor), helmet: p.helmet, kit: p.kit, res: p.resonator, money: p.money, w: p.primary?.id ?? "", w2: p.secondary?.id ?? "", nades: [...p.nades], k: p.stats.kills, a: p.stats.assists, d: p.stats.deaths, x: p.x, y: p.y, z: p.z, yaw: p.yaw })),
      eye: t.free ? { x: this.eyeAt.x, z: this.eyeAt.z, yaw: this.yaw } : null, res: { state: g.res.state, x: g.res.x, z: g.res.z }, clouds: g.clouds.filter((c) => c.end > g.time).map((c) => ({ x: c.x, z: c.z, fire: c.kind !== "nebel" })) };
  }
  get mapPicture() { return { img: this.mapView.minimap, w: this.world.w, d: this.world.d }; }

  leaveNet() { this.host = null; this.guest = null; this.timer?.terminate(); this.timer = null; }
  get online() { return !!(this.host || this.guest); }
  /** Browsers stop drawing in a hidden tab. The others are still playing, so a small timer keeps the host's match going. */
  private timer: Worker | null = null;
  private background() {
    if (this.timer) return; const url = URL.createObjectURL(new Blob(["setInterval(()=>postMessage(0),40)"], { type: "text/javascript" })); try { this.timer = new Worker(url); } catch { return; } finally { URL.revokeObjectURL(url); }
    this.timer.onmessage = () => { const now = performance.now(); if (!document.hidden || !this.host || !this.game) return; const dt = Math.min(0.25, (now - this.last) / 1000); this.last = now; this.acc += dt; let n = 0; while (this.acc >= TIMES.tick && n++ < 20) { this.acc -= TIMES.tick; this.tick(this.game); } };
  }
  /** One step of the match. */
  private tick(g: Game) {
    if (this.tv) {
      const t = this.tv, r = t.replay; if (r) { r.tick(); if (r.done) this.paused = true; } else if (this.guest) this.guest.tick(emptyInput(), performance.now() / 1000); else { this.bots?.update(); g.step(); }
      this.handleEvents(g); if (!this.me) { this.me = g.players[0] ?? null; if (this.me) this.dress(); } else if (!this.me.alive && !t.free && g.phase !== "over") { t.deadT += TIMES.tick; if (t.deadT > 1.6 && g.phase !== "end") { const m = g.players.filter((p) => p.alive && p.squad === this.me!.squad); if (m.length) this.pov(m[0].id); else this.nextPov(1); } } else t.deadT = 0; this.follow2(); return;
    }
    if (this.guest) {
      const n = this.guest; this.me = n.me; if (!n.me) { n.tick(emptyInput(), performance.now() / 1000); this.me = n.me; if (n.me) this.dress(); }
      else { if (n.turn !== null) { this.yaw = n.turn; this.pitch = 0; n.turn = null; } const side = g.side(n.me); n.tick(this.buildInput(), performance.now() / 1000); if (g.side(n.me) !== side) this.suit(); }
      this.handleEvents(g); return;
    }
    if (this.me && !this.autopilot) { this.me.input = this.buildInput(); if (this.noclip) this.noclipMove(this.me); }
    const wasAlive = this.me?.alive; this.host?.before(); this.bots?.update(); g.step(); this.host?.after(); this.reel?.after(); this.drill?.step(); this.throws?.step(); if (this.intro) { this.intro.step(); const f = this.intro.face; if (f) { this.yaw = f.yaw; this.pitch = f.pitch; this.intro.face = null; } }
    if (this.me?.alive && !wasAlive) { this.yaw = this.me.yaw; this.pitch = 0; }
    if (this.autopilot && this.me) { this.yaw = this.me.yaw; this.pitch = this.me.pitch; } this.handleEvents(g);
  }
  private dress() { const me = this.me; if (!me || !this.game) return; this.yaw = me.yaw; this.pitch = 0; this.vm.decoOf = (w, by) => (this.game ? decoOf(this.game, w, by) : ""); this.suit(); }
  /** Gloves, patch and knife of the side one plays on. */
  private suit() { const me = this.me, g = this.game; if (!me || !g) return; const s = g.side(me); this.vm.setLook(s, me.wear.glove, lookFor(me.wear.skins, s, "messer") ?? 0, me.wear.patch); }
  private begin(me: Player | null) {
    this.me = me; this.world = this.game!.world; this.fx.world = this.world; this.menuMode = false; this.killfeed = []; this.radio = []; this.banner = null; this.xpGain = 0; this.stars = 0; this.pings = []; this.ordersUntil = -1; this.sayPage = false; this.recorder = new Recorder(); this.played = loadRec().sum.n; this.track = new Track((xp) => { this.xpGain += xp; }, (de, en) => { if (this.game) this.banner = { t: this.game.time, title: this.L(de, en), sub: "", tone: "info" }; }); this.spectate = -1; this.noclip = false; this.dress();
    this.ensureAudio(); this.audio?.playMusic(""); this.paused = false;
  }
  /** Buying goes through here: online the host decides. */
  buy(it: BuyItem, forId = -1) { if (this.game && this.me) this.game.buy(this.me, it, forId); }
  /** What was bought for oneself in the round before; „again" buys the same. */
  lastBuy: BuyItem[] = [];
  private noteBuy() { const me = this.me; if (me?.bought.length) { const l = me.bought.filter((b) => b.forId === me.id).map((b) => b.item); if (l.length) this.lastBuy = l; } }
  again() { const g = this.game, me = this.me; if (g && me) for (const it of this.lastBuy) g.buy(me, it); }
  auto() { const g = this.game, me = this.me; if (g && me) g.autoBuy(me); }
  /** Which page of the radio list is open: orders or short calls. */ sayPage = false;
  /** Orders for the bots of the team: the list is open until then (time of the match). */ ordersUntil = -1; orderOn = 0;
  get canOrder() { const g = this.game, me = this.me; return !!g && !!me && !g.arena && !g.storm && g.cfg.mode !== "train" && g.phase !== "over" && g.players.some((p) => p.bot && p.squad === me.squad); }
  /** What can be said here: a map with one station needs no choice. */
  orderList() { return this.sayPage ? CALLS.map((_, i) => i) : this.world.m.sites.length < 2 ? [0, 1, 3, 4] : [0, 1, 2, 3, 4]; }
  toggleOrders() {
    const g = this.game; if (!g || !this.canSay) return; this.orderOn = 0;
    if (this.ordersUntil <= g.time) { this.sayPage = !this.canOrder; this.ordersUntil = g.time + 6; } else if (!this.sayPage) { this.sayPage = true; this.ordersUntil = g.time + 6; } else this.ordersUntil = -1;
  }
  /** Something to say needs a team; orders need bots in it. */
  get canSay() { const g = this.game, me = this.me; return !!g && !!me && !g.ffa && g.cfg.mode !== "train" && g.phase !== "over"; }
  giveOrder(i: number) { const n = this.sayPage ? CALLS[i] && i : this.orderList()[i]; if (n === undefined) return; this.team(this.sayPage ? "say" : "order", n); this.ordersUntil = -1; }
  /** Ready, time-out, votes, sets. */
  team(a: Act, n = 0) { if (this.game && this.me && this.game.act(this.me, a, n)) this.audio?.play("ui", { vol: 0.5 }); }
  onKick: (seat: number) => void = () => {};
  wish(it: BuyItem | null) { if (this.game && this.me) this.game.wish(this.me, it); }
  private say(who: string, text: string) { this.ears.say(this.game!.time, who, text); this.radio.unshift({ t: this.game!.time, who, text, team: true }); this.radio = this.radio.slice(0, 5); }
  sell(it: BuyItem, forId = -1) { if (this.game && this.me) this.game.sell(this.me, it, forId); }
  startMatch(cfg: Partial<Config>, level: BotLevel) {
    this.leaveNet(); this.acc = 0;
    this.actors.clear(); this.fx.clearSprays(); for (const s of this.showcase) s.visible = false; this.setMap(cfg.map ?? "siel");
    this.game = new Game({ ...cfg, level }); this.bots = cfg.mode === "train" ? null : new BotDirector(this.game, level);
    this.me = this.game.human(); if (this.me) { this.me.wear = this.wear(); this.me.load = loadLoadout(); if (cfg.mode !== "train" && cfg.mode !== "ladder") this.me.secondary = this.game.newGun(this.me.load[this.game.side(this.me)][0][0], this.me); for (const g of [this.me.primary, this.me.secondary]) if (g) { g.skin = lookFor(this.me.wear.skins, this.game.side(this.me), g.id) ?? 0; g.by = this.me.id; } }
    this.noclip = false; this.drill = cfg.mode === "train" && !cfg.school && this.me ? new Drill(this.game, this.me) : null; this.throws = this.drill && this.me ? new ThrowLog(this.game, this.me) : null; if (!this.tv) this.film({ mode: this.game.cfg.mode, map: this.game.cfg.map, level, seed: this.game.cfg.seed, rules: this.game.cfg.rules }, this.game); this.begin(this.me); this.intro = cfg.school && this.me ? new Intro(this.game, this.me) : null;
  }
  /** Training aids; only there in the training yard. */
  drill: Drill | null = null; /** the lesson */ intro: Intro | null = null;
  /** Throwing spots: those of the map (worked out once), the own ones, whether they are shown right now. */
  private throws: ThrowLog | null = null; private known: { map: string; list: Help[] } | null = null; hideHelps = false; private played = 0; private touchy = matchMedia("(pointer: coarse)").matches;
  helps(): Help[] { const g = this.game; if (!g) return []; if (this.known?.map !== g.cfg.map) this.known = { map: g.cfg.map, list: mapHelps(g) }; return [...this.known.list, ...ownHelps(g.cfg.map)]; }
  private helpsNow(): Help[] {
    const g = this.game, me = this.me; if (!g || !me?.alive || this.tv || this.spectating()) return []; if (this.intro) return this.intro.help ? [this.intro.help] : [];
    if (this.drill) return this.hideHelps ? [] : this.helps(); const s = this.settings.helps; if (!s || g.phase !== "buy" || g.arena || g.rescue || g.storm || s === 1 && this.played >= FIRST) return [];
    return this.helps().filter((h) => h.own || g.side(me) === 1);
  }
  /** Go to a spot and look the right way (training only), with the grenade in hand. */
  toHelp(h: Help) { const g = this.game, me = this.me; if (!this.drill || !g || !me) return; me.x = me.px = h.x; me.y = me.py = h.y; me.z = me.pz = h.z; me.vx = me.vy = me.vz = 0; this.yaw = h.yaw; this.pitch = h.pitch; if (!me.nades.includes(h.kind)) me.nades = [...me.nades.slice(0, 3), h.kind]; me.nade = h.kind; me.input.nade = h.kind; this.pendingSlot = 4; this.hideHelps = false; }
  /** Keeps the last own throw as a spot. */
  keepThrow(name: string): "ok" | "none" | "ran" { const t = this.throws?.last; if (!t) return "none"; if (this.throws!.ran) return "ran"; const z = this.world.zoneName(t.to.x, t.to.z, this.settings.lang === "en", t.to.y), n = name || `${kindName(t.kind, this.settings.lang === "en")}${z ? ` · ${z}` : ""}`; addHelp({ ...t, id: "", name: n, en: n, own: true }); this.hideHelps = false; return "ok"; }
  train(what: DrillAct) {
    const d = this.drill, g = this.game, me = this.me; if (!d || !g || !me) return; const say = (de: string, en: string) => { this.banner = { t: g.time, title: this.L(de, en), sub: "", tone: "info" }; }; this.audio?.play("ui", { vol: 0.4 });
    if (what === "again") { if (d.again()) this.audio?.play("throw", { vol: 0.6 }); else say("Erst eine Boje werfen", "Throw a grenade first"); }
    else if (what === "back") { const s = d.back(); if (s) { this.yaw = s.yaw; this.pitch = s.pitch; } else say("Erst eine Boje werfen", "Throw a grenade first"); }
    else if (what === "place") { if (!d.place()) say("Hier ist kein Platz", "No room here"); } else if (what === "pose") d.pose = POSES[(POSES.indexOf(d.pose) + 1) % POSES.length];
    else if (what === "react") { if (d.react && d.react.state !== "done") { d.clear(); } else d.startReact(); } else if (what === "fly") this.noclip = !this.noclip; else { d.reset(); say("Alles zurückgesetzt", "Everything reset"); }
  }
  /** Let a bot brain drive the local player (browser autotest and attract mode). */
  enableAutopilot() { if (!this.me || !this.bots) return; this.autopilot = true; this.me.bot = true; this.bots.addBrain(this.me); }
  toMenu() { this.wrap(); this.intro = null; this.throws = null; if (this.tv) { this.tv = null; this.timeScale = 1; } this.drill = null; this.noclip = false; this.leaveNet(); this.audio?.hush(); this.game = null; this.bots = null; this.me = null; this.menuMode = true; this.actors.clear(); this.fx.clearSprays(); this.showcaseWear(); for (const s of this.showcase) s.visible = true; this.audio?.playMusic("menu"); if (document.pointerLockElement) document.exitPointerLock(); }
  destroy() { cancelAnimationFrame(this.raf); this.running = false; this.leaveNet(); this.unbind(); this.audio?.close(); this.renderer.dispose(); this.composer?.dispose(); }
  /** Name of the finish, and whose weapon it is if it belonged to somebody else first. */
  private lookName(gun: Gun | null | undefined) { if (!gun) return ""; const g = this.game, v = this.viewer(), f = finish(readLook(gun.skin).id), o = gun.by !== undefined && gun.by >= 0 && v && gun.by !== v.id ? g?.byId(gun.by) : null; return (f ? ` | ${this.L(f.name, f.en)}` : "") + (o && (f || o.wear.deco[gun.id]) ? this.L(` (von ${o.name})`, ` (${o.name}'s)`) : ""); }
  /** What goes into the match: drawn anew every time when favourites are shuffled. */
  wear(): Wear { const r = loadRec().guns; return wearOf(loadProfile(), (w) => r[w]?.kills ?? 0); }
  refreshProfile() { this.profile = loadProfile(); this.audio?.setPack(musicOf(this.profile)); if (this.me && !this.guest) { this.me.wear = this.wear(); this.suit(); } this.showcaseWear(); }
  /** Plays a music pack without taking it: its menu music or one of the short pieces. */
  audition(n: number, k: Piece = "menu") { this.ensureAudio(); const a = this.audio; if (!a) return; a.setPack(n); if (k === "menu" || k === "buy" || k === "tense" || k === "fuse") a.playMusic(k); else a.sting(k); }
  /** The counter on the weapon goes up with every kill of its first owner. */
  private countUp(id: number, w: string) { const g = this.game, p = g?.byId(id), gun = p?.gun(); if (!g || !p || !gun || gun.id !== w || gun.by !== p.id) return; for (const k of [`${g.side(p)}:${w}`, w]) { const t = p.wear.deco[k]; if (t === undefined) continue; const d = readDeco(t); if (d.count >= 0) { d.count++; p.wear.deco[k] = packDeco(d); } return; } }

  // ---------- input ----------
  private handlers: [EventTarget, string, EventListener][] = [];
  private on(t: EventTarget, ev: string, f: EventListener, o?: AddEventListenerOptions) { t.addEventListener(ev, f, o); this.handlers.push([t, ev, f]); }
  private unbind() { for (const [t, e, f] of this.handlers) t.removeEventListener(e, f); this.handlers = []; }
  locked() { return document.pointerLockElement === this.canvas; }
  lock() { if (this.menuMode || this.tv || this.uiOpen || this.frameT - this.padT < 1.5) return; const c = this.canvas as HTMLCanvasElement & { requestPointerLock(o?: { unadjustedMovement?: boolean }): Promise<void> | void }; try { const r = c.requestPointerLock({ unadjustedMovement: true }); if (r && "catch" in r) (r as Promise<void>).catch(() => { try { this.canvas.requestPointerLock(); } catch { /* not allowed */ } }); } catch { try { this.canvas.requestPointerLock(); } catch { /* not allowed */ } } }
  private act(code: string) { const k = this.settings.keys; return (Object.keys(k) as (keyof typeof k)[]).find((a) => k[a] === code); }
  private bindInput() {
    this.on(window, "resize", () => this.resize());
    this.on(document, "pointerlockchange", () => this.onLockChange(this.locked()));
    this.on(document, "mousemove", ((e: MouseEvent) => {
      if (!this.locked() || this.paused) return;
      const zoom = this.zoomSens();
      const s = this.settings.sens * 0.0011 * zoom; this.yaw -= e.movementX * s; this.pitch -= e.movementY * s * (this.settings.invertY ? -1 : 1);
      this.pitch = Math.max(-1.5, Math.min(1.5, this.pitch)); this.mdx += e.movementX; this.mdy += e.movementY;
    }) as EventListener);
    this.on(this.canvas, "mousedown", ((e: MouseEvent) => { this.ensureAudio(); if (this.tv) return; if (!this.locked()) { this.lock(); return; } if (e.button === 0) { this.mouse[0] = true; this.click = { yaw: this.yaw, pitch: this.pitch, at: this.when(e) }; } if (e.button === 2) { this.mouse[1] = true; this.altClick = this.when(e); } if (e.button === 1) { e.preventDefault(); this.point(); } if (this.me && !this.me.alive && e.button === 0) this.nextSpectate(); }) as EventListener);
    this.on(window, "mouseup", ((e: MouseEvent) => { if (e.button === 0) this.mouse[0] = false; if (e.button === 2) this.mouse[1] = false; }) as EventListener);
    this.on(this.canvas, "contextmenu", (e) => e.preventDefault());
    this.on(this.canvas, "wheel", ((e: WheelEvent) => { if (!this.locked() || !this.me) return; const order = [1, 2, 3, 6, 4].filter((s) => (s === 6 ? !!this.me!.shock : s === 1 ? !!this.me!.primary : s === 2 ? !!this.me!.secondary : s === 4 ? this.me!.nades.length > 0 : true)); const i = order.indexOf(this.me.slot); this.pendingSlot = order[(i + (e.deltaY > 0 ? 1 : order.length - 1)) % order.length] ?? 2; }) as EventListener, { passive: true });
    this.on(window, "keydown", ((e: KeyboardEvent) => {
      if (this.menuMode) return; if (this.tv) { this.keys.add(e.code); return; } const a = this.act(e.code);
      if (e.code === "Tab" || e.code === "Space" || (this.locked() && a)) e.preventDefault();
      if (e.repeat) return;
      if (a === "buy") { this.onAction("buy"); return; } if (a === "score") { this.onAction("score"); return; }
      const quick = Object.keys(this.settings.buyKeys).find((k) => this.settings.buyKeys[k] === e.code); if (quick && this.game && this.me && this.game.canBuy(this.me)) { this.buy(quick as BuyItem); return; }
      if (this.uiOpen) return;
      this.keys.add(e.code); this.keyLog.push({ code: e.code, at: this.when(e), down: true });
      if (!this.me) return; const g = this.game; const own = this.book.binds[e.code]; if (own) { const said = runLine(this, own, (de, en) => this.L(de, en)); if (said && g) this.banner = { t: g.time, title: said.split("\n")[0].slice(0, 60), sub: "", tone: "info" }; this.keys.delete(e.code); return; }
      if (a === "ready") this.team(g?.warm ? "ready" : "bonus"); if (a === "yes" || a === "no") this.team(a);
      if (a === "orders") { this.toggleOrders(); return; } if (a === "spray") { this.team("spray"); return; }
      if (g && this.ordersUntil > g.time) { const n = /^(?:Digit|Numpad)([1-8])$/.exec(e.code); if (n) { this.giveOrder(Number(n[1]) - 1); return; } }
      if (g?.sets && g.phase === "buy") { const n = a === "s1" ? 0 : a === "s2" ? 1 : a === "s3" ? 2 : -1; if (n >= 0) { this.team("card", n); return; } }
      if (a === "s1") this.pendingSlot = 1; if (a === "s2") this.pendingSlot = 2; if (a === "s3") this.pendingSlot = 3; if (a === "s5") this.pendingSlot = 5;
      if (a === "s4") this.nextNade(); if (a === "ping") this.point();
      if (this.drill && !a) { const t = DRILL_KEYS.find(([, code]) => code === e.code); if (t) this.train(t[0]); }
      if (a === "last") this.pendingSlot = this.lastSlot;
      if (a === "jump" && !this.me.alive) this.nextSpectate(); if (a === "use" && !this.me.alive) this.team("takeover", this.spectate);
      if (a === "hand") { this.settings = { ...this.settings, view: { ...this.settings.view, left: !this.settings.view.left } }; saveSettings(this.settings); this.vm.setView(this.settings.view); this.onAction("settings"); }
    }) as EventListener);
    this.on(window, "keyup", ((e: KeyboardEvent) => { if (this.keys.delete(e.code)) this.keyLog.push({ code: e.code, at: this.when(e), down: false }); if (this.act(e.code) === "score") this.onAction("scoreUp"); }) as EventListener);
    this.on(window, "blur", () => { this.keys.clear(); this.mouse = [false, false]; this.forget(); });
  }
  // What happens between two ticks keeps its exact moment: `at` = seconds after the last tick that was calculated.
  private click: { yaw: number; pitch: number; at: number } | null = null; private altClick = -1; private keyLog: { code: string; at: number; down: boolean }[] = []; private tickKeys = new Set<string>(); private quietOn = false; private wasReload = false;
  private when(e: Event) { return this.acc + Math.max(0, ((e.timeStamp || performance.now()) - this.last) / 1000); }
  /** Everything pressed so far lies before this picture, also when a slow device leaves time out. */
  private caught() { const m = this.acc; for (const k of this.keyLog) if (k.at > m) k.at = m; if (this.click && this.click.at > m) this.click.at = m; if (this.altClick > m) this.altClick = m; }
  private forget() { this.click = null; this.altClick = -1; this.keyLog = []; this.tickKeys.clear(); }
  /** Pressed at any moment of this tick – a short tap between two ticks is not lost. */
  private held(a: keyof Settings["keys"]) { const c = this.settings.keys[a]; return this.tickKeys.has(c) || this.keyLog.some((k) => k.code === c && k.down && k.at < TIMES.tick); }
  /** Share of this tick for which the key was down. */
  private share(a: keyof Settings["keys"]) { const c = this.settings.keys[a]; let on = this.tickKeys.has(c), from = 0, sum = 0; for (const k of this.keyLog) if (k.code === c && k.at < TIMES.tick) { if (on) sum += k.at - from; on = k.down; from = k.at; } if (on) sum += TIMES.tick - from; return Math.min(1, sum / TIMES.tick); }
  /** The tick is over: what lay in it counts from now on, the rest moves closer. */
  private tickDone() { const T = TIMES.tick; this.keyLog = this.keyLog.filter((k) => { if (k.at >= T) { k.at -= T; return true; } if (k.down) this.tickKeys.add(k.code); else this.tickKeys.delete(k.code); return false; }); if (this.click) { if (this.click.at < T) this.click = null; else this.click.at -= T; } if (this.altClick >= 0) this.altClick = this.altClick < T ? -1 : this.altClick - T; }
  /** Turning is slower while looking through the telescope. */
  zoomSens() { const z = this.zoomFov(); return z ? Math.tan(z * rad / 2) / Math.tan(this.settings.fov * rad / 2) * this.settings.scopeSens : 1; }
  zoomFov() { const g = this.me?.gun(), s = g && WEAPONS[g.id].scope; return this.me?.alive && s && this.me.zoom ? s[this.me.zoom - 1] : 0; }
  nextNade() { const me = this.me; if (!me?.nades.length) return; const uniq = [...new Set(me.nades)]; this.nadeIdx = me.slot === 4 ? (uniq.indexOf(me.nade ?? uniq[0]) + 1) % uniq.length : 0; this.pendingSlot = 4; me.input.nade = uniq[this.nadeIdx]; }
  padUsed() { this.padT = this.frameT; this.ensureAudio(); }
  turn(dy: number, dp: number) { this.yaw += dy; this.pitch = Math.max(-1.5, Math.min(1.5, this.pitch + dp)); this.mdx -= dy * 260; this.mdy -= dp * 260; }
  /** Mark what the crosshair is on: an enemy in sight, otherwise the place. */
  point() {
    const g = this.game, me = this.me; if (!g || !me?.alive || this.paused || this.uiOpen) return; const c = this.camera, d = new THREE.Vector3(); c.getWorldDirection(d); let foe = -1, best = 0.07;
    for (const o of g.players) { if (!o.alive || !g.enemies(me, o)) continue; const x = o.x - c.position.x, y = o.y + o.height * 0.6 - c.position.y, z = o.z - c.position.z, l = Math.hypot(x, y, z), a = Math.acos(Math.max(-1, Math.min(1, (x * d.x + y * d.y + z * d.z) / l))); if (a < best && g.canSee(me, o, 0.3)) { best = a; foe = o.id; } }
    const h = this.world.trace(c.position.x, c.position.y, c.position.z, d.x, d.y, d.z, 90), k = Math.max(0, h.dist - 0.15); if (g.ping(me, c.position.x + d.x * k, c.position.y + d.y * k, c.position.z + d.z * k, foe)) this.buzz(12, 0, 0.3);
  }
  buzz(ms: number, strong: number, weak: number) { const q = this.settings.rumble; if (!q) return; if (this.frameT - this.padT < 4) this.pad.rumble(strong * q, weak * q, ms * 2); else if (this.frameT - this.touchT < 4) try { navigator.vibrate?.(Math.round(ms * q)); } catch { /* not allowed */ } }
  // thumbs are less exact than a mouse: the view slows down on an enemy in sight and follows a little
  private aim: { id: number; at: number } = { id: -1, at: 0 };
  /** Only where thumbs or bots play along: with a controller against nothing but people at a mouse there is no help. */
  private mayHelp(g: Game) { return this.touchy || g.players.some((p) => p.bot && !p.dummy) || g.cfg.mode === "train"; }
  private aimOff() {
    const g = this.game, me = this.me; if (!this.settings.aimHelp || !g || !me?.alive || !this.mayHelp(g) || g.time < me.flashEnd) return null; const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
    const off = (o: Player) => { const dx = o.x - me.x, dz = o.z - me.z, dist = Math.hypot(dx, dz), y = o.y + o.height * 0.68 - me.eye; return { dy: wrap(Math.atan2(-dx, -dz) - this.yaw), dp: Math.atan2(y, dist) - this.pitch, r: Math.atan2(0.5, dist) + 0.012, dist }; };
    if (this.frameT > this.aim.at) { this.aim = { id: -1, at: this.frameT + 0.06 }; let b = 0.3; for (const o of g.players) { if (!o.alive || !g.enemies(me, o)) continue; const f = off(o), a = Math.hypot(f.dy, f.dp); if (a < b && f.dist < 60 && g.canSee(me, o, 0.3)) { b = a; this.aim.id = o.id; } } }
    const o = this.aim.id >= 0 ? g.byId(this.aim.id) : null; return o?.alive ? off(o) : null;
  }
  slow() { const f = this.aimOff(); return f && Math.hypot(f.dy, f.dp) < f.r * 1.3 ? 1 - 0.45 * this.settings.aimHelp : 1; }
  private follow(dt: number) {
    const pad = this.frameT - this.padT < 0.3, s = this.pad.state, busy = pad ? s.fire || s.mx || s.my : this.frameT - this.touchT < 0.3 && (this.touch.fire || this.touch.mx || this.touch.my); if (!busy || this.paused || this.uiOpen) return;
    const f = this.aimOff(); if (!f) return; const a = Math.hypot(f.dy, f.dp), R = f.r * 2.2; if (a > R || a < f.r * 0.25) return; const w = this.settings.aimHelp, k = Math.min(1, dt * 3) * w, cap = 0.55 * dt * w; this.yaw += Math.max(-cap, Math.min(cap, f.dy * k)); this.pitch += Math.max(-cap * 0.5, Math.min(cap * 0.5, f.dp * k * 0.6));
  }
  private buildInput() {
    const me = this.me!, inp = emptyInput(), block = this.uiOpen || this.paused, q = this.pad.state;
    inp.yaw = this.yaw; inp.pitch = this.pitch; inp.nade = me.input.nade;
    if (!block) {
      inp.fwd = this.share("fwd") - this.share("back") - this.touch.my - this.pad.state.my; inp.right = this.share("right") - this.share("left") + this.touch.mx + this.pad.state.mx;
      inp.fwd = Math.max(-1, Math.min(1, inp.fwd)); inp.right = Math.max(-1, Math.min(1, inp.right));
      inp.jump = this.held("jump") || this.touch.jump || q.jump; if (!me.alive || inp.jump) this.togOn.crouch = false; inp.crouch = this.keep("crouch", this.held("crouch") || this.touch.crouch || q.crouch); inp.walk = this.keep("walk", this.held("walk") || q.walk);
      const c = this.click, now = c && c.at < TIMES.tick; inp.fire = now || (this.mouse[0] && !c) || this.touch.fire || q.fire; if (c && now) { inp.shotYaw = c.yaw; inp.shotPitch = c.pitch; inp.shotAt = c.at / TIMES.tick; }
      inp.alt = this.keep("alt", (this.altClick >= 0 && this.altClick < TIMES.tick) || (this.mouse[1] && this.altClick < 0) || this.touch.alt || q.alt);
      const r = this.held("reload") || this.touch.reload || q.reload; // a setting turns "hold for quiet" into "tap again for quiet"
      if (!me.reloading) this.quietOn = false; else if (this.settings.quietToggle && r && !this.wasReload) this.quietOn = !this.quietOn; inp.reload = this.settings.quietToggle && me.reloading ? this.quietOn : r; this.wasReload = r; if (inp.fwd || inp.right || inp.fire || (this.frameT - this.useAt > 0.4 && !(me.planting > 0) && !(me.defusing > 0))) this.togOn.use = false; inp.use = this.keep("use", this.held("use") || this.touch.use || q.use); inp.drop = this.held("drop"); inp.inspect = this.held("inspect");
    }
    if (this.pendingSlot) { if (this.pendingSlot !== me.slot) this.lastSlot = me.slot; inp.slot = this.pendingSlot; this.pendingSlot = 0; }
    if (block) this.forget(); else this.tickDone();
    return inp;
  }
  nextSpectate() { const g = this.game; if (!g || !this.me) return; const mates = g.players.filter((p) => p.alive && !p.dummy && (g.ffa ? p !== this.me : p.squad === this.me!.squad)); if (!mates.length) { this.spectate = -1; return; } const i = mates.findIndex((p) => p.id === this.spectate); this.spectate = mates[(i + 1) % mates.length].id; }

  // ---------- frame ----------
  private padClock = 0;
  private frame(now: number) {
    if (++this.warmN % 24 === 0) this.audio?.warm(); // missing gunshots, one at a time
    if (this.me && this.warmN % 12 === 5) this.unpack(this.me);
    { const t = Math.min(0.1, Math.max(0, now - this.padClock) / 1000); this.padClock = now; this.pad.update(t); if (Object.values(this.touch).some(Boolean)) this.touchT = this.frameT; this.follow(t); }
    if (this.covered && this.menuMode && now - this.last < 1000) return;
    let dt = Math.min(0.1, (now - this.last) / 1000);
    if (this.settings.fpsCap > 0 && dt < 1 / this.settings.fpsCap - 0.002) return;
    this.last = now; this.fpsAcc += dt; this.fpsN++; if (this.fpsAcc > 0.5) { this.fps = Math.round(this.fpsN / this.fpsAcc); this.fpsAcc = 0; this.fpsN = 0; this.adapt(); }
    const g = this.game; this.frameT += dt;
    if (g && (!this.paused || this.online)) { // online nobody can stop the match: the menu only takes the hands off the keys
      this.acc += dt * (this.online ? 1 : this.timeScale); let n = 0; this.caught();
      while (this.acc >= TIMES.tick && n++ < 12 * Math.max(1, this.timeScale)) { this.acc -= TIMES.tick; this.tick(g); }
      if (this.acc > TIMES.tick * 4) this.acc = 0;
    }
    const alpha = g ? Math.min(1, this.acc / TIMES.tick) : 0;
    this.updateCamera(dt, alpha);
    if (g) { this.actors.xray = !!this.tv?.xray; this.actors.update(g, alpha, dt, !this.tv?.free && this.viewer()?.id === this.me?.id && this.me?.alive ? this.me!.id : -1); this.updateSpotted(g); }
    this.weather(dt); this.mapView.update(this.frameT, g ? g.floodLevel : -9, this.camera.position, this.flashNow); this.mapView.moving.update(dt, this.world, g?.loose ?? []);
    this.fx.update(dt, g, g ? g.time : this.frameT, this.camera.position);
    tickSkins(this.frameT);
    if (this.me && g) { const scoped = this.isScoped(); this.vm.update(this.me, g, dt, this.mdx, this.mdy, this.settings.bob, scoped || this.spectating() || !!this.tv?.free); }
    else this.vm.root.visible = false;
    this.mdx = 0; this.mdy = 0; this.lightWeapon(dt); if (g && this.me) this.followNade(g, this.me, dt); else this.nadeEye.on = false;
    this.render(); if (this.burnt === 1) this.burnIn(); this.drawOverlay();
    if (this.audio && g) { const c = this.camera.position; this.audio.setListener(c.x, c.y, c.z, this.camera.rotation.y); this.ambientSounds(g); }
    for (const s of this.sounds) if (g && g.time >= s.at) { this.audio?.play(s.key, { vol: 0.8 }); s.at = Infinity; } this.sounds = this.sounds.filter((s) => s.at !== Infinity);
  }
  private sunDir = new THREE.Vector3(); private sunT = 0; private sunny = true;
  /** The weapon in hand gets the sun of the map – or shade when a wall is in the way. */
  private lightWeapon(dt: number) {
    if (!this.vm.root.visible) return; const l = this.mapView.sun, c = this.camera.position, d = this.sunDir.copy(l.position).sub(l.target.position).normalize();
    if (this.frameT > this.sunT) { this.sunT = this.frameT + 0.1; this.sunny = this.world.los(c.x, c.y - 0.2, c.z, c.x + d.x * 40, c.y + d.y * 40, c.z + d.z * 40, false); } this.vm.light(this.camera.quaternion, d, l.color, l.intensity, this.sunny, dt);
  }
  private flashNow = 0; private boltT = 14; private thunderT = Infinity;
  /** Far lightning now and then, the thunder a few seconds later. A soft glow in the clouds, no flicker. */
  private weather(dt: number) {
    const storm = LOOKS[this.mapId].storm; if (!storm) { this.flashNow = 0; this.audio?.rain(0); return; } const u = (this.sky!.material as THREE.ShaderMaterial).uniforms; u.uTime.value = this.frameT;
    if (this.frameT > this.boltT) { this.boltT = this.frameT + 24 + Math.random() * 30; this.flashNow = 0.75; this.thunderT = this.frameT + 1.6 + Math.random() * 2.4; } this.flashNow = Math.max(0, this.flashNow - dt * 1.5); u.uFlash.value = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : this.flashNow; if (!u.uFlash.value) this.flashNow = Math.min(this.flashNow, 0);
    if (this.frameT > this.thunderT) { this.thunderT = Infinity; this.audio?.play("thunder", { vol: 0.5, rate: 0.85 + Math.random() * 0.3, verb: 0.4 }); }
    this.audio?.rain(1 - (this.audio.indoor > 0.5 ? 0.6 : 0));
  }
  /** Sand and snow sound different underfoot, but carry no farther. */
  private ground(mat: string, x: number, y: number, z: number) { if (mat !== "concrete") return mat; if (/strand|düne|priel|wiese|watt/i.test(this.world.zoneName(x, z, false, y))) return "sand"; return LOOKS[this.mapId].snowing && this.world.ceiling(x, z, 0.1, y + 1) - y > 12 ? "snow" : mat; }
  /** People whose radio voice stays silent; the text is still there. */
  muted = new Set<string>(); mute(name: string) { if (!this.muted.delete(name)) this.muted.add(name); }
  private gullT = 0; private dripT = 0;
  private ambientSounds(g: Game) {
    if (!this.audio) return; const c = this.camera.position;
    if (this.frameT > this.gullT && !LOOKS[this.mapId].storm) { this.gullT = this.frameT + 6 + Math.random() * 10; this.audio.play("gull", { x: c.x + (Math.random() - 0.5) * 40, y: 12, z: c.z + (Math.random() - 0.5) * 40, vol: 0.6, range: 90, noOcclude: true, verb: 0.2 }); }
    if (this.frameT > this.dripT) { this.dripT = this.frameT + 0.6 + Math.random() * 2; if (this.audio.indoor > 0.5) this.audio.play("drip", { x: c.x + (Math.random() - 0.5) * 8, y: 3, z: c.z + (Math.random() - 0.5) * 8, vol: 0.5, range: 15, verb: 0.6 }); }
    // music: buying, the last 10 seconds, the resonator running
    const left = g.phase === "live" ? g.phaseEnd - g.time : g.phase === "planted" ? g.res.fuseEnd - g.time : 99, still = g.arena || g.warm || g.cfg.mode === "train" || !!this.tv;
    this.audio.playMusic(still ? "" : left < 10 ? "tense" : g.phase === "planted" ? "fuse" : g.phase === "buy" && g.phaseEnd - g.time > 1 ? "buy" : "");
  }
  private noclipMove(p: Player) { const i = p.input, s = 12 * TIMES.tick, cp = Math.cos(this.pitch); p.x += (-Math.sin(this.yaw) * cp * i.fwd + Math.cos(this.yaw) * i.right) * s; p.z += (-Math.cos(this.yaw) * cp * i.fwd - Math.sin(this.yaw) * i.right) * s; p.y += Math.sin(this.pitch) * i.fwd * s + (i.jump ? s : 0) - (i.crouch ? s : 0); p.vx = p.vz = p.vy = 0; i.fwd = 0; i.right = 0; i.jump = false; }
  isScoped() { return this.zoomFov() > 0; }
  spectating() { return !this.tv && !!this.me && !this.me.alive && this.spectate >= 0; }
  viewer(): Player | null { if (!this.me) return null; if (this.me.alive || !this.game || this.tv) return this.me; const s = this.game.byId(this.spectate); if (!s || !s.alive) { this.nextSpectate(); return this.game.byId(this.spectate) ?? this.me; } return s; }

  private updateCamera(dt: number, alpha: number) {
    const cam = this.camera;
    if (this.menuMode || !this.game || !this.me) {
      const t = this.frameT * 0.06, m = LOOKS[this.mapId].menu; cam.position.set(m.cam[0] + Math.sin(t) * 1.1, m.cam[1] + Math.sin(t * 1.7) * 0.06, m.cam[2] + Math.cos(t) * 0.3); cam.lookAt(m.at[0] + Math.sin(t * 0.7) * 0.3, m.at[1], m.at[2]); const vf = cam.aspect < 1 ? 62 : 46; if (cam.fov !== vf) { cam.fov = vf; cam.updateProjectionMatrix(); } return;
    }
    const v = this.viewer()!, lerp = (a: number, b: number) => a + (b - a) * alpha;
    if (this.tv?.free) { this.fly(dt); cam.position.copy(this.eyeAt); cam.rotation.set(this.pitch, this.yaw, 0); const vf = 2 * Math.atan(Math.tan(this.settings.fov * rad / 2) / Math.max(1, cam.aspect)) / rad; if (Math.abs(cam.fov - vf) > 0.1) { cam.fov = vf; cam.updateProjectionMatrix(); } return; }
    const x = lerp(v.px, v.x), y = lerp(v.py, v.y), z = lerp(v.pz, v.z), eye = y + (v.eye - v.y), off = this.guest && v === this.me ? this.guest.off : NONE;
    this.shake = Math.max(0, this.shake - dt * 2.2); const sh = this.shake * this.shake * 0.06 * this.settings.shake;
    if (v === this.me && this.me.alive) {
      // half a millimetre off the grid: standing exactly in the plane of a tile edge makes some renderers draw that tile without texture
      cam.position.set(x + off.x + 0.0005 + (Math.random() - 0.5) * sh, eye + off.y + (Math.random() - 0.5) * sh, z + off.z + 0.0005 + (Math.random() - 0.5) * sh);
      cam.rotation.set(this.pitch + this.me.punchP * rad * 0.9, this.yaw - this.me.punchY * rad * 0.9, 0);
      const zoom = this.zoomFov() || this.settings.fov;
      const vf = 2 * Math.atan(Math.tan(zoom * rad / 2) / Math.max(1, cam.aspect)) / rad; // horizontal FOV setting → vertical
      const target = Math.max(this.isScoped() ? 4 : 30, Math.min(100, vf * (cam.aspect < 1 ? 1.25 : 1))); if (Math.abs(cam.fov - target) > 0.01) { cam.fov += (target - cam.fov) * Math.min(1, dt * 26); if (Math.abs(cam.fov - target) < 0.2) cam.fov = target; cam.updateProjectionMatrix(); }
      return;
    }
    if (!this.me.alive && v === this.me) { // death cam: look down at the body, then the killer
      cam.position.set(x + 1.6, y + 2.6, z + 1.6); cam.lookAt(x, y + 0.4, z); return;
    }
    // chase camera behind the spectated teammate, pulled in front of walls
    const yaw = v.yaw, pitch = v.pitch * 0.6, back = 2.4, cp = Math.cos(pitch);
    const dx = Math.sin(yaw) * cp * back, dz = Math.cos(yaw) * cp * back, dy = -Math.sin(pitch) * back + 0.45;
    const h = this.world.trace(x, eye, z, dx / back, dy / back, dz / back, back + 0.3);
    const k = Math.max(0.2, Math.min(1, (h.dist - 0.3) / back));
    cam.position.set(x + dx * k, eye + dy * k, z + dz * k); cam.rotation.set(pitch * 0.9, yaw, 0);
    const vf = 2 * Math.atan(Math.tan(this.settings.fov * rad / 2) / Math.max(1, cam.aspect)) / rad; if (Math.abs(cam.fov - vf) > 0.1) { cam.fov = vf; cam.updateProjectionMatrix(); }
  }
  private shadowTurn = 0;
  private render() {
    const r = this.renderer; r.autoClear = true; if (this.shadowTurn++ % (this.stage >= 2 ? 4 : 2) === 0) r.shadowMap.needsUpdate = true; // the town stands still: every second picture is enough
    if (this.composer) this.composer.render(); else r.render(this.scene, this.camera);
    if (this.vm.root.visible) { r.autoClear = false; r.clearDepth(); r.render(this.vm.scene, this.vm.camera); r.autoClear = true; }
    this.drawNadeEye();
  }
  private nadeEye = { cam: new THREE.PerspectiveCamera(62, 4 / 3, 0.05, 400), id: -1, until: 0, on: false, at: new THREE.Vector3(), dir: new THREE.Vector3(0, 0, 1), box: [0, 0, 0, 0] };
  /** Small picture that follows the own grenade after the throw and stays a moment where it went off. */
  private followNade(g: Game, me: Player, dt: number) {
    const e = this.nadeEye, want = this.settings.nadeCam === 2 || (this.settings.nadeCam === 1 && g.cfg.mode === "train"); e.on = false; if (!want || !me.alive || this.spectating()) { e.id = -1; return; }
    let n: Game["nades"][number] | undefined; for (const k of g.nades) if (k.owner === me.id && (!n || k.id > n.id)) n = k;
    if (n && !n.done) { const fresh = n.id !== e.id; if (fresh) { e.id = n.id; e.dir.set(-Math.sin(me.yaw), 0, -Math.cos(me.yaw)); } e.until = g.time + 1.8; const mx = n.x - e.at.x, mz = n.z - e.at.z, h = Math.hypot(mx, mz); e.at.set(n.x, n.y, n.z); if (!fresh && h > dt * 1.5) { const k = Math.min(1, dt * 4); e.dir.x += (mx / h - e.dir.x) * k; e.dir.z += (mz / h - e.dir.z) * k; e.dir.normalize(); } }
    if (e.id < 0 || g.time > e.until) { e.id = -1; return; }
    const L = Math.hypot(2.6, 1.1), bx = -e.dir.x * 2.6 / L, by = 1.1 / L, bz = -e.dir.z * 2.6 / L, d = Math.max(0.35, Math.min(L, this.world.trace(e.at.x, e.at.y + 0.08, e.at.z, bx, by, bz, L).dist - 0.15));
    e.cam.position.set(e.at.x + bx * d, e.at.y + 0.08 + by * d, e.at.z + bz * d); e.cam.lookAt(e.at.x + e.dir.x * 1.5, e.at.y + 0.1, e.at.z + e.dir.z * 1.5); e.on = true;
  }
  /** 1 = the next picture burns itself into the eye, 2 = it is there. */
  private burnt = 0; private ghost = document.createElement("canvas");
  private burnIn() { const s = this.canvas, g = this.ghost; g.width = 480; g.height = Math.max(1, Math.round(480 * s.height / Math.max(1, s.width))); const x = g.getContext("2d")!; x.filter = "contrast(1.5) saturate(0.4)"; x.drawImage(s, 0, 0, g.width, g.height); this.burnt = 2; }
  private drawNadeEye() {
    const e = this.nadeEye; if (!e.on) return; const r = this.renderer, W = this.canvas.clientWidth, H = this.canvas.clientHeight, w = Math.round(Math.max(120, Math.min(280, Math.min(W, H * 1.6) * 0.2))), h = Math.round(w * 0.75), x = 16, y = Math.round(H * 0.4); e.box = [x, y, w, h];
    const post = POST.value; POST.value = 0; r.setScissorTest(true); r.setViewport(x, H - y - h, w, h); r.setScissor(x, H - y - h, w, h); r.render(this.scene, e.cam); r.setScissorTest(false); r.setViewport(0, 0, W, H); POST.value = post;
  }
  private updateSpotted(g: Game) {
    if (this.tv) return;
    if (!this.me || g.time - this.lastSpot < 0.15) return; this.lastSpot = g.time;
    for (const e of g.players) { if (!e.alive || !g.enemies(this.me, e)) continue; if (g.players.some((m) => m.alive && !g.enemies(this.me!, m) && !m.dummy && g.canSee(m, e, 0.2))) this.spotted.set(e.id, g.time); }
  }

  // ---------- events → sound, effects, HUD ----------
  private handleEvents(g: Game) {
    const me = this.me, a = this.audio, cam = this.camera.position;
    for (const e of g.events) { if (this.tv && e.t === "matchEnd") continue; if (me && !this.tv && g.cfg.mode !== "train") { this.track.on(e, g, me); if (!this.autopilot || import.meta.env.DEV) this.recorder.on(e, g, me); } this.onEvent(e, g, me, a, cam); }
    g.events.length = 0;
  }
  private onEvent(e: Ev, g: Game, me: Player | null, a: Audio | null, cam: THREE.Vector3) {
    const mine = (id: number) => me !== null && id === me.id;
    const enemy = (id: number) => { const p = g.byId(id); return !!(me && p && g.enemies(me, p)); };
    switch (e.t) {
      case "shot": {
        if (e.id === -1) { this.fx.impact(e.ex, e.ey, e.ez, e.nx, e.ny, e.nz, e.mat ?? "concrete"); break; }
        const p = g.byId(e.id); if (!p) break;
        const fpv = mine(e.id) && me!.alive && this.viewer() === me && !this.tv?.free;
        let mx: number, my: number, mz: number;
        if (fpv) { const m = this.vm.muzzle(this.camera, this.isScoped()); mx = m.x; my = m.y; mz = m.z; if (WEAPONS[e.w].pellets === 1 || Math.random() < 0.5) this.vm.onFire(p, e.w, e.silent); a?.shot(e.w, e.x, e.y, e.z, true, e.silent); const s = new THREE.Vector3(0.18, -0.12, -0.35).applyEuler(this.camera.rotation), r = new THREE.Vector3(1, 0, 0).applyEuler(this.camera.rotation); if (WEAPONS[e.w].kind !== "shotgun" && WEAPONS[e.w].kind !== "knife" && WEAPONS[e.w].kind !== "shock" && e.w !== "poller") this.fx.shell(cam.x + s.x, cam.y + s.y, cam.z + s.z, r.x, r.z); }
        else { const m = this.actors.muzzle(p); mx = m.x; my = m.y; mz = m.z; if (!e.silent) this.fx.muzzle(mx, my, mz, WEAPONS[e.w].kind === "sniper" ? 1.6 : 1); a?.shot(e.w, e.x, e.y, e.z, false, e.silent); }
        if (WEAPONS[e.w].kind !== "knife" && (Math.random() < 0.55 || !fpv)) this.fx.tracer(mx, my, mz, e.ex, e.ey, e.ez);
        if (e.mat) { this.fx.impact(e.ex, e.ey, e.ez, e.nx, e.ny, e.nz, e.mat); if (Math.random() < 0.6) a?.play(`imp:${e.mat}`, { x: e.ex, y: e.ey, z: e.ez, vol: 0.7, range: 25 }); }
        if (this.showHits) this.markHit(e.ex, e.ey, e.ez);
        break;
      }
      case "hit": {
        if (mine(e.attacker)) { this.hitT = g.time; this.hitHead = e.zone === "head"; this.hitShow = this.settings.hitMarker || g.cfg.mode === "train"; this.hitKill = e.killed; a?.play(e.zone === "head" ? "head" : "hit", { vol: e.zone === "head" ? 0.8 : 0.5 }); }
        if (mine(e.victim)) { const at = g.byId(e.attacker); if (at) this.dmgDirs.push({ a: Math.atan2(-(at.x - me!.x), -(at.z - me!.z)), t: g.time }); a?.play("hurt", { vol: 0.6 }); this.buzz(e.killed ? 130 : 35, e.killed ? 1 : 0.5, 0.6); this.shake = Math.min(1, this.shake + 0.35); }
        this.actors.onHit(e.victim); break;
      }
      case "kill": {
        if (!this.tv && e.killer !== e.victim) this.countUp(e.killer, e.w);
        const k = g.byId(e.killer), v = g.byId(e.victim)!;
        this.killfeed.unshift({ t: g.time, killer: k ? k.name : "", kTeam: k ? g.side(k) : -1, victim: v.name, vTeam: g.side(v), w: e.w, head: e.head, wall: e.wall, how: e.how ?? 0, help: e.assist >= 0 ? g.byId(e.assist)?.name ?? "" : "", me: mine(e.killer) || mine(e.victim) }); this.killfeed = this.killfeed.slice(0, 6);
        if (mine(e.killer) && e.killer !== e.victim) { a?.play("kill", { vol: 0.5 }); this.buzz(22, 0.2, 0.7); this.xpGain += 20; }
        { const blast = e.w === "spreng" || e.w === "boom", kind = e.w in WEAPONS ? WEAPONS[e.w as WeaponId].kind : null, at = blast ? this.blast : k ? [k.x, k.z] : null; this.actors.onKill(e.victim, at?.[0] ?? v.x + Math.random() - 0.5, at?.[1] ?? v.z + Math.random() - 0.5, blast ? 5 : kind === "shotgun" || kind === "sniper" ? 3 : kind === "knife" ? 1 : kind ? 1.9 : 0.5, e.head); }
        if (mine(e.victim) && !this.tv) { this.spectate = -1; setTimeout(() => this.nextSpectate(), 2200); }
        break;
      }
      case "step": { { const p = g.byId(e.id), own = mine(e.id); a?.step(e.mat === "water" ? "water" : this.ground(e.mat, e.x, e.y, e.z), e.x, e.y + 0.1, e.z, own, !own && enemy(e.id), e.id, p ? Math.min(1, p.speed() / 5.5) : 1, !!p?.ladder); } if (e.mat === "water") this.fx.burst(e.x, e.y + 0.4, e.z, 3, "water", 1, 0.25, 0.5, 1.5); break; }
      case "jump": { const p = g.byId(e.id); if (mine(e.id)) a?.play("jump", { vol: 0.4 }); else if (p && !p.input.walk) a?.play("jump", { x: p.x, y: p.y, z: p.z, vol: 1, range: HEAR.jump, near: enemy(e.id) }); break; }
      case "land": if (mine(e.id)) { this.vm.onLand(e.hard ?? 0); if ((e.hard ?? 0) > 0.8) a?.play("jump", { vol: 0.6, rate: 0.8 }); } else if ((e.hard ?? 0) > 1.2) { const p = g.byId(e.id); if (p) a?.play("jump", { x: p.x, y: p.y, z: p.z, vol: 1.2, range: HEAR.land, near: enemy(e.id) }); } break;
      case "reload": {
        break; // the parts of the reload make their own noise
      }
      case "mag": {
        const p = g.byId(e.id), key = ["magout", "magin", "bolt"][e.step]; if (!p) break; if (mine(e.id)) a?.play(key, { vol: e.quiet ? 0.22 : 0.8 }); else a?.play(key, { x: p.x, y: p.eye, z: p.z, vol: e.quiet ? 0.5 : 1.2, range: e.quiet ? HEAR.reloadQuiet : HEAR.reload, near: enemy(e.id) });
        break;
      }
      case "zoom": if (!e.z) break; if (mine(e.id)) a?.play("scope", { vol: 0.3 }); else { const p = g.byId(e.id); if (p) a?.play("scope", { x: p.x, y: p.eye, z: p.z, vol: 0.9, range: HEAR.scope, near: enemy(e.id) }); } break; // lowering makes no sound at all
      case "fn": {
        const p = g.byId(e.id); if (!p) break; const at = mine(e.id) ? { vol: 0.5 } : { x: p.x, y: p.eye, z: p.z, vol: 0.8, range: 8 }; if (WEAPONS[e.w].fn === "burst") a?.play("empty", at); else { a?.play("magout", at); if (mine(e.id)) this.sounds.push({ at: g.time + FN.silencer.time - 0.1, key: "magin" }); }
        break;
      }
      case "draw": if (mine(e.id)) a?.play("draw", { vol: 0.5 }); break;
      case "cock": { const p = g.byId(e.id); if (mine(e.id)) a?.play("cock", { vol: 0.6 }); else if (p) a?.play("cock", { x: p.x, y: p.eye, z: p.z, vol: 0.9, range: HEAR.cock }); break; }
      case "pin": { const p = g.byId(e.id); if (mine(e.id)) a?.play("pin", { vol: 0.5 }); else if (p) a?.play("pin", { x: p.x, y: p.eye, z: p.z, vol: 1.4, range: HEAR.throw, near: enemy(e.id) }); break; }
      case "stab": {
        const at = { x: e.x, y: e.y, z: e.z, range: 16 }; if (e.mat === "body") { a?.play("stab", { ...at, vol: e.back ? 1.6 : 1.1 }); break; }
        this.fx.impact(e.x, e.y, e.z, e.nx, e.ny, e.nz, e.mat); a?.play("scrape", { ...at, vol: 0.7 }); a?.play(`imp:${e.mat}`, { ...at, vol: 0.6 }); break;
      }
      case "empty": if (mine(e.id)) a?.play("empty", { vol: 0.7 }); break;
      case "knife": { const p = g.byId(e.id); if (mine(e.id)) { this.vm.onKnife(!!e.hard); a?.play("swish", { vol: 0.6 }); } else if (p) a?.play("swish", { x: p.x, y: p.eye, z: p.z, range: HEAR.knife }); break; }
      case "throw": { const p = g.byId(e.id); if (mine(e.id)) { this.vm.onThrow(); a?.play("throw", { vol: 0.6 }); } else if (p) a?.play("throw", { x: p.x, y: p.eye, z: p.z, range: HEAR.throw }); break; }
      case "door": { const d = this.world.m.parts![e.i]; a?.play(d.mat === "metal" ? "door:metal" : "door:wood", { x: e.x, y: e.y, z: e.z, vol: e.loud ? 1.5 : 0.55, rate: (e.loud ? 1.25 : 0.95) * (e.open ? 1 : 1.08), range: e.loud ? PARTS.loud : PARTS.quiet, near: true }); break; }
      case "break": this.mapView.moving.burst(e.i, e.dx, e.dz); a?.play(e.k === "pane" ? "glass" : "cover", { x: e.x, y: e.y, z: e.z, vol: 1.3, rate: 0.92 + Math.random() * 0.16, range: PARTS.glass, near: true }); break;
      case "kick": a?.play(`kick:${e.k}`, { x: e.x, y: e.y, z: e.z, vol: Math.min(1, e.v / 6), rate: 0.9 + Math.random() * 0.2, range: PARTS.kick, near: true }); break;
      case "bounce": a?.play("bounce", { x: e.x, y: e.y, z: e.z, vol: 0.8, range: HEAR.bounce }); break;
      case "pop": { if (e.kind === "spreng") this.blast = [e.x, e.z];
        a?.nade(e.kind, e.x, e.y, e.z);
        if (e.kind === "spreng") { this.fx.boom(e.x, e.y, e.z, false); const d = Math.hypot(cam.x - e.x, cam.z - e.z); this.shake = Math.min(1, this.shake + Math.max(0, 1 - d / 18)); }
        else if (e.kind === "blitz") { this.fx.spark(e.x, e.y + 0.2, e.z, 30, 6); this.fx.boom(e.x, e.y, e.z, false); }
        else if (e.kind === "nebel") this.fx.burst(e.x, e.y + 0.3, e.z, 18, "smoke", 2, 1.4, 1.6, 0.6);
        else if (e.kind === "brand") { this.fx.burst(e.x, e.y + 0.3, e.z, 14, "metal", 2.5, 0.5, 0.6, 0.8); a?.play("fire", { x: e.x, y: e.y, z: e.z, vol: 1.2, range: 25 }); }
        break;
      }
      case "flash": if (mine(e.id)) { a?.play("ring", { vol: 0.5 * e.power }); this.burnt = 1; } break;
      case "plantStart": case "defuseStart": { const p = g.byId(e.id); if (mine(e.id)) a?.play("arm", { vol: 0.6 }); else if (p) a?.play("arm", { x: p.x, y: p.y + 0.4, z: p.z, vol: 1.8, range: HEAR.bomb, near: enemy(e.id) }); break; }
      case "plant": { a?.play("beep", { vol: 0.8 }); this.banner = { t: g.time, title: this.L(`Resonator angebracht – ${e.site}`, `Resonator planted – ${e.site}`), sub: this.L("40 Sekunden bis zur Überlastung", "40 seconds until overload"), tone: "info" }; if (me && !mine(e.id)) this.xpGain += 0; if (mine(e.id)) this.xpGain += 25; break; }
      case "taken": case "home": {
        const own = !!me && g.side(me) === 0, home = e.t === "home"; if (mine(e.id)) this.xpGain += home ? 40 : 15; if (home) { a?.play("defuse", { vol: 0.8 }); break; }
        a?.play("beep", { vol: 0.8 }); const w = g.byId(e.id)?.name ?? "", plus = e.more ? this.L(` · +${e.more} s`, ` · +${e.more} s`) : "";
        this.banner = { t: g.time, title: this.L("Geisel aufgenommen", "Hostage picked up") + plus, sub: own ? mine(e.id) ? this.L("Bring sie in die grüne Zone", "Take them to the green zone") : this.L(`${w} trägt sie – gebt Deckung`, `${w} is carrying – give cover`) : this.L("Schneidet ihnen den Rückweg ab", "Cut off their way back"), tone: "info" }; break; }
      case "tower": { a?.play("beep", { vol: 0.8 }); const own = me?.squad === e.squad, on = !!me && me.alive && g.onTower(me); if (own && on) this.xpGain += 20; this.banner = { t: g.time, title: own ? this.L("Turm eingenommen", "Tower taken") : this.L("Turm verloren", "Tower lost"), sub: own ? this.L("Haltet ihn, bis die Zeit um ist", "Hold it until the time is up") : this.L("Holt ihn zurück", "Take it back"), tone: own ? "win" : "loss" }; break; }
      case "defused": { a?.play("defuse", { vol: 0.8 }); if (mine(e.id)) this.xpGain += 25; break; }
      case "boom": { this.blast = [e.x, e.z]; this.fx.boom(e.x, e.y, e.z, true); a?.play("boom", { x: e.x, y: e.y, z: e.z, vol: 3, range: 200, noOcclude: true, verb: 0.8 }); this.shake = 1; break; }
      case "beep": { a?.play("beep", { x: e.x, y: e.y + 0.3, z: e.z, vol: 1.6, range: 35, noOcclude: true }); this.actors.beep(); break; }
      case "round": { this.noteBuy();
        const won = me ? e.winner === me.squad : e.side === 0; const reason = { elim: this.L("Alle Gegner ausgeschaltet", "All enemies eliminated"), time: this.L("Zeit abgelaufen", "Time ran out"), boom: this.L("Resonator ausgelöst", "Resonator triggered"), defuse: this.L("Resonator abgeschaltet", "Resonator shut down"), home: this.L("Geisel in Sicherheit", "Hostage is safe") }[e.reason];
        const mvp = g.byId(e.mvp);
        this.banner = { t: g.time, title: e.side === 0 ? this.L("Deichwacht gewinnt die Runde", "Dyke Watch wins the round") : this.L("Brandung gewinnt die Runde", "Breakers win the round"), sub: `${reason}${mvp ? ` · ${this.L("Wichtigster Spieler", "MVP")}: ${mvp.name}` : ""}`, tone: won ? "win" : "loss" };
        a?.sting(me && e.mvp === me.id ? "mvp" : won ? "win" : "loss"); if (won) this.xpGain += 30; break;
      }
      case "phase": if (e.phase === "buy" && this.me) { this.yaw = this.me.yaw; this.pitch = 0; } if (e.phase === "live" && !g.arena && g.cfg.mode !== "train") { a?.sting("start"); this.banner = g.storm && me ? { t: g.time, title: this.settings.lang === "en" ? g.plot!.en : g.plot!.name, sub: g.final ? this.L("Alles oder nichts: haltet den Turm", "All or nothing: hold the tower") : g.plot!.keep === me.squad ? this.L("Verteidigt eure Festung", "Defend your fortress") : g.plot!.keep !== undefined ? this.L("Nehmt die Festung ein und gewinnt", "Take the fortress and win") : this.L("Nehmt den Turm ein", "Take the tower"), tone: "info" } : null; } if (e.phase === "buy" && !g.sets) { this.banner = { t: g.time, title: this.L(`Runde ${g.round}`, `Round ${g.round}`), sub: me ? (g.rescue ? g.side(me) === 0 ? this.L("Deichwacht · Holt eine Geisel heraus und bringt sie in die grüne Zone", "Dyke Watch · Get a hostage out and into the green zone") : this.L("Brandung · Lasst keine Geisel aus dem Haus", "Breakers · Let no hostage leave") : g.side(me) === 0 ? this.L("Deichwacht · Verteidigt die Pumpstationen", "Dyke Watch · Defend the pump stations") : g.world.m.sites.length === 1 ? this.L("Brandung · Bringt den Resonator an der Station an", "Breakers · Plant the resonator at the station") : this.L("Brandung · Bringt den Resonator an A oder B an", "Breakers · Plant the resonator at A or B")) : "", tone: "info" }; } break;
      case "timeout": { const p = g.byId(e.id); if (p) this.radio.unshift({ t: g.time, who: "", text: this.L(`${p.name} nimmt eine Auszeit${g.pauseEnd > g.time ? "." : " vor der nächsten Runde."}`, `${p.name} calls a time-out${g.pauseEnd > g.time ? "." : " before the next round."}`), team: false }); break; }
      case "bonus": if (me) { this.banner = { t: g.time, title: this.L("Bonuswaffe", "Bonus weapon"), sub: WEAPONS[e.w].name, tone: "info" }; a?.play("ui", { vol: 0.7 }); } break;
      case "vote": if (me && g.byId(e.id)?.squad === me.squad) a?.play("ui", { vol: 0.8 }); break;
      case "voted": this.radio.unshift({ t: g.time, who: "", text: e.ok ? this.L("Abstimmung angenommen.", "Vote passed.") : this.L("Abstimmung abgelehnt.", "Vote failed."), team: false }); break;
      case "kicked": { const p = g.byId(e.id); if (this.host && p && p.seat >= 0) this.onKick(p.seat); break; }
      case "half": this.radio.unshift({ t: g.time, who: "", text: this.L("Seitenwechsel!", "Switching sides!"), team: false }); this.suit(); break;
      case "overtime": this.radio.unshift({ t: g.time, who: "", text: this.L("Verlängerung! Jeder startet mit 10 000.", "Overtime! Everyone starts with 10,000."), team: false }); break;
      case "matchEnd": { this.wrap(); this.xpGain += 150; if (me && g.won(me)) this.xpGain += 150; this.commitXp(); if (me) this.payStars(g, me); if (document.pointerLockElement) document.exitPointerLock(); setTimeout(() => this.onMatchEnd(), 1500); break; }
      case "radio": { const p = g.byId(e.id); if (!p) break; if (me && (g.ffa || p.squad !== me.squad) && !/ausgeschaltet|abgeschaltet|ausgelöst|hält|gehört uns|bleiben hier|in Sicherheit/.test(e.text)) break; this.ears.say(g.time, p.name, this.L(e.text, e.en)); this.radio.unshift({ t: g.time, who: p.name, text: this.L(e.text, e.en), team: true }); this.radio = this.radio.slice(0, 5); if (!g.ffa && !this.muted.has(p.name)) a?.say(this.L(e.text, e.en), this.settings.lang, g.side(p), p.id, this.mapId); break; }
      case "buy": if (mine(e.id) || (e.to !== undefined && mine(e.to))) a?.play("buy", { vol: 0.5 }); if (e.to !== undefined && me) { const p = g.byId(e.id), q = g.byId(e.to); if (p && q && p.squad === me.squad) { const n = (en: boolean) => goods(e.item, en); this.say(p.name, mine(e.to) ? this.L(`${n(false)} für dich!`, `${n(true)} for you!`) : this.L(`${n(false)} für ${q.name}`, `${n(true)} for ${q.name}`)); } } break;
      case "wish": { const p = g.byId(e.id); if (p && me && p.squad === me.squad) { this.say(p.name, this.L(`Kann mir jemand kaufen: ${goods(e.item, false)}?`, `Can somebody buy me: ${goods(e.item, true)}?`)); if (!mine(e.id)) a?.play("ui", { vol: 0.5 }); } break; }
      case "spray": this.fx.spray(e.id, e.e, e.x, e.y, e.z, e.nx, e.ny, e.nz); a?.play("spray", { x: e.x, y: e.y, z: e.z, vol: 1, range: 24 }); break;
      case "ping": {
        const p = g.byId(e.id); if (!p || !me || g.enemies(me, p)) break; const zn = g.world.zoneName(e.x, e.z, false, e.y), en = g.world.zoneName(e.x, e.z, true, e.y), foe = e.foe >= 0;
        this.pings = this.pings.filter((q) => q.name !== p.name || q.foe !== foe); this.pings.push({ t: g.time, x: e.x, y: e.y, z: e.z, foe, name: p.name }); a?.play("beep", { vol: 0.35, rate: foe ? 0.8 : 1.3 });
        this.radio.unshift({ t: g.time, who: p.name, text: foe ? this.L(`Gegner${zn ? " bei " + zn : " hier"}!`, `Enemy${en ? " at " + en : " here"}!`) : this.L(`Hierher${zn ? ": " + zn : ""}`, `Over here${en ? ": " + en : ""}`), team: true }); this.radio = this.radio.slice(0, 5); break;
      }
      case "decoy": a?.shot(e.w, e.x, e.y, e.z, false); break;
      case "pickup": if (mine(e.id)) a?.play("draw", { vol: 0.6 }); break;
      default: break;
    }
  }
  private blast: [number, number] = [0, 0];
  L(de: string, en: string) { return this.settings.lang === "en" ? en : de; }
  /** The own player leaves a running match; a ranked one is lost then. */
  abandon() { if (this.game && this.me) this.recorder.leave(this.game, this.me); }
  losesByLeaving() { const g = this.game; return !!g && !g.warm && g.phase !== "over" && RATED.includes(g.cfg.mode) && this.recorder.s.rounds > 0; }
  commitXp() { if (this.tv) this.xpGain = 0; if (this.xpGain > 0) { addYear(this.xpGain); this.profile = loadProfile(); this.profile.xp += this.xpGain; saveProfile(this.profile); this.xpGain = 0; } }
  /** Stars of the finished match, for the workshop. */ stars = 0;
  private payStars(g: Game, me: Player) { if (g.cfg.mode === "train" || g.cfg.mode === "custom" || this.stars) return; const best = !g.players.some((p) => p !== me && p.squad === me.squad && p.points > me.points); this.stars = starsFor(g.arena ? (g.time / 60) * 2 : g.round, g.won(me), best && !g.ffa); this.profile = reward(loadProfile(), this.stars, dayOf()); saveProfile(this.profile); }
  private markHit(x: number, y: number, z: number) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 4), new THREE.MeshBasicMaterial({ color: 0xff3030 })); m.position.set(x, y, z); this.scene.add(m); this.hitMarks.push(m); if (this.hitMarks.length > 80) this.scene.remove(this.hitMarks.shift()!); }

  // ---------- console ----------
  /** Changes settings from inside the match and tells the page. */
  change(p: Partial<Settings>) { const s = { ...this.settings, ...p }; saveSettings(s); this.applySettings(s); this.onAction("settings"); }
  toggleHits() { this.showHits = !this.showHits; if (!this.showHits) { for (const m of this.hitMarks) this.scene.remove(m); this.hitMarks = []; } return this.showHits; }
  private book = loadBook(); /** after a change in the console */ reread() { this.book = loadBook(); }
  toggleNav() {
    this.showNav = !this.showNav; if (this.navMesh) { this.scene.remove(this.navMesh); this.navMesh = null; }
    if (!this.showNav) return false;
    const w = this.world, pts: number[] = []; for (let z = 0; z < w.d; z++) for (let x = 0; x < w.w; x++) for (const n of w.nav.of(x, z)) pts.push(x + 0.5, w.nav.y[n] + 0.05, z + 0.5);
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3)); this.navMesh = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0x40ff90, size: 0.25 })); this.scene.add(this.navMesh);
    if (this.me) { const path = findPath(w, this.me.x, this.me.z, w.m.sites[1].center.x, w.m.sites[1].center.z); if (path) { const lg = new THREE.BufferGeometry().setFromPoints(path.map((p) => new THREE.Vector3(p.x, p.y + 0.3, p.z))); this.navMesh.add(new THREE.Line(lg, new THREE.LineBasicMaterial({ color: 0xffd040 }))); } } return true;
  }

  // ---------- overlay (crosshair, hit markers, minimap, flash, scope) ----------
  private drawOverlay() {
    const c = this.octx, W = this.overlay.width / Math.min(window.devicePixelRatio || 1, 2), H = this.overlay.height / Math.min(window.devicePixelRatio || 1, 2);
    c.clearRect(0, 0, W, H);
    const g = this.game, me = this.me; if (!g || !me || this.menuMode) return;
    const cx = W / 2, cy = H / 2, v = this.viewer()!;
    // smoke veil when the camera is inside a cloud
    const sv = this.fx.smokeAt(g, this.camera.position.x, this.camera.position.y, this.camera.position.z); if (sv > 0) { c.fillStyle = `rgba(200,204,206,${Math.min(0.97, sv)})`; c.fillRect(0, 0, W, H); }
    // scope overlay
    if (this.isScoped()) {
      // moving or just raised: the lines swim and widen by the real inaccuracy
      const r = Math.min(W, H) * 0.46, soft = Math.min(16, Math.tan(g.inaccuracy(me) * rad) / Math.tan(this.camera.fov * rad / 2) * (H / 2) * 0.35), lw = 1.5 + soft; c.fillStyle = "#050607"; c.beginPath(); c.rect(0, 0, W, H); c.arc(cx, cy, r, 0, Math.PI * 2, true); c.fill();
      const rim = c.createRadialGradient(cx, cy, r * 0.86, cx, cy, r); rim.addColorStop(0, "rgba(5,6,7,0)"); rim.addColorStop(1, "rgba(5,6,7,0.9)"); c.fillStyle = rim; c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fill();
      for (const [w, al] of soft > 1 ? [[lw, 0.25], [lw * 0.55, 0.3], [1.5, 0.4]] : [[1.5, 0.95]]) { c.strokeStyle = `rgba(0,0,0,${al})`; c.lineWidth = w; c.beginPath(); c.moveTo(cx - r, cy); c.lineTo(cx + r, cy); c.moveTo(cx, cy - r); c.lineTo(cx, cy + r); c.stroke(); }
      c.strokeStyle = "rgba(0,0,0,0.9)"; c.lineWidth = Math.max(3, r * 0.018); c.beginPath(); for (const [x, y] of [[1, 0], [-1, 0], [0, 1]]) { c.moveTo(cx + x * r, cy + y * r); c.lineTo(cx + x * r * 0.45, cy + y * r * 0.45); } c.stroke();
    } else if (me.alive && v === me && !this.tv?.free && me.slot !== 4 && me.slot !== 5) this.drawCrosshair(c, cx, cy, me);
    // hit marker
    const ht = g.time - this.hitT; if (this.hitShow && ht < 0.25 && me.alive) { const a = 1 - ht / 0.25, s = 6 + (this.hitKill ? 4 : 0); c.strokeStyle = this.hitKill ? `rgba(255,70,60,${a})` : this.hitHead ? `rgba(255,214,90,${a})` : `rgba(255,255,255,${a})`; c.lineWidth = 2; c.beginPath(); for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { c.moveTo(cx + dx * 5, cy + dy * 5); c.lineTo(cx + dx * (5 + s), cy + dy * (5 + s)); } c.stroke(); }
    if (this.settings.soundRing && !this.tv) this.drawHeard(c, cx, cy, Math.min(W, H) * 0.23);
    // damage direction arcs
    this.dmgDirs = this.dmgDirs.filter((d) => g.time - d.t < 1.4);
    for (const d of this.dmgDirs) { const rel = d.a - this.yaw, a = 1 - (g.time - d.t) / 1.4; c.strokeStyle = `rgba(230,60,40,${a * 0.85})`; c.lineWidth = 6; c.beginPath(); c.arc(cx, cy, Math.min(W, H) * 0.18, -Math.PI / 2 - rel - 0.28, -Math.PI / 2 - rel + 0.28); c.stroke(); }
    // team mates: a small mark over everyone; the name only near the aim or close by, and names never on top of each other
    const pv = new THREE.Vector3(), tags: { x: number; y: number; d: number; n: string; col: string; a: number }[] = [];
    for (const p of g.players) {
      if (!p.alive || p.dummy || (this.tv ? !this.tv.xray || (p === v && !this.tv.free) : p === v || g.enemies(me, p))) continue;
      pv.set(p.x, p.y + p.height + 0.35, p.z).project(this.camera); if (pv.z > 1 || Math.abs(pv.x) > 1 || Math.abs(pv.y) > 1) continue;
      const sx = (pv.x * 0.5 + 0.5) * W, sy = (-pv.y * 0.5 + 0.5) * H, d = Math.hypot(p.x - v.x, p.z - v.z), off = Math.hypot(sx - cx, sy - cy) / H; tags.push({ x: sx, y: sy, d, n: p.name, col: this.team2(g.side(p)), a: this.tv ? 1 : Math.max(d < 6 ? 1 : 0, 1 - Math.max(0, off - 0.12) * 12) });
    }
    const used: [number, number, number][] = []; c.font = "650 12px system-ui, sans-serif"; c.textAlign = "center"; c.lineJoin = "round";
    for (const q of tags.sort((x, y) => x.d - y.d)) {
      const k = q.d > 25 ? 3.5 : 5; c.fillStyle = q.col; c.strokeStyle = "rgba(4,14,17,0.8)"; c.lineWidth = 2; c.beginPath(); c.moveTo(q.x - k, q.y - k * 1.2); c.lineTo(q.x + k, q.y - k * 1.2); c.lineTo(q.x, q.y); c.closePath(); c.stroke(); c.fill();
      if (q.a <= 0.05) continue; const w = c.measureText(q.n).width / 2 + 5; let y = q.y - 11; for (let i = 0; i < 6; i++) { const hit = used.find((u) => Math.abs(u[0] - q.x) < u[2] + w && Math.abs(u[1] - y) < 15); if (!hit) break; y = hit[1] - 15.5; }
      used.push([q.x, y, w]); c.globalAlpha = q.a; c.lineWidth = 3.5; c.strokeStyle = "rgba(4,14,17,0.85)"; c.strokeText(q.n, q.x, y); c.fillStyle = "#eef5f2"; c.fillText(q.n, q.x, y); c.globalAlpha = 1;
    }
    // marks of the own team
    this.pings = this.pings.filter((q) => g.time - q.t < 6);
    for (const q of this.pings) {
      pv.set(q.x, q.y + (q.foe ? 0.5 : 0.35), q.z).project(this.camera); if (pv.z > 1 || Math.abs(pv.x) > 0.98 || Math.abs(pv.y) > 0.98) continue; const sx = (pv.x * 0.5 + 0.5) * W, sy = (-pv.y * 0.5 + 0.5) * H, age = g.time - q.t, r = 8 + Math.max(0, 0.35 - age) * 40;
      c.globalAlpha = Math.min(1, (6 - age) * 1.5); c.fillStyle = q.foe ? (this.settings.colorblind ? "#ffffff" : "#ff4a3d") : "#f2c230"; c.strokeStyle = "rgba(4,14,17,0.9)"; c.lineWidth = 2; c.beginPath(); c.moveTo(sx, sy - r); c.lineTo(sx + r, sy); c.lineTo(sx, sy + r); c.lineTo(sx - r, sy); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = "#10282d"; c.font = "800 11px system-ui, sans-serif"; c.textAlign = "center"; if (q.foe && r < 10) c.fillText("!", sx, sy + 4); const s = `${q.name} · ${Math.round(Math.hypot(q.x - this.camera.position.x, q.z - this.camera.position.z))} m`; c.lineWidth = 3; c.font = "600 12px system-ui, sans-serif"; c.strokeText(s, sx, sy + r + 14); c.fillStyle = "#f4f1e4"; c.fillText(s, sx, sy + r + 14); c.globalAlpha = 1;
    }
    // planted resonator: the attack knows where it is, the defence only once somebody of the team has seen it
    const resKnown = g.side(me) === 1 || g.res.seen;
    if (g.res.state === "planted" && resKnown) { pv.set(g.res.x, g.res.y + 0.6, g.res.z).project(this.camera); if (pv.z < 1) { const sx = (pv.x * 0.5 + 0.5) * W, sy = (-pv.y * 0.5 + 0.5) * H; if (Math.abs(pv.x) < 1 && Math.abs(pv.y) < 1) { c.strokeStyle = "#5fd6ff"; c.lineWidth = 2; c.beginPath(); c.arc(sx, sy, 9 + Math.sin(g.time * 8) * 2, 0, Math.PI * 2); c.stroke(); } } }
    if (g.rescue && g.side(me) === 0 && me.alive) { // hostage somebody has found, and the way home for the one who carries
      const mark = (x: number, y: number, z: number, col: string, s: string) => { pv.set(x, y, z).project(this.camera); if (pv.z > 1 || Math.abs(pv.x) > 0.97 || Math.abs(pv.y) > 0.95) return; const sx = (pv.x * 0.5 + 0.5) * W, sy = (-pv.y * 0.5 + 0.5) * H; c.strokeStyle = "rgba(4,14,17,0.85)"; c.lineWidth = 2; c.fillStyle = col; c.beginPath(); c.arc(sx, sy, 6, 0, Math.PI * 2); c.stroke(); c.fill(); c.font = "600 12px system-ui, sans-serif"; c.textAlign = "center"; c.lineWidth = 3; const t = `${s} · ${Math.round(Math.hypot(x - this.camera.position.x, z - this.camera.position.z))} m`; c.strokeText(t, sx, sy + 20); c.fillStyle = "#f4f1e4"; c.fillText(t, sx, sy + 20); };
      if (me.carry >= 0) for (const r of this.world.m.safe ?? []) mark((r.x0 + r.x1) / 2, 1.6, (r.z0 + r.z1) / 2, "#5cf2a8", this.L("In Sicherheit", "Safe zone")); else for (const q of g.captives) if (q.seen && (q.state === "wait" || q.state === "dropped")) mark(q.x, q.y + 1.5, q.z, "#ff9a2e", this.L("Geisel", "Hostage"));
    }
    if (g.storm && g.plot) { // the tower of this round
      const q = g.plot.tower; pv.set(q.center.x, q.y + 2.6, q.center.z).project(this.camera);
      if (pv.z < 1 && Math.abs(pv.x) < 0.97 && Math.abs(pv.y) < 0.95 && Math.hypot(q.center.x - me.x, q.center.z - me.z) > 4) { const sx = (pv.x * 0.5 + 0.5) * W, sy = (-pv.y * 0.5 + 0.5) * H, o = g.tower.owner; c.strokeStyle = "rgba(4,14,17,0.85)"; c.lineWidth = 2; c.fillStyle = o === 0 || o === 1 ? this.team2(o) : "#f4f1e4"; c.beginPath(); c.moveTo(sx - 6, sy + 7); c.lineTo(sx - 6, sy - 7); c.lineTo(sx + 8, sy - 2.5); c.lineTo(sx - 4, sy + 2); c.lineTo(sx - 4, sy + 7); c.closePath(); c.stroke(); c.fill(); }
    }
    // throwing spots: a ring where to stand, once there a ring where to look and how to throw
    const list = this.helpsNow(); if (list.length || this.intro?.goal) {
      const at = (x: number, y: number, z: number): [number, number] | null => { pv.set(x, y, z).project(this.camera); return pv.z > 1 || Math.abs(pv.x) > 1.05 || Math.abs(pv.y) > 1.05 ? null : [(pv.x * 0.5 + 0.5) * W, (-pv.y * 0.5 + 0.5) * H]; }, en = this.settings.lang === "en";
      const floor = (x: number, y: number, z: number, r: number, col: string) => { c.beginPath(); let n = 0; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2, q = at(x + Math.cos(a) * r, y + 0.04, z + Math.sin(a) * r); if (!q) { n = 0; continue; } if (n++) c.lineTo(...q); else c.moveTo(...q); } c.strokeStyle = "rgba(4,14,17,0.7)"; c.lineWidth = 5; c.stroke(); c.strokeStyle = col; c.lineWidth = 2.5; c.stroke(); };
      const text = (s: string, x: number, y: number, col = "#f4f1e4", size = 12) => { c.font = `650 ${size}px system-ui, sans-serif`; c.textAlign = "center"; c.lineJoin = "round"; c.lineWidth = 3.5; c.strokeStyle = "rgba(4,14,17,0.88)"; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); };
      const dist = (h: { x: number; z: number }) => Math.hypot(h.x - me.x, h.z - me.z), here = list.filter((h) => dist(h) < ON_SPOT * 1.6 && Math.abs(h.y - me.y) < 0.8).sort((a, b) => dist(a) - dist(b)), used: [number, number][] = [];
      for (const h of [...list].sort((a, b) => dist(a) - dist(b))) {
        if (here.includes(h)) continue; const d = dist(h), col = HELP_COL[h.kind]; if (d < 30) floor(h.x, h.y, h.z, ON_SPOT, col); const q = at(h.x, h.y + (d < 30 ? 0.5 : 1.2), h.z); if (!q || used.some((u) => Math.abs(u[0] - q[0]) < 90 && Math.abs(u[1] - q[1]) < 30)) continue; used.push(q);
        c.globalAlpha = d < 12 ? 1 : Math.max(0.45, 1 - d / 90); c.fillStyle = col; c.strokeStyle = "rgba(4,14,17,0.85)"; c.lineWidth = 2; c.beginPath(); c.arc(q[0], q[1], 5, 0, Math.PI * 2); c.stroke(); c.fill(); text(en ? h.en : h.name, q[0], q[1] - 12); text(`${Math.round(d)} m`, q[0], q[1] + 19, "#c9d6d3", 11); c.globalAlpha = 1;
      }
      for (const h of here) {
        const k = Math.cos(h.pitch) * 30, q = at(this.camera.position.x - Math.sin(h.yaw) * k, this.camera.position.y + Math.sin(h.pitch) * 30, this.camera.position.z - Math.cos(h.yaw) * k), dy = Math.atan2(Math.sin(h.yaw - this.yaw), Math.cos(h.yaw - this.yaw)), hit = Math.hypot(dy * Math.cos(h.pitch), h.pitch - this.pitch) < ON_AIM && dist(h) < ON_SPOT, col = hit ? "#5cf2a8" : HELP_COL[h.kind];
        const p = POWERS.find(([v]) => v === h.power)!, how = `${h.jump ? this.L("Sprungwurf, ", "Jump throw, ") : h.duck ? this.L("geduckt, ", "crouched, ") : ""}${this.L(p[1], p[2])}${this.touchy ? ` (${h.power === THROW.far ? "✦" : h.power === THROW.short ? "◎" : "✦ + ◎"})` : ` (${h.power === THROW.far ? this.L("linke Maustaste", "left button") : h.power === THROW.short ? this.L("rechte Maustaste", "right button") : this.L("beide Maustasten", "both buttons")})`}`;
        if (q) { c.strokeStyle = "rgba(4,14,17,0.8)"; c.lineWidth = 5; c.beginPath(); c.arc(q[0], q[1], 13, 0, Math.PI * 2); c.stroke(); c.strokeStyle = col; c.lineWidth = 2.5; c.stroke(); c.fillStyle = col; c.beginPath(); c.arc(q[0], q[1], 2.5, 0, Math.PI * 2); c.fill(); text(en ? h.en : h.name, q[0], q[1] - 22, col); text(how, q[0], q[1] + 30); }
        else if (h === here[0]) { const up = h.pitch - this.pitch, a = Math.atan2(-up, -dy), r = Math.min(W, H) * 0.2; c.save(); c.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r); c.rotate(a); c.fillStyle = col; c.strokeStyle = "rgba(4,14,17,0.85)"; c.lineWidth = 2; c.beginPath(); c.moveTo(12, 0); c.lineTo(-7, -9); c.lineTo(-7, 9); c.closePath(); c.stroke(); c.fill(); c.restore(); }
        if (h.to && this.drill) floor(h.to.x, h.to.y, h.to.z, 0.5, col);
      }
      const t = this.intro?.help ? null : this.intro?.goal; if (t) { floor(t.x, t.y, t.z, 0.8, "#f2c230"); const q = at(t.x, t.y + 1.2, t.z); if (q) { c.fillStyle = "#f2c230"; c.strokeStyle = "rgba(4,14,17,0.85)"; c.lineWidth = 2; c.beginPath(); c.moveTo(q[0] - 9, q[1] - 12); c.lineTo(q[0] + 9, q[1] - 12); c.lineTo(q[0], q[1] + 2); c.closePath(); c.stroke(); c.fill(); text(`${Math.round(dist(t))} m`, q[0], q[1] - 20); } else { const dy = Math.atan2(-(t.x - me.x), -(t.z - me.z)) - this.yaw, s = Math.sin(dy) > 0 ? -1 : 1, x = cx + s * Math.min(W, H) * 0.3; c.fillStyle = "#f2c230"; c.strokeStyle = "rgba(4,14,17,0.85)"; c.lineWidth = 2; c.beginPath(); c.moveTo(x + s * 14, cy); c.lineTo(x - s * 6, cy - 11); c.lineTo(x - s * 6, cy + 11); c.closePath(); c.stroke(); c.fill(); } }
    }
    // training: grenade trajectory preview
    if (g.cfg.mode === "train" && me.slot === 4 && me.alive) { const power = me.input.fire && me.input.alt ? THROW.mid : me.input.alt ? THROW.short : THROW.far; const pts = g.predictThrow(me, power); c.strokeStyle = "rgba(242,194,48,0.85)"; c.lineWidth = 2; c.setLineDash([6, 5]); c.beginPath(); let started = false; for (const [x, y, z] of pts) { pv.set(x, y, z).project(this.camera); if (pv.z > 1) { started = false; continue; } const sx = (pv.x * 0.5 + 0.5) * W, sy = (-pv.y * 0.5 + 0.5) * H; if (!started) { c.moveTo(sx, sy); started = true; } else c.lineTo(sx, sy); } c.stroke(); c.setLineDash([]); }
    if (!this.tv) this.drawMinimap(c, W, H, g, me); if (this.drill && this.drill.spray.length > 2 && me.alive && g.time - this.drill.lastShot < 8) this.drawSpray(c, W, H, this.drill.spray);
    if (this.nadeEye.on) { const [x, y, w, h] = this.nadeEye.box; c.strokeStyle = "rgba(242,194,48,0.85)"; c.lineWidth = 2; c.strokeRect(x, y, w, h); }
    // flash
    if (me.alive && g.time < me.flashEnd) { const k = (me.flashEnd - g.time) / Math.max(0.01, me.flashEnd - me.flashStart), a = Math.min(1, k * 1.6) * Math.min(1, me.flashPower * 1.3); c.fillStyle = this.settings.darkFlash ? `rgba(10,14,16,${a})` : `rgba(255,255,250,${a})`; c.fillRect(0, 0, W, H); if (this.burnt === 2 && k < 0.85) { c.globalAlpha = Math.min(1, (0.85 - k) * 4) * Math.min(1, k * 2.2) * 0.5 * Math.min(1, me.flashPower * 1.3); c.drawImage(this.ghost, 0, 0, W, H); c.globalAlpha = 1; } } else if (this.burnt === 2) this.burnt = 0;
  }
  private drawCrosshair(c: CanvasRenderingContext2D, cx: number, cy: number, me: Player) {
    const ch = this.settings.crosshair, g = me.gun(); if (!g) return; if (ch.recoil) { const k = this.overlay.clientHeight / 2 / Math.tan(this.camera.fov * rad / 2) * rad; cy -= me.punchP * k * 0.9; cx += me.punchY * k * 0.9; }
    drawCross(c, ch, cx, cy, ch.dynamic ? Math.min(40, this.game!.inaccuracy(me) * 3.2) : 0, WEAPONS[g.id].kind === "knife");
    if (this.settings.showSpread) { const r = Math.tan(this.game!.inaccuracy(me) * rad) / Math.tan(this.camera.fov * rad / 2) * (this.overlay.clientHeight / 2); c.strokeStyle = "rgba(255,255,255,0.35)"; c.lineWidth = 1; c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke(); }
  }
  /** Recoil: pale = where the weapon went, gold = the way the mouse should have taken, green = the way it took. */
  private drawSpray(c: CanvasRenderingContext2D, W: number, H: number, s: Drill["spray"]) {
    const slim = W < 700 && H > W, h = slim ? 120 : Math.min(220, H * 0.3), w = h * 0.8, x = H < 520 ? 160 : 14, y = H < 520 ? 60 : slim ? 146 : 226; let top = 4; for (const q of s) top = Math.max(top, Math.abs(q.up) * 1.15, Math.abs(q.right) * 2.3, Math.abs(q.mouseUp) * 1.15, Math.abs(q.mouseRight) * 2.3); const k = h * 0.44 / top, cx = x + w / 2, cy = y + h / 2;
    c.save(); c.fillStyle = "rgba(4,14,17,0.72)"; c.fillRect(x, y, w, h + 22); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.strokeStyle = "rgba(255,255,255,0.12)"; c.lineWidth = 1; c.beginPath(); c.moveTo(cx, y); c.lineTo(cx, y + h); c.moveTo(x, cy); c.lineTo(x + w, cy); c.stroke();
    const line = (f: (q: Drill["spray"][number]) => [number, number], col: string, dots: boolean) => { c.strokeStyle = c.fillStyle = col; c.lineWidth = 2; c.beginPath(); c.moveTo(cx, cy); for (const q of s) { const [a, b] = f(q); c.lineTo(cx + a * k, cy - b * k); } c.stroke(); if (dots) for (const q of s) { const [a, b] = f(q); c.fillRect(cx + a * k - 2, cy - b * k - 2, 4, 4); } };
    line((q) => [q.right, q.up], "rgba(244,241,228,0.55)", true); line((q) => [-q.right, -q.up], "#f2c230", false); line((q) => [q.mouseRight, q.mouseUp], "#5cf2a8", false); c.restore();
    const l = s[s.length - 1], off = Math.hypot(l.right + l.mouseRight, l.up + l.mouseUp); c.font = "600 12px system-ui, sans-serif"; c.textAlign = "center"; c.fillStyle = "#f4f1e4"; c.fillText(this.L(`Abweichung ${off.toFixed(1).replace(".", ",")}°`, `Off by ${off.toFixed(1)}°`), cx, y + h + 16);
  }
  private drawMinimap(c: CanvasRenderingContext2D, W: number, H: number, g: Game, me: Player) {
    const o = this.settings.radar, z = hudSize(this.settings), size = (W < 600 ? 96 : Math.min(210, Math.max(120, Math.min(W, H) * 0.24))) * z, x0 = 14 * z, y0 = 14 * z, v = this.viewer()!, k = 2.6 / 3 * o.zoom, mm = this.mapView.minimapUp && v.y > this.world.m.deck! * 0.62 ? this.mapView.minimapUp : this.mapView.minimap, half = size / 2, own = me.alive ? me : v, turn = o.fixed ? 0 : this.yaw;
    const shape = () => { c.beginPath(); if (o.square) c.rect(x0, y0, size, size); else c.arc(x0 + half, y0 + half, half, 0, Math.PI * 2); };
    c.save(); shape(); c.fillStyle = `rgba(6,22,26,${o.back})`; c.fill(); c.clip();
    c.translate(x0 + half, y0 + half); c.rotate(turn); c.scale(k, k);
    const px = own.x * 3, pz = own.z * 3; c.globalAlpha = Math.min(1, 0.35 + o.back * 0.85); c.drawImage(mm, -px, -pz); c.globalAlpha = 1;
    // how far the own steps carry right now: only while they can be heard at all
    if (me.alive && me.onGround && !me.input.walk && me.crouch < 0.5 && me.speed() > 2) { c.beginPath(); c.arc(0, 0, HEAR.step * 3, 0, Math.PI * 2); c.strokeStyle = "rgba(244,241,228,0.4)"; c.lineWidth = 1.5 / k; c.setLineDash([5 / k, 5 / k]); c.stroke(); c.setLineDash([]); }
    // a round dot on the same storey, a triangle up or down on another
    const R = 6 / Math.sqrt(o.zoom), dot = (x: number, z: number, col: string, r: number, ring = false, dy = 0) => {
      c.save(); c.translate(x * 3 - px, z * 3 - pz); c.rotate(-turn); c.beginPath(); if (Math.abs(dy) > 2) { const s = dy > 0 ? -1 : 1; c.moveTo(0, s * r * 1.3); c.lineTo(r * 1.15, -s * r * 0.8); c.lineTo(-r * 1.15, -s * r * 0.8); c.closePath(); } else c.arc(0, 0, r, 0, Math.PI * 2);
      c.fillStyle = col; c.fill(); if (ring) { c.strokeStyle = "#fff"; c.lineWidth = 2; c.stroke(); } c.restore(); };
    for (const q of g.clouds) if (q.kind === "nebel" && q.cells.length) dot(q.x, q.z, "rgba(210,218,222,0.5)", GRENADES.nebel.radius * 2.4); else if (q.kind === "brand") dot(q.x, q.z, "rgba(255,130,40,0.55)", GRENADES.brand.radius * 3);
    for (const p of g.players) {
      if (!p.alive || p === me || p.dummy && g.cfg.mode !== "train") continue; const friend = !g.enemies(me, p), age = g.time - (this.spotted.get(p.id) ?? -99);
      if (!friend && age > 5) continue; const red = this.settings.colorblind ? "#ffffff" : "#ff3b30";
      if (friend) { dot(p.x, p.z, this.team2(g.side(p)), R, false, p.y - own.y); if (p.resonator) dot(p.x, p.z, "#5fd6ff", R * 0.5); const sx = p.x * 3 - px - Math.sin(p.yaw) * R * 1.9, sz = p.z * 3 - pz - Math.cos(p.yaw) * R * 1.9; c.beginPath(); c.arc(sx, sz, R * 0.38, 0, Math.PI * 2); c.fill(); continue; }
      if (age < 0.6) { this.lastAt.set(p.id, [p.x, p.z, p.y]); dot(p.x, p.z, red, R, true, p.y - own.y); continue; }
      const l = this.lastAt.get(p.id); if (!l) continue; c.save(); c.globalAlpha = (5 - age) / 5; c.translate(l[0] * 3 - px, l[1] * 3 - pz); c.rotate(-turn); c.fillStyle = red; c.font = `800 ${Math.round(R * 2.6)}px system-ui, sans-serif`; c.textAlign = "center"; c.fillText("?", 0, R); c.restore(); // last known place
    }
    for (const q of this.pings) dot(q.x, q.z, q.foe ? "#ff4a3d" : "#f2c230", R + Math.sin(g.time * 7) * 2, true);
    if (g.side(me) === 1 ? g.res.state === "planted" || g.res.state === "dropped" || g.res.state === "carried" : g.res.seen && (g.res.state === "planted" || g.res.state === "dropped")) dot(g.res.x, g.res.z, "#5fd6ff", 5, true);
    if (g.plot) { const r = g.plot.tower.rect, o = g.tower.owner; c.strokeStyle = o === 0 || o === 1 ? this.team2(o) : "#f4f1e4"; c.lineWidth = 2 / k; c.strokeRect(r.x0 * 3 - px, r.z0 * 3 - pz, (r.x1 - r.x0) * 3, (r.z1 - r.z0) * 3); }
    // hostages: the rescuers see what the team has found, the guards the rooms and a dropped one somebody has seen
    if (g.rescue) { const s1 = g.side(me) === 1; for (const r of this.world.m.safe ?? []) { c.strokeStyle = "#5cf2a8"; c.lineWidth = 2 / k; c.strokeRect(r.x0 * 3 - px, r.z0 * 3 - pz, (r.x1 - r.x0) * 3, (r.z1 - r.z0) * 3); } for (const q of g.captives) if (q.state === "wait" ? s1 || q.seen : q.state === "dropped" ? !s1 || q.known : false) dot(q.x, q.z, "#ff9a2e", R, true, q.y - own.y); }
    c.restore();
    // own arrow in the centre, frame and compass
    c.save(); c.translate(x0 + half, y0 + half); if (o.fixed) c.rotate(-this.yaw); c.fillStyle = "#f2c230"; c.beginPath(); c.moveTo(0, -9); c.lineTo(6, 6); c.lineTo(0, 3); c.lineTo(-6, 6); c.closePath(); c.fill(); c.restore();
    shape(); c.strokeStyle = "rgba(242,194,48,0.55)"; c.lineWidth = 2; c.stroke();
    if (!o.square) { c.strokeStyle = "rgba(242,194,48,0.35)"; c.lineWidth = 1; for (let i = 0; i < 36; i++) { const a = i * Math.PI / 18 + turn, r1 = half - (i % 9 === 0 ? 9 : 4); c.beginPath(); c.moveTo(x0 + half + Math.sin(a) * r1, y0 + half - Math.cos(a) * r1); c.lineTo(x0 + half + Math.sin(a) * half, y0 + half - Math.cos(a) * half); c.stroke(); } }
  }
  /** Snapshot for the React HUD (polled ~15×/s). */
  hud() {
    const g = this.game, me = this.me; if (!g || !me) return null;
    const v = this.viewer()!, gun = v.gun(), d = gun ? WEAPONS[gun.id] : null;
    const left = g.phase === "buy" ? g.phaseEnd - g.time : g.phase === "live" ? g.phaseEnd - g.time : g.phase === "planted" ? g.res.fuseEnd - g.time : g.phase === "end" ? g.phaseEnd - g.time : 0;
    const top = g.world.m.floodTop, flood = g.floodLevel < -2 ? 0 : Math.max(0, Math.min(1, (g.floodLevel - (top - 0.5)) / 0.5));
    const mySide = g.side(me);
    return {
      arena: g.arena, ffa: g.ffa, pad: this.frameT - this.padT < 8, place: g.place(me), points: g.tally(me), kills: me.stats.kills, top: Math.max(0, ...g.players.filter((p) => p !== me).map((p) => p.stats.kills)),
      charge: gun?.id === "zitterrochen" && !gun.ammo ? Math.max(0, Math.ceil((gun.part ?? 0) - g.time)) : 0, shock: !!v.shock,
      ladder: g.cfg.mode === "ladder" ? { n: g.stage(me) + 1, of: LADDER.length, next: LADDER[g.stage(me) + 1] ? WEAPONS[LADDER[g.stage(me) + 1]].name : "" } : null,
      crew: g.arena ? [] : [...g.players].filter((p) => !p.dummy).map((p) => ({ id: p.id, name: p.name, alive: p.alive, hp: Math.max(0, Math.round(p.hp)), mine: p.squad === me.squad, me: p === me, person: !p.bot, res: p.squad === me.squad && p.resonator, w: p.squad === me.squad && p.alive ? (p.primary ?? p.secondary)?.id ?? "" : "" })),
      warm: g.warm ? { ready: g.players.filter((p) => !p.bot && p.ready).length, of: g.players.filter((p) => !p.bot && !p.dummy).length, me: me.ready } : null, pause: g.pauseEnd > g.time ? g.pauseEnd - g.time : 0, breaks: g.timeouts[me.squad],
      vote: g.vote && g.vote.squad === me.squad ? { kind: g.vote.kind, by: g.byId(g.vote.by)?.name ?? "", target: g.byId(g.vote.target)?.name ?? "", yes: g.vote.yes.length, no: g.vote.no.length, left: Math.max(0, g.vote.end - g.time), can: !g.vote.yes.includes(me.id) && !g.vote.no.includes(me.id) && g.vote.target !== me.id } : null,
      bonus: g.bonus && g.bonus.until > g.time ? { id: g.bonus.id, left: g.bonus.until - g.time, have: me.primary?.id === g.bonus.id || me.secondary?.id === g.bonus.id } : null, cards: g.sets && g.phase === "buy" && me.cards.length ? { of: me.cards, on: me.card } : null,
      recap: !me.alive && this.track.recap && g.time - this.track.recap.t < 7 ? this.track.recap : null, medals: this.track.medals.filter((m) => g.time - m.t < 2.8).slice(-2),
      orders: this.canSay ? { say: this.sayPage, open: this.ordersUntil > g.time, list: this.orderList(), on: this.orderOn } : null,
      mode: g.cfg.mode, phase: g.phase, left: Math.max(0, left), round: g.round, score: [g.score[me.squad], g.score[1 - me.squad]] as [number, number], mySide,
      aliveMine: g.players.filter((p) => p.alive && p.squad === me.squad && !p.dummy).length, aliveEnemy: g.players.filter((p) => p.alive && p.squad !== me.squad && !p.dummy).length,
      hp: Math.max(0, Math.round(v.hp)), armor: Math.round(v.armor), helmet: v.helmet, kit: v.kit, money: me.money, name: v.name, spectating: v !== me, alive: me.alive,
      perMag: d ? (d.shellReload ? 1 : d.mag) : 0, quiet: v.relQuiet, fn: d?.fn && gun ? (d.fn === "burst" ? (gun.fn ? this.L("Feuerstoß", "Burst") : "") : gun.fn ? this.L("ohne Dämpfer", "unsilenced") : "") : "", weapon: d ? (gun!.id === "messer" ? this.L(KNIVES[readLook(gun!.skin).form]?.name ?? d.name, KNIVES[readLook(gun!.skin).form]?.en ?? d.name) : d.name) + this.lookName(gun) : v.slot === 4 ? (v.nade ? GRENADES[v.nade].name : "") : v.slot === 5 ? "Resonator" : "", kind: d?.kind ?? "", ammo: gun && d && d.mag ? gun.ammo : -1, reserve: gun && d && d.mag ? gun.reserve : -1, mag: d?.mag ?? 0, reloading: v.reloading,
      slot: v.slot, primary: v.primary ? WEAPONS[v.primary.id].name : "", secondary: v.secondary ? WEAPONS[v.secondary.id].name : "", nades: [...v.nades], resonator: v.resonator,
      storm: g.plot ? { front: g.front, of: g.row.length, final: g.final, name: this.settings.lang === "en" ? g.plot.en : g.plot.name, owner: g.tower.owner, by: g.tower.by, take: g.tower.take, both: g.tower.both, mine: me.squad, on: me.alive && g.onTower(me) } : null,
      zone: g.world.zoneName(v.x, v.z, this.settings.lang === "en", v.y), flood, res: g.res.state, held: g.captives.map((q) => ({ site: q.site, state: !q.seen && g.side(me) === 0 && q.state === "wait" ? "lost" as const : q.state === "carried" && g.side(me) === 1 ? "gone" as const : q.state })), carry: me.carry >= 0, captiveHere: !!g.captiveAt(me), resSite: g.res.site,
      plant: me.planting > 0 ? Math.min(1, (g.time - me.planting) / TIMES.plant) : 0, defuse: me.defusing > 0 ? Math.min(1, (g.time - me.defusing) / (g.rescue ? me.kit ? RESCUE.takeKit : RESCUE.take : me.kit ? TIMES.defuseKit : TIMES.defuse)) : 0,
      takeover: this.spectating() && g.canTake(me, this.spectate)?.id === this.spectate ? g.byId(this.spectate)!.name : null,
      drill: this.drill ? { pose: this.drill.pose, own: this.drill.own.length, fly: this.noclip, react: this.drill.react ? { state: this.drill.react.state, n: this.drill.react.n, early: this.drill.react.early, shots: [...this.drill.react.shots], hits: [...this.drill.react.hits] } : null } : null,
      door: me.alive && g.phase !== "buy" ? ((i) => (i < 0 ? 0 : g.world.state[i] ? 2 : 1))(g.doorAt(me)) : 0, inSite: !!g.world.site(me.x, me.z, me.y), sites: g.world.m.sites.length, canBuy: g.canBuy(me), buyLeft: Math.max(0, g.buyLeft()), resHere: g.res.state === "planted" && Math.hypot(me.x - g.res.x, me.z - g.res.z) < 1.4, killfeed: this.killfeed.filter((k) => g.time - k.t < 7), radio: this.radio.filter((r) => g.time - r.t < 6),
      banner: this.banner && g.time - this.banner.t < (g.phase === "end" || g.phase === "buy" ? 6 : 3.5) ? this.banner : null, captions: this.settings.captions && !this.tv ? this.ears.captions(g.time, this.camera.position, this.yaw) : [], fps: this.fps, net: this.guest ? { rtt: Math.round(this.guest.rtt * 1000), buf: Math.round(this.guest.delay * 1000), quiet: this.guest.quiet(performance.now() / 1000), fixes: this.guest.fixes } : null, intro: this.intro ? { id: this.intro.id, at: this.intro.at, have: this.intro.have, need: this.intro.need, note: this.intro.note, ok: this.intro.solved >= 0, done: this.intro.done, secs: this.intro.seconds, left: this.intro.left, skipped: this.intro.skipped } : null, ownThrow: !!this.throws?.last, time: g.time, xp: this.profile.xp + this.xpGain, dmLimit: g.dmLimit,
      nearDrop: g.drops.some((dr) => dr.gun && Math.hypot(dr.x - me.x, dr.z - me.z) < 1.2),
    };
  }
}
export type Hud = NonNullable<ReturnType<Engine["hud"]>>;
export { WNAME };
