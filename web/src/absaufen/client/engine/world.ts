// The running game in 3D: receives snapshots, predicts your own movement, interpolates everybody else
// and draws the ship. Called once per frame by React Three Fiber; never causes React renders itself.
import * as THREE from "three";
import { thingGeometry } from "./things";
import { bonusPay, ITEMS, PART_IDS, listing, TIMING, CROWD, wageNow, EMOTE_TIME, EMOTES, EVENTS, isDuet, INTERP_MS, MOMENTS, PLAYER, sectionOf, SONG, TICK_HZ, type ChoreId, type DuetId, type EmoteId, type ItemId } from "../../shared/balance";
import { buildLevel } from "../../shared/halls";
import { CABIN, FINALE_Y, HALLS, hallOf, hallY, HARBOUR, harbourLevel, inBoat, onSeat, inCabin, lobbyLevel, setGates, TABLE_SOLID, type Level } from "../../shared/level";
import { dampness, newBody, stepBody, waterLevel, type Body, type Input, type MoveMods } from "../../shared/movement";
import { FLAG, lookOf, type ChoreState, type GameState, type Look, type PlayerState, type PosRow, type PropRow, type ServerMessage } from "../../shared/protocol";
import type { FeatId } from "../../shared/quests";
import { fmt, gameName, happyBonus, pickName, T, taskText, thing, type Language } from "../i18n";
import { isSimple, settings, useSettings } from "../settings";
import { fancy, finish, type Level as Detail } from "../graphics";
import { canWatch, me as myself, pushCash, pushNote, walks, setUi, ui, type Focus, type Overlay } from "../store";
import { repeatBet } from "../game";
import { keep, picture } from "../album";
import { groundAt, wallBetween } from "../ground";
import { savedSession, type Net } from "../net";
import type { Assets } from "./assets";
import { Avatar, Hands } from "./avatar";
import { Extras } from "./extras";
import { Fx } from "./fx";
import { InputManager, type Action } from "./input";
import { Play } from "./play";
import { Moments } from "./moments";
import { NEWS } from "./hall";
import { Guests, type LooseGuest } from "./guests";
import { haloTexture, PAL, solid, U, waterMaterial } from "./materials";
import { CHORE_MODEL, deckOf, floorOf, Ship } from "./ship";
import { HALL_U } from "./hall";
import { Gadgets, type Who } from "./gadgets";
import { LOOKS_OF } from "./paint";
import { Stage, type StageKind } from "./stage";
import { makeView, type TableView, type ViewCtx } from "./tables";
import { Sheets } from "./tableview";
import type { Sound } from "./audio";
import { SECTION_THEME } from "./themes";
import { Voice } from "./voice";

const DT = 1 / TICK_HZ, HIST = 128;
interface Snap { t: number; x: number; y: number; z: number; yaw: number; pitch: number; flags: number; emote: string; vx: number; vz: number; vy: number }
interface Remote { snaps: Snap[]; avatar: Avatar; x: number; y: number; z: number; yaw: number; step: number; grounded: boolean; bubbleUntil: number; voiceAt: number; emote: string }
interface PropView { mesh: THREE.Mesh; snaps: { t: number; x: number; y: number; z: number }[]; held: string; kind: string; x: number; y: number; z: number }
interface Sent { seq: number; mx: number; mz: number; yaw: number; pitch: number; bits: number; x: number; y: number; z: number; vx: number; vy: number; vz: number; coyote: number; jb: number; grounded: boolean }
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerpAngle = (a: number, b: number, k: number) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return a + d * k; };
/** Colours of the air: harbour in the evening, promenade, engine world, ballroom, vault under the sea */
interface Air { fog: string; sky: string; ground: string; light: number; near: number; far: number }
const AIR: Record<"harbour" | "lobby" | "captain", Air> = { harbour: { fog: "#5F6F86", sky: "#E8C6B8", ground: "#5C4A48", light: 1.5, near: 26, far: 110 }, lobby: { fog: "#12424B", sky: "#BFE6E6", ground: "#8A6B50", light: 1.9, near: 14, far: 50 }, captain: { fog: "#12424B", sky: "#FFE2C0", ground: "#6B5340", light: 1.9, near: 20, far: 60 } };
const AIR_OF: Air[] = LOOKS_OF.map((l) => ({ fog: l.fog, sky: l.sky[0], ground: l.ground, light: l.light, near: 30, far: 120 }));
const PROP_Y: Record<string, number> = { ball: -0.3, crate: -0.37, bottle: -0.2 };

const RED = new THREE.Color("#FF3B24");
const WATCH = ["sharp", "shadows", "particles", "bright"] as const;
export class World {
  net: Net | null = null;
  input: InputManager;
  voice: Voice;
  fx: Fx;
  private ship: Ship | null = null; private stage: Stage; private sheets = new Sheets(); private kind: StageKind = "run";
  private levelKey = "";
  private level: Level = lobbyLevel();
  private mat; private lampMat; private flashMat;
  private halo = haloTexture();
  private water: THREE.Mesh; private waterMat: THREE.ShaderMaterial;
  private hemi: THREE.HemisphereLight; private key: THREE.SpotLight;
  private hands: Hands | null = null;
  private self: Avatar | null = null;
  private remotes = new Map<string, Remote>();
  private props = new Map<string, PropView>();
  private views = new Map<string, TableView>();
  play: Play;
  private chores = new Map<string, { mesh: THREE.Mesh; pos: THREE.Vector3; kind: string; spray: number }>();
  private extras: Extras | null = null;
  private gulls: { mesh: THREE.Mesh; t: number }[] = [];
  private finaleLever: THREE.Group | null = null;
  // prediction
  private body: Body = newBody(0, 0, 2.5);
  private hist: Sent[] = Array.from({ length: HIST }, () => ({ seq: -1, mx: 0, mz: 0, yaw: 0, pitch: 0, bits: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, coyote: 0, jb: 0, grounded: true }));
  private seq = 0; private acc = 0; private outbox: [number, number, number, number, number, number][] = [];
  private inp: Input = { seq: 0, mx: 0, mz: 0, yaw: 0, run: false, jump: false, crouch: false };
  private mods: MoveMods = { water: -1, boots: false, frozen: false, float: false };
  private off = new THREE.Vector3(); private prevPos = new THREE.Vector3();
  private myEmote = ""; private myEmoteUntil = 0; private lookSent = 0; private lastYaw = 0; private lastPitch = 0;
  // clock
  private offset: number | null = null;
  private waterNow = -1; private eyeY: number = PLAYER.eye; private roll = 0; private sirenAt = 0; private shake = 0; private bob = 0; private stepAt = 0; private wasGround = true;
  private power = 1; private focusAt = 0; private holding = ""; private underwater = false; private beatN = -1; private time = 0; private fpsN = 0; private fpsT = 0; private sinkAt = 0; private orbit = 0; private lamp = new THREE.Vector3(0, 3, 0);
  private slow = 0; dpr = 1;
  corrections = 0;
  private v = new THREE.Vector3(); private v2 = new THREE.Vector3();
  private disposed = false;

