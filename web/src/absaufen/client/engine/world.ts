// The running game in 3D: receives snapshots, predicts your own movement, interpolates everybody else
// and draws the ship. Called once per frame by React Three Fiber; never causes React renders itself.
import * as THREE from "three";
import { EMOTES, INTERP_MS, PLAYER, TICK_HZ, type EmoteId, type GameId } from "../../shared/balance";
import { buildLevel, DECK_HEIGHT, lobbyLevel, type Level } from "../../shared/level";
import { newBody, stepBody, waterLevel, type Body, type Input, type MoveMods } from "../../shared/movement";
import { FLAG, type ChoreState, type GameState, type PlayerState, type PosRow, type PropRow, type ServerMessage } from "../../shared/protocol";
import { de, fmt } from "../i18n/de";
import { settings } from "../settings";
import { fancy, type Level as Detail } from "../graphics";
import { pushNote, setUi, ui } from "../store";
import type { Net } from "../net";
import type { Assets } from "./assets";
import { Avatar, Hands } from "./avatar";
import { Fx } from "./fx";
import { InputManager, type Action } from "./input";
import { haloTexture, PAL, solid, U, waterMaterial } from "./materials";
import { CHORE_MODEL, deckOf, Ship } from "./ship";
import { makeView, type TableView, type ViewCtx } from "./tables";
import type { Sound } from "./audio";
import { Voice } from "./voice";

const DT = 1 / TICK_HZ, HIST = 128;
interface Snap { t: number; x: number; y: number; z: number; yaw: number; pitch: number; flags: number; emote: string; vx: number; vz: number; vy: number }
interface Remote { snaps: Snap[]; avatar: Avatar; x: number; y: number; z: number; yaw: number; step: number; grounded: boolean; bubbleUntil: number; voiceAt: number }
interface PropView { mesh: THREE.Mesh; snaps: { t: number; x: number; y: number; z: number }[]; held: string; kind: string; x: number; y: number; z: number }
interface Sent { seq: number; mx: number; mz: number; yaw: number; pitch: number; bits: number; x: number; y: number; z: number; vx: number; vy: number; vz: number; coyote: number; jb: number; grounded: boolean }
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerpAngle = (a: number, b: number, k: number) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return a + d * k; };
const PROP_Y: Record<string, number> = { ball: -0.3, crate: -0.37, bottle: -0.2 };

export class World {
  net: Net | null = null;
  input: InputManager;
  voice: Voice;
  fx: Fx;
  private ship: Ship | null = null;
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
  private views = new Map<GameId, TableView>();
  private chores = new Map<string, { mesh: THREE.Mesh; pos: THREE.Vector3; kind: string; spray: number }>();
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
  private waterNow = -1; private eyeY: number = PLAYER.eye; private roll = 0; private shake = 0; private bob = 0; private stepAt = 0; private wasGround = true;
  private power = 1; private focusAt = 0; private holding = ""; private underwater = false; private time = 0; private fpsN = 0; private fpsT = 0; private sinkAt = 0; private orbit = 0; private lamp = new THREE.Vector3(0, 3, 0);
  private slow = 0; dpr: number;
  corrections = 0;
  private v = new THREE.Vector3(); private v2 = new THREE.Vector3();
  private disposed = false;

