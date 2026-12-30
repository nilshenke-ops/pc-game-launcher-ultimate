// Your hands at the tables: finds the button you look at, puts a bright rim around it, presses it at once in your own
// picture and tells the server. The answer of the server always wins.
import { fieldPays, kenoPick, nextWay } from "../../shared/ways";
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ITEMS } from "../../shared/balance";
import { deskAt, LEAN, tablesAt, type Level } from "../../shared/level";
import type { ClientMessage, Desk, TableState } from "../../shared/protocol";
import { deskKey, deskOf, FIELD_GAMES, HOLD, PANEL, purse, spotsOf, type Do, type Purse, type Spot } from "../../shared/spots";
import { gameName, pickName, short, wayName, T } from "../i18n";
import { isSimple } from "../settings";
import { setUi, ui } from "../store";
import { DeskView, plateAt } from "./desk";
import { sightOf } from "./frame";
import type { InputManager } from "./input";
import type { TableView, ViewCtx } from "./tableview";

export interface Hot { table: string; spot: Spot; at: THREE.Vector3; score: number }
interface Waiting { i: number; do: Do; at: number }
export interface PlayHost {
  camera: THREE.PerspectiveCamera; input: InputManager; views: Map<string, TableView>; level(): Level; body(): { x: number; y: number; z: number };
  send(m: ClientMessage): void; sound(name: string, at?: THREE.Vector3 | null, o?: { gain?: number; rate?: number }): void; reach(at: THREE.Vector3, hold: boolean): void; now(): number;
}
/** How far an arm reaches, from the eyes. */
const REACH = 3.3, FLAT = ["field"], A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3(), N = new THREE.Vector3();
const PLATE_SPOT: Spot = { id: "plate", kind: "key", x: 0, y: 0, z: 0, w: 0.23, h: 0.29, do: { k: "clear" }, label: "plate" };