  constructor(private gl: THREE.WebGLRenderer, private scene: THREE.Scene, private camera: THREE.PerspectiveCamera, private assets: Assets, private sound: Sound, private quality: Detail, private setDpr: (d: number) => void) {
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
    this.stage = new Stage(assets, this.mat, this.fx);
    this.moments = new Moments(scene); this.gadgets = new Gadgets(scene, assets, this.mat, this.fx);
    this.guests = new Guests(this.mat, (kind, p) => this.sound.play("blub", p, { rate: { fish: 1.3, crab: 0.95, gull: 1.7, salt: 0.6, seal: 0.75 }[kind] })); scene.add(this.guests.root);
    scene.add(this.water, this.fx.root, this.stage.root);
    camera.near = 0.05; camera.far = 120; camera.rotation.order = "YXZ";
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

  private unwatch: () => void;
  /** Resolution, shadows, particles and brightness as set; these change at once, without a new picture. */
  private finish() {
    const c = settings(), f = finish(this.quality, c, devicePixelRatio), size = f.shadows === "fine" ? 1024 : 512, on = f.shadows !== "off";
    this.dpr = f.dpr; this.slow = 0; this.setDpr(f.dpr);
    this.gl.toneMappingExposure = 1.3 * c.bright;
    this.gl.shadowMap.enabled = this.key.castShadow = on;
    if (this.key.shadow.mapSize.x !== size) { this.key.shadow.mapSize.setScalar(size); this.key.shadow.map?.dispose(); this.key.shadow.map = null; }
    this.fx.amount(f.density, f.pool);
  }

  private roomTry = 0;
  /** The rooms of the later sections come after the start. Whoever is faster than them sees the ship without its floors for a moment. */
  private lateRooms() {
    this.assets.extra(import.meta.env.BASE_URL, "rooms2").then(() => {
      if (this.disposed || !this.ship?.incomplete || !this.level) return;
      const key = this.levelKey; this.levelKey = ""; this.setLevel(key, this.level, this.kind);
    }, () => { if (!this.disposed) this.roomTry = window.setTimeout(() => this.lateRooms(), 3000); });
  }
  /** Puts the late clothes on everybody. */
  private redress() { const s = ui().state; if (s) this.syncPlayers(s.players); }
  private trying: Partial<Look> | null = null;
  /** Shows clothes on your own figure without buying them; null = what you really wear. */
  tryOn(l: Partial<Look> | null) { this.trying = l; this.redress(); }

  /** A small light tent for the brass, rendered once. */
  private environment(): THREE.Texture {
    const s = new THREE.Scene(), p = new THREE.PMREMGenerator(this.gl);
    const box = (c: string, i: number, x: number, y: number, z: number, w: number, h: number, d: number) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i) })); m.position.set(x, y, z); s.add(m); };
    s.background = new THREE.Color("#17454B");
    box("#FFD9A0", 7, 0, 5, 0, 3, 0.4, 3); box("#FFC27A", 3.5, 5, 2, 2, 0.4, 2, 2); box("#7FD3CF", 2.2, -5, 2, -2, 0.4, 3, 4); box("#2A1C14", 1, 0, -4, 0, 12, 0.4, 12);
    const t = p.fromScene(s, 0.03).texture;
    p.dispose();
    s.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } });
    return t;
  }

  // ───────────────────────── level ─────────────────────────
  private setLevel(key: string, level: Level, kind: StageKind) {
    if (key === this.levelKey) return;
    this.levelKey = key; this.level = level; this.kind = kind;
    this.ship?.dispose(); this.extras?.dispose(); this.extras = null;
    for (const c of this.chores.values()) c.mesh.removeFromParent(); this.chores.clear();
    this.finaleLever?.removeFromParent(); this.finaleLever = null;
    this.stage.setLevel(kind);
    this.ship = new Ship(this.assets, level, kind, this.lampMat, this.halo, fancy(this.quality), key === "attract" ? 0 : level.section);
    this.scene.add(this.ship.root);
    if (kind === "run") { this.extras = new Extras(this.assets, level, this.mat, this.flashMat); this.scene.add(this.extras.root); }
    this.placeTables();
    for (const c of level.chores) this.addChore(c.id, c.kind, c.x, c.y, c.z, c.rot);
    if (kind === "run") {
      const g = new THREE.Group(), base = new THREE.Mesh(this.assets.geometry("lever_big"), this.mat), arm = new THREE.Mesh(this.assets.geometry("lever_arm"), this.flashMat);
      arm.position.y = 0.45; arm.name = "arm"; g.add(base, arm); g.position.set(level.lever.x, level.lever.y, level.lever.z); g.scale.setScalar(1.3);
      this.finaleLever = g; this.scene.add(g);
    }
  }
  /** Builds all tables of the level, also anew when the language changes: their signs and cloths carry words. */
  placeTables() {
    if (!this.level) return;
    for (const v of this.views.values()) v.dispose(); this.views.clear();
    this.sheets.dispose(); this.sheets = new Sheets();
    const ctx: ViewCtx = { assets: this.assets, mat: this.mat, fx: this.fx, sound: (n, a, o) => this.sound.play(n, a, o), sheets: this.sheets,
      name: (id) => ui().state?.players.find((p) => p.id === id)?.name ?? "", color: (id) => ui().state?.players.find((p) => p.id === id)?.color ?? 0 };
    for (const t of this.level.tables) { const v = makeView(ctx, t); this.views.set(t.id, v); this.scene.add(v.root); }
    this.play.build(ctx);
  }
  private addChore(id: string, kind: string, x: number, y: number, z: number, rot?: number) {
    if (this.chores.has(id)) return;
    const mesh = new THREE.Mesh(this.assets.geometry(CHORE_MODEL[kind as keyof typeof CHORE_MODEL]), this.flashMat);
    mesh.position.set(x, y + (kind === "porthole" ? 0.38 : 0), z);
    mesh.rotation.y = (rot ?? 0) + (["coal", "glasses", "pipes", "freight"].includes(kind) ? Math.PI : 0); mesh.castShadow = true; // the front looks into the room
    this.scene.add(mesh);
    this.chores.set(id, { mesh, pos: new THREE.Vector3(x, y, z), kind, spray: 0 });
  }

  // ───────────────────────── messages ─────────────────────────
  message(m: ServerMessage) {
    switch (m.t) {
      case "welcome":
        setUi({ you: m.you, code: m.code, screen: "game", net: "ok", tries: 0, error: "" });
        this.lifeSent = false; this.seq = 0; this.offset = null; this.outbox.length = 0; for (const h of this.hist) h.seq = -1;
        setUi({ watch: "" });
        if (this.voice.on) this.net?.send({ t: "voice", on: true });
        break;
      case "state": this.onState(m.s); break;
      case "pos": this.onPos(m.now, m.water, m.p, m.o, !!m.all); break;
      case "note": this.onNote(m.n.key, m.n.p ?? {}, m.kind ?? "info"); break;
      case "chat": {
        pushNote(`${m.from}: ${m.text}`, "chat");
        for (const p of ui().state?.players ?? []) if (p.name === m.from) { const r = this.remotes.get(p.id); if (r) { r.avatar.bubble.set(m.text.length > 34 ? m.text.slice(0, 33) + "…" : m.text); r.avatar.bubble.visible = true; r.bubbleUntil = this.time + 6; } }
        break;
      }
      case "fx": this.onFx(m); break;
      case "feat": this.gotFeat(m.id); break;
      case "job": this.onJob(m); break;
      case "unlock": { const k = `${m.kind}:${m.i}`; if (!settings().clothes.includes(k)) settings().set({ clothes: [...settings().clothes, k] }); settings().set({ look: { ...lookOf(myself(ui()) ?? {}), ...settings().look, [m.kind]: m.i } }); break; }
      case "rtc": void this.voice.signal(m.from, m.data); break;
    }
  }

  private syncClock(serverNow: number) {
    const o = performance.now() / 1000 - serverNow;
    // follow the fastest messages; drift back slowly if the line gets worse for good
    this.offset = this.offset === null || o < this.offset || o - this.offset > 1.5 ? o : this.offset + (o - this.offset) * 0.004;
  }
  serverNow() { return performance.now() / 1000 - (this.offset ?? performance.now() / 1000); }
  private timeLeft() { const s = ui().state; return s ? (s.phase === "round" && s.rules.minutes ? Math.max(0, s.timeLeft - Math.max(0, this.serverNow() - s.now)) : s.timeLeft) : 360; }
  /** Share of the round that is left; without a clock it is always early. */
  private share() { const s = ui().state; return s?.roundSeconds ? this.timeLeft() / s.roundSeconds : 1; }
  private gotFeat(id: FeatId) {
    if (settings().feats[id]) return;
    settings().set({ feats: { ...settings().feats, [id]: Date.now() } });
    setUi({ feats: [...ui().feats, id] }); this.sound.play("feat");
  }
  private lifeSent = false;
  /** Adds what the crew has won since the last look to the total of this device and tells the server the total once. */
  private countLife(won: number) {
    const token = savedSession()?.token ?? "", { life, lifeTrip: t } = settings();
    if (t.token !== token) settings().set({ lifeTrip: { token, won } }); // what was won before you came aboard is not yours
    else if (won !== t.won) settings().set({ life: Math.min(9e15, life + won - (won > t.won ? t.won : 0)), lifeTrip: { token, won } });
    if (!this.lifeSent) { this.lifeSent = true; this.net?.send({ t: "life", won: Math.floor(settings().life) }); }
  }

  private onState(s: GameState) {
    this.syncClock(s.now);
    if (!ui().tour) this.countLife(s.stats.won);
    const old = ui().state, you = ui().you;
    const place = sectionOf(s.round);
    if (s.phase === "lobby") this.setLevel("lobby", lobbyLevel(), "lobby"); else if (s.phase === "harbour") this.setLevel(`harbour-${place}`, harbourLevel(place), "harbour"); else this.setLevel(`run-${s.seed}-${place}`, buildLevel(s.seed, place), "run");
    // chores that only exist during an event
    for (const c of s.chores) if (c.at) this.addChore(c.id, c.kind, ...c.at);
    for (const [id, c] of this.chores) if (id.startsWith("event_") && !s.chores.some((x) => x.id === id)) { c.mesh.removeFromParent(); this.chores.delete(id); }
    this.level.chores = this.level.chores.filter((c) => !c.id.startsWith("event_"));
    const patch: Parameters<typeof setUi>[0] = { state: s };
    if (old && old.phase !== s.phase) {
      patch.table = null; patch.choreHold = false; patch.job = null; this.holding = "";
      if (s.phase === "lobby") patch.explore = false;
      if (HARBOUR_CLOSE.includes(ui().overlay)) patch.overlay = "none";
      if (!["round", "briefing", "harbour"].includes(s.phase)) this.input.unlock();
      if (s.phase === "result" && s.rules.endless) { const list = [...settings().endless, { round: s.round, money: s.stats.earned, at: Date.now() }].sort((a, b) => b.round - a.round || b.money - a.money).slice(0, 5); settings().set({ endless: list }); }
      if (s.phase === "result") this.sinkAt = this.time;
    }
    const t = ui().table && s.tables.find((x) => x.id === ui().table);
    if (t && t.flooded && t.state === "idle" && ui().table) patch.table = null;
    if (s.bestHoops > settings().bestHoops) settings().set({ bestHoops: s.bestHoops });
    if (s.ask?.to === ui().you && !old?.ask) this.input.unlock();
    if (ui().watch && (!canWatch({ ...ui(), state: s }) || !s.players.some((p) => p.id === ui().watch && !p.asleep))) patch.watch = "";
    if (old && old.phase !== s.phase && s.phase === "round") patch.picture = null;
    if (old && old.seed === s.seed) for (const t of s.tables) {
      const o = old.tables.find((x) => x.id === t.id); if (!o || o.state === t.state) continue;
      const at = this.tableOf(t.id), near = at && at.distanceTo(this.camera.position) < 18 ? at : null; if (!near) continue;
      if (t.state === "running") this.sound.play(`start_${t.game}`, near, { gain: 0.7 });
      if (t.state === "show" && t.bets.length && at) { const net = t.bets.reduce((n, b) => n + (b.paid ?? 0) - b.amount, 0); if (net) this.guests.react(net > 0 ? "cheer" : "laugh", at, 5.5, this.time, 1.8); }
      if (t.state === "show" && t.bets.some((b) => (b.paid ?? 0) > b.amount)) this.sound.play(`win_${t.game}`, near, { gain: 0.8 });
    }
    setGates(this.level, s.lift, !!s.secret?.by, this.serverNow());
    setUi(patch);
    this.syncPlayers(s.players);
    if (old) for (const p of s.players) { const d = (s.sums[p.id] ?? 0) - (old.sums[p.id] ?? 0); if (d && old.phase === s.phase) (p.id === you ? this.self : this.remotes.get(p.id)?.avatar)?.feel(d > 0 ? "happy" : "sad", 4); }
    this.voice.sync(s.players.filter((p) => p.voice && p.id !== ui().you && !p.asleep).map((p) => p.id));
    if (this.holding && !s.chores.some((c) => c.by === ui().you)) { if (this.time - this.focusAt > 0.6) { this.holding = ""; setUi({ choreHold: false, job: null }); } }
  }

  private syncPlayers(list: PlayerState[]) {
    const you = ui().you;
    for (const p of list) {
      if (p.id === you) {
        if (!this.self) {
          this.self = new Avatar(this.assets, this.quality, p, ""); this.scene.add(this.self.root);
          this.hands = new Hands(this.assets, this.quality, p); this.camera.add(this.hands.root); this.scene.add(this.camera);
          const l = settings().look; if (l) this.net?.send({ t: "look", ...lookOf(l) });
          if (settings().mild) this.net?.send({ t: "mild", on: true });
        }
        const d = this.trying ? { ...p, ...this.trying } : p; this.self.rebuild(d); this.self.hatOn = p.hat; this.hands!.look(d);
        continue;
      }
      let r = this.remotes.get(p.id);
      if (!r) {
        r = { snaps: [], avatar: new Avatar(this.assets, this.quality, p, p.name), x: 0, y: -50, z: 0, yaw: 0, step: 0, grounded: true, bubbleUntil: 0, voiceAt: 0, emote: "" };
        r.avatar.root.visible = false;
        this.remotes.set(p.id, r); this.scene.add(r.avatar.root);
      }
      r.avatar.rebuild(p); r.avatar.hatOn = p.hat; r.avatar.label.set(p.asleep ? `${p.name} (${T.hud.asleep})` : p.name, p.asleep ? "#9FB8B8" : PAL.cream);
    }
    for (const [id, r] of this.remotes) if (!list.some((p) => p.id === id)) { r.avatar.dispose(); this.remotes.delete(id); }
  }

  private onPos(now: number, water: number, rows: PosRow[], props: PropRow[], all = true) {
    this.syncClock(now);
    this.waterNow = water;
    const you = ui().you;
    for (const q of rows) {
      if (q[0] === you) { this.reconcile(q, water); continue; }
      const r = this.remotes.get(q[0]);
      if (!r) continue;
      const last = r.snaps.at(-1);
      if (last && (Math.hypot(q[1] - last.x, q[3] - last.z) + Math.abs(q[2] - last.y) > 3.5 || Math.abs(q[2] - last.y) > 2.6)) r.snaps.length = 0; // teleport, no sliding through walls
      r.snaps.push({ t: now, x: q[1], y: q[2], z: q[3], yaw: q[4], pitch: q[5], flags: q[6], emote: q[7], vx: q[9], vy: q[10], vz: q[11] });
      if (r.snaps.length > 14) r.snaps.shift();
    }
    for (const o of props) {
      let p = this.props.get(o[0]);
      if (!p || p.kind !== o[1]) {
        if (p) p.mesh.removeFromParent();
        const mesh = new THREE.Mesh(o[1] === "guest" ? new THREE.BufferGeometry() : thingGeometry(this.assets, o[1]), this.mat); mesh.castShadow = true; this.scene.add(mesh);
        p = { mesh, snaps: [], held: "", kind: o[1], x: o[2], y: o[3], z: o[4] }; this.props.set(o[0], p);
      }
      p.held = o[5];
      if (Math.abs((p.snaps.at(-1)?.y ?? o[3]) - o[3]) > 2.6) p.snaps.length = 0; // went along in the lift
      const rest = p.snaps.at(-1); if (rest && now - rest.t > 0.12) p.snaps.push({ ...rest, t: now - 0.05 }); // lay still until now
      p.snaps.push({ t: now, x: o[2], y: o[3], z: o[4] }); if (p.snaps.length > 8) p.snaps.shift();
    }
    if (all) for (const [id, p] of this.props) if (!props.some((o) => o[0] === id) && id !== "stow") { p.mesh.removeFromParent(); this.props.delete(id); }
    const held = (id: string) => { for (const p of this.props.values()) if (p.held === id) return p.kind; return ""; }, hand = held(you), carrying = hand !== "" || !!this.load();
    if (carrying !== ui().carrying || hand !== ui().hand) setUi({ carrying, hand });
    for (const [id, r] of this.remotes) r.avatar.hold(held(id));
  }

  /** Stars and a loud word: that one hit home. */
  private stars(at: THREE.Vector3, k: number) { const p = at.clone(); p.y += 0.7; this.fx.burst(p, 16 * k, "#FFD766", 3.4); this.fx.burst(p, 8 * k, "#FFF8EA", 2.4); this.gadgets.halo(p, "#FFD766", 0.9 * k); this.gadgets.word(["BONK!", "ZACK!", "PENG!", "DONG!"][Math.floor(Math.random() * 4)], p, this.time); }
  /** What somebody looks at: the nearest face, else the game in front of them. */
  private gazeOf(id: string, x: number, y: number, z: number, yaw: number) {
    let best: { x: number; y: number; z: number } | null = null, d0 = 7;
    const see = (px: number, py: number, pz: number, range: number) => { const dx = px - x, dz = pz - z, d = Math.hypot(dx, dz); if (d < Math.min(d0, range) && d > 0.4 && Math.abs(py - y) < 4 && (-Math.sin(yaw) * dx - Math.cos(yaw) * dz) / d > -0.2) { d0 = d; best = { x: px, y: py, z: pz }; } };
    see(this.body.x, this.body.y + 1.5, this.body.z, 7); for (const [o, r] of this.remotes) if (o !== id) see(r.x, r.y + 1.4, r.z, 7);
    if (!best) for (const t of this.level.tables) if (hallOf(t.y) === hallOf(y)) see(t.x, t.y + 1.1, t.z, 4);
    return best;
  }
  /** Hand in hand: both arms reach for the middle between the two. */
  private grips() {
    const you = ui().you;
    for (const q of ui().state?.players ?? []) {
      if (!q.pulledBy) continue;
      const spot = (id: string) => (id === you ? this.body : this.remotes.get(id)), a = spot(q.pulledBy), b = spot(q.id); if (!a || !b) continue;
      const mid = this.v2.set((a.x + b.x) / 2, (a.y + b.y) / 2 + 0.95, (a.z + b.z) / 2);
      for (const id of [q.id, q.pulledBy]) if (id === you) this.hands?.reach(this.camera.worldToLocal(mid.clone()), true); else this.remotes.get(id)?.avatar.grip(mid);
    }
  }
  /** Who you are carrying right now. */
  private load() { const you = ui().you; return ui().state?.players.find((p) => p.carriedBy?.includes(you)); }
  private riding() { const s = ui().state; return s?.phase === "harbour" && !!s.departAt && this.serverNow() > s.departAt - TIMING.ride; }

  private reconcile(q: PosRow, water: number) {
    this.mods.boots = (q[6] & FLAG.boots) > 0; this.mods.frozen = (q[6] & (FLAG.ragdoll | FLAG.carried)) > 0; this.mods.boat = this.riding(); this.mods.float = (q[6] & FLAG.float) > 0;
    this.myFlags = q[6]; this.mods.fizz = (q[6] & FLAG.fizz) > 0; this.mods.slow = (q[6] & FLAG.slow) > 0; this.mods.fast = (q[6] & FLAG.fast) > 0; const mine = myself(ui()); this.mods.roll = mine?.off.includes("legs") ? (mine.mild ? 2 : 1) : 0;
    const down = (q[6] & FLAG.ragdoll) > 0; if (down !== this.tumbling) { this.tumbling = down; setUi({ down }); if (down) this.fallAt = this.time; } this.carried = (q[6] & FLAG.carried) > 0;
    // a rebuilt picture starts counting at zero, the server does not: continue from its number, or it ignores every step
    if (q[8] > this.seq) { this.seq = q[8]; this.outbox.length = 0; }
    const seq = q[8], b = this.body, h = this.hist[seq % HIST];
    if (h.seq === seq && Math.abs(h.x - q[1]) + Math.abs(h.y - q[2]) + Math.abs(h.z - q[3]) < 0.09 && Math.abs(h.vx - q[9]) + Math.abs(h.vz - q[11]) < 0.6) return;
    if (h.seq === seq) this.corrections++;
    const ox = b.x, oy = b.y, oz = b.z;
    b.x = q[1]; b.y = q[2]; b.z = q[3]; b.vx = q[9]; b.vy = q[10]; b.vz = q[11];
    b.grounded = (q[6] & FLAG.grounded) > 0; b.swimming = (q[6] & FLAG.swimming) > 0;
    if (h.seq === seq) { b.coyote = h.coyote; b.jumpBuffer = h.jb; h.x = b.x; h.y = b.y; h.z = b.z; h.vx = b.vx; h.vy = b.vy; h.vz = b.vz; }
    this.mods.water = water;
    for (let s = seq + 1; s <= this.seq; s++) {
      const c = this.hist[s % HIST];
      if (c.seq !== s) continue;
      const i = this.inp; i.mx = c.mx; i.mz = c.mz; i.yaw = c.yaw; i.run = (c.bits & 1) > 0; i.jump = (c.bits & 2) > 0; i.crouch = (c.bits & 4) > 0;
      stepBody(this.level, b, i, this.mods, DT);
      this.record(c);
    }
    const dx = ox - b.x, dy = oy - b.y, dz = oz - b.z;
    if (Math.abs(dx) + Math.abs(dy) + Math.abs(dz) < 2.5) { this.off.x += dx; this.off.y += dy; this.off.z += dz; } else this.off.set(0, 0, 0);
    if (Math.abs(dy) > 2.5) this.camY = -99; // the lift: every floor looks the same from inside
    this.prevPos.set(b.x, b.y, b.z);
  }
  private record(c: Sent) { const b = this.body; c.x = b.x; c.y = b.y; c.z = b.z; c.vx = b.vx; c.vy = b.vy; c.vz = b.vz; c.coyote = b.coyote; c.jb = b.jumpBuffer; c.grounded = b.grounded; }

  private onNote(key: string, p: Record<string, string | number>, kind: "good" | "bad" | "info") {
    let text = T.notes[key] ?? "";
    const q: Record<string, string | number> = { ...p };
    if (p.game) q.game = gameName(String(p.game));
    if (p.deck) q.hall = T.decks[Number(p.deck) - 1] ?? "";
    if (p.item) q.item = thing(String(p.item))[0];
    if (p.chore) q.chore = T.chores[p.chore as ChoreId] ?? "";
    if (p.task) { const t = ui().state?.tasks.find((x) => x.id === p.task); q.task = taskText(t ?? { id: p.task as never }); }
    if (key === "event.happy") q.happy = happyBonus();
    if (key === "note.bet" && typeof p.pick === "number") { const pick = pickName(p.game as never, p.pick); if (pick) { text = T.notes["note.betPick"]; q.pick = pick; } }
    if (text) pushNote(fmt(text, q), kind);
    if (key === "note.won") {
      const s = ui().state;
      if (typeof p.amount === "number" && s && p.amount < s.bill * MOMENTS.win) this.sound.play("win", null, { gain: 0.35 });
    }
  }

  private posOf(pid?: string): THREE.Vector3 | null {
    if (!pid) return null;
    if (pid === ui().you) return this.v2.set(this.body.x, this.body.y + 1, this.body.z).clone();
    const r = this.remotes.get(pid);
    return r ? new THREE.Vector3(r.x, r.y + 1, r.z) : null;
  }
  private tableOf(id?: string): THREE.Vector3 | null {
    const s = id ? this.level.tables.find((t) => t.id === id) : undefined;
    return s ? new THREE.Vector3(s.x, s.y + 1.2, s.z) : null;
  }
  private onFx(m: Extract<ServerMessage, { t: "fx" }>) {
    const you = m.pid === ui().you, at = this.tableOf(m.table) ?? (m.x !== undefined ? new THREE.Vector3(m.x, m.y, m.z) : this.posOf(m.pid)), r = m.pid ? this.remotes.get(m.pid) : undefined;
    if (m.fx === "teleport") {
      if (!you) return;
      Object.assign(this.body, newBody(m.x!, m.y!, m.z!)); this.off.set(0, 0, 0); this.prevPos.set(m.x!, m.y!, m.z!); this.eyeY = PLAYER.eye;
      this.input.yaw = this.kind === "harbour" && (inBoat(this.body.x, this.body.z) || onSeat(m.x!, m.y!, m.z!)) ? Math.PI : 0; this.input.pitch = 0;
      for (const h of this.hist) h.seq = -1;
      return;
    }
    if (m.fx === "ping") {
      this.fx.ring(at!, this.colorOf(m.pid)); this.sound.play("ping", null, { gain: 0.8 });
      return;
    }
    if (m.fx.startsWith("duet_") && m.pid && m.to) {
      this.duets = this.duets.filter((d) => ![d.a, d.b].some((x) => x === m.pid || x === m.to));
      this.duets.push({ a: m.pid, b: m.to, kind: m.fx.slice(5) as DuetId, t: 0, pair: m.pair, hit: false });
      if (you || m.to === ui().you) { this.myEmote = m.fx.slice(5); this.myEmoteUntil = this.time + EMOTE_TIME.both; }
      return;
    }
    if (m.fx === "tap") { // your own press was shown at once
      if (!you && m.table && m.to) { const p = this.play.other(m.table, m.to); if (p && r) r.avatar.reach(p); }
      return;
    }
    const tone = m.fx === "sing" && !m.n ? "sing_miss" : m.fx;
    if (this.sound.has(tone)) this.sound.play(tone, you && !m.table ? null : at);
    if (m.fx.startsWith("use_") && m.pid) this.showItem(m.fx.slice(4) as ItemId, m, you, r);
    switch (m.fx) {
      case "guest_say": if (m.to) this.guests.say(m.to, m.n ?? 0, this.time); break;
      case "cash": { const who = ui().state?.players.find((p) => p.id === m.pid); if (who && m.n) pushCash(who.id, who.name, m.n); break; }
      case "won": if (at) this.fx.coins(at, (m.n ?? 0) >= (ui().state?.bill ?? 1) * MOMENTS.good ? 18 : 7); this.guests.react("cheer", at, (m.n ?? 0) >= (ui().state?.bill ?? 1) * MOMENTS.good ? 8 : 4.5, this.time, 1.6); this.great("win", m, (m.n ?? 0) >= (ui().state?.bill ?? 1) * MOMENTS.small); break;
      case "lose": this.great("loss", m, (m.n ?? 0) >= (ui().state?.bill ?? 1) * MOMENTS.small); break;
      case "bouncer": { const id = m.pid; this.guests.chase(() => (id === ui().you ? this.body : this.remotes.get(id ?? "") ?? null), this.time, CROWD.bouncerSeconds); break; }
      case "hat_off": if (at) this.fx.burst(at, 8, PAL.cream, 1.6); if (you) this.hands?.trigger("grab"); break;
      case "siren": { const v = m.table ? this.views.get(m.table) : undefined; if (v) this.sirens.push({ at: v.root.position, until: this.time + 2.6 }); break; }
      case "throw": r?.avatar.trigger("throw"); if (you) this.hands?.trigger("throw"); break;
      case "pickup": if (you) this.hands?.trigger("grab"); break;
      case "whack": if (at) this.stars(at, 1); if (r) r.avatar.trigger("bonk"); if (you) this.shake = 1; break;
      case "popcorn": if (at) for (const c of ["#FFF3C4", "#FFD766"]) this.fx.burst(at, m.n ? 3 : 14, c, m.n ? 1.4 : 3); if (you) this.hands?.trigger("grab"); break;
      case "pop": if (at) this.fx.burst(at, 6, PAL.cream, 1.8); break;
      case "push": case "bonk": if (m.n && at) this.stars(at, 0.6); if (r) r.avatar.trigger("bonk"); if (you) this.shake = 0.5; if (at) this.fx.burst(at, 6, PAL.cream, 2); break;
      case "tumble": this.moments.film("flight", this.nameOf(m.pid), 0, this.whereIs(m.pid), this.time); if (at) this.fx.burst(at, 10, PAL.brass, 2.4); if (you) this.shake = 1; break;
      case "coin": if (at) this.fx.coins(at, 8); break;
      case "buy": this.stage.sold = 1; if (this.kind === "harbour") this.fx.coins(this.stage.crankAt.clone(), 10); break;
      case "boiler_burst": case "cannon_fire": if (at && at.distanceTo(this.camera.position) < 9) this.shake = Math.max(this.shake, 0.5); break;
      case "hush": this.hushUntil = this.time + MOMENTS.hushSeconds; this.sound.hush(MOMENTS.hushSeconds); break;
      case "bigwin": if (at) this.fx.coins(at, 30); this.sound.play("crowd_cheer", at, { gain: 0.5 }); this.cheer(2.5); this.guests.react("cheer", at, 16, this.time, 3); this.press(m.table, m.n ?? 0); this.great("win", m, true); break;
      case "jackpot": if (at) { this.fx.coins(at, 40); this.party = { at, until: this.time + 6.5, rain: 0 }; } this.sound.play("crowd_cheer", null, { gain: 0.8 }); this.cheer(6); this.guests.react("cheer", null, 99, this.time, 6); this.press(m.table, m.n ?? 0); this.great("win", m, true); break;
      case "bigloss": this.sound.play("crowd_groan", at, { gain: 0.6 }); this.guests.react("laugh", this.posOf(m.pid), 99, this.time, 3.6); this.moments.blame(this.whereIs(m.pid), this.time, 3.6); this.great("loss", m, true); if (you) this.shake = 0.4; break;
      case "broke": this.gloomUntil = this.time + 3.5; for (const r of this.remotes.values()) r.avatar.feel("sad", 6); break;
      case "flood1": case "flood2": this.shake = 1; break;
      case "paid": this.fx.coins(this.v.set(this.body.x, this.body.y + 2.4, this.body.z).clone(), 30); break;
      case "event_seagull": this.releaseGulls(); break;
      case "allin_lose": if (at) this.fx.splash(at, 60); break;
      case "victory": for (let i = 0; i < 3; i++) this.fx.coins(this.v.set(this.body.x + i - 1, this.body.y + 2.6, this.body.z).clone(), 20); break;
      case "photo": setUi({ flash: this.serverNow() }); if (you) this.takePhoto = m.n ?? 0; if (m.pid) this.gadgets.photo(this.who(m.pid), this.time, this.colorOf(m.pid)); break;
      case "part_off": if (this.kind === "harbour") this.stage.press = 1; if (at && m.n !== undefined) this.gadgets.part(PART_IDS[m.n], at.x, at.y - 1, at.z, this.time); if (at) this.fx.burst(at, 12, PAL.cream, 2.6); if (you) this.shake = 0.7; break;
      case "part_on": case "crate_open": case "reroll": if (at) this.fx.burst(at, 12, PAL.brass, 2.2); break;
      case "hoop": if (at) this.fx.coins(at, 12); break;
      case "zap": if (at) this.fx.burst(at, 18, "#FFE27A", 3); break;
      case "fizz": if (at) for (let i = 0; i < 12; i++) this.fx.bubble(at.clone()); break;
      case "mine_boom": case "tentacle": case "crossing_hit": if (at && at.distanceTo(this.camera.position) < 7) this.shake = Math.max(this.shake, 0.6); break;
      case "coin_lost": case "sink": this.shake = 1.2; break;
      case "quest": this.fx.coins(this.v.set(this.body.x, this.body.y + 2.4, this.body.z).clone(), 16); break;
      case "sing": if (at && m.n) this.fx.burst(at.setY(at.y + 0.9), 2, "#FFD98A", 1.4); break;
      case "secret": if (at) this.fx.burst(at.setY(at.y + 1.2), 16, PAL.cream, 1.8); break;
      case "hoard": case "stow_caught": if (at) this.fx.coins(at.setY(at.y + 0.6), 14); break;
      case "sting": if (at) this.fx.burst(at, 12, "#FF9CC4", 2); if (you) this.shake = 0.4; break;
      case "moray_claps": if (at) this.fx.coins(at, 18); break;
      case "flood_warn": this.shake = Math.max(this.shake, 0.4); break;
      case "leak_at": this.shake = Math.max(this.shake, 0.6); break;
    }
  }
  /** Eyes of a person; your own ones are the camera, unless the picture shows you from outside. */
  private who(pid: string): Who { return () => { if (pid === ui().you) return { x: this.body.x, y: this.body.y, z: this.body.z, yaw: this.input.yaw, eye: this.camera.position.y, cam: this.isMenuView() ? undefined : this.camera }; const r = this.remotes.get(pid); return r ? { x: r.x, y: r.y, z: r.z, yaw: r.yaw, eye: r.y + PLAYER.eye } : null; }; }
  private showItem(item: ItemId, m: { pid?: string; to?: string; table?: string; n?: number }, you: boolean, r?: Remote) {
    const table = this.tableOf(m.table), to = m.to;
    this.gadgets.use(item, this.who(m.pid!), { table, amp: m.n, to: to ? () => (to === ui().you ? this.body : this.remotes.get(to) ?? null) : undefined, hold: you ? (p) => this.hands?.reach(this.camera.worldToLocal(this.v2.copy(p)), true) : (p) => r?.avatar.reach(p) });
    if (item === "eel" && table) this.gadgets.word(`+${Math.round(ITEMS.eelBonus * 100)} %`, table.setY(table.y + 0.9), this.time);
    if (item === "lock") this.guests.react("laugh", null, 6, this.time, 1.6); else if (item === "hat" || item === "mic") this.guests.react("cheer", this.posOf(m.pid), 7, this.time, 2);
  }
  // ───────────────────────── big moments ─────────────────────────
  private sirens: { at: THREE.Vector3; until: number; lamp?: THREE.Mesh }[] = [];
  /** Somebody bets everything: a red lamp turns above the table. */
  private updateSirens(dt: number) {
    this.sirens = this.sirens.filter((s) => {
      if (!s.lamp) { const g = new THREE.ConeGeometry(0.7, 2.6, 18, 1, true); g.translate(0, -1.3, 0); g.rotateX(-Math.PI / 2); s.lamp = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: "#FF4A38", transparent: true, opacity: 0.42, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false, fog: false })); s.lamp.position.copy(s.at).setY(s.at.y + 2.3); this.scene.add(s.lamp); }
      s.lamp.rotation.y += dt * (settings().lessShake ? 1.6 : 5); if (s.until > this.time) return true;
      s.lamp.removeFromParent(); s.lamp.geometry.dispose(); (s.lamp.material as THREE.Material).dispose(); return false;
    });
  }
  private hushUntil = 0; private gloomUntil = 0; private cheerUntil = 0; private beams: THREE.Mesh[] = [];
  private party: { at: THREE.Vector3; until: number; rain: number } | null = null;
  private cheer(seconds: number) { this.cheerUntil = this.time + seconds; for (const r of this.remotes.values()) r.avatar.feel("happy", seconds + 2); }
  /** Slow coloured beams and chips from the ceiling, never flashing. */
  private updateParty(dt: number) {
    const p = this.party; if (!p) return;
    const left = p.until - this.time, k = Math.min(1, left, 6.5 - left);
    if (!this.beams.length) for (const c of ["#FFC65C", "#4FD0C4", "#F2694B", "#C99BFF"]) {
      const g = new THREE.CylinderGeometry(0.05, 0.75, 3.1, 14, 1, true); g.translate(0, -1.55, 0);
      const b = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false, fog: false })); b.renderOrder = 5; this.beams.push(b); this.scene.add(b);
    }
    this.beams.forEach((b, i) => { const a = this.time * 0.6 + (i * Math.PI) / 2; b.position.set(p.at.x + Math.cos(i * 1.57) * 0.9, p.at.y + 1.85, p.at.z + Math.sin(i * 1.57) * 0.9); b.rotation.set(Math.sin(a) * 0.55, 0, Math.cos(a) * 0.55); (b.material as THREE.MeshBasicMaterial).opacity = 0.17 * Math.max(0, k); });
    p.rain += dt * (left > 1.5 ? 22 : 0); while (p.rain > 1) { p.rain--; this.fx.rain(p.at, 1); }
    if (left <= 0) this.endParty();
  }
  private endParty() { for (const b of this.beams) { b.removeFromParent(); b.geometry.dispose(); (b.material as THREE.Material).dispose(); } this.beams = []; this.party = null; }
  private shotOf: { table: string; amount: number } | null = null;
  /** The biggest win of the round gets a picture for the ship's paper. It stays in the memory of this page. */
  private nameOf(pid?: string) { return ui().state?.players.find((p) => p.id === pid)?.name ?? "?"; }
  private whereIs(pid?: string) { return () => (pid === ui().you ? this.body : this.remotes.get(pid ?? "") ?? null); }
  /** The screens on the walls and the little film of the round. */
  private great(kind: "win" | "loss", m: { pid?: string; n?: number }, film: boolean) {
    const n = m.n ?? 0, old = NEWS[kind], name = this.nameOf(m.pid), hall = deckOf(this.camera.position.y - 1.2), p = this.whereIs(m.pid)(); if (kind === "win" || !old || n >= old.amount) NEWS[kind] = { name, amount: n, color: this.colorOf(m.pid) };
    if (film && p && deckOf(p.y) === hall) this.moments.film(kind, name, n, this.whereIs(m.pid), this.time);
  }
  private press(table: string | undefined, amount: number) { const old = ui().picture; if (table && !(old && (old.own || old.amount >= amount)) && this.views.has(table)) this.shotOf = { table, amount }; }
  private pressPhoto() {
    const j = this.shotOf!, v = this.views.get(j.table); this.shotOf = null; if (!v) return;
    const c = this.camera, pos = c.position.clone(), rot = c.quaternion.clone(), p = v.root.position, hands = this.hands?.root.visible;
    c.position.set(p.x + 1.9, p.y + 2.0, p.z + 3.7); c.lookAt(p.x, p.y + 0.95, p.z);
    const me = this.self?.root, seen = me?.visible; if (me) me.visible = true;
    if (this.hands) this.hands.root.visible = false;
    this.gl.render(this.scene, c); setUi({ picture: { src: picture(this.gl.domElement), round: ui().state?.round ?? 0, amount: j.amount, own: false } });
    if (this.hands) this.hands.root.visible = !!hands; if (me) me.visible = !!seen;
    c.position.copy(pos); c.quaternion.copy(rot);
  }

  // ───────────────────────── watching ─────────────────────────
  /** "" = back to your own eyes. */
  watch(id: string) { if (id && !canWatch()) return; setUi({ watch: id, focus: null }); if (!id && walks()) this.input.lock(); this.watchYaw = this.remotes.get(id)?.yaw ?? 0; }
  /** The next person who is awake. */
  watchNext(step = 1) { const s = ui().state; if (!s) return; const l = s.players.filter((p) => p.id !== ui().you && !p.asleep).map((p) => p.id); if (l.length) this.watch(l[(l.indexOf(ui().watch) + step + l.length) % l.length]); }
  private watchYaw = 0;
  private watchShot(dt: number): boolean {
    const r = ui().watch ? this.remotes.get(ui().watch) : undefined; if (!r || !r.snaps.length) return false;
    this.watchYaw = lerpAngle(this.watchYaw, r.yaw, Math.min(1, dt * 2.5));
    const c = this.camera, head = this.v2.set(r.x, r.y + 1.45, r.z), sx = Math.sin(this.watchYaw), sz = Math.cos(this.watchYaw); let d = 3.1;
    while (d > 0.9 && wallBetween(this.level, { x: head.x, y: r.y + 1.7, z: head.z }, { x: head.x + sx * d, y: r.y + 1.7, z: head.z + sz * d })) d -= 0.3;
    this.v.set(head.x + sx * d + sz * 0.45, r.y + 2.05, head.z + sz * d - sx * 0.45);
    if (c.position.distanceTo(this.v) > 7) c.position.copy(this.v); else c.position.lerp(this.v, Math.min(1, dt * 6));
    c.up.set(0, 1, 0); c.lookAt(head.x, head.y - 0.1, head.z); this.camY = -99; return true;
  }

  private colorOf(pid?: string) { const c = ui().state?.players.find((p) => p.id === pid)?.color ?? 0; return ["#F2694B", "#D9A441", "#4FB3AC", "#F6E7C8", "#8FB8DE", "#C85C8E", "#7BA05B", "#8F93D0", "#7A93A8", "#B4DC6A", "#D9805F", "#BBA6E6"][c]; }
  private releaseGulls() {
    for (let i = 0; i < 4; i++) { const mesh = new THREE.Mesh(this.assets.geometry("gull"), this.mat); mesh.castShadow = true; this.scene.add(mesh); this.gulls.push({ mesh, t: -i * 0.8 }); }
  }

  // ───────────────────────── actions ─────────────────────────
  private lastPush = 0;
  action(a: Action) {
    const u = ui(), s = u.state;
    if (u.screen !== "game" || !s) return;
    const send = (m: Parameters<Net["send"]>[0]) => this.net?.send(m);
    switch (a) {
      case "menu":
        if (u.table) { this.closeTable(); return; }
        if (u.overlay !== "none") { setUi({ overlay: "none" }); this.input.lock(); return; }
        this.input.unlock(); setUi({ overlay: "menu" }); return;
      case "chat": if (u.overlay === "none") { this.input.unlock(); setUi({ overlay: "chat", table: null }); } return;
      case "emotes":
        if (u.overlay === "emotes") { setUi({ overlay: "none" }); this.input.lock(); }
        else if (u.overlay === "none" && !u.table) { this.input.unlock(); setUi({ overlay: "emotes" }); }
        return;
      case "ping": { const p = this.aimPoint(); send({ t: "ping", x: p.x, y: p.y, z: p.z }); return; }
      case "talk": this.voice.talk(true); return;
      case "talkEnd": this.voice.talk(false); return;
      case "item1": case "item2": this.useItem(a === "item1" ? 0 : 1); return;
      case "useHand": if (u.hand.startsWith("i_")) this.useItem(2); else { this.action("use"); this.action("useEnd"); } return;
      case "hand1": case "hand2": send({ t: "hand", slot: a === "hand1" ? 0 : 1 }); return;
      case "stow": if (this.singing()) this.sing(); else if (u.hand.startsWith("i_")) send({ t: "stow" }); return;
      case "repeat": { if (this.singing()) { this.sing(); return; } if (!u.table && !isSimple()) { this.play.key("a1"); return; } const id = u.table ?? (u.focus?.kind === "table" ? u.focus.id : null); if (id) repeatBet(id); return; }
      case "book": case "map": case "help": {
        const harbour = s.phase === "harbour" && a !== "help", open = harbour ? "plan" : "book";
        if (u.overlay === "book" || u.overlay === "plan") { if (u.overlay === "book" && a !== "book" && u.folder !== a) setUi({ folder: a }); else { setUi({ overlay: "none" }); this.input.lock(); } }
        else if (u.overlay === "none" && !u.table) { this.input.unlock(); setUi({ overlay: open, ...(a === "book" ? {} : { folder: a }) }); }
        return;
      }
      case "throw": if (u.carrying) send({ t: "throw", yaw: this.input.yaw, pitch: this.input.pitch }); return;
      case "push":
        if (this.time - this.lastPush < 0.6) return;
        this.lastPush = this.time; this.hands?.trigger("push"); send({ t: "push", yaw: this.input.yaw });
        this.sound.play("throw", null, { gain: 0.35, rate: 1.3 });
        return;
      case "stopWork": this.stopWork(); return;
      case "useEnd": this.play.up(); if (!settings().toggles && !settings().easyJobs) this.crank = 0; if (this.holding && u.choreHold && !settings().toggles) { send({ t: "release" }); this.holding = ""; setUi({ choreHold: false }); } return;
      case "use": {
        if (this.holding && u.choreHold && settings().toggles) { send({ t: "release" }); this.holding = ""; setUi({ choreHold: false }); return; }
        if (u.watch) { this.watchNext(); return; }
        if (u.table) { this.closeTable(); return; }
        if (u.overlay !== "none") return;
        if (this.tumbling) { send({ t: "getup" }); return; }
        if (s.phase === "payday") { send({ t: "lever" }); return; }
        const f = u.focus;
        if (u.job) return;
        if (this.play.hot && f?.kind !== "eel") { this.play.down(); return; }
        if (!f) { if (u.carrying) send({ t: "throw", yaw: this.input.yaw, pitch: this.input.pitch, soft: true }); return; }
        if (f.kind !== "table" && f.kind !== "window") this.hands?.trigger("grab");
        switch (f.kind) {
          case "table": if (isSimple()) this.openTable(f.id); else this.play.main(); return;
          case "drop": send({ t: "throw", yaw: this.input.yaw, pitch: this.input.pitch, soft: true }); return;
          case "horn": send({ t: "interact", target: "horn" }); return;
          case "lift": send({ t: "interact", target: "lift" }); return;
          case "secret": send({ t: "interact", target: `secret:${f.id}` }); return;
          case "prop": case "bell": case "guest": send({ t: "interact", target: `${f.kind}:${f.id}` }); return;
          case "popcorn": send({ t: "interact", target: `popcorn:${f.id}` }); return;
          case "player": case "give": send({ t: "interact", target: `player:${f.id}` }); return;
          case "shelf": send({ t: "shelf", i: Number(f.id) }); return;
          case "press": send({ t: "interact", target: "press" }); return;
          case "till": this.crank = 0.001; this.sound.play("ratchet", null, { gain: 0.6 }); return;
          case "eel": this.useItem(2); return;
          case "window": this.openWindow(f.id as Overlay); return;
          case "boat": send({ t: "boat", on: f.id === "in" }); return;
          case "chore": if (!f.blocked) { this.holding = f.id; this.focusAt = this.time; const easy = settings().easyJobs; send({ t: "interact", target: `chore:${f.id}${easy ? ":hold" : ""}` }); if (easy) setUi({ choreHold: true }); }
        }
      }
    }
  }
  // ───────────────────────── handiwork ─────────────────────────
  private onJob(m: Extract<ServerMessage, { t: "job" }>) {
    const c = ui().state?.chores.find((x) => x.id === m.id);
    if (m.ok) this.sound.play("job_ok", null, { gain: 0.5 }); else if (m.step?.slip) { this.sound.play("job_miss", null, { gain: 0.6 }); this.shake = Math.max(this.shake, 0.15); }
    if (!m.step || !c) { this.holding = ""; setUi({ job: null, choreHold: false }); return; }
    this.holding = m.id; if (m.ok) this.hands?.trigger("grab");
    setUi({ job: { id: m.id, kind: c.kind, step: m.step }, focus: null });
  }
  /** One move: 0 left, 1 up, 2 right, 3 down, 4 press. The server decides whether it was right. */
  work(k: number) { if (ui().job && ui().overlay === "none") this.net?.send({ t: "work", k, at: Math.round(this.serverNow() * 1000) / 1000 }); }
  stopWork() { if (!ui().job) return; this.net?.send({ t: "release" }); this.holding = ""; setUi({ job: null }); }
  private song() { const you = ui().you, now = this.serverNow(); return ui().state?.auras.find((a) => a.pid === you && a.kind === "mic" && a.until > now); }
  singing() { return !!this.song(); }
  sing() { this.net?.send({ t: "sing", at: Math.round(this.serverNow() * 1000) / 1000 }); }
  /** Seconds since the last beat of the song. */
  beatAge() { const a = this.song(); return a ? (SONG.beat - ((a.until - this.serverNow()) % SONG.beat)) % SONG.beat : 0; }
  private playBeat() {
    const a = this.song(), n = a ? Math.floor((a.until - this.serverNow()) / SONG.beat) : -1;
    if (n >= 0 && n !== this.beatN) this.sound.play("beat");
    this.beatN = n;
  }
  /** 0 and 1 are the pockets, 2 is what you hold. The table in front of you goes along for the eel. */
  useItem(slot: 0 | 1 | 2) {
    const u = ui(), table = u.table ?? (u.focus?.kind === "table" || u.focus?.kind === "eel" ? u.focus.id : this.play.near || undefined);
    this.net?.send({ t: "use", slot, yaw: this.input.yaw, pitch: this.input.pitch, ...(table ? { table } : {}) });
  }
  openWindow(overlay: Overlay) { this.input.unlock(); setUi({ overlay, table: null }); }
  openTable(id: string) { this.input.unlock(); setUi({ table: id }); if (!settings().hintsSeen.includes("table")) settings().set({ hintsSeen: [...settings().hintsSeen, "table"] }); }
  closeTable() { setUi({ table: null }); this.input.lock(); }
  emote(e: EmoteId) { this.net?.send({ t: "emote", emote: e }); if (!this.duetOf(ui().you)) { this.myEmote = e; this.myEmoteUntil = this.time + (isDuet(e) ? EMOTE_TIME.wait : e === "sit" ? EMOTE_TIME.sit : EMOTE_TIME.one); this.emoteSound(e, null); if (isDuet(e)) pushNote(fmt(T.duet.wait, { what: T.emotes[e] }), "info"); } setUi({ overlay: "none" }); this.input.lock(); }
  private emoteSound(e: string, at: { x: number; y: number; z: number } | null) { if (this.sound.has(`e_${e}`)) this.sound.play(`e_${e}`, at, { gain: 0.7 }); }

  // ───────────────────────── gestures for two ─────────────────────────
  private duets: { a: string; b: string; kind: DuetId; t: number; pair?: number[]; hit: boolean }[] = [];
  private duetOf(id: string) { return this.duets.find((d) => d.a === id || d.b === id); }
  private updateDuets(dt: number) {
    if (!this.duets.length) return;
    const you = ui().you, name = (id: string) => ui().state?.players.find((p) => p.id === id)?.name ?? "";
    for (const d of this.duets) {
      d.t += dt;
      const mine = d.a === you || d.b === you, a = this.feetOf(d.a), b = this.feetOf(d.b);
      if (!a || !b) { d.t = 99; continue; }
      if (mine) { const o = d.a === you ? b : a, yaw = Math.atan2(-(o.x - this.body.x), -(o.z - this.body.z)); this.input.yaw = lerpAngle(this.input.yaw, yaw, Math.min(1, dt * 7)); this.input.pitch += (-0.05 - this.input.pitch) * Math.min(1, dt * 5); }
      if (d.hit || d.t < (d.kind === "highfive" ? 0.6 : d.kind === "hug" ? 0.4 : 1.35)) continue;
      d.hit = true;
      const mid = new THREE.Vector3((a.x + b.x) / 2, (a.y + b.y) / 2 + 1.45, (a.z + b.z) / 2);
      this.sound.play(d.kind, mine ? null : mid);
      if (d.kind === "highfive") this.fx.burst(mid, 14, PAL.brass, 2.4);
      if (d.kind === "hug") for (let i = 0; i < 8; i++) this.fx.bubble(mid.clone());
      if (d.kind === "rps" && d.pair) {
        const [x, y] = d.pair;
        for (const [id, n] of [[d.a, x], [d.b, y]] as const) { const r = this.remotes.get(id); if (r) { r.avatar.bubble.set(T.duet.signs[n]); r.avatar.bubble.visible = true; r.bubbleUntil = this.time + 3; } }
        if (mine) { const [me, other, who] = d.a === you ? [x, y, d.b] : [y, x, d.a], k = (me - other + 3) % 3; pushNote(fmt(T.duet.results[k], { mine: T.duet.signs[me], theirs: T.duet.signs[other], name: name(who) }), k === 1 ? "good" : "info"); }
      }
    }
    this.duets = this.duets.filter((d) => d.t < EMOTE_TIME.both);
  }
  /** Both step together for the common gesture: only in the picture, nobody is really moved. */
  private duetPose(id: string, root: THREE.Object3D): number | undefined {
    const d = this.duetOf(id); if (!d) return undefined;
    const other = d.a === id ? d.b : d.a, me = this.feetOf(id), o = this.feetOf(other); if (!me || !o) return undefined;
    const ease = (k: number) => { const c = Math.max(0, Math.min(1, k)); return c * c * (3 - 2 * c); }, k = ease(d.t / 0.35) * ease((EMOTE_TIME.both - d.t) / 0.45);
    const dx = o.x - me.x, dz = o.z - me.z, dist = Math.hypot(dx, dz) || 1, gap = (d.kind === "hug" ? 0.62 : d.kind === "highfive" ? 0.95 : 1.15) + (other === ui().you ? 0.25 : 0), share = other === ui().you && !this.isMenuView() ? 1 : 0.5;
    const step = ((dist - gap) * share * k) / dist;
    root.position.x += dx * step; root.position.z += dz * step; root.rotation.y = lerpAngle(root.rotation.y, Math.atan2(dx, dz), Math.max(k, 0.001));
    return d.t;
  }

  private aimPoint(): THREE.Vector3 {
    const c = this.camera, d = this.v.set(0, 0, -1).applyQuaternion(c.quaternion), floor = this.kind !== "run" ? 0 : floorOf(deckOf(this.body.y));
    let t = 12;
    if (d.y < -0.02) t = Math.min(t, (floor + 0.1 - c.position.y) / d.y);
    if (d.y > 0.02) t = Math.min(t, (floor + 3 - c.position.y) / d.y);
    return new THREE.Vector3().copy(c.position).addScaledVector(d, t);
  }

  private updateFocus() {
    const u = ui(), s = u.state;
    if (this.holding && !u.job && !u.choreHold && this.time - this.focusAt > 1.2) this.holding = ""; // nobody answered
    if (!s || u.table || this.holding) return;
    if (u.watch) { if (u.focus) setUi({ focus: null }); return; }
    const x = this.body.x, y = this.body.y, z = this.body.z, fx = -Math.sin(this.input.yaw), fz = -Math.cos(this.input.yaw);
    let best: Focus | null = null, score = 0;
    const test = (px: number, py: number, pz: number, range: number, hx: number, hz: number, weight: number, make: () => Focus) => {
      if (Math.abs(py - y) > 1.6) return;
      const ex = Math.max(0, Math.abs(px - x) - hx), ez = Math.max(0, Math.abs(pz - z) - hz), d = Math.hypot(ex, ez);
      if (d > range) return;
      const l = Math.hypot(px - x, pz - z) || 1, dot = ((px - x) * fx + (pz - z) * fz) / l;
      if (dot < 0.35 && l > 0.7) return;
      const v = weight * (1.5 + dot) / (0.6 + d);
      if (v > score) { score = v; best = make(); }
    };
    const hot = this.play.hot;
    if (hot && u.hand !== "i_eel") { const label = this.play.label(hot); if (u.focus?.id !== hot.table || u.focus.label !== label) setUi({ focus: { kind: "table", id: hot.table, label } }); return; }
    const P = T.prompts, free = !u.carrying, load = this.load();
    if (s.phase === "round" && this.timeLeft() > 0) {
      for (const t of this.level.tables) {
        const st = s.tables.find((q) => q.id === t.id);
        if (!st || st.flooded) continue;
        const [hx, hz, dz] = TABLE_SOLID[t.game];
        if (u.hand === "i_eel" && t.game !== "allin") test(t.x, t.y, t.z + dz, 1.9, hx, hz, 1.4, () => ({ kind: "eel", id: t.id, label: P.eel, hint: gameName(t.game) }));
        else if (!load) test(t.x, t.y, t.z + dz, 1.9, hx, hz, 1.15, () => ({ kind: "table", id: t.id, label: fmt(P.table, { game: gameName(t.game) }) }));
      }
      const wage = wageNow(s), bonus = bonusPay(s.bill, s.round, s.rules.difficulty, s.players.length);
      if (free) for (const [id, c] of this.chores) {
        const st = s.chores.find((q) => q.id === id);
        if (!st || st.readyAt > this.serverNow()) continue;
        const busy = !!st.by && st.by !== u.you;
        test(c.pos.x, c.pos.y, c.pos.z, 1.9, 0.2, 0.2, 1, () => ({ kind: "chore", id, label: T.chores[c.kind as ChoreId], hint: busy ? T.choreBusy : fmt(T.choreHint, { amount: id === "event_leak" ? bonus * 2 : id === "event_safe" ? bonus * EVENTS.safePay : wage }), hold: !busy && settings().easyJobs, blocked: busy }));
      }
      const b = this.level.bell, awake = s.players.filter((p) => !p.asleep).length;
      if (free) test(b.x, b.y, b.z, 1.7, 0.2, 0.2, 0.9, () => ({ kind: "bell", id: "1", label: P.bell, hint: fmt(P.bellHint, { a: s.levers.length, b: awake }) }));
    }
    if (free) for (const [id, p] of this.props) if (!p.held) test(p.x, p.y - 0.3, p.z, 1.6, 0, 0, p.kind.startsWith("i_") ? 1.3 : 0.9, () => ({ kind: "prop", id, label: p.kind === "guest" ? P.guestLift : p.kind.startsWith("i_") ? fmt(P.pickup, { item: thing(p.kind.slice(2))[0] }) : P.toys[p.kind.split("_")[0]] ?? P.prop }));
    if (free && !u.hand) this.level.decor.forEach((d, i) => { if (d.model === "x_popcorn") test(d.x, d.y, d.z, 1.9, 0.6, 0.3, 0.8, () => ({ kind: "popcorn", id: String(i), label: P.popcorn })); });
    if (free && !u.hand && s.phase === "round") this.guests.each((id, gx, gy, gz, hat, staff) => { if (!staff) test(gx, gy, gz, 1.45, 0, 0, 0.8, () => ({ kind: "guest", id, label: hat ? P.guestHat : P.guestLift })); });
    if (load) { best = { kind: "drop", id: load.id, label: fmt(P.drop, { name: load.name }) }; score = 9; }
    else for (const [id, r] of this.remotes) {
      const q = s.players.find((x) => x.id === id), f = r.snaps.at(-1)?.flags ?? 0;
      if (!q) continue;
      if (u.hand.startsWith("i_")) test(r.x, r.y, r.z, 1.7, 0, 0, 1.25, () => ({ kind: "give", id, label: fmt(P.give, { item: thing(u.hand.slice(2))[0], name: q.name }) }));
      else if (free && this.heldBy(id)?.startsWith("i_") && !(f & FLAG.ragdoll) && !q.asleep) test(r.x, r.y, r.z, 1.9, 0, 0, 1.25, () => ({ kind: "give", id, label: fmt(P.take, { item: thing(this.heldBy(id)!.slice(2))[0] }) }));
      else if (q.pulledBy === u.you) test(r.x, r.y, r.z, 2.6, 0, 0, 0.9, () => ({ kind: "player", id: `${id}:hand`, label: fmt(P.letGo, { name: q.name }) }));
      else if (free && this.body.crouching && s.rules.grab && !q.asleep && !(f & (FLAG.ragdoll | FLAG.legless | FLAG.carried))) test(r.x, r.y, r.z, 1.7, 0, 0, 1.15, () => ({ kind: "player", id: `${id}:hand`, label: fmt(P.pull, { name: q.name }) }));
      else if (free && (s.rules.grab || q.asleep || f & (FLAG.ragdoll | FLAG.legless | FLAG.carried)) && (q.carriedBy?.length ?? 0) < 2) test(r.x, r.y, r.z, 1.7, 0, 0, 1.1, () => ({ kind: "player", id, label: fmt(P.player, { name: q.name }) }));
    }
    if (s.phase === "lobby") test(0, 0, -4.4, 1.6, 0.3, 0.3, 1, () => ({ kind: "horn", id: "1", label: P.horn }));
    if (s.phase === "harbour") {
      const H = HARBOUR, win = (id: Overlay, x: number, z: number, hx: number, label: string) => test(x, 0, z, 1.8, hx, 0.5, 1.1, () => ({ kind: "window", id, label }));
      win("office", H.office.x, H.office.z, 1.3, P.office); if (!u.tour) win("wardrobe", H.wardrobe.x, H.wardrobe.z, 1.1, P.wardrobe); if (load ? Math.hypot(x - H.press.x, z - H.press.z) < 2.6 : !onSeat(x, y, z)) { if (load) best = { kind: "press", id: "put", label: fmt(P.pressPut, { name: load.name }) }; else test(H.press.x, 0, H.press.z, 1.9, 0.9, 0.5, 1.1, () => ({ kind: "press", id: "sit", label: P.press })); } win("board", H.board.x, H.board.z, 0.2, P.board);
      const cart = s.offers.filter((o) => o.state === "cart").reduce((n, o) => n + o.price, 0);
      test(H.till.x, 0, H.till.z, 1.7, 0.8, 0.5, 1.15, () => (cart ? { kind: "till", id: "1", label: fmt(P.till, { n: cart }) } : { kind: "window", id: "shop", label: P.tillEmpty }));
      s.offers.forEach((o, i) => { const at = H.shelf[i]; if (at && o.state !== "sold") test(at.x, 0, at.z, 2.1, 0.1, 0.5, 1.5, () => ({ kind: "shelf", id: String(i), label: o.state === "cart" ? fmt(P.shelfBack, { item: thing(o.id)[0] }) : fmt(P.shelf, { item: thing(o.id)[0], n: o.price }), hint: thing(o.id)[1] })); });
      test(H.horn.x, 0, H.horn.z, 1.5, 0.2, 0.2, 0.9, () => ({ kind: "horn", id: "1", label: P.horn }));
      if (inBoat(x, z)) { if (!this.riding()) { best = { kind: "boat", id: "out", label: P.outBoat }; } }
      else test((H.boat.x0 + H.boat.x1) / 2, 0, H.boat.z0, 1.9, 2.2, 0.1, 1.2, () => ({ kind: "boat", id: "in", label: P.boat }));
    }
    if (this.kind === "run" && s.lift && this.level.doors) {
      const l = s.lift, deck = deckOf(y), now = this.serverNow(), moving = l.closeAt !== undefined && now >= l.closeAt;
      if (inCabin(x, y, z, deck)) { if (!moving) { const n = this.level.halls, to = n < 2 ? 0 : l.to === undefined || l.closeAt === undefined ? (l.deck + 1) % n : [1, 2].map((i) => (l.to! + i) % n).find((d) => d !== l.deck) ?? l.deck; best = { kind: "lift", id: "in", label: fmt(P.lift, { hall: T.decks[to] }) }; } }
      else if (deck < this.level.halls && (moving || l.closeAt !== undefined || l.deck !== deck) && l.to !== deck && l.next !== deck) test(1.55, y, CABIN.z0 - 0.02, 1.8, 0.1, 0, 1, () => ({ kind: "lift", id: "call", label: P.liftCall }));
      const c = this.level.secret;
      if (c && s.secret && free && c.deck === deck) {
        if (!s.secret.by) test(c.clue.x, c.clue.y, c.clue.z, 1.7, 0.4, 0, 1, () => ({ kind: "secret", id: "wall", label: P.secretWall, hint: P.secretHint }));
        else if (!s.secret.took && s.phase === "round") test(c.chest.x, c.chest.y, c.chest.z, 1.7, 0.3, 0.2, 1.3, () => ({ kind: "secret", id: "chest", label: P.secretChest }));
      }
    }
    const b = best as Focus | null, o = u.focus;
    if (b?.kind !== o?.kind || b?.label !== o?.label || b?.id !== o?.id || b?.hint !== o?.hint || b?.blocked !== o?.blocked) setUi({ focus: b });
  }

  // ───────────────────────── frame ─────────────────────────
  update(rawDt: number) {
    if (this.disposed) return;
    const dt = Math.min(rawDt, 0.1);
    this.time += dt;
    U.uTime.value = this.time;
    const u = ui(), s = u.state, playing = u.screen === "game" && s !== null;
    this.input.poll(dt);
    const now = this.serverNow();
    if (this.kind === "run") setGates(this.level, s?.lift ?? { deck: this.level.section }, !!s?.secret?.by, now);
    if (u.job && u.overlay !== "none") this.stopWork();
    if (s?.lift?.closeAt !== undefined && now > s.lift.closeAt && now < (s.lift.openAt ?? 0) && this.kind === "run" && [0, 1, 2, 3].some((d) => inCabin(this.body.x, this.body.y, this.body.z, d))) this.shake = Math.max(this.shake, 0.16);
    let passenger: TableView["passenger"] = null;
    for (const v of this.views.values()) passenger ??= v.passenger;
    this.updateDuets(dt); this.playBeat();
    if (playing) {
      if (u.watch && walks(u) && (this.input.mx || this.input.mz || this.input.jump)) this.watch("");
      this.simulate(Math.min(rawDt, 0.5), passenger?.pid === u.you || this.isMenuView() || !!u.watch);
    }
    this.updateRemotes(dt, now - INTERP_MS / 1000, passenger);
    this.updateProps(now - INTERP_MS / 1000, dt);
    if (s) for (const t of s.tables) {
      const v = this.views.get(t.id); if (!v) continue;
      v.tick(t, now, dt);
      // the sign helps to find a table; next to it the button already says the name
      if (ui().table === t.id) v.who.visible = false;
      const far = Math.hypot(v.root.position.x - this.camera.position.x, v.root.position.z - this.camera.position.z);
      v.root.visible = this.kind === "run" && Math.abs(v.root.position.y - this.camera.position.y) < 7; // only the tables of this hall
      v.sign.visible = ui().table !== t.id && far > 4.2; v.signSize(Math.max(1, Math.min(2.6, far / 8))); // readable right across the hall
    }
    this.updateGuests(s, now, dt);
    this.stage.update(s, now, dt, this.time, this.people(), (pid) => this.posOf(pid) && this.feetOf(pid));
    this.updateChores(s, now, dt);
    this.extras?.update(s, now, dt, this.time, deckOf(this.camera.position.y - 1.2), s?.phase === "round" && this.timeLeft() < 45 && this.timeLeft() > 0 ? s.bill - s.money : 0, this.camera.position, this.body.swimming ? this.waterNow - 1.1 : this.body.y);
    this.updateMood(s, now, dt); this.updateParty(dt);
    this.updateCamera(dt, passenger);
    this.play.update(dt, playing && this.kind === "run" && walks(u) && u.overlay === "none" && !u.table && !u.watch && !u.job && !this.tumbling && !this.carried && !u.carrying);
    this.updateGulls(dt); this.updateSirens(dt); this.updateHarbour(s, dt);
    this.gadgets.update(this.time, dt, this.camera); if (this.gadgets.thud) { if (!settings().lessShake) this.shake = Math.max(this.shake, this.gadgets.thud); this.gadgets.thud = 0; }
    if (s?.auras.some((a) => a.kind === "mic" && a.until > now && this.near(a.pid))) HALL_U.uWin.value = Math.max(HALL_U.uWin.value, 0.95 * Math.max(0, 1 - this.beatAge() * 2.2)); // the hall sings along
    this.fx.update(dt, this.camera);
    if (this.guideAt && this.guideMark) this.guideMark.position.set(this.guideAt.x, this.guideAt.y + 2.1 + (settings().lessShake ? 0 : Math.sin(this.time * 3.5) * 0.12), this.guideAt.z);
    if (playing && this.time - this.focusTick > 0.12) { this.focusTick = this.time; this.updateFocus(); }
    if (s?.lift?.to !== undefined && this.kind === "run" && s.lift.deck === deckOf(this.body.y)) this.ship?.prepare(s.lift.to); // the next hall is ready when the doors open
    this.ship?.update(this.camera, this.time, dt, s);
    if (this.takePhoto >= 0) {
      const amount = this.takePhoto, old = ui().picture; this.takePhoto = -1; this.shotOf = null; /* the own photo beats the automatic one of the same win */ if (this.hands) this.hands.root.visible = false;
      this.gl.render(this.scene, this.camera); const src = picture(this.gl.domElement); keep(src);
      if (src && !(old?.own && old.amount > amount)) setUi({ picture: { src, round: ui().state?.round ?? 0, amount, own: true } });
    } else if (this.shotOf) this.pressPhoto();
    else if (!this.isMenuView() && this.slow < 3) this.moments.shoot(this.gl, this.time, (on) => { if (on) this.handsOn = !!this.hands?.root.visible; if (this.self) this.self.root.visible = on; if (this.hands) this.hands.root.visible = !on && this.handsOn; });
    if (this.time - this.voiceTick > 0.1) { this.voiceTick = this.time; this.voice.tick(this.time); }
    this.sound.listener(this.camera.position.x, this.camera.position.y, this.camera.position.z, this.camera.rotation.y);
    this.measure(rawDt);
  }
  private spots: { x: number; y: number; z: number }[] = [];
  private people() { this.spots.length = 0; if (this.kind === "harbour") { this.spots.push(this.body); for (const r of this.remotes.values()) this.spots.push(r); } return this.spots; }
  private heldBy(pid: string) { for (const p of this.props.values()) if (p.held === pid) return p.kind; }
  private near(pid: string) { const f = this.feetOf(pid); return !!f && Math.abs(f.y - this.body.y) < 7; }
  private feetOf(pid: string) { if (pid === ui().you) return this.body; return this.remotes.get(pid) ?? null; }
  private takePhoto = -1; private voiceTick = 0;
  private focusTick = 0;
  private isMenuView() { const s = ui().state, u = ui(); return !s || (s.phase === "lobby" && !u.explore) || s.phase === "result" || s.phase === "coin" || s.phase === "sinking" || this.mirror(); }
  /** In front of the clothes chest you see yourself. */
  private mirror() { const u = ui(); return u.overlay === "wardrobe" && u.state?.phase === "harbour"; }

  private simulate(dt: number, still: boolean) {
    const i = this.input, b = this.body;
    this.acc += dt;
    this.mods.water = this.waterForMe();
    while (this.acc >= DT) {
      this.acc -= DT;
      const mx = still ? 0 : i.mx, mz = still ? 0 : i.mz, bits = still ? 0 : (i.run ? 1 : 0) | (i.jump ? 2 : 0) | (i.crouch ? 4 : 0);
      this.prevPos.set(b.x, b.y, b.z);
      if ((mx || mz || bits & 2) && this.myEmoteUntil > this.time && !this.duetOf(ui().you)) this.myEmoteUntil = 0;
      if (this.tumbling && bits & 2 && !this.jumpWas) this.net?.send({ t: "getup" }); this.jumpWas = (bits & 2) > 0;
      const p = this.inp; p.mx = Math.round(mx * 100) / 100; p.mz = Math.round(mz * 100) / 100; p.yaw = Math.round(i.yaw * 1000) / 1000; p.run = (bits & 1) > 0; p.jump = (bits & 2) > 0; p.crouch = (bits & 4) > 0;
      const wasStill = Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.vz) < 0.03 && b.grounded;
      stepBody(this.level, b, p, this.mods, DT);
      const rest = wasStill && !mx && !mz && !bits && Math.abs(b.vx) + Math.abs(b.vz) + Math.abs(b.y - this.prevPos.y) < 0.03;
      const looked = Math.abs(p.yaw - this.lastYaw) + Math.abs(i.pitch - this.lastPitch) > 0.02;
      if (rest && !(looked && this.time - this.lookSent > 0.1)) { const h = this.hist[this.seq % HIST]; if (h.seq === this.seq) this.record(h); continue; }
      this.lookSent = this.time; this.lastYaw = p.yaw; this.lastPitch = i.pitch;
      const seq = ++this.seq, h = this.hist[seq % HIST], pitch = Math.round(i.pitch * 100) / 100;
      h.seq = seq; h.mx = p.mx; h.mz = p.mz; h.yaw = p.yaw; h.pitch = pitch; h.bits = bits; this.record(h);
      this.outbox.push([seq, p.mx, p.mz, p.yaw, pitch, bits]);
      // two steps per message: half the traffic, 33 ms at most
      if (this.outbox.length >= 2 || rest) this.flush();
    }
    if (this.outbox.length && this.time - this.lookSent > 0.05) this.flush();
    this.off.multiplyScalar(Math.exp(-dt * 11));
  }
  private flush() { while (this.outbox.length) this.net?.send({ t: "q", q: this.outbox.splice(0, 4) }); }
  private waterForMe() { const s = ui().state; return s?.phase === "round" ? waterLevel(this.timeLeft(), s.roundSeconds, hallOf(this.body.y), this.level.halls) : -1; }

  private updateRemotes(dt: number, t: number, passenger: TableView["passenger"]) {
    this.grips();
    const hoisting = new Set<string>(); for (const p of ui().state?.players ?? []) for (const c of p.carriedBy ?? []) hoisting.add(c);
    for (const [id, r] of this.remotes) {
      const q = r.snaps, a = r.avatar;
      if (!q.length) continue;
      a.root.visible = true;
      while (q.length > 2 && q[1].t <= t) q.shift();
      const p0 = q[0], p1 = q[1] ?? q[0], k = p1.t > p0.t ? Math.max(0, Math.min(1.25, (t - p0.t) / (p1.t - p0.t))) : 0;
      r.x = lerp(p0.x, p1.x, k); r.y = lerp(p0.y, p1.y, k); r.z = lerp(p0.z, p1.z, k); r.yaw = lerpAngle(p0.yaw, p1.yaw, Math.min(1, k));
      const speed = Math.hypot(p1.vx, p1.vz), ps = passenger?.pid === id ? passenger : null;
      if (ps) { a.root.position.copy(ps.pos); a.root.rotation.set(0, Math.PI, ps.spin); }
      else { const ride = this.stage.ride && inBoat(r.x, r.z) ? this.stage.ride : 0; a.root.position.set(r.x, r.y + (ride ? this.stage.bob : 0), r.z + ride); a.root.rotation.set(0, r.yaw + Math.PI, 0); }
      this.sceneSpot(a.root, id);
      const duet = this.duetPose(id, a.root); if (p1.emote !== r.emote) { r.emote = p1.emote; if (p1.emote) this.emoteSound(p1.emote, r); if (isDuet(p1.emote) && !this.duetOf(id) && this.myEmote !== p1.emote && Math.hypot(r.x - this.body.x, r.z - this.body.z) < 6) pushNote(fmt(T.duet.offer, { name: ui().state?.players.find((q) => q.id === id)?.name ?? "", what: T.emotes[p1.emote] }), "info"); }
      a.updatePets(this.scene, dt, a.root.visible);
      const near = this.v.set(r.x, r.y + 1, r.z).distanceTo(this.camera.position);
      a.update(dt, { gaze: near < 14 ? this.gazeOf(id, r.x, r.y, r.z, r.yaw) : null, speed: ps ? 0 : speed, flags: ps ? FLAG.float : p1.flags, emote: p1.emote || (this.time < this.cheerUntil && speed < 0.5 && !(p1.flags & FLAG.asleep) ? "cheer" : ""), pitch: p1.pitch, vy: p1.vy, vx: p1.vx, vz: p1.vz, level: this.level, water: this.waterNow, hoist: hoisting.has(id), duet, talk: this.voice.level(id), drowned: this.waterNow - r.y > 1.5 });
      a.label.visible = near < 16 && near > 1.1;
      const ls = Math.max(0.06, Math.min(0.42, near * 0.045)); a.label.scale.multiplyScalar(ls / a.label.scale.y);
      if (a.bubble.visible && this.time > r.bubbleUntil) a.bubble.visible = false;
      this.footsteps(r, speed, p1.flags, dt);
      if (this.voice.on && this.time - r.voiceAt > 0.1) { r.voiceAt = this.time; 
        const c = this.camera, yaw = Math.atan2(c.matrixWorld.elements[8], c.matrixWorld.elements[10]), dx = r.x - c.position.x, dz = r.z - c.position.z, flat = Math.hypot(dx, dz) || 1;
        this.voice.place(id, { distance: near, side: ((dx * Math.cos(yaw) - dz * Math.sin(yaw)) / flat) * Math.min(1, flat / 1.5), everywhere: (p1.flags & FLAG.talking) > 0, muffled: this.waterNow - r.y > 1.5 || this.underwater || wallBetween(this.level, { x: c.position.x, y: c.position.y, z: c.position.z }, { x: r.x, y: r.y + 1.5, z: r.z }) });
      }
    }
    const me = this.self;
    if (me) {
      const mine = passenger?.pid === ui().you ? passenger : null, third = this.isMenuView() || !!ui().watch;
      me.root.visible = third || !!mine;
      if (mine) { me.root.position.copy(mine.pos); me.root.rotation.set(0, Math.PI, mine.spin); }
      else { me.root.position.set(this.body.x, this.body.y, this.body.z); me.root.rotation.set(0, this.mirror() ? this.input.yaw + Math.sin(this.time * 0.7) * 0.5 : (this.isMenuView() ? this.previewYaw : this.input.yaw) + Math.PI, 0); }
      if (this.isMenuView()) this.sceneSpot(me.root, ui().you);
      me.updatePets(this.scene, dt, true);
      if (!me.root.visible && this.moments.filming) me.update(dt, { speed: Math.hypot(this.body.vx, this.body.vz), flags: this.myFlags, emote: this.time < this.myEmoteUntil ? this.myEmote : "", pitch: 0, vy: this.body.vy, vx: this.body.vx, vz: this.body.vz, level: this.level, water: this.waterNow });
      if (me.root.visible) me.update(dt, { speed: 0, flags: mine ? FLAG.float : FLAG.grounded, emote: this.time < this.myEmoteUntil ? this.myEmote : ui().state?.phase === "result" ? (ui().state?.ending === "sunk" ? "cry" : "cheer") : ui().state?.phase === "sinking" ? "beg" : "", pitch: 0, vy: 0 });
    }
  }
  /** In the special scenes the crew stands where the picture needs it, wherever the figures really are. */
  private sceneSpot(o: THREE.Object3D, id: string) {
    const s = ui().state;
    if (s?.phase !== "sinking" && s?.phase !== "coin") return;
    const i = Math.max(0, s.players.findIndex((p) => p.id === id)), n = s.players.length, side = i % 2 ? 1 : -1, k = Math.floor(i / 2);
    if (s.phase === "sinking") { const w = Stage.flood(s, this.serverNow()) ?? FINALE_Y; o.position.set((i - (n - 1) / 2) * 1.05 + 0.6, w - 1.1 + Math.sin(this.time * 1.8 + i) * 0.07, 1.5 + (i % 2) * 0.5); o.rotation.set(0, Math.PI + (i - n / 2) * 0.12, Math.sin(this.time * 1.4 + i) * 0.06); }
    else { o.position.set(side * (2.3 + k * 1.05), FINALE_Y, -2.2 + k * 0.5); o.rotation.set(0, -side * 1.15, 0); }
  }
  previewYaw = 0.12;
  preview(e: EmoteId | null) { this.myEmote = e ?? EMOTES[Math.floor(Math.random() * EMOTES.length)]; this.myEmoteUntil = this.time + 1.6; }

  private ground(x: number, y: number, z: number) { return groundAt(this.kind, x, y, inBoat(x, z)); }
  private footsteps(r: { step: number; grounded: boolean; x: number; y: number; z: number }, speed: number, flags: number, dt: number) {
    const g = (flags & FLAG.grounded) > 0, at = { x: r.x, y: r.y, z: r.z };
    if (g && !r.grounded) this.sound.play("land", at, { gain: 0.6 });
    r.grounded = g;
    if (speed < 0.6 || (!g && !(flags & FLAG.swimming))) return;
    r.step += speed * dt;
    if (r.step < 1.5) return;
    r.step = 0;
    const wet = this.waterNow - r.y;
    this.sound.play(flags & FLAG.swimming ? "swim" : wet > 0.1 ? "wade" : `step_${this.ground(r.x, r.y, r.z)}`, at, { gain: 0.55 });
    if (wet > 0.05 && wet < 1.4) this.fx.splash(this.v.set(r.x, this.waterNow, r.z).clone(), 3);
  }

  // ───────────────────────── guests ─────────────────────────
  private moments: Moments; private gadgets: Gadgets; private myFlags = 1; private handsOn = false;
  private guests: Guests; private loose = new Map<string, LooseGuest>(); private seats: { x: number; y: number; z: number }[] = [];
  private updateGuests(s: GameState | null, now: number, dt: number) {
    const on = this.kind === "run" && !!s && this.level.tables.length > 0, hall = deckOf(this.camera.position.y - 1.2);
    this.guests.root.visible = on; if (!on || !s) return;
    this.loose.clear(); for (const [id, p] of this.props) if (p.kind === "guest") this.loose.set(id, { x: p.x, y: p.y, z: p.z, held: p.held, mine: false });
    for (const g of this.loose.values()) if (g.held === ui().you) { const f = this.v.set(0, 0, -1.05).applyQuaternion(this.camera.quaternion).add(this.camera.position); g.x = f.x; g.z = f.z; g.y = this.camera.position.y - 1.25; } else if (g.held) g.y -= 0.35;
    this.seats.length = 0; this.seats.push(this.body); for (const r of this.remotes.values()) this.seats.push(r);
    const busy: Record<string, number> = {}; for (const t of s.tables) if (t.state === "running") busy[t.id] = 1;
    const left = this.timeLeft();
    this.moments.update(this.time); NEWS.call = s.phase === "round" && left < 78 && left > 62 && s.money < s.bill; this.guests.update(this.level, Math.min(hall, this.level.halls - 1), s.seed, now + this.gadgets.shift, this.time, dt, { most: this.quality === "safe" ? 5 : this.slow > 2 ? 8 : 20, loose: this.loose, robbed: s.robbed, people: this.seats, panic: s.phase === "round" && left < 38, wet: s.phase === "round" ? this.waterNow - hallY(hall) : -1, camera: this.camera, busy, calm: settings().lessShake });
  }

  private updateProps(t: number, dt: number) {
    for (const p of this.props.values()) {
      const q = p.snaps; if (!q.length) continue;
      while (q.length > 2 && q[1].t <= t) q.shift();
      const a = q[0], b = q[1] ?? a, k = b.t > a.t ? Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t))) : 1;
      const x = lerp(a.x, b.x, k), y = lerp(a.y, b.y, k), z = lerp(a.z, b.z, k), dx = x - p.x, dz = z - p.z;
      p.x = x; p.y = y; p.z = z; if (p.kind === "guest") { p.mesh.visible = false; continue; } // drawn with the others
      if (p.held === ui().you) { // carried in your own hands: no delay
        const f = this.v.set(0, -0.36, -0.75).applyQuaternion(this.camera.quaternion).add(this.camera.position);
        const item = p.kind.startsWith("i_");
        if (item) { const q = this.v.set(0.17, -0.4, -0.58).applyQuaternion(this.camera.quaternion).add(this.camera.position); p.mesh.position.copy(q); p.mesh.rotation.set(0, this.input.yaw + Math.PI + 0.25, 0); p.mesh.scale.setScalar(0.42); }
        else { p.mesh.position.copy(f); p.mesh.position.y += PROP_Y[p.kind] ?? -0.2; p.mesh.rotation.set(0, this.input.yaw, 0); p.mesh.scale.setScalar(0.62); }
        p.mesh.visible = !this.isMenuView();
        if (item && this.gadgets.busy(p.kind.slice(2) as ItemId, true)) p.mesh.visible = false;
        continue;
      }
      p.mesh.scale.setScalar(1);
      p.mesh.visible = !p.held; // the figure shows it in its gloves
      if (p.held) continue;
      if (p.kind === "suitcase") { const run = Math.hypot(dx, dz) > 0.004; if (run) p.mesh.rotation.y = lerpAngle(p.mesh.rotation.y, Math.atan2(dx, dz), Math.min(1, dt * 10)); p.mesh.position.set(x, y + (run ? Math.abs(Math.sin(this.time * 11)) * 0.06 : 0), z); p.mesh.rotation.z = run ? Math.sin(this.time * 11) * 0.13 : 0; continue; }
      p.mesh.position.set(x, y + (this.stage.ride && inBoat(x, z) ? this.stage.bob : 0) + (PROP_Y[p.kind] ?? -0.2) + (p.kind.startsWith("i_") ? 0.05 + Math.abs(Math.sin(this.time * 2 + p.x)) * 0.05 : 0), z + (this.stage.ride && inBoat(x, z) ? this.stage.ride : 0));
      if (p.kind === "ball" || p.kind === "die" || p.kind.startsWith("helm")) { p.mesh.rotation.x += dz * 3; p.mesh.rotation.z -= dx * 3; }
      else if (Math.abs(dx) + Math.abs(dz) > 0.02) p.mesh.rotation.y += dt * 7;
      if (this.waterNow > y - 0.35 && !p.held) p.mesh.rotation.z = Math.sin(this.time * 1.7 + p.x) * 0.16;
    }
  }

  private updateChores(s: GameState | null, now: number, dt: number) {
    this.flashMat.own.uFlash.value = 0.12 + 0.12 * Math.sin(this.time * 4);
    if (!s) return;
    for (const [id, c] of this.chores) {
      const st: ChoreState | undefined = s.chores.find((x) => x.id === id), ready = s.phase === "round" && !!st && st.readyAt <= now;
      c.mesh.material = ready ? this.flashMat : this.mat;
      if (c.kind === "leak" && ready) {
        c.spray += dt * (id === "event_leak" ? 34 : 9) * (st?.by ? 0.4 : 1);
        const out = c.pos.z < 0 ? 1 : -1;
        while (c.spray > 1) { c.spray--; if (c.pos.distanceTo(this.camera.position) < 16) this.fx.drop(this.v.set(c.pos.x + 0.1, c.pos.y + 1.0, c.pos.z + out * 0.3).clone(), 1.6); }
      }
      if (st?.by) {
        c.mesh.rotation.z = Math.sin(this.time * 22) * 0.02;
        if (Math.random() < dt * 4) this.sound.play("scrub", c.pos, { gain: st.by === ui().you ? 1 : 0.7 });
        if (Math.random() < dt * 8) this.fx.bubble(this.v.set(c.pos.x, c.pos.y + 1, c.pos.z - Math.sign(c.pos.z) * 0.3).clone());
      } else c.mesh.rotation.z = 0;
    }
    if (this.finaleLever) {
      const arm = this.finaleLever.getObjectByName("arm")!, n = Object.keys(s.votes).length, pulled = s.phase === "finale" && n ? n / Math.max(1, s.players.filter((p) => !p.asleep).length) : 0;
      arm.rotation.x += ((pulled ? 0.5 + pulled * 0.6 : -0.45) - arm.rotation.x) * Math.min(1, dt * 6);
    }
  }

  private updateMood(s: GameState | null, now: number, dt: number) {
    const ev = s?.event && s.event.until > now ? s.event.id : null;
    // lamps
    const flicker = ev === "blackout" ? (Math.sin(this.time * 31) > 0.93 ? 0.35 : 0.03) : this.time < this.hushUntil ? 0.42 : this.time < this.gloomUntil ? 0.5 : 1;
    this.power += (flicker - this.power) * Math.min(1, dt * (ev === "blackout" ? 18 : 4));
    U.uLamp.value = this.power;
    const left = this.timeLeft(), share = this.share(), last = s?.phase === "round" && !!s.rules.minutes && left > 0 && left < TIMING.lastMinute;
    U.uAlarm.value += ((last ? 1 : 0) - U.uAlarm.value) * Math.min(1, dt * 2);
    // water
    const hall = hallOf(this.body.y);
    let w = playingWater(s, left, hall, this.level.halls);
    if (s?.phase === "result" && s.ending === "sunk") w = Math.min(this.body.y + 2.6, this.body.y - 1.5 + (this.time - this.sinkAt) * 0.5);
    w = Stage.flood(s, now) ?? w;
    this.waterNow = w; U.uWater.value = w;
    const damp = s?.phase === "round" && this.kind === "run" ? dampness(left, s.roundSeconds, hall) : w > hallY(hall) - 0.02 ? 1 : 0; U.uDamp.value = damp;
    const sea = this.kind === "harbour"; // here the water is the open sea around the pontoons
    this.water.visible = sea || damp > 0; this.water.position.y = sea ? -0.42 : damp < 1 ? hallY(hall) + 0.02 : w; this.waterMat.uniforms.uWaves.value = damp < 1 && !sea ? 0 : 1; this.water.scale.setScalar(sea ? 4 : 1);
    const under = this.camera.position.y < w - 0.02 && !sea && this.water.visible;
    this.waterMat.uniforms.uEye.value = under ? 1 : 0; this.waterMat.uniforms.uSea.value = sea ? 1 : 0;
    if (under !== this.underwater) { this.underwater = under; this.sound.underwater(under); setUi({ underwater: under }); if (under) this.fx.splash(this.v.copy(this.camera.position).setY(w).clone(), 10); }
    const fog = this.scene.fog as THREE.Fog;
    const deck = deckOf(this.camera.position.y - 1.2), air = this.kind !== "run" ? AIR[this.kind] : deck < HALLS ? AIR_OF[deck] : AIR.captain;
    fog.color.set(under ? "#0F4F52" : this.power < 0.5 ? "#061C21" : air.fog); fog.near = under ? 1.5 : air.near; fog.far = under ? 17 : air.far; HALL_U.uAlarm.value = U.uAlarm.value;
    this.hemi.color.set(air.sky); if (U.uAlarm.value > 0.02) this.hemi.color.lerp(RED, U.uAlarm.value * (settings().lessShake ? 0.35 : 0.4 + 0.3 * Math.sin(this.time * 3.2))); this.hemi.groundColor.set(air.ground);
    (this.scene.background as THREE.Color).copy(fog.color);
    if (under && Math.random() < dt * 5) this.fx.bubble(this.v.set(0, -0.1, -0.6).applyQuaternion(this.camera.quaternion).add(this.camera.position).clone());
    // one real light with shadows follows the lamp you stand under
    const near = this.ship?.nearestLamp(this.camera.position.x, this.camera.position.z);
    if (near) { this.lamp.lerp(this.v.set(near.x, near.y + 0.35, near.z), Math.min(1, dt * 3)); this.key.color.lerp(near.color, Math.min(1, dt * 3)); }
    this.key.position.copy(this.lamp); this.key.target.position.set(this.lamp.x, this.lamp.y - 3, this.lamp.z + 0.01);
    this.key.intensity = (fancy(this.quality) ? 30 : 34) * this.power;
    this.hemi.intensity = air.light * (fancy(this.quality) ? 1 : 1.3) * (0.3 + 0.7 * this.power);
    // music follows the water
    const phase = s?.phase;
    const here = SECTION_THEME[this.level.section] ?? "main", rush = phase === "round" && !!s?.rules.minutes && left <= 60 || ev === "band";
    if (!s || phase === "lobby") this.sound.music("main", 2);
    else if (phase === "harbour") this.sound.music(this.riding() ? "saved" : "harbour", 3, this.riding());
    else if (phase === "coin") this.sound.music("finale", -1); // silence before the result
    else if (phase === "sinking" || (phase === "result" && s.ending === "sunk")) this.sound.music("sunk", 3);
    else if (phase === "round") this.sound.music(here, rush ? 3 : share > 2 / 3 ? 1 : share > 1 / 3 ? 2 : 3, rush);
    else if (phase === "finale") this.sound.music("finale", 3);
    else if (phase === "result") this.sound.music(s.ending ?? "saved", 3);
    else this.sound.music(here, 1);
    // sounds and coins at the happy hour table
    if (s?.happyGame && s.happyUntil > now) { const v = this.views.get(s.happyGame); if (v) { v.sign.position.x = Math.sin(this.time * 5) * 0.05; if (Math.random() < dt * 5) this.fx.burst(this.v.copy(v.root.position).setY(v.root.position.y + 2.8).clone(), 2, PAL.brass, 1.6); } }
    // tilt
    if (phase === "round" && left < TIMING.lastMinute && left > 0 && s?.rules.minutes && this.time > this.sirenAt) { this.sirenAt = this.time + 13; this.sound.play("flood_warn", null, { gain: 0.5 }); }
    const tilt = phase === "round" && s?.rules.minutes && left < TIMING.lastMinute && left > 0 ? listing(now) * 0.075 * Math.min(1, (TIMING.lastMinute - left) / 8) : ev === "tilt" ? 0.085 : phase === "finale" ? 0.05 : 0;
    const calm = settings().lessShake;
    this.roll += ((calm ? tilt * 0.35 : tilt) + (calm ? 0 : Math.sin(this.time * 0.5) * 0.004) - this.roll) * Math.min(1, dt * 1.5);
    this.shake = Math.max(0, this.shake - dt * 1.6);
  }

  private updateCamera(dt: number, passenger: TableView["passenger"]) {
    const c = this.camera, s = ui().state, set = settings(), b = this.body, u = ui();
    const fov = u.screen === "game" && !this.isMenuView() ? set.fov : 52;
    const portrait = c.aspect < 1 ? Math.min(100, fov * 1.12) : fov;
    if (Math.abs(c.fov - portrait) > 0.1) { c.fov += (portrait - c.fov) * Math.min(1, dt * 8); c.updateProjectionMatrix(); }
    if (this.hands) this.hands.root.visible = u.screen === "game" && !this.isMenuView() && !u.watch && passenger?.pid !== u.you;
    if (u.screen !== "game" || !s) { // title picture: slow drift past the tables
      const t = this.time * 0.05, hall = Math.floor(this.time / 14) % HALLS;
      c.position.set(Math.sin(t) * 3, hallY(hall) + 2.6 + Math.sin(this.time * 0.6) * 0.05, 11.2);
      c.rotation.set(0.02, Math.sin(t * 1.3) * 0.22, Math.sin(this.time * 0.6) * 0.012);
      return;
    }
    const shot = this.stage.shot(s, this.serverNow(), this.time);
    if (shot) { if (c.position.distanceTo(shot.from) > 6) c.position.copy(shot.from); else c.position.lerp(shot.from, Math.min(1, dt * 4)); c.up.set(0, 1, 0); c.lookAt(shot.at); this.camY = -99; return; }
    if (this.mirror()) { // seen from behind your back; the figure has turned round to face you
      const yaw = this.input.yaw, d = 3.3, side = c.aspect > 1.2 ? -d * Math.tan((c.fov * Math.PI) / 360) * c.aspect * (c.aspect > 2 ? 0.66 : 0.54) : 0, fx = Math.sin(yaw), fz = Math.cos(yaw), y = b.y + (this.stage.ride && inBoat(b.x, b.z) ? 0.2 : 0);
      c.position.lerp(this.v.set(b.x + fx * d + fz * side, y + 1.5, b.z + fz * d - fx * side), Math.min(1, dt * 7)); c.up.set(0, 1, 0); c.lookAt(this.v2.set(b.x + fz * side, y + 1.0, b.z - fx * side));
      return;
    }
    if (this.watchShot(dt)) return;
    if (this.isMenuView()) {
      this.orbit += dt;
      const lobby = s.phase === "lobby", wide = c.aspect > 1, a = Math.sin(this.orbit * 0.25) * (lobby ? 0.12 : 0.4), d = lobby ? (wide ? 3.0 : 3.6) : 4.2;
      // the figure stands beside the panel, not behind it
      const side = lobby && wide ? -0.85 : 0, up = lobby ? (wide ? 1.35 : 1.15) : 1.9;
      const tx = b.x + side, tz = b.z;
      c.position.set(tx + Math.sin(a) * d, b.y + up, tz - Math.cos(a) * d);
      if (lobby) { c.position.z = Math.max(-4.3, c.position.z); c.position.x = Math.max(-5.4, Math.min(5.4, c.position.x)); }
      const dist = Math.hypot(c.position.x - tx, c.position.z - tz);
      // on a portrait phone the panel covers the lower two thirds, so the figure moves up
      this.v.set(tx, b.y + (wide ? (lobby ? 0.95 : 1.0) : 1.95 - Math.tan((c.fov * Math.PI) / 360) * dist), tz);
      if (!lobby && wide) this.v.addScaledVector(this.v2.set(Math.cos(a), 0, Math.sin(a)), -1.1);
      c.up.set(0, 1, 0); c.lookAt(this.v);
      return;
    }
    if (passenger?.pid === u.you) { // you are the cannonball: watch yourself fly
      const v = [...this.views.values()].find((x) => x.passenger?.pid === u.you)?.root.position ?? this.camera.position;
      c.position.lerp(this.v.set(v.x + 0.6, v.y + 1.9, v.z + 3.9), Math.min(1, dt * 6)); c.rotation.set(-0.02, 0.12, 0);
      return;
    }
    const k = this.acc / DT, speed = Math.hypot(b.vx, b.vz), calm = set.lessShake;
    const px = lerp(this.prevPos.x, b.x, k) + this.off.x, py = lerp(this.prevPos.y, b.y, k) + this.off.y, pz = lerp(this.prevPos.z, b.z, k) + this.off.z;
    const wantEye = this.carried ? 0.75 : b.swimming ? 1.32 : this.mods.roll ? PLAYER.rollEye : b.crouching ? PLAYER.crouchEye : this.tumbling ? 0.34 : this.myEmote === "sit" && this.time < this.myEmoteUntil ? 1.0 : PLAYER.eye;
    this.eyeY += (wantEye - this.eyeY) * Math.min(1, dt * 11);
    if (b.grounded && speed > 0.4) this.bob += dt * (3.4 + speed * 1.75);
    const amp = calm ? 0 : Math.min(1, speed / 4) * (b.grounded ? 1 : 0);
    if (b.grounded && !this.wasGround) { this.sound.play("land", null, { gain: 0.5 }); if (!calm) this.shake = Math.max(this.shake, 0.18); }
    if (!b.grounded && this.wasGround && b.vy > 2) this.sound.play("jump", null, { gain: 0.6 });
    this.wasGround = b.grounded;
    if (speed > 0.6 && (b.grounded || b.swimming)) {
      this.stepAt += speed * dt;
      if (this.stepAt > 1.55) { this.stepAt = 0; const wet = this.waterNow - b.y; this.sound.play(b.swimming ? "swim" : wet > 0.1 ? "wade" : `step_${this.ground(b.x, b.y, b.z)}`, null, { gain: 0.42 }); if (wet > 0.05 && wet < 1.3) this.fx.splash(this.v.set(px, this.waterNow, pz).clone(), 3); }
    }
    const sh = calm ? this.shake * 0.12 : this.shake;
    // smooth the camera height on stairs
    this.camY = this.camY < -50 || Math.abs(this.camY - py) > 1.2 ? py : this.camY + (py - this.camY) * Math.min(1, dt * 16);
    // floating at the surface: keep the eyes clearly above (or below) the water, never exactly in it
    const depth = this.waterNow - this.camY, wantLift = b.swimming && depth < 1.62 && depth > 1 ? Math.max(0, depth + 0.2 - this.eyeY) : 0;
    this.swimLift += (wantLift - this.swimLift) * Math.min(1, dt * 7);
    c.position.set(px + Math.sin(this.time * 47) * 0.02 * sh, this.camY + this.swimLift + this.eyeY + Math.abs(Math.sin(this.bob * 0.5)) * 0.045 * amp - 0.02 * amp + (this.gadgets.hiccup > 0 ? Math.sin((0.25 - this.gadgets.hiccup) * 25) * 0.05 * (calm ? 0.3 : 1) : 0), pz + Math.cos(this.time * 41) * 0.02 * sh);
    { // the view sinks to the side and swings out softly
      const ft = this.time - this.fallAt, want = this.tumbling ? (calm ? 0.25 : 0.95) * (1 + (calm ? 0 : 0.35 * Math.exp(-ft * 2.2) * Math.cos(ft * 8))) : 0;
      this.fallRoll += (want - this.fallRoll) * Math.min(1, dt * (this.tumbling ? 9 : 5));
    }
    const fizz = this.mods.fizz ? (calm ? 0.3 : 1) : 0;
    const tumble = this.fallRoll + Math.sin(this.time * 1.7) * 0.16 * fizz + (this.carried && !calm ? 0.12 + Math.sin(this.time * 5) * 0.03 : 0);
    if (this.stage.ride && inBoat(b.x, b.z)) { c.position.z += this.stage.ride; c.position.y += this.stage.bob; }
    if (u.table) { // the view turns to the table and leaves room for the panel
      const v = this.views.get(u.table);
      if (v) {
        const p = v.root.position, f = v.aim, dx = p.x + f.x - px, dz = p.z + f.z - pz, wide = c.aspect > 1;
        let yaw = Math.atan2(-dx, -dz) - (wide ? 0.36 : 0); const pitch = Math.max(-0.75, Math.min(0.3, Math.atan2(p.y + f.y - (this.camY + this.eyeY), Math.hypot(dx, dz)) - (wide ? 0.04 : 0.42)));
        yaw = this.input.yaw + Math.atan2(Math.sin(yaw - this.input.yaw), Math.cos(yaw - this.input.yaw));
        this.input.yaw += (yaw - this.input.yaw) * Math.min(1, dt * 5); this.input.pitch += (pitch - this.input.pitch) * Math.min(1, dt * 5);
        const l = Math.max(0.01, Math.hypot(dx, dz)); const back = v.back + (wide ? 0 : v.wide); this.leanTo.set((-dx / l) * back, v.lift + (wide ? 0 : v.wide * 0.28), (-dz / l) * back);
      }
    } else this.leanTo.set(0, 0, 0);
    this.lean.lerp(this.leanTo, Math.min(1, dt * 5)); c.position.add(this.lean).add(this.play.lean);
    c.rotation.set(this.input.pitch + Math.sin(this.time * 2.3) * 0.05 * fizz + Math.sin(this.time * 39) * 0.012 * sh, this.input.yaw, this.roll + Math.sin(this.bob * 0.5) * 0.006 * amp + tumble + (b.swimming && !calm ? Math.sin(this.time * 1.3) * 0.012 : 0));
    this.hands?.update(dt, { item: u.hand.startsWith("i_"), sing: this.singing(), speed: b.grounded || b.swimming ? speed : 0, swimming: b.swimming, carrying: u.carrying && !this.load(), hoist: !!this.load(), emote: this.time < this.myEmoteUntil && speed < 0.5 ? this.myEmote : "", calm, busy: !!this.holding, table: !!u.table, duet: this.duetOf(u.you)?.t });
  }
  private tumbling = false; private carried = false; private fallAt = -9; private fallRoll = 0; private jumpWas = false;
  private camY = -99; private swimLift = 0;
  private lean = new THREE.Vector3(); private leanTo = new THREE.Vector3();

  /** Turning the crank of the till; sitting down in the press. */
  private crank = 0; private seated = false;
  private updateHarbour(s: GameState | null, dt: number) {
    if (this.kind !== "harbour" || !s) { this.crank = 0; this.seated = false; return; }
    if (this.crank) {
      if (ui().focus?.kind !== "till") this.crank = 0;
      else { const was = this.crank; this.crank += dt / 1.1; if (Math.floor(was * 5) !== Math.floor(this.crank * 5)) this.sound.play("ratchet", null, { gain: 0.6, rate: 0.9 + this.crank * 0.4 }); this.hands?.reach(this.camera.worldToLocal(this.v2.copy(this.stage.crankAt)), true); if (this.crank >= 1) { this.crank = 0; this.net?.send({ t: "checkout" }); } }
    }
    this.stage.crank = this.crank;
    const sits = onSeat(this.body.x, this.body.y, this.body.z);
    if (sits !== this.seated) { this.seated = sits; setUi({ seated: sits }); if (sits && ui().overlay === "none") this.openWindow("press"); else if (!sits && ui().overlay === "press") { setUi({ overlay: "none" }); this.input.lock(); } }
  }
  private updateGulls(dt: number) {
    for (const g of this.gulls.slice()) {
      g.t += dt;
      const i = this.gulls.indexOf(g), a = g.t * 1.5 + i * 1.6, r = 1.6 + g.t * 0.45, y = this.body.y + 2.1 + Math.sin(g.t * 5 + i) * 0.25 + Math.max(0, g.t - 6) * 0.6;
      g.mesh.visible = g.t > 0;
      g.mesh.position.set(this.body.x + Math.cos(a) * r, y, this.body.z + Math.sin(a) * r);
      g.mesh.rotation.set(0, -a, Math.sin(g.t * 16) * 0.35);
      if (g.t > 9) { g.mesh.removeFromParent(); this.gulls.splice(i, 1); }
    }
  }

  /** Watches the frame rate; in automatic mode the picture resolution follows it. */
  private measure(dt: number) {
    this.fpsN++; this.fpsT += dt;
    if (this.fpsT < 2) return;
    const fps = this.fpsN / this.fpsT; this.fpsN = 0; this.fpsT = 0;
    if (settings().fps) setUi({ fps: Math.round(fps) });
    const c = settings();
    if (c.quality !== "auto" || c.sharp || document.hidden) return;
    const min = 0.6;
    if (fps < (c.limit === 30 ? 24 : 38) && this.dpr > min) { if (++this.slow >= 2) { this.slow = 0; this.dpr = Math.max(min, this.dpr * 0.8); this.setDpr(this.dpr); if (this.dpr <= 0.8 && c.shadows === "auto") this.key.castShadow = false; } } else this.slow = 0;
  }
  stats() { const i = this.gl.info; return { calls: i.render.calls, triangles: i.render.triangles, geometries: i.memory.geometries, textures: i.memory.textures, corrections: this.corrections, dpr: this.dpr, frames: i.render.frame, shadows: this.key.castShadow ? this.key.shadow.mapSize.x : 0, blobs: this.fx.inUse, exposure: this.gl.toneMappingExposure, smooth: !!this.gl.getContext().getContextAttributes()?.antialias }; }
  // ───────────────────────── guide of the practice trip ─────────────────────────
  private guideAt: { x: number; y: number; z: number } | null = null; private guideMark: THREE.Mesh | null = null;
  map() { return this.level; }
  /** Things that lie around and can be picked up. */
  things() { return [...this.props.values()].filter((p) => !p.held && !p.kind.startsWith("i_")).map((p) => ({ x: p.x, y: p.y, z: p.z })); }
  guide(at: { x: number; y: number; z: number } | null) {
    this.guideAt = at;
    if (at && !this.guideMark) {
      this.guideMark = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.5, 5), new THREE.MeshBasicMaterial({ color: "#F2694B", toneMapped: false, fog: false, depthTest: false, transparent: true }));
      this.guideMark.rotation.x = Math.PI; this.guideMark.renderOrder = 20;
    }
    if (this.guideMark) { if (at) this.scene.add(this.guideMark); else this.guideMark.removeFromParent(); }
  }
  /** Direction on the screen (0 = straight ahead) and distance. */
  guided(): { turn: number; far: number; floor: number } | null {
    const g = this.guideAt; if (!g) return null;
    const dx = g.x - this.body.x, dz = g.z - this.body.z;
    return { turn: this.input.yaw - Math.atan2(-dx, -dz), far: Math.hypot(dx, dz), floor: Math.abs(g.y - this.body.y) < 2 ? 0 : Math.sign(g.y - this.body.y) };
  }
  /** Everybody on board with place and view, for the map. */
  crew(): { id: string; name: string; color: number; x: number; y: number; z: number; yaw: number }[] {
    const you = ui().you;
    return (ui().state?.players ?? []).flatMap((p) => { const r = p.id === you ? { ...this.position(), yaw: this.input.yaw } : this.remotes.get(p.id); return r ? [{ id: p.id, name: p.name, color: p.color, x: r.x, y: r.y, z: r.z, yaw: r.yaw }] : []; });
  }
  position() { return { x: this.body.x, y: this.body.y, z: this.body.z }; }
  /** Tests and spectators of a finished game */
  look(yaw: number, pitch = 0) { this.input.yaw = yaw; this.input.pitch = pitch; }

  leave() {
    this.voice.dispose(); this.input.unlock();
    this.net = null; // the line belongs to `game`: it survives a rebuilt picture
    for (const r of this.remotes.values()) r.avatar.dispose(); this.remotes.clear();
    this.self?.dispose(); this.self = null; this.hands?.dispose(); this.hands = null;
    for (const p of this.props.values()) p.mesh.removeFromParent(); this.props.clear();
    for (const g of this.gulls) g.mesh.removeFromParent(); this.gulls = [];
    this.moments.reset(); this.gadgets.clear(); NEWS.win = NEWS.loss = undefined; NEWS.call = false; setUi({ clips: [], cash: [] });
    this.endParty(); this.hushUntil = this.gloomUntil = this.cheerUntil = 0; this.shotOf = null; this.takePhoto = -1;
    this.duets = []; this.trying = null; this.tumbling = false; this.offset = null; this.holding = ""; this.camY = -99; this.power = 1; U.uAlarm.value = 0;
    this.setLevel("attract", buildLevel(4, 3), "run");
  }
  dispose() {
    this.guests.dispose(); this.moments.dispose(); this.gadgets.dispose();
    if (this.voice.on) { this.voice.disable(); pushNote(T.gfx.voice, "info"); }
    this.leave(); this.unwatch(); clearTimeout(this.roomTry);
    this.disposed = true;
    this.input.dispose(); this.fx.dispose(); this.ship?.dispose(); this.stage.dispose(); this.sheets.dispose();
    this.play.dispose(); for (const v of this.views.values()) v.dispose();
    this.water.geometry.dispose(); this.waterMat.dispose(); this.halo.dispose(); this.mat.dispose(); this.lampMat.dispose(); this.flashMat.dispose();
    this.scene.environment?.dispose(); this.scene.environment = null; this.key.dispose(); this.scene.clear();
    U.uNear.value = null;
    delete (window as unknown as { __absaufen?: unknown }).__absaufen;
  }
}
const HARBOUR_CLOSE: Overlay[] = ["office", "shop", "wardrobe", "press", "board", "plan", "book"];
function playingWater(s: GameState | null, left: number, hall: number, halls: number) { return s?.phase === "round" ? waterLevel(left, s.roundSeconds, hall, halls) : hallY(hall) - 1; }