  constructor(private gl: THREE.WebGLRenderer, private scene: THREE.Scene, private camera: THREE.PerspectiveCamera, private assets: Assets, private sound: Sound, private quality: Detail, private setDpr: (d: number) => void) {
    this.dpr = quality === "high" ? Math.min(2, devicePixelRatio) : quality === "medium" ? Math.min(1.5, devicePixelRatio) : quality === "low" ? Math.min(1, devicePixelRatio) : 0.75;
    setDpr(this.dpr);
    this.mat = solid(quality); this.lampMat = solid(quality, true); this.flashMat = solid(quality);
    gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.3;
    gl.shadowMap.enabled = fancy(quality); gl.shadowMap.type = THREE.PCFShadowMap;
    scene.background = new THREE.Color("#0A2A31");
    scene.fog = new THREE.Fog("#12424B", 14, 50);
    if (fancy(quality)) scene.environment = this.environment();
    scene.environmentIntensity = 0.62;
    this.hemi = new THREE.HemisphereLight("#A5D8D8", "#6B5340", 1.5);
    this.key = new THREE.SpotLight("#FFD7A0", 60, 16, 1.15, 0.75, 1.4);
    this.key.castShadow = fancy(quality);
    this.key.shadow.mapSize.setScalar(quality === "high" ? 1024 : 512); this.key.shadow.bias = -0.002; this.key.shadow.normalBias = 0.03; this.key.shadow.camera.near = 0.4; this.key.shadow.camera.far = 14;
    scene.add(this.hemi, this.key, this.key.target);
    this.waterMat = waterMaterial();
    const geo = new THREE.PlaneGeometry(36, 22, fancy(quality) ? 60 : 24, fancy(quality) ? 36 : 16); geo.rotateX(-Math.PI / 2);
    this.water = new THREE.Mesh(geo, this.waterMat); this.water.renderOrder = 2; this.water.visible = false;
    this.fx = new Fx(assets, this.mat, !fancy(quality));
    scene.add(this.water, this.fx.root);
    camera.near = 0.05; camera.far = 90; camera.rotation.order = "YXZ";
    this.input = new InputManager(gl.domElement, (a) => this.action(a));
    this.voice = new Voice((m) => this.net?.send(m), sound);
    this.setLevel("attract", buildLevel(4), false);
    if (localStorage.getItem("pgl.absaufen.debug") === "1") (window as unknown as { __absaufen: unknown }).__absaufen = { world: this, ui, setUi };
  }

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
  private setLevel(key: string, level: Level, lobby: boolean) {
    if (key === this.levelKey) return;
    this.levelKey = key; this.level = level;
    this.ship?.dispose();
    for (const v of this.views.values()) v.dispose(); this.views.clear();
    for (const c of this.chores.values()) c.mesh.removeFromParent(); this.chores.clear();
    this.finaleLever?.removeFromParent(); this.finaleLever = null;
    this.ship = new Ship(this.assets, level, lobby, this.lampMat, this.halo);
    this.scene.add(this.ship.root);
    const ctx: ViewCtx = { assets: this.assets, mat: this.mat, fx: this.fx, sound: (n, a, o) => this.sound.play(n, a, o), name: (id) => ui().state?.players.find((p) => p.id === id)?.name ?? "" };
    for (const t of level.tables) { const v = makeView(ctx, t); this.views.set(t.game, v); this.scene.add(v.root); }
    for (const c of level.chores) this.addChore(c.id, c.kind, c.x, c.y, c.z);
    if (!lobby) {
      const g = new THREE.Group(), base = new THREE.Mesh(this.assets.geometry("lever_big"), this.mat), arm = new THREE.Mesh(this.assets.geometry("lever_arm"), this.flashMat);
      arm.position.y = 0.45; arm.name = "arm"; g.add(base, arm); g.position.set(level.lever.x, level.lever.y, level.lever.z); g.scale.setScalar(1.3);
      this.finaleLever = g; this.scene.add(g);
    }
  }
  private addChore(id: string, kind: string, x: number, y: number, z: number) {
    if (this.chores.has(id)) return;
    const mesh = new THREE.Mesh(this.assets.geometry(CHORE_MODEL[kind as keyof typeof CHORE_MODEL]), this.flashMat);
    const hull = Math.abs(z) > 9;
    mesh.position.set(x, y + (kind === "porthole" ? 0.38 : 0), hull ? Math.sign(z) * (kind === "porthole" ? 10.78 : 10.65) : z);
    mesh.rotation.y = z > 9 ? Math.PI : 0; mesh.castShadow = true;
    this.scene.add(mesh);
    this.chores.set(id, { mesh, pos: new THREE.Vector3(x, y, z), kind, spray: 0 });
  }

  // ───────────────────────── messages ─────────────────────────
  message(m: ServerMessage) {
    switch (m.t) {
      case "welcome":
        setUi({ you: m.you, code: m.code, screen: "game", net: "ok", tries: 0, error: "" });
        this.seq = 0; this.offset = null; this.outbox.length = 0; for (const h of this.hist) h.seq = -1;
        if (this.voice.on) this.net?.send({ t: "voice", on: true });
        break;
      case "state": this.onState(m.s); break;
      case "pos": this.onPos(m.now, m.water, m.p, m.o); break;
      case "note": this.onNote(m.n.key, m.n.p ?? {}, m.kind ?? "info"); break;
      case "chat": {
        pushNote(`${m.from}: ${m.text}`, "chat");
        for (const p of ui().state?.players ?? []) if (p.name === m.from) { const r = this.remotes.get(p.id); if (r) { r.avatar.bubble.set(m.text.length > 34 ? m.text.slice(0, 33) + "…" : m.text); r.avatar.bubble.visible = true; r.bubbleUntil = this.time + 6; } }
        break;
      }
      case "fx": this.onFx(m); break;
      case "rtc": void this.voice.signal(m.from, m.data); break;
    }
  }

  private syncClock(serverNow: number) {
    const o = performance.now() / 1000 - serverNow;
    // follow the fastest messages; drift back slowly if the line gets worse for good
    this.offset = this.offset === null || o < this.offset || o - this.offset > 1.5 ? o : this.offset + (o - this.offset) * 0.004;
  }
  serverNow() { return performance.now() / 1000 - (this.offset ?? performance.now() / 1000); }
  private timeLeft() { const s = ui().state; return s ? (s.phase === "round" ? Math.max(0, s.timeLeft - Math.max(0, this.serverNow() - s.now)) : s.timeLeft) : 360; }

  private onState(s: GameState) {
    this.syncClock(s.now);
    const old = ui().state;
    if (s.phase === "lobby") this.setLevel("lobby", lobbyLevel(), true); else this.setLevel(`run-${s.seed}`, buildLevel(s.seed), false);
    // chores that only exist during an event
    for (const c of s.chores) if (c.at) this.addChore(c.id, c.kind, ...c.at);
    for (const [id, c] of this.chores) if (id === "event_leak" && !s.chores.some((x) => x.id === id)) { c.mesh.removeFromParent(); this.chores.delete(id); }
    this.level.chores = this.level.chores.filter((c) => c.id !== "event_leak");
    const patch: Parameters<typeof setUi>[0] = { state: s };
    if (old && old.phase !== s.phase) {
      patch.table = null; patch.choreHold = false; this.holding = "";
      if (s.phase === "lobby") patch.explore = false;
      if (s.phase !== "round" && s.phase !== "briefing") this.input.unlock();
      if (s.phase === "result") this.sinkAt = this.time;
    }
    const t = ui().table && s.tables.find((x) => x.id === ui().table);
    if (t && t.flooded && t.state === "idle" && ui().table) patch.table = null;
    setUi(patch);
    this.syncPlayers(s.players);
    this.voice.sync(s.players.filter((p) => p.voice && p.id !== ui().you && !p.asleep).map((p) => p.id));
    if (this.holding && !s.chores.some((c) => c.by === ui().you)) { if (this.time - this.focusAt > 0.6) { this.holding = ""; setUi({ choreHold: false }); } }
  }

