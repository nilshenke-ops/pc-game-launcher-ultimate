// What every part of the world shares: the engine, the state of the game as last heard, clocks and little questions (who, where, when).
import { Sports } from "./sport";
import type { Wonders } from "./explore";
import type { Gull } from "./birds";
import * as THREE from "three";
import { TIMING, PLAYER, SONG, TICK_HZ, type DuetId } from "../../shared/balance";
import { buildLevel } from "../../shared/halls";
import { hallY, inBoat, lobbyLevel, type Level } from "../../shared/level";
import { newBody, waterLevel, type Body, type Input, type MoveMods } from "../../shared/movement";
import { type GameState, type Look } from "../../shared/protocol";
import { type Language } from "../i18n";
import { settings, useSettings } from "../settings";
import { fancy, type Level as Detail } from "../graphics";
import { setUi, ui, type Overlay } from "../store";
import { groundAt } from "../ground";
import { type Net } from "../net";
import type { Assets } from "./assets";
import { Avatar, Hands } from "./avatar";
import { Extras } from "./extras";
import { Fx } from "./fx";
import { InputManager, type Action } from "./input";
import { Play } from "./play";
import { Moments } from "./moments";
import { Guests, type LooseGuest } from "./guests";
import { haloTexture, solid, waterMaterial } from "./materials";
import { Ship } from "./ship";
import { Gadgets, type Who } from "./gadgets";
import { LOOKS_OF } from "./paint";
import { Stage, type StageKind } from "./stage";
import { type TableView } from "./tables";
import { Sheets } from "./tableview";
import type { Sound } from "./audio";
import { Voice } from "./voice";


export const DT = 1 / TICK_HZ, HIST = 128;
export interface Snap { t: number; x: number; y: number; z: number; yaw: number; pitch: number; flags: number; emote: string; vx: number; vz: number; vy: number }
export interface Remote { snaps: Snap[]; avatar: Avatar; x: number; y: number; z: number; yaw: number; step: number; grounded: boolean; bubbleUntil: number; voiceAt: number; emote: string; /** bubbles until then */ blubs: number }
export interface PropView { mesh: THREE.Mesh; snaps: { t: number; x: number; y: number; z: number }[]; held: string; kind: string; x: number; y: number; z: number; /** when the last bite was taken */ bite?: number }
export interface Sent { seq: number; mx: number; mz: number; yaw: number; pitch: number; bits: number; at: number; x: number; y: number; z: number; vx: number; vy: number; vz: number; coyote: number; jb: number; grounded: boolean }
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const lerpAngle = (a: number, b: number, k: number) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return a + d * k; };
/** Colours of the air: harbour in the evening, promenade, engine world, ballroom, vault under the sea */
export interface Air { fog: string; sky: string; ground: string; light: number; near: number; far: number }
export const AIR: Record<"harbour" | "lobby" | "captain", Air> = { harbour: { fog: "#5F6F86", sky: "#E8C6B8", ground: "#5C4A48", light: 1.5, near: 26, far: 110 }, lobby: { fog: "#12424B", sky: "#BFE6E6", ground: "#8A6B50", light: 1.9, near: 14, far: 50 }, captain: { fog: "#12424B", sky: "#FFE2C0", ground: "#6B5340", light: 1.9, near: 20, far: 60 } };
export const AIR_OF: Air[] = LOOKS_OF.map((l) => ({ fog: l.fog, sky: l.sky[0], ground: l.ground, light: l.light, near: 30, far: 120 }));
export const PROP_Y: Record<string, number> = { ball: -0.3, crate: -0.37, bottle: -0.2, soda: -0.2, pretzel: -0.18 };