export class Play {
  desks = new Map<string, DeskView>();
  hot: Hot | null = null;
  /** the table you stand at */ near = "";
  private waiting = new Map<string, Waiting[]>(); private n = 0;
  private frame: THREE.Mesh; private frames = new Map<string, THREE.BufferGeometry>(); private frameMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, transparent: true, depthTest: false, fog: false });
  private grip: { hot: Hot; t: number; yaw: number; pitch: number } | null = null; private turn: { yaw: number; pitch: number; t: number; n?: number; /** what the eyes go to */ at?: THREE.Vector3 } | null = null; private still = 0;
  /** leans the eyes over the console so that fingers find its keys */ lean = new THREE.Vector3(); private leaning = false;
  constructor(private h: PlayHost, scene: THREE.Object3D) { this.frame = new THREE.Mesh(new THREE.BufferGeometry(), this.frameMat); this.frame.renderOrder = 12; this.frame.visible = false; scene.add(this.frame); }

  // ───────────────────────── watching your own round ─────────────────────────
  private shot: { table: string; taken: boolean; yaw: number; pitch: number } | null = null;
  /** 0 = through your own eyes, 1 = in front of the device */ shotK = 0; private shotOf = "";
  private eyes = new THREE.Vector3(); private sightPos = new THREE.Vector3(); private sightQuat = new THREE.Quaternion();
  /** Your stake is on its way: something of yours happens on this table. */
  private mine(t: TableState): boolean { return t.bets.some((b) => b.pid === ui().you) && (t.state === "running" || t.state === "show" || (t.state === "betting" && !FIELD_GAMES.includes(t.game))); }
  private watchRound(dt: number, on: boolean) {
    const i = this.h.input, t = on && this.near ? this.table(this.near) : undefined, mine = !!t && this.mine(t), a = this.shot;
    if (mine && a?.table !== t!.id) this.shot = { table: t!.id, taken: false, yaw: i.yaw, pitch: i.pitch };
    else if (a && (!mine || a.table !== t?.id)) { // over: the eyes go back to the button, so that the next round is one press
      this.shot = null;
      if (!a.taken && on && a.table === this.near) this.main();
    }
    const b = this.shot;
    if (b) {
      if (this.turn) { b.yaw = i.yaw; b.pitch = i.pitch; } // the page itself is still turning the head
      else if (Math.abs(i.yaw - b.yaw) + Math.abs(i.pitch - b.pitch) > 0.035 || i.mx || i.mz) b.taken = true;
      this.shotOf = b.table;
    }
    const el = document.querySelector(".absaufen"), watching = !!b && !b.taken && !isSimple();
    el?.classList.toggle("ab-watching", watching && !this.boiling());
    this.shotK = Math.max(0, Math.min(1, this.shotK + dt * (b && !b.taken && !isSimple() ? 2.2 : -3.5)));
  }
  /** While you watch the boiler there is one thing left to press; the hint says so. */
  exit(): { table: string; label: string } | null {
    if (!this.shot || this.shot.taken || !this.boiling()) return null;
    const h = this.byId("a1"); return h ? { table: h.table, label: this.label(h) } : null;
  }
  private boiling(): boolean { return !!this.shot && this.table(this.shot.table)?.game === "boiler"; }
  /** Lays the view in front of the device over the normal one. */
  frameShot(camera: THREE.PerspectiveCamera) {
    const v = this.shotK > 0 ? this.h.views.get(this.shotOf) : undefined, near = (d: number) => { if (Math.abs(camera.near - d) > 0.001) { camera.near = d; camera.updateProjectionMatrix(); } };
    if (!v?.spot.game) { near(0.1); return; }
    const k = this.shotK * this.shotK * (3 - 2 * this.shotK);
    this.eyes.copy(camera.position);
    sightOf(v.spot.game, v.root.position, camera, this.sightPos, this.sightQuat, v.top());
    camera.position.lerp(this.sightPos, k); camera.quaternion.slerp(this.sightQuat, k);
    // the eye stands further back now: bunting and ropes that hang right in front of it are looked past
    near(0.1 + k * Math.max(0, Math.min(1.8, camera.position.distanceTo(v.root.position) * 0.42) - 0.1));
  }
  /** Consoles for all tables of the level. */
  build(ctx: ViewCtx) { for (const d of this.desks.values()) d.dispose(); this.desks.clear(); this.hot = null; this.grip = null; this.waiting.clear(); this.ctx = ctx; this.unbuilt = [...this.h.views].filter(([, v]) => v.spot.game).map(([id]) => id); }
  /** A new hall is not built in one go: its consoles follow over the next pictures, the nearest first. */
  private ctx: ViewCtx | null = null; private unbuilt: string[] = [];
  private buildSome() {
    if (!this.unbuilt.length || !this.ctx) return;
    const eye = this.h.camera.position, far = (id: string) => this.h.views.get(id)?.root.position.distanceToSquared(eye) ?? Infinity, t0 = performance.now();
    this.unbuilt.sort((a, b) => far(a) - far(b));
    do { const id = this.unbuilt.shift()!, v = this.h.views.get(id); if (v?.spot.game) this.desks.set(id, new DeskView(this.ctx, v.spot.game, v.root, v.spot.vip)); } while (this.unbuilt.length && performance.now() - t0 < 8);
  }

  purseOf(t: TableState): Purse { const s = ui().state!; return purse(s.money, t.limit, s.lockUntil > this.h.now(), ITEMS.lockRatio, t.vip, t.hall); }
  /** The console with your own presses that the server has not counted yet. */
  deskOf(t: TableState): Desk {
    const s = ui().state!, d = deskOf(t, s.bill, s.money), seen = d.seen?.[ui().you] ?? 0, w = this.waiting.get(t.id); if (!w?.length) return d;
    const open = w.filter((x) => x.i > seen && performance.now() - x.at < 3000); this.waiting.set(t.id, open);
    return open.reduce((o, x) => this.apply(t, o, x.do), d);
  }
  private apply(t: TableState, d: Desk, w: Do): Desk {
    if (w.k === "desk") return deskKey(d, w.key, w.v ?? 0, this.purseOf(t));
    if (w.k === "pick") return { ...d, pick: w.v };
    if (w.k === "way") { const way = nextWay(t.game, t.hall ?? 0, d.way ?? 0); return { ...d, way, ...(d.nums ? { nums: d.nums.slice(-kenoPick(way)) } : {}) }; }
    if (w.k === "deep") return { ...d, deep: !d.deep };
    if (w.k === "num") { const n = d.nums ?? []; return { ...d, nums: n.includes(w.v) ? n.filter((x) => x !== w.v) : [...n, w.v].slice(-kenoPick(d.way)) }; }
    return d;
  }
  private table(id: string) { return ui().state?.tables.find((t) => t.id === id); }
  /** Everything you could press here, as things in the room. */
  spots(id: string): Spot[] { const t = this.table(id); return t ? spotsOf({ ...t, desk: this.deskOf(t) }, ui().state!.bill).filter((s) => s.w > 0) : []; }
  private place(id: string, s: Spot, out = new THREE.Vector3()) { const v = this.h.views.get(id)!; if (s.id === "plate") { const p = plateAt(v.spot.game); return out.set(p[0], p[1], p[2]).add(v.root.position); } return out.set(s.x, s.y, s.z).add(v.root.position); }

  /** Whether the hand gets there: measured from where you stand, also while the view has drawn back from the table. */
  private reachable(at: THREE.Vector3, extra: number) { return at.distanceTo(this.shotK > 0 ? this.eyes : this.h.camera.position) <= REACH + extra; }
  /** Tables whose things are close enough. */
  private around(): string[] {
    const s = ui().state, b = this.h.body(); if (!s || s.phase !== "round") return [];
    return tablesAt(this.h.level().tables, b);
  }
  /** How well a ray hits a thing: below 1 = on it. Flat things lie on the table, keys on the slope, the rest faces you. */
  private miss(s: Spot, at: THREE.Vector3, from: THREE.Vector3, dir: THREE.Vector3, lean = 0): number {
    const flat = FLAT.includes(s.kind) || s.kind === "lid" || s.kind === "pedal";
    if (flat) N.set(0, 1, lean).normalize();
    else if (/^(d|a\d)/.test(s.id)) N.set(0, PANEL.back, PANEL.rise);
    else N.copy(from).sub(at).setY((from.y - at.y) * 0.5).normalize();
    const k = dir.dot(N); if (Math.abs(k) < 0.02) return 99;
    const r = B.copy(at).sub(from).dot(N) / k; if (r < 0.1 || r > 6) return 99;
    B.copy(from).addScaledVector(dir, r).sub(at);
    const x = flat || N.x === 0 ? B.x : Math.hypot(B.x, B.z) * Math.sign(B.x || 1), y = flat ? B.z : N.x === 0 ? Math.hypot(B.y, B.z) * Math.sign(B.y || 1) : B.y;
    return Math.max(Math.abs(x) / s.w, Math.abs(y) / s.h);
  }
  private find(from: THREE.Vector3, dir: THREE.Vector3, slack: number): Hot | null {
    let best: Hot | null = null;
    for (const id of this.near ? this.around() : []) {
      const list = this.spots(id); if (this.h.views.has(id)) list.push(PLATE_SPOT);
      for (const s of list) {
        const at = this.place(id, s, A); if (!this.reachable(at, 0.5)) continue;
        let m = this.miss(s, at, from, dir, s.id === "plate" || /^(d|a\d)/.test(s.id) ? 0 : LEAN[this.h.views.get(id)!.spot.game] ?? 0); if (m > 90) continue;
        // small things are a little easier to hit, and what is already lit stays lit
        m *= s.kind === "key" ? 0.92 : 1; if (s.id === "plate") m *= 1.05; if (this.hot?.table === id && this.hot.spot.id === s.id) m *= 0.86;
        if (m < slack && (!best || m < best.score)) best = { table: id, spot: s, at: at.clone(), score: m };
      }
    }
    return best;
  }

  label(h: Hot): string {
    const { spot: s, table } = h, t = this.table(table); if (!t) return "";
    if (s.do.k === "chip") { const f = t.game === "roulette" ? (s.do.pick <= 36 ? 36 : s.do.pick <= 42 ? 2 : 3) : fieldPays(t.game, s.do.pick); return `${pickName(t.game, s.do.pick)}${f ? `  ×${short(f)}` : ""}`; }
    if (s.label === "allin") return gameName(t.game);
    if (s.do.k === "num") return String(s.do.v);
    if (s.do.k === "desk" && !s.label) { const v = { min: T.desk.min, max: T.desk.max, quarter: "¼", half: "½", up: "+", c: "C" } as Record<string, string>; return s.do.key === "digit" ? String(s.do.v) : v[s.do.key] ?? ""; }
    if (s.do.k === "way" && s.label) { const [, g, n] = s.label.split(":"); return wayName(g as never, Number(n)); }
    return `${T.desk[s.label ?? ""] ?? ""}${s.m && s.label !== "mines" && s.label !== "bubble" ? `  ×${short(s.m)}` : s.m ? `  ${s.m}` : ""}`;
  }

  update(dt: number, on: boolean) {
    this.buildSome();
    const s = ui().state, c = this.h.camera, list = on && s ? this.around() : [], simple = isSimple();
    this.near = list[0] ?? ""; { const near = !!this.near && !simple; if (ui().near !== near) setUi({ near }); }
    if ((this.kept -= dt) < 0) { this.kept = 0.4; this.remember(); }
    this.watchRound(dt, on && !!s && s.phase === "round");
    if (this.turn?.at) Object.assign(this.turn, this.angles(this.turn.at)); // the head may still be moving: keep the eyes on the thing
    if (this.turn) { const i = this.h.input, k = Math.min(1, dt * 16); let d = (this.turn.yaw - i.yaw) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; i.yaw += d * k; i.pitch += (this.turn.pitch - i.pitch) * k; this.turn.t -= dt; this.turn.n = (this.turn.n ?? 0) + 1; if (this.turn.t <= 0 && this.turn.n > 4) this.turn = null; }
    if (this.grip) {
      this.grip.t += dt; const i = this.h.input, g = this.grip, move = Math.abs(i.yaw - g.yaw) + Math.abs(i.pitch - g.pitch), k = Math.min(1, g.t * 2.2 + move * 1.5), desk = this.desks.get(g.hot.table);
      if (desk) desk.grip = { id: g.hot.spot.id, k }; const v = this.h.views.get(g.hot.table); if (v) v.grip = { id: g.hot.spot.id, k }; this.h.reach(g.hot.at, true);
    }
    this.hot = !list.length || (simple && !this.grip) || (this.shot && !this.shot.taken) ? null : this.grip?.hot ?? this.find(c.position, D.set(0, 0, -1).applyQuaternion(c.quaternion), 1.12);
    this.rim(dt);
    for (const [id, d] of this.desks) {
      const v = this.h.views.get(id)!, t = this.table(id); if (!t || !v.root.visible) continue;
      const far = Math.hypot(v.root.position.x - c.position.x, v.root.position.z - c.position.z); d.tick(t, this.deskOf(t), this.purseOf(t), this.h.now(), dt, far, this.hot?.table === id ? this.hot.spot.id : "", c);
    }
    // nothing is written over a plate that is being read
    document.querySelector(".absaufen")?.classList.toggle("ab-reading", [...this.desks.values()].some((d) => d.reading));
    this.lower(dt, list, simple);
  }
  /** On a touch screen the eyes go down to the console as soon as you stand still in front of it. */
  private lower(dt: number, list: string[], simple: boolean) {
    const i = this.h.input, b = this.h.body(), id = list[0], v = id ? this.h.views.get(id) : undefined; let to: THREE.Vector3 | null = null;
    this.still = i.mx || i.mz ? 0 : this.still + dt;
    if (ui().touch && !simple && v && this.still > 0.35) {
      const [dx, dz] = deskAt(v.spot.game), x = v.root.position.x + dx, z = v.root.position.z + dz + PANEL.front, off = Math.abs(x - b.x), front = b.z - z, face = Math.cos(i.yaw);
      if (off < 0.85 && front > -0.1 && front < 1.4 && face > 0.6) { to = A.set(x - b.x, v.root.position.y + 1.62 - this.h.camera.position.y + this.lean.y, z + 0.16 - b.z); if (!this.leaning) { this.leaning = true; this.turn = { yaw: 0, pitch: -0.93, t: 0.5 }; } }
    }
    if (!to) this.leaning = false; this.lean.lerp(to ?? B.set(0, 0, 0), Math.min(1, dt * 7));
  }
  private rim(dt: number) {
    const f = this.frame, h = this.hot; f.visible = !!h && h.spot.id !== "plate"; if (!h || !f.visible) return;
    const s = h.spot, round = ["wheel", "valve", "red", "tube", "crank"].includes(s.kind) || s.id === "dflap", key = `${s.w.toFixed(3)}/${s.h.toFixed(3)}/${round}`;
    let g = this.frames.get(key); if (!g) { g = ringShape(s.w, s.h, round); this.frames.set(key, g); if (this.frames.size > 60) { const [k, o] = this.frames.entries().next().value!; o.dispose(); this.frames.delete(k); } } f.geometry = g;
    this.place(h.table, s, f.position); const flat = s.kind === "field" || s.kind === "lid" || s.kind === "pedal", desk = /^(d|a\d)/.test(s.id);
    f.rotation.set(flat ? -Math.PI / 2 + (desk ? 0 : Math.atan(LEAN[this.h.views.get(h.table)!.spot.game] ?? 0)) : desk ? Math.atan2(-PANEL.back, PANEL.rise) : 0, 0, 0); if (!flat && !desk) { const c = this.h.camera.position; f.rotation.y = Math.max(-0.7, Math.min(0.7, Math.atan2(c.x - f.position.x, c.z - f.position.z))); f.position.addScaledVector(B.copy(c).sub(f.position).normalize(), 0.05); } else if (desk) f.position.y += 0.02;
    this.beat += dt; f.scale.setScalar(1.03 + Math.sin(this.beat * 6) * 0.018); this.frameMat.opacity = 0.95;
  }
  private beat = 0;

  // ───────────────────────── pressing ─────────────────────────
  /** Mouse, key or button goes down. True when there was something to press. */
  down(): boolean {
    const h = this.hot; if (!h) return false;
    if (h.spot.id === "plate") return true;
    if (HOLD.includes(h.spot.kind) && !ui().touch) { this.grip = { hot: h, t: 0, yaw: this.h.input.yaw, pitch: this.h.input.pitch }; this.h.sound("pickup", h.at, { gain: 0.4 }); this.h.reach(h.at, true); return true; }
    this.tap(h); return true;
  }
  /** … and up again: levers and dice go off now. */
  up() { const g = this.grip; if (!g) return; this.grip = null; for (const d of this.desks.values()) d.grip = null; for (const v of this.h.views.values()) v.grip = null; this.tap(g.hot); }
  tap(h: Hot) {
    const t = this.table(h.table); if (!t || h.spot.id === "plate") return;
    // the number goes on from what the server has counted, also after a reload
    this.n = Math.max(this.n, t.desk?.seen?.[ui().you] ?? 0) + 1;
    const w = this.waiting.get(h.table) ?? []; w.push({ i: this.n, do: h.spot.do, at: performance.now() }); this.waiting.set(h.table, w);
    this.h.send({ t: "tap", table: h.table, b: h.spot.id, i: this.n });
    this.shown(h.table, h.spot.id, h.at); this.h.reach(h.at, false);
  }
  private shown(table: string, id: string, at: THREE.Vector3) {
    this.desks.get(table)?.hit(id); this.h.views.get(table)?.touched(id);
    const s = /^d\d$/.test(id) ? { rate: 0.9 + Number(id[1]) * 0.045 } : {}; this.h.sound(id === "dflap" ? "flap" : /^(d|n\d)/.test(id) ? "key" : /^(f\d|c\d)/.test(id) ? "place" : "push_big", at, { gain: 0.55, ...s });
  }
  /** Somebody else pressed something. Returns where, for the arm of that person. */
  other(table: string, id: string): THREE.Vector3 | null { const v = this.h.views.get(table); if (!v || !v.root.visible) return null; const s = this.spots(table).find((x) => x.id === id) ?? this.old.get(`${v.spot.game}:${id}`); const at = s ? this.place(table, s) : v.root.position.clone().setY(v.root.position.y + 1.1); this.shown(table, id, at); return at; }
  private old = new Map<string, Spot>();
  /** Buttons vanish while the press is still on its way; their places stay known. */
  private kept = 0;
  /** A press can end what was pressed: friends still see the hand go where it was. */
  private remember() { for (const id of this.around()) { const g = this.h.views.get(id)?.spot.game; if (g) for (const s of this.spots(id)) this.old.set(`${g}:${s.id}`, s); } }

  private byId(id: string): Hot | null { const t = this.near ? this.table(this.near) : undefined, s = t ? spotsOf({ ...t, desk: this.deskOf(t) }, ui().state!.bill).find((x) => x.id === id) : undefined; return s ? { table: this.near, spot: s, at: this.place(this.near, s), score: 0 } : null; }
  /** A digit, C or the mouse wheel anywhere at the table. */
  key(id: string): boolean { if (isSimple()) return false; const h = this.byId(id); if (!h) return false; this.tap(h); return true; }
  /** The main button of the table you stand at, for people who only have one key. */
  main(): boolean {
    const h = this.byId("a1") ?? this.byId("a2") ?? this.byId("press"); if (!h) return false;
    if (this.shot && !this.shot.taken) {
      // at the boiler there is only one thing left to do while you watch the gauge: get out; anywhere else one press gives you your own eyes back
      if (this.boiling()) { if (this.shotK >= 1) this.tap(h); return true; }
      this.shot.taken = true;
    }
    this.gaze(h.at); return true;
  }
  private gaze(at: THREE.Vector3) { if (this.shot) this.shot.taken = true; // whoever turns to a button wants their own eyes back
    this.turn = { ...this.angles(at), at: at.clone(), t: 0.32 }; }
  private angles(at: THREE.Vector3) {
    const c = this.shotK > 0 ? this.eyes : this.h.camera.position; // while the view stands in front of the device, the head is still where the eyes are
    return { yaw: Math.atan2(-(at.x - c.x), -(at.z - c.z)), pitch: Math.max(-1.4, Math.min(1.2, Math.atan2(at.y - c.y, Math.hypot(at.x - c.x, at.z - c.z)))) }; }
  /** Arrow keys and the cross of a controller: on to the next thing in this direction (0 left, 1 up, 2 right, 3 down). */
  jump(dir: number): boolean {
    if (isSimple() || !this.near) return false;
    const to = this.next(this.hot && !this.turn ? this.hot.at : null, dir); if (!to) return false;
    this.gaze(this.place(this.near, to)); return true;
  }
  /** What lies next to a place of the table you stand at; without a place it goes on from where you look. */
  next(at: THREE.Vector3 | null, dir: number): Spot | null {
    if (!this.near) return null;
    const c = this.h.camera, k = this.turn, from = at ? at.clone().sub(c.position).normalize() : k ? new THREE.Vector3(-Math.sin(k.yaw) * Math.cos(k.pitch), Math.sin(k.pitch), -Math.cos(k.yaw) * Math.cos(k.pitch)) : new THREE.Vector3(0, 0, -1).applyQuaternion(c.quaternion);
    const right = new THREE.Vector3().crossVectors(from, new THREE.Vector3(0, 1, 0)).normalize(), up = new THREE.Vector3().crossVectors(right, from);
    let best: Spot | null = null, score = 1e9;
    for (const s of [...this.spots(this.near), PLATE_SPOT]) {
      const at2 = this.place(this.near, s, A); if (!this.reachable(at2, 0.6)) continue; const d = at2.sub(c.position).normalize(); const z = d.dot(from); if (z < -0.75) continue; // sign and console of a wide table can stand far apart
      const x = Math.atan2(d.dot(right), z), y = Math.atan2(d.dot(up), z), along = [-x, y, x, -y][dir], side = Math.abs(dir % 2 ? x : y);
      if (along < 0.004 || side > along * 1.6 + 0.02) continue; /* rows of a flat field seen from the front lie close together */ const v = along + side * 2.2; if (v < score) { score = v; best = s; }
    }
    return best;
  }
  /** A finger on the picture: the nearest thing within the width of a fingertip. */
  touch(px: number, py: number, w: number, hgt: number): boolean {
    let best: Hot | null = null, score = 34; const c = this.h.camera, m = new THREE.Vector3(), e = new THREE.Vector3(); c.updateMatrixWorld();
    for (const id of this.around()) for (const s of this.spots(id)) {
      const at = this.place(id, s); if (!this.reachable(at, 0.6)) continue; m.copy(at).project(c); if (m.z > 1) continue;
      const x = ((m.x + 1) / 2) * w, y = ((1 - m.y) / 2) * hgt; e.copy(at).setX(at.x + s.w).project(c); const rx = Math.abs(((e.x + 1) / 2) * w - x), ry = rx * (s.h / s.w) * (s.kind === "field" ? 0.6 : 1), d = Math.hypot(Math.max(0, Math.abs(px - x) - rx), Math.max(0, Math.abs(py - y) - ry)) + Math.hypot(px - x, py - y) * 0.02;
      if (d < score) { score = d; best = { table: id, spot: s, at, score: d }; }
    }
    if (!best) return false; this.tap(best); return true;
  }
  dispose() { for (const d of this.desks.values()) d.dispose(); for (const g of this.frames.values()) g.dispose(); this.frameMat.dispose(); this.frame.removeFromParent(); }
}
/** A soft frame around a rectangle or an oval. */
function ringShape(w: number, h: number, round: boolean): THREE.BufferGeometry {
  const t = Math.max(0.008, Math.min(0.024, Math.min(w, h) * 0.2)), path = (p: THREE.Path, a: number, b: number, r: number) => { if (round) { p.absellipse(0, 0, a, b, 0, Math.PI * 2, false, 0); return; } p.moveTo(-a + r, -b); p.lineTo(a - r, -b); p.quadraticCurveTo(a, -b, a, -b + r); p.lineTo(a, b - r); p.quadraticCurveTo(a, b, a - r, b); p.lineTo(-a + r, b); p.quadraticCurveTo(-a, b, -a, b - r); p.lineTo(-a, -b + r); p.quadraticCurveTo(-a, -b, -a + r, -b); };
  const r = Math.min(w, h) * 0.35, ring = (a: number, b: number, c: THREE.Color) => { const s = new THREE.Shape(), i = new THREE.Path(); path(s, w + b, h + b, r + b); path(i, w + a, h + a, r + a); s.holes.push(i); const g = new THREE.ShapeGeometry(s, 8), n = g.getAttribute("position").count, k = new Float32Array(n * 3); for (let j = 0; j < n; j++) c.toArray(k, j * 3); g.setAttribute("color", new THREE.BufferAttribute(k, 3)); return g; };
  // bright inside, dark outside: it shows on every ground
  const a = ring(0, t, new THREE.Color("#FFF36B")), b = ring(t, t * 1.6, new THREE.Color("#10202B")), g = mergeGeometries([a, b])!; a.dispose(); b.dispose(); return g;
}