  private syncPlayers(list: PlayerState[]) {
    const you = ui().you;
    for (const p of list) {
      if (p.id === you) {
        if (!this.self) {
          this.self = new Avatar(this.assets, this.quality, p, ""); this.scene.add(this.self.root);
          this.hands = new Hands(this.assets, this.quality, p); this.camera.add(this.hands.root); this.scene.add(this.camera);
          const l = settings().look; if (l) this.net?.send({ t: "look", ...l });
        }
        this.self.rebuild(p); this.self.hatOn = p.hat; this.hands!.look(p);
        continue;
      }
      let r = this.remotes.get(p.id);
      if (!r) {
        r = { snaps: [], avatar: new Avatar(this.assets, this.quality, p, p.name), x: 0, y: -50, z: 0, yaw: 0, step: 0, grounded: true, bubbleUntil: 0, voiceAt: 0 };
        r.avatar.root.visible = false;
        this.remotes.set(p.id, r); this.scene.add(r.avatar.root);
      }
      r.avatar.rebuild(p); r.avatar.hatOn = p.hat; r.avatar.label.set(p.asleep ? `${p.name} (${de.hud.asleep})` : p.name, p.asleep ? "#9FB8B8" : PAL.cream);
    }
    for (const [id, r] of this.remotes) if (!list.some((p) => p.id === id)) { r.avatar.dispose(); this.remotes.delete(id); }
  }

  private onPos(now: number, water: number, rows: PosRow[], props: PropRow[]) {
    this.syncClock(now);
    this.waterNow = water;
    const you = ui().you;
    for (const q of rows) {
      if (q[0] === you) { this.reconcile(q, water); continue; }
      const r = this.remotes.get(q[0]);
      if (!r) continue;
      const last = r.snaps.at(-1);
      if (last && Math.hypot(q[1] - last.x, q[3] - last.z) + Math.abs(q[2] - last.y) > 3.5) r.snaps.length = 0; // teleport, no sliding through walls
      r.snaps.push({ t: now, x: q[1], y: q[2], z: q[3], yaw: q[4], pitch: q[5], flags: q[6], emote: q[7], vx: q[9], vy: q[10], vz: q[11] });
      if (r.snaps.length > 14) r.snaps.shift();
    }
    for (const o of props) {
      let p = this.props.get(o[0]);
      if (!p || p.kind !== o[1]) {
        if (p) p.mesh.removeFromParent();
        const mesh = new THREE.Mesh(this.assets.geometry(o[1]), this.mat); mesh.castShadow = true; this.scene.add(mesh);
        p = { mesh, snaps: [], held: "", kind: o[1], x: o[2], y: o[3], z: o[4] }; this.props.set(o[0], p);
      }
      p.held = o[5];
      p.snaps.push({ t: now, x: o[2], y: o[3], z: o[4] }); if (p.snaps.length > 8) p.snaps.shift();
    }
    for (const [id, p] of this.props) if (!props.some((o) => o[0] === id)) { p.mesh.removeFromParent(); this.props.delete(id); }
    const carrying = props.some((o) => o[5] === you);
    if (carrying !== ui().carrying) setUi({ carrying });
  }

  private reconcile(q: PosRow, water: number) {
    this.mods.boots = (q[6] & FLAG.boots) > 0; this.mods.frozen = (q[6] & FLAG.ragdoll) > 0; this.mods.float = (q[6] & FLAG.float) > 0;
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
    this.prevPos.set(b.x, b.y, b.z);
  }
  private record(c: Sent) { const b = this.body; c.x = b.x; c.y = b.y; c.z = b.z; c.vx = b.vx; c.vy = b.vy; c.vz = b.vz; c.coyote = b.coyote; c.jb = b.jumpBuffer; c.grounded = b.grounded; }

  private onNote(key: string, p: Record<string, string | number>, kind: "good" | "bad" | "info") {
    let text = de.notes[key] ?? "";
    const q: Record<string, string | number> = { ...p };
    if (p.game) q.game = de.games[p.game as GameId]?.name ?? "";
    if (p.item) q.item = de.items[p.item as keyof typeof de.items]?.[0] ?? "";
    if (p.chore) q.chore = de.chores[p.chore as keyof typeof de.chores] ?? "";
    if (p.task) q.task = de.tasks[p.task as keyof typeof de.tasks] ?? "";
    if (key === "note.bet" && typeof p.pick === "number") { const pick = de.games[p.game as GameId]?.picks[p.pick]; if (pick) { text = de.notes["note.betPick"]; q.pick = pick; } }
    if (text) pushNote(fmt(text, q), kind);
    if (key === "note.won") {
      const s = ui().state, big = typeof p.amount === "number" && s && p.amount > s.bill * 0.4;
      if (!big) this.sound.play("win", null, { gain: 0.5 });
    }
  }