export const RED = new THREE.Color("#FF3B24");
export const WATCH = ["sharp", "shadows", "particles", "bright"] as const;
export const HARBOUR_CLOSE: Overlay[] = ["office", "shop", "wardrobe", "press", "board", "plan", "book", "cards", "bets", "duel"];
export function playingWater(s: GameState | null, left: number, hall: number, halls: number) { return s?.phase === "round" ? waterLevel(left, s.roundSeconds, hall, halls) : hallY(hall) - 1; }
export abstract class WorldBase {
  protected abstract environment(): THREE.Texture;
  protected abstract finish(): void;
  abstract action(a: Action): void;
  abstract work(k: number): void;
  protected abstract setLevel(key: string, level: Level, kind: StageKind): void;
  protected abstract lateRooms(): void;
  protected abstract redress(): void;
  net: Net | null = null;
  input: InputManager;
  voice: Voice;
  fx: Fx;
  protected ship: Ship | null = null; protected stage: Stage; protected sheets = new Sheets(); protected kind: StageKind = "run";
  protected levelKey = "";
  protected level: Level = lobbyLevel();
  protected mat; protected lampMat; protected flashMat;
  protected halo = haloTexture();
  protected water: THREE.Mesh; protected waterMat: THREE.ShaderMaterial;
  protected hemi: THREE.HemisphereLight; protected key: THREE.SpotLight;
  protected hands: Hands | null = null;
  protected self: Avatar | null = null;
  protected remotes = new Map<string, Remote>();
  protected props = new Map<string, PropView>();
  protected views = new Map<string, TableView>();
  play: Play;
  protected chores = new Map<string, { mesh: THREE.Mesh; pos: THREE.Vector3; kind: string; spray: number }>();
  protected extras: Extras | null = null;
  protected sports!: Sports; protected wonders: Wonders | null = null; /** looks through this telescope, -1 = none */ protected scope = -1;
  protected gulls: { bird: Gull; t: number; at?: THREE.Vector3 }[] = [];
  protected finaleLever: THREE.Group | null = null;
  // prediction
  protected body: Body = newBody(0, 0, 2.5);
  protected hist: Sent[] = Array.from({ length: HIST }, () => ({ seq: -1, mx: 0, mz: 0, yaw: 0, pitch: 0, bits: 0, at: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, coyote: 0, jb: 0, grounded: true }));
  protected seq = 0; protected acc = 0; protected outbox: [number, number, number, number, number, number, number][] = [];
  protected inp: Input = { seq: 0, mx: 0, mz: 0, yaw: 0, run: false, jump: false, crouch: false };
  protected mods: MoveMods = { water: -1, boots: false, frozen: false, float: false };
  protected off = new THREE.Vector3(); protected prevPos = new THREE.Vector3();
  protected myEmote = ""; protected myEmoteUntil = 0; protected lookSent = 0; protected lastYaw = 0; protected lastPitch = 0;
  // clock
  protected offset: number | null = null;
  protected waterNow = -1; protected eyeY: number = PLAYER.eye; protected roll = 0; protected sirenAt = 0; protected shake = 0; protected bob = 0; protected stepAt = 0; protected wasGround = true;
  protected power = 1; protected focusAt = 0; protected holding = ""; protected underwater = false; protected beatN = -1; protected time = 0; protected fpsN = 0; protected fpsT = 0; protected sinkAt = 0; protected orbit = 0; protected lamp = new THREE.Vector3(0, 3, 0);
  protected slow = 0; dpr = 1;
  corrections = 0;
  protected v = new THREE.Vector3(); protected v2 = new THREE.Vector3();
  protected disposed = false;

  constructor(protected gl: THREE.WebGLRenderer, protected scene: THREE.Scene, protected camera: THREE.PerspectiveCamera, protected assets: Assets, protected sound: Sound, protected quality: Detail, protected setDpr: (d: number) => void) {
    this.mat = solid(quality); this.lampMat = solid(quality, true); this.flashMat = solid(quality);
    gl.toneMapping = THREE.NeutralToneMapping; 
    gl.shadowMap.type = THREE.PCFShadowMap;
    scene.background = new THREE.Color("#0A2A31");
    scene.fog = new THREE.Fog("#12424B", 14, 50);
    if (fancy(quality)) scene.environment = this.environment();
    scene.environmentIntensity = 0.62;
    this.hemi = new THREE.HemisphereLight("#A5D8D8", "#6B5340", 1.5);
    this.key = new THREE.SpotLight("#FFD7A0", 60, 16, 1.15, 0.75, 1.4);
    this.key.shadow.bias = -0.002; this.key.shadow.normalBias = 0.03; this.key.shadow.camera.near = 0.4; this.key.shadow.camera.far = 14;
    scene.add(this.hemi, this.key, this.key.target);
    this.waterMat = waterMaterial();
    const geo = new THREE.PlaneGeometry(40, 30, fancy(quality) ? 60 : 24, fancy(quality) ? 44 : 18); geo.rotateX(-Math.PI / 2);
    this.water = new THREE.Mesh(geo, this.waterMat); this.water.renderOrder = 2; this.water.visible = false;
    this.fx = new Fx(assets, this.mat);
    this.finish(); this.unwatch = useSettings.subscribe((a, b) => { if (WATCH.some((k) => a[k] !== b[k])) this.finish(); });
    this.sports = new Sports(assets, this.mat, this.quality, scene, (n, x, y, z, gain, rate) => this.sound.play(n, new THREE.Vector3(x, y, z), { gain, rate }));
    this.stage = new Stage(assets, this.mat, this.fx); this.stage.onSound = (n, x, y, z) => this.sound.play(n, new THREE.Vector3(x, y, z));
    this.moments = new Moments(scene); this.gadgets = new Gadgets(scene, assets, this.mat, this.fx);
    this.guests = new Guests(this.mat, (kind, p) => this.sound.play("blub", p, { rate: { fish: 1.3, crab: 0.95, gull: 1.7, salt: 0.6, seal: 0.75 }[kind] })); scene.add(this.guests.root);
    scene.add(this.water, this.fx.root, this.stage.root);
    camera.near = 0.1; camera.far = 120; camera.rotation.order = "YXZ"; // a nearer near plane costs depth accuracy: far flat things would shimmer
    this.input = new InputManager(gl.domElement, (a) => this.action(a), (k) => this.work(k));
    this.play = new Play({ camera, input: this.input, views: this.views, level: () => this.level, body: () => this.body, send: (m) => this.net?.send(m), sound: (n, a, o) => this.sound.play(n, a ?? null, o), now: () => this.serverNow(),
      reach: (at, hold) => this.hands?.reach(this.camera.worldToLocal(this.v2.copy(at)), hold) }, scene);
    this.input.table = this.play;
    this.voice = new Voice((m) => this.net?.send(m), sound);
    this.setLevel("attract", buildLevel(4, 3), "run");
    this.lateRooms();
    void assets.extra(import.meta.env.BASE_URL, "clothes").then(() => { if (!this.disposed) this.redress(); }, () => undefined);
    if (localStorage.getItem("pgl.absaufen.debug") === "1") (window as unknown as { __absaufen: unknown }).__absaufen = { world: this, ui, setUi, setLang: (lang: Language) => useSettings.getState().set({ lang }) };
  }

  protected unwatch: () => void;

  protected roomTry = 0;
  protected trying: Partial<Look> | null = null;

  protected syncClock(serverNow: number) {
    const o = performance.now() / 1000 - serverNow;
    // follow the fastest messages; drift back slowly if the line gets worse for good
    this.offset = this.offset === null || o < this.offset || o - this.offset > 1.5 ? o : this.offset + (o - this.offset) * 0.004;
  }
  private frameAt = 0; private shown: number | null = null;
  /** One moment for everything that is drawn in one picture; the clock never jumps, it only runs a little faster or slower. */
  protected tick(dt: number) { this.frameAt = performance.now() / 1000; if (this.offset === null) { this.shown = null; return; } const d = this.offset - (this.shown ?? this.offset); this.shown = this.shown === null || Math.abs(d) > 0.4 ? this.offset : this.shown + Math.max(-dt * 0.04, Math.min(dt * 0.04, d)); }
  serverNow() { const real = performance.now() / 1000, at = real - this.frameAt < 0.1 ? this.frameAt : real; return at - (this.shown ?? this.offset ?? at); }
  protected timeLeft() { const s = ui().state; return s ? (s.phase === "round" && s.rules.minutes && !s.frozen ? Math.max(0, s.timeLeft - Math.max(0, this.serverNow() - s.now)) : s.timeLeft) : 360; }
  /** Share of the round that is left; without a clock it is always early. */
  protected share() { const s = ui().state; return s?.roundSeconds ? this.timeLeft() / s.roundSeconds : 1; }
  protected lifeSent = false;
  /** Who you are carrying right now. */
  protected load() { const you = ui().you; return ui().state?.players.find((p) => p.carriedBy?.includes(you)); }
  protected riding() { const s = ui().state; return s?.phase === "harbour" && !!s.departAt && this.serverNow() > s.departAt - TIMING.ride; }

  protected posOf(pid?: string): THREE.Vector3 | null {
    if (!pid) return null;
    if (pid === ui().you) return this.v2.set(this.body.x, this.body.y + 1, this.body.z).clone();
    const r = this.remotes.get(pid);
    return r ? new THREE.Vector3(r.x, r.y + 1, r.z) : null;
  }
  protected tableOf(id?: string): THREE.Vector3 | null {
    const s = id ? this.level.tables.find((t) => t.id === id) : undefined;
    return s ? new THREE.Vector3(s.x, s.y + 1.2, s.z) : null;
  }
  /** Eyes of a person; your own ones are the camera, unless the picture shows you from outside. */
  protected who(pid: string): Who { return () => { if (pid === ui().you) return { x: this.body.x, y: this.body.y, z: this.body.z, yaw: this.input.yaw, eye: this.camera.position.y, cam: this.isMenuView() ? undefined : this.camera }; const r = this.remotes.get(pid); return r ? { x: r.x, y: r.y, z: r.z, yaw: r.yaw, eye: r.y + PLAYER.eye } : null; }; }
  protected sirens: { at: THREE.Vector3; until: number; lamp?: THREE.Mesh }[] = [];
  protected tense = false; protected beat = 0; protected hushUntil = 0; protected gloomUntil = 0; protected cheerUntil = 0; protected beams: THREE.Mesh[] = [];
  protected party: { at: THREE.Vector3; until: number; rain: number } | null = null;
  protected shotOf: { table: string; amount: number } | null = null;
  /** The biggest win of the round gets a picture for the ship's paper. It stays in the memory of this page. */
  protected nameOf(pid?: string) { return ui().state?.players.find((p) => p.id === pid)?.name ?? "?"; }
  protected whereIs(pid?: string) { return () => (pid === ui().you ? this.body : this.remotes.get(pid ?? "") ?? null); }
  protected watchYaw = 0;