  private posOf(pid?: string): THREE.Vector3 | null {
    if (!pid) return null;
    if (pid === ui().you) return this.v2.set(this.body.x, this.body.y + 1, this.body.z).clone();
    const r = this.remotes.get(pid);
    return r ? new THREE.Vector3(r.x, r.y + 1, r.z) : null;
  }
  private tableOf(fx: string): THREE.Vector3 | null {
    const map: Record<string, GameId> = { boiler_start: "boiler", boiler_burst: "boiler", cannon_fire: "cannon", wheel_stop: "cannon", slots_spin: "slots", slots_win: "slots", slots_lose: "slots", crabs_start: "crabs", feed: "crabs", crabs_end: "crabs",
      dice_throw: "dice", splash_card: "blackjack", octopus_grumble: "blackjack", octopus_laugh: "blackjack", puffer: "chests", chest_open: "chests", allin_now: "allin", press: "allin", allin_wave: "allin", allin_lose: "allin" };
    const s = this.level.tables.find((t) => t.game === map[fx]);
    return s ? new THREE.Vector3(s.x, s.y + 1.2, s.z) : null;
  }
  private onFx(m: Extract<ServerMessage, { t: "fx" }>) {
    const you = m.pid === ui().you, at = this.tableOf(m.fx) ?? (m.x !== undefined ? new THREE.Vector3(m.x, m.y, m.z) : this.posOf(m.pid)), r = m.pid ? this.remotes.get(m.pid) : undefined;
    if (m.fx === "teleport") {
      if (!you) return;
      Object.assign(this.body, newBody(m.x!, m.y!, m.z!)); this.off.set(0, 0, 0); this.prevPos.set(m.x!, m.y!, m.z!); this.eyeY = PLAYER.eye;
      this.input.yaw = 0; this.input.pitch = 0;
      for (const h of this.hist) h.seq = -1;
      return;
    }
    if (m.fx === "ping") {
      this.fx.ring(at!, this.colorOf(m.pid)); this.sound.play("ping", null, { gain: 0.8 });
      return;
    }
    if (this.sound.has(m.fx)) this.sound.play(m.fx, you && !this.tableOf(m.fx) ? null : at);
    switch (m.fx) {
      case "throw": r?.avatar.trigger("throw"); if (you) this.hands?.trigger("throw"); break;
      case "pickup": if (you) this.hands?.trigger("grab"); break;
      case "push": case "bonk": if (r) r.avatar.trigger("bonk"); if (you) this.shake = 0.5; if (at) this.fx.burst(at, 6, PAL.cream, 2); break;
      case "tumble": if (at) this.fx.burst(at, 10, PAL.brass, 2.4); if (you) this.shake = 1; break;
      case "coin": if (at) this.fx.coins(at, 8); break;
      case "boiler_burst": case "cannon_fire": if (at && at.distanceTo(this.camera.position) < 9) this.shake = Math.max(this.shake, 0.5); break;
      case "jackpot": if (at) this.fx.coins(at, 40); break;
      case "flood1": case "flood2": this.shake = 1; break;
      case "paid": this.fx.coins(this.v.set(this.body.x, this.body.y + 2.4, this.body.z).clone(), 30); break;
      case "event_seagull": this.releaseGulls(); break;
      case "allin_lose": if (at) this.fx.splash(at, 60); break;
      case "victory": for (let i = 0; i < 3; i++) this.fx.coins(this.v.set(this.body.x + i - 1, this.body.y + 2.6, this.body.z).clone(), 20); break;
      case "leak_at": this.shake = Math.max(this.shake, 0.6); break;
    }
  }
  private colorOf(pid?: string) { const c = ui().state?.players.find((p) => p.id === pid)?.color ?? 0; return ["#F2694B", "#D9A441", "#4FB3AC", "#F6E7C8", "#8FB8DE", "#C85C8E", "#7BA05B", "#8F93D0"][c]; }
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
      case "item1": case "item2": send({ t: "use", slot: a === "item1" ? 0 : 1, yaw: this.input.yaw, pitch: this.input.pitch }); return;
      case "throw": if (u.carrying) send({ t: "throw", yaw: this.input.yaw, pitch: this.input.pitch }); return;
      case "push":
        if (this.time - this.lastPush < 0.6) return;
        this.lastPush = this.time; this.hands?.trigger("push"); send({ t: "push", yaw: this.input.yaw });
        this.sound.play("throw", null, { gain: 0.35, rate: 1.3 });
        return;
      case "useEnd": if (this.holding) { send({ t: "release" }); this.holding = ""; setUi({ choreHold: false }); } return;
      case "use": {
        if (u.table) { this.closeTable(); return; }
        if (u.overlay !== "none") return;
        if (s.phase === "payday") { send({ t: "lever" }); return; }
        const f = u.focus;
        if (f?.kind === "table" && !u.carrying) { this.openTable(f.id); return; }
        if (u.carrying) { send({ t: "throw", yaw: this.input.yaw, pitch: this.input.pitch }); return; }
        if (!f) return;
        this.hands?.trigger("grab");
        if (f.kind === "horn") send({ t: "interact", target: "horn" });
        else if (f.kind === "prop") send({ t: "interact", target: `prop:${f.id}` });
        else if (f.kind === "chore" && !f.blocked) { this.holding = f.id; this.focusAt = this.time; send({ t: "interact", target: `chore:${f.id}` }); setUi({ choreHold: true }); }
      }
    }
  }
  openTable(id: GameId) { this.input.unlock(); setUi({ table: id, hint: "" }); if (!settings().hintsSeen.includes("table")) settings().set({ hintsSeen: [...settings().hintsSeen, "table"] }); }
  closeTable() { setUi({ table: null }); this.input.lock(); }
  emote(e: EmoteId) { this.net?.send({ t: "emote", emote: e }); this.myEmote = e; this.myEmoteUntil = this.time + 2.5; setUi({ overlay: "none" }); this.input.lock(); }
  private aimPoint(): THREE.Vector3 {
    const c = this.camera, d = this.v.set(0, 0, -1).applyQuaternion(c.quaternion), floor = deckOf(this.body.y) === 3 ? 14 : deckOf(this.body.y) * DECK_HEIGHT;
    let t = 12;
    if (d.y < -0.02) t = Math.min(t, (floor + 0.1 - c.position.y) / d.y);
    if (d.y > 0.02) t = Math.min(t, (floor + 3 - c.position.y) / d.y);
    return new THREE.Vector3().copy(c.position).addScaledVector(d, t);
  }

  private updateFocus() {
    const u = ui(), s = u.state;
    if (!s || u.table || this.holding) return;
    const x = this.body.x, y = this.body.y, z = this.body.z, fx = -Math.sin(this.input.yaw), fz = -Math.cos(this.input.yaw);
    let best: typeof u.focus = null, score = 0;
    const test = (px: number, py: number, pz: number, range: number, hx: number, hz: number, weight: number, make: () => NonNullable<typeof u.focus>) => {
      if (Math.abs(py - y) > 1.6) return;
      const ex = Math.max(0, Math.abs(px - x) - hx), ez = Math.max(0, Math.abs(pz - z) - hz), d = Math.hypot(ex, ez);
      if (d > range) return;
      const l = Math.hypot(px - x, pz - z) || 1, dot = ((px - x) * fx + (pz - z) * fz) / l;
      if (dot < 0.35 && l > 0.7) return;
      const v = weight * (1.5 + dot) / (0.6 + d);
      if (v > score) { score = v; best = make(); }
    };
    if (s.phase === "round" && this.timeLeft() > 0) {
      for (const t of this.level.tables) {
        const st = s.tables.find((q) => q.id === t.game);
        if (st?.flooded) continue;
        test(t.x, t.y, t.z, 1.7, 1.2, 0.8, 1.15, () => ({ kind: "table", id: t.game, label: fmt(de.prompts.table, { game: de.games[t.game].name }) }));
      }
      const pay = Math.max(20, Math.round(s.bill * 0.03));
      for (const [id, c] of this.chores) {
        const st = s.chores.find((q) => q.id === id);
        if (!st || st.readyAt > this.serverNow()) continue;
        test(c.pos.x, c.pos.y, c.pos.z, 1.9, 0.2, 0.2, 1, () => ({ kind: "chore", id, label: de.chores[c.kind as keyof typeof de.chores], hint: st.by && st.by !== u.you ? de.choreBusy : fmt(de.choreHint, { amount: pay * (id === "event_leak" ? 2 : 1) }), blocked: !!st.by && st.by !== u.you }));
      }
    }
    if (!u.carrying) for (const [id, p] of this.props) if (!p.held) test(p.x, p.y - 0.3, p.z, 1.6, 0, 0, 0.9, () => ({ kind: "prop", id, label: de.prompts.prop }));
    if (s.phase === "lobby") test(0, 0, -4.4, 1.6, 0.3, 0.3, 1, () => ({ kind: "horn", label: de.prompts.horn }));
    const b = best as typeof u.focus, o = u.focus;
    if (b?.kind !== o?.kind || b?.label !== o?.label || (b && "id" in b && o && "id" in o && b.id !== o.id) || (b?.kind === "chore" && o?.kind === "chore" && b.hint !== o.hint)) setUi({ focus: b });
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
    const passenger = this.views.get("cannon")?.passenger ?? null;
    if (playing) this.simulate(Math.min(rawDt, 0.5), passenger?.pid === u.you || this.isMenuView());
    this.updateRemotes(dt, now - INTERP_MS / 1000, passenger);
    this.updateProps(now - INTERP_MS / 1000, dt);
    if (s) for (const t of s.tables) {
      const v = this.views.get(t.game); if (!v) continue;
      v.tick(t, now, dt);
      // the sign helps to find a table; next to it the button already says the name
      v.sign.visible = ui().table !== t.game && Math.hypot(v.root.position.x - this.camera.position.x, v.root.position.z - this.camera.position.z) > 4.2 && Math.abs(v.root.position.y - this.camera.position.y + 1.4) < 2.4;
    }
    this.updateChores(s, now, dt);
    this.updateMood(s, now, dt);
    this.updateCamera(dt, passenger);
    this.updateGulls(dt);
    this.fx.update(dt, this.camera);
    if (playing && this.time - this.focusTick > 0.12) { this.focusTick = this.time; this.updateFocus(); }
    this.ship?.update(this.camera, 1);
    this.sound.listener(this.camera.position.x, this.camera.position.y, this.camera.position.z, this.camera.rotation.y);
    this.measure(rawDt);
  }
  private focusTick = 0;
  private isMenuView() { const s = ui().state, u = ui(); return !s || (s.phase === "lobby" && !u.explore) || s.phase === "result"; }

  private simulate(dt: number, still: boolean) {
    const i = this.input, b = this.body;
    this.acc += dt;
    this.mods.water = this.waterForMe();
    while (this.acc >= DT) {
      this.acc -= DT;
      const mx = still ? 0 : i.mx, mz = still ? 0 : i.mz, bits = still ? 0 : (i.run ? 1 : 0) | (i.jump ? 2 : 0) | (i.crouch ? 4 : 0);
      this.prevPos.set(b.x, b.y, b.z);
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
  private waterForMe() { const s = ui().state; return s?.phase === "round" ? waterLevel(this.timeLeft()) : s?.phase === "payday" ? 0.9 : -1; }

  private updateRemotes(dt: number, t: number, passenger: TableView["passenger"]) {
    for (const [id, r] of this.remotes) {
      const q = r.snaps, a = r.avatar;
      if (!q.length) continue;
      a.root.visible = true;
      while (q.length > 2 && q[1].t <= t) q.shift();
      const p0 = q[0], p1 = q[1] ?? q[0], k = p1.t > p0.t ? Math.max(0, Math.min(1.25, (t - p0.t) / (p1.t - p0.t))) : 0;
      r.x = lerp(p0.x, p1.x, k); r.y = lerp(p0.y, p1.y, k); r.z = lerp(p0.z, p1.z, k); r.yaw = lerpAngle(p0.yaw, p1.yaw, Math.min(1, k));
      const speed = Math.hypot(p1.vx, p1.vz), ps = passenger?.pid === id ? passenger : null;
      if (ps) { a.root.position.copy(ps.pos); a.root.rotation.set(0, Math.PI, ps.spin); }
      else { a.root.position.set(r.x, r.y, r.z); a.root.rotation.set(0, r.yaw + Math.PI, 0); }
      const near = this.v.set(r.x, r.y + 1, r.z).distanceTo(this.camera.position);
      a.update(dt, { speed: ps ? 0 : speed, flags: ps ? FLAG.float : p1.flags, emote: p1.emote, pitch: p1.pitch, vy: p1.vy });
      a.label.visible = near < 16 && near > 1.1;
      const ls = Math.max(0.06, Math.min(0.42, near * 0.045)); a.label.scale.multiplyScalar(ls / a.label.scale.y);
      if (a.bubble.visible && this.time > r.bubbleUntil) a.bubble.visible = false;
      this.footsteps(r, speed, p1.flags, dt);
      if (this.voice.on && this.time - r.voiceAt > 0.1) { r.voiceAt = this.time; this.voice.volume(id, near, (p1.flags & FLAG.talking) > 0); }
    }
    const me = this.self;
    if (me) {
      const mine = passenger?.pid === ui().you ? passenger : null, third = this.isMenuView();
      me.root.visible = third || !!mine;
      if (mine) { me.root.position.copy(mine.pos); me.root.rotation.set(0, Math.PI, mine.spin); }
      else { me.root.position.set(this.body.x, this.body.y, this.body.z); me.root.rotation.set(0, (third ? this.previewYaw : this.input.yaw) + Math.PI, 0); }
      if (me.root.visible) me.update(dt, { speed: 0, flags: mine ? FLAG.float : FLAG.grounded, emote: this.time < this.myEmoteUntil ? this.myEmote : ui().state?.phase === "result" ? (ui().state?.ending === "sunk" ? "cry" : "cheer") : "", pitch: 0, vy: 0 });
    }
  }
  previewYaw = 0.12;
  preview(e: EmoteId | null) { this.myEmote = e ?? EMOTES[Math.floor(Math.random() * EMOTES.length)]; this.myEmoteUntil = this.time + 1.6; }

  private footsteps(r: { step: number; grounded: boolean; x: number; y: number; z: number }, speed: number, flags: number, dt: number) {
    const g = (flags & FLAG.grounded) > 0, at = { x: r.x, y: r.y, z: r.z };
    if (g && !r.grounded) this.sound.play("land", at, { gain: 0.6 });
    r.grounded = g;
    if (speed < 0.6 || (!g && !(flags & FLAG.swimming))) return;
    r.step += speed * dt;
    if (r.step < 1.5) return;
    r.step = 0;
    const wet = this.waterNow - r.y;
    this.sound.play(flags & FLAG.swimming ? "swim" : wet > 0.1 ? "wade" : "step", at, { gain: 0.55 });
    if (wet > 0.05 && wet < 1.4) this.fx.splash(this.v.set(r.x, this.waterNow, r.z).clone(), 3);
  }

  private updateProps(t: number, dt: number) {
    for (const p of this.props.values()) {
      const q = p.snaps; if (!q.length) continue;
      while (q.length > 2 && q[1].t <= t) q.shift();
      const a = q[0], b = q[1] ?? a, k = b.t > a.t ? Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t))) : 1;
      const x = lerp(a.x, b.x, k), y = lerp(a.y, b.y, k), z = lerp(a.z, b.z, k), dx = x - p.x, dz = z - p.z;
      p.x = x; p.y = y; p.z = z;
      if (p.held === ui().you) { // carried in your own hands: no delay
        const f = this.v.set(0, -0.36, -0.75).applyQuaternion(this.camera.quaternion).add(this.camera.position);
        p.mesh.position.copy(f); p.mesh.position.y += PROP_Y[p.kind] ?? -0.2; p.mesh.rotation.set(0, this.input.yaw, 0); p.mesh.scale.setScalar(0.62);
        continue;
      }
      p.mesh.scale.setScalar(1);
      p.mesh.position.set(x, y + (p.held ? (PROP_Y[p.kind] ?? -0.2) : PROP_Y[p.kind] ?? -0.2), z);
      if (p.kind === "ball") { p.mesh.rotation.x += dz * 3; p.mesh.rotation.z -= dx * 3; }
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
      const arm = this.finaleLever.getObjectByName("arm")!, pulled = s.phase === "finale" && s.levers.length ? s.levers.length / Math.max(1, s.players.filter((p) => !p.asleep).length) : 0;
      arm.rotation.x += ((pulled ? 0.5 + pulled * 0.6 : -0.45) - arm.rotation.x) * Math.min(1, dt * 6);
    }
  }

  private updateMood(s: GameState | null, now: number, dt: number) {
    const ev = s?.event && s.event.until > now ? s.event.id : null;
    // lamps
    const flicker = ev === "blackout" ? (Math.sin(this.time * 31) > 0.93 ? 0.35 : 0.03) : 1;
    this.power += (flicker - this.power) * Math.min(1, dt * (ev === "blackout" ? 18 : 4));
    U.uLamp.value = this.power;
    const left = this.timeLeft(), flood2 = s?.phase === "round" && left < 120;
    U.uAlarm.value += ((flood2 ? 1 : 0) - U.uAlarm.value) * Math.min(1, dt * 2);
    // water
    let w = playingWater(s, left);
    if (s?.phase === "result" && s.ending === "sunk") w = Math.min(this.body.y + 2.6, this.body.y - 1.5 + (this.time - this.sinkAt) * 0.5);
    if (!s) w = 0.35;
    this.waterNow = w; U.uWater.value = w;
    this.water.visible = w > -0.02; this.water.position.y = w;
    const under = this.camera.position.y < w - 0.02 && this.water.visible;
    this.waterMat.uniforms.uEye.value = under ? 1 : 0;
    if (under !== this.underwater) { this.underwater = under; this.sound.underwater(under); setUi({ underwater: under }); if (under) this.fx.splash(this.v.copy(this.camera.position).setY(w).clone(), 10); }
    const fog = this.scene.fog as THREE.Fog;
    fog.color.set(under ? "#0F4F52" : this.power < 0.5 ? "#061C21" : "#12424B"); fog.near = under ? 1.5 : 14; fog.far = under ? 17 : 50;
    (this.scene.background as THREE.Color).copy(fog.color);
    if (under && Math.random() < dt * 5) this.fx.bubble(this.v.set(0, -0.1, -0.6).applyQuaternion(this.camera.quaternion).add(this.camera.position).clone());
    // one real light with shadows follows the lamp you stand under
    const near = this.ship?.nearestLamp(this.camera.position.x, this.camera.position.y - 1.2, this.camera.position.z);
    if (near) { this.lamp.lerp(this.v.set(near.x, near.y + 0.35, near.z), Math.min(1, dt * 3)); this.key.color.lerp(near.color, Math.min(1, dt * 3)); }
    this.key.position.copy(this.lamp); this.key.target.position.set(this.lamp.x, this.lamp.y - 3, this.lamp.z + 0.01);
    this.key.intensity = (fancy(this.quality) ? 30 : 34) * this.power;
    this.hemi.intensity = (fancy(this.quality) ? 1.5 : 1.95) * (0.3 + 0.7 * this.power);
    // music follows the water
    const phase = s?.phase;
    if (!s || phase === "lobby") this.sound.music(2, false);
    else if (phase === "round") this.sound.music(left > 240 ? 1 : left > 120 ? 2 : 3, left <= 120);
    else if (phase === "finale" || (phase === "result" && s.ending !== "sunk")) this.sound.music(3, phase === "finale");
    else this.sound.music(1, false);
    // sounds and coins at the happy hour table
    if (s?.happyGame && s.happyUntil > now) { const v = this.views.get(s.happyGame); if (v) { v.sign.position.x = Math.sin(this.time * 5) * 0.05; if (Math.random() < dt * 5) this.fx.burst(this.v.copy(v.root.position).setY(v.root.position.y + 2.8).clone(), 2, PAL.brass, 1.6); } }
    // tilt
    const tilt = ev === "tilt" ? 0.085 : phase === "finale" ? 0.05 : 0;
    const calm = settings().lessShake;
    this.roll += ((calm ? tilt * 0.35 : tilt) + (calm ? 0 : Math.sin(this.time * 0.5) * 0.004) - this.roll) * Math.min(1, dt * 1.5);
    this.shake = Math.max(0, this.shake - dt * 1.6);
  }

  private updateCamera(dt: number, passenger: TableView["passenger"]) {
    const c = this.camera, s = ui().state, set = settings(), b = this.body, u = ui();
    const fov = u.screen === "game" && !this.isMenuView() ? set.fov : 52;
    const portrait = c.aspect < 1 ? Math.min(100, fov * 1.12) : fov;
    if (Math.abs(c.fov - portrait) > 0.1) { c.fov += (portrait - c.fov) * Math.min(1, dt * 8); c.updateProjectionMatrix(); }
    if (this.hands) this.hands.root.visible = u.screen === "game" && !this.isMenuView() && passenger?.pid !== u.you;
    if (u.screen !== "game" || !s) { // title picture: slow drift past the tables
      const t = this.time * 0.05, table = this.level.tables.find((x) => x.game === "crabs") ?? this.level.tables[0];
      c.position.set(table.x + Math.sin(t) * 1.6 + 1.2, 1.75 + Math.sin(this.time * 0.6) * 0.05, table.z + 4.6);
      c.rotation.set(-0.1, 0.2 + Math.sin(t) * 0.18, Math.sin(this.time * 0.6) * 0.012);
      return;
    }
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
      const v = this.views.get("cannon")!.root.position;
      c.position.lerp(this.v.set(v.x + 0.6, v.y + 1.9, v.z + 3.9), Math.min(1, dt * 6)); c.rotation.set(-0.02, 0.12, 0);
      return;
    }
    const k = this.acc / DT, speed = Math.hypot(b.vx, b.vz), calm = set.lessShake;
    const px = lerp(this.prevPos.x, b.x, k) + this.off.x, py = lerp(this.prevPos.y, b.y, k) + this.off.y, pz = lerp(this.prevPos.z, b.z, k) + this.off.z;
    const wantEye = b.crouching ? PLAYER.crouchEye : b.swimming ? 1.32 : this.mods.frozen ? 0.45 : PLAYER.eye;
    this.eyeY += (wantEye - this.eyeY) * Math.min(1, dt * 11);
    if (b.grounded && speed > 0.4) this.bob += dt * (3.4 + speed * 1.75);
    const amp = calm ? 0 : Math.min(1, speed / 4) * (b.grounded ? 1 : 0);
    if (b.grounded && !this.wasGround) { this.sound.play("land", null, { gain: 0.5 }); if (!calm) this.shake = Math.max(this.shake, 0.18); }
    if (!b.grounded && this.wasGround && b.vy > 2) this.sound.play("jump", null, { gain: 0.6 });
    this.wasGround = b.grounded;
    if (speed > 0.6 && (b.grounded || b.swimming)) {
      this.stepAt += speed * dt;
      if (this.stepAt > 1.55) { this.stepAt = 0; const wet = this.waterNow - b.y; this.sound.play(b.swimming ? "swim" : wet > 0.1 ? "wade" : "step", null, { gain: 0.42 }); if (wet > 0.05 && wet < 1.3) this.fx.splash(this.v.set(px, this.waterNow, pz).clone(), 3); }
    }
    const sh = calm ? this.shake * 0.12 : this.shake;
    // smooth the camera height on stairs
    this.camY = this.camY < -50 || Math.abs(this.camY - py) > 1.2 ? py : this.camY + (py - this.camY) * Math.min(1, dt * 16);
    // floating at the surface: keep the eyes clearly above (or below) the water, never exactly in it
    const depth = this.waterNow - this.camY, wantLift = b.swimming && depth < 1.62 && depth > 1 ? Math.max(0, depth + 0.2 - this.eyeY) : 0;
    this.swimLift += (wantLift - this.swimLift) * Math.min(1, dt * 7);
    c.position.set(px + Math.sin(this.time * 47) * 0.02 * sh, this.camY + this.swimLift + this.eyeY + Math.abs(Math.sin(this.bob * 0.5)) * 0.045 * amp - 0.02 * amp, pz + Math.cos(this.time * 41) * 0.02 * sh);
    const tumble = this.mods.frozen && !calm ? Math.sin(this.time * 9) * 0.55 : 0;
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
    this.lean.lerp(this.leanTo, Math.min(1, dt * 5)); c.position.add(this.lean);
    c.rotation.set(this.input.pitch + Math.sin(this.time * 39) * 0.012 * sh, this.input.yaw, this.roll + Math.sin(this.bob * 0.5) * 0.006 * amp + tumble + (b.swimming && !calm ? Math.sin(this.time * 1.3) * 0.012 : 0));
    this.hands?.update(dt, { speed: b.grounded || b.swimming ? speed : 0, swimming: b.swimming, carrying: u.carrying, emote: this.time < this.myEmoteUntil && speed < 0.5 ? this.myEmote : "", calm, busy: !!this.holding, table: !!u.table });
  }
  private camY = -99; private swimLift = 0;
  private lean = new THREE.Vector3(); private leanTo = new THREE.Vector3();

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
    if (settings().quality !== "auto" || document.hidden) return;
    const min = 0.6;
    if (fps < 38 && this.dpr > min) { if (++this.slow >= 2) { this.slow = 0; this.dpr = Math.max(min, this.dpr * 0.8); this.setDpr(this.dpr); if (this.dpr <= 0.8 && this.key.castShadow) this.key.castShadow = false; } } else this.slow = 0;
  }
  stats() { const i = this.gl.info; return { calls: i.render.calls, triangles: i.render.triangles, geometries: i.memory.geometries, textures: i.memory.textures, corrections: this.corrections, dpr: this.dpr }; }
  position() { return { x: this.body.x, y: this.body.y, z: this.body.z }; }
  /** Tests and spectators of a finished game */
  look(yaw: number, pitch = 0) { this.input.yaw = yaw; this.input.pitch = pitch; }

  leave() {
    this.voice.dispose(); this.net = null; // the line belongs to `game`: it survives a rebuilt picture this.input.unlock();
    for (const r of this.remotes.values()) r.avatar.dispose(); this.remotes.clear();
    this.self?.dispose(); this.self = null; this.hands?.dispose(); this.hands = null;
    for (const p of this.props.values()) p.mesh.removeFromParent(); this.props.clear();
    for (const g of this.gulls) g.mesh.removeFromParent(); this.gulls = [];
    this.offset = null; this.holding = ""; this.camY = -99; this.power = 1; U.uAlarm.value = 0;
    this.setLevel("attract", buildLevel(4), false);
  }
  dispose() {
    if (this.voice.on) { this.voice.disable(); pushNote(de.gfx.voice, "info"); }
    this.leave();
    this.disposed = true;
    this.input.dispose(); this.fx.dispose(); this.ship?.dispose();
    for (const v of this.views.values()) v.dispose();
    this.water.geometry.dispose(); this.waterMat.dispose(); this.halo.dispose(); this.mat.dispose(); this.lampMat.dispose(); this.flashMat.dispose();
    this.scene.environment?.dispose(); this.scene.environment = null; this.key.dispose(); this.scene.clear();
    U.uNear.value = null;
    delete (window as unknown as { __absaufen?: unknown }).__absaufen;
  }
}
function playingWater(s: GameState | null, left: number) { return s?.phase === "round" ? waterLevel(left) : s?.phase === "payday" ? 0.9 : s?.phase === "briefing" ? -0.05 : -1; }