  protected colorOf(pid?: string) { const c = ui().state?.players.find((p) => p.id === pid)?.color ?? 0; return ["#F2694B", "#D9A441", "#4FB3AC", "#F6E7C8", "#8FB8DE", "#C85C8E", "#7BA05B", "#8F93D0", "#7A93A8", "#B4DC6A", "#D9805F", "#BBA6E6"][c]; }

  protected lastPush = 0;
  protected song() { const you = ui().you, now = this.serverNow(); return ui().state?.auras.find((a) => a.pid === you && a.kind === "mic" && a.until > now); }
  singing() { return !!this.song(); }
  /** Seconds since the last beat of the song. */
  beatAge() { const a = this.song(); return a ? (SONG.beat - ((a.until - this.serverNow()) % SONG.beat)) % SONG.beat : 0; }

  protected duets: { a: string; b: string; kind: DuetId; t: number; pair?: number[]; hit: boolean }[] = [];
  protected spots: { x: number; y: number; z: number }[] = [];
  protected people() { this.spots.length = 0; if (this.kind === "harbour") { this.spots.push(this.body); for (const r of this.remotes.values()) this.spots.push(r); } return this.spots; }
  protected heldBy(pid: string) { for (const p of this.props.values()) if (p.held === pid) return p.kind; }
  protected near(pid: string) { const f = this.feetOf(pid); return !!f && Math.abs(f.y - this.body.y) < 7; }
  protected feetOf(pid: string) { if (pid === ui().you) return this.body; return this.remotes.get(pid) ?? null; }
  protected takePhoto = -1; protected voiceTick = 0;
  protected focusTick = 0;
  protected isMenuView() { const s = ui().state, u = ui(); return !s || (s.phase === "lobby" && !u.explore) || (s.phase === "result" && !u.tucked) || s.phase === "coin" || s.phase === "sinking" || this.mirror(); }
  /** In front of the clothes chest you see yourself. */
  protected mirror() { const u = ui(); return u.overlay === "wardrobe" && u.state?.phase === "harbour"; }
  previewYaw = 0.12;

  protected ground(x: number, y: number, z: number) { return groundAt(this.kind, x, y, inBoat(x, z), z); }

  protected moments: Moments; protected gadgets: Gadgets; protected myFlags = 1; protected handsOn = false;
  protected guests: Guests; protected loose = new Map<string, LooseGuest>(); protected seats: { x: number; y: number; z: number }[] = [];
  protected tumbling = false; protected carried = false; protected fallAt = -9; protected fallRoll = 0; protected jumpWas = false;
  protected camY = -99; protected swimLift = 0;
  protected lean = new THREE.Vector3(); protected leanTo = new THREE.Vector3();

  /** Turning the crank of the till; sitting down in the press. */
  protected crank = 0; protected seated = false;

  /** Watches the frame rate; in automatic mode the picture resolution follows it. */
  protected measure(dt: number) {
    this.fpsN++; this.fpsT += dt;
    if (this.fpsT < 2) return;
    const fps = this.fpsN / this.fpsT; this.fpsN = 0; this.fpsT = 0;
    if (settings().fps) setUi({ fps: Math.round(fps) });
    const c = settings();
    if (c.quality !== "auto" || c.sharp || document.hidden) return;
    const min = 0.75;
    if (fps < (c.limit === 30 ? 24 : 38) && this.dpr > min) { if (++this.slow >= 2) { this.slow = 0; this.dpr = Math.max(min, this.dpr * 0.8); this.setDpr(this.dpr); if (this.dpr <= 0.8 && c.shadows === "auto") this.key.castShadow = false; } } else this.slow = 0;
  }
  stats() { const i = this.gl.info; return { calls: i.render.calls, triangles: i.render.triangles, geometries: i.memory.geometries, textures: i.memory.textures, corrections: this.corrections, dpr: this.dpr, frames: i.render.frame, shadows: this.key.castShadow ? this.key.shadow.mapSize.x : 0, blobs: this.fx.inUse, exposure: this.gl.toneMappingExposure, smooth: !!this.gl.getContext().getContextAttributes()?.antialias }; }
  protected guideAt: { x: number; y: number; z: number } | null = null; protected guideMark: THREE.Mesh | null = null;
  position() { return { x: this.body.x, y: this.body.y, z: this.body.z }; }
}
