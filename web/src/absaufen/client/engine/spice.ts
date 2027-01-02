// The shop for bets, the parlour for duels, the cards on the quay, the wheel of the last chance and the cups on everybody's head.
// All models come from Blender (absaufen-assets/blender/arcade.py); what happens is decided by the server and only shown here.
import * as THREE from "three";
import { cityHouse, counterOf } from "../../shared/city";
import { FINALE_Y } from "../../shared/level";
import { CARD_AT, DUEL_AT, HOUSE, LAST, WHEEL_AT, type Duel, type LastState } from "../../shared/spice";
import type { GameState } from "../../shared/protocol";
import { fmt, T } from "../i18n";
import { duelOut } from "../sportin";
import type { Assets } from "./assets";
import type { Fx } from "./fx";
import { TextSprite } from "./materials";

const TOP = 0.982, SECTORS = 6, TAU = Math.PI * 2, V = new THREE.Vector3();
/** How a die has to lie so that this number is on top (model: 6 up, 3 to the front, 5 to the right). */
const FACE: Record<number, [number, number, number]> = { 6: [0, 0, 0], 1: [Math.PI, 0, 0], 3: [-Math.PI / 2, 0, 0], 4: [Math.PI / 2, 0, 0], 5: [0, 0, Math.PI / 2], 2: [0, 0, -Math.PI / 2] };
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v)), out3 = (t: number) => 1 - (1 - clamp(t)) ** 3;

export class Spice {
  private town = new THREE.Group(); private hall = new THREE.Group(); private ready = false; private own: THREE.Material[] = [];
  private m: Record<string, THREE.Mesh> = {}; private cards: { root: THREE.Group; icons: Map<string, THREE.Mesh>; name: TextSprite; votes: TextSprite }[] = []; private signs: TextSprite[] = [];
  private cups: THREE.Mesh[] = []; private dice: THREE.Mesh[] = []; private wheel: THREE.Group | null = null; private fields: THREE.Mesh | null = null; private fieldFor = -1;
  private turn = 0; private run: { from: number; to: number; at: number; long: number } | null = null; private tilt = 0; private pushed = [0, 0]; private seen = "";
  constructor(private assets: Assets, private mat: THREE.Material, private root: THREE.Object3D, private fx: Fx, private kind: "harbour" | "run" | "lobby") { this.build(); }
  private mesh(name: string, parent: THREE.Object3D, x = 0, y = 0, z = 0, rot = 0) { const m = new THREE.Mesh(this.assets.geometry(name), this.mat); m.position.set(x, y, z); m.rotation.y = rot; m.castShadow = true; parent.add(m); return m; }
  private label(text: string, size: number, x: number, y: number, z: number, parent: THREE.Object3D, border = "#FFC53A") { const t = new TextSprite({ size, back: "#FFF2DC", color: "#17303C", border }); t.set(text); t.position.set(x, y, z); parent.add(t); return t; }
  /** The models arrive a little later than the town. */
  build() {
    if (this.ready || !this.assets.has("d_table") || this.kind === "lobby") return; this.ready = true; const t = this.town, D = DUEL_AT; this.root.add(t, this.hall);
    if (this.kind === "run") { this.hall.position.set(WHEEL_AT.x, FINALE_Y + WHEEL_AT.y, WHEEL_AT.z); this.mesh("d_wheel_stand", this.hall); this.wheel = new THREE.Group(); this.hall.add(this.wheel); this.mesh("d_wheel", this.wheel); this.hall.visible = false; return; }
    for (const [id, name] of [["duel", "d_front_duel"], ["bets", "d_front_bets"]] as const) { const h = cityHouse(id); this.mesh(name, t, (h.x0 + h.x1) / 2, h.h + 1.62, h.z1 + 0.42); }
    const k = counterOf(cityHouse("duel")), b = counterOf(cityHouse("bets")); this.m.kuno = this.mesh("d_keeper_duel", t, k.x, 0.46, k.z - 0.85); this.m.perla = this.mesh("d_keeper_bets", t, b.x, 0.06, b.z - 0.8); this.m.perla.scale.setScalar(1.06); this.m.kuno.rotation.order = this.m.perla.rotation.order = "YXZ";
    this.mesh("d_table", t, D.x, 0.05, D.z); for (const n of ["off", "wait", "go"]) this.m[n] = this.mesh(`d_lamp_${n}`, t, D.x, 0.05, D.z); for (const [n, color] of [["wait", "#FF4A30"], ["go", "#4DFF45"]] as const) { const bright = new THREE.MeshBasicMaterial({ color, toneMapped: false, fog: false }); this.own.push(bright); this.m[n].material = bright; this.m[n].castShadow = false; } // the shared material shows green light as sea behind a porthole
    this.m.arms = this.mesh("d_arms", t, D.x, TOP + 0.08, D.z + 0.06); this.m.arms.scale.setScalar(0.92); this.m.arms.rotation.set(0, 0.95, 0, "YXZ"); // turned a little, so that both sides and everybody who looks on can see where it leans
    for (const s of [-1, 1]) { this.cups.push(this.mesh("d_cup", t, D.x + s * 0.42, TOP + 0.05, D.z - 0.3)); for (const q of [-1, 1]) this.dice.push(this.mesh("d_die", t, D.x + s * 0.34 + q * 0.09, TOP + 0.12, D.z + 0.1 * q)); }
    const c = CARD_AT, stand = new THREE.Group(); stand.position.set(c.x, 0, c.z); stand.rotation.y = Math.PI; t.add(stand); this.mesh("d_cards", stand); this.signs.push(this.label(T.spice.cards, 0.26, 0, 3.05, 0, stand, "#8C5BB5"));
    for (let i = 0; i < 3; i++) { const root = new THREE.Group(); root.position.set((i - 1) * 1.02, 1.28, -0.16 + 0.42); stand.add(root); this.mesh("d_card", root); const name = this.label("", 0.105, 0, -0.38, 0.12, root, "#8C5BB5"), votes = this.label("", 0.13, 0.3, 0.52, 0.16, root, "#FF6B57"); this.cards.push({ root, icons: new Map(), name, votes }); }
  }
  /** The fields of the wheel: in every sector the same share is green, and exactly this share is the chance. */
  private paint(chance: number) {
    if (this.fieldFor === chance || !this.wheel) return; this.fieldFor = chance; this.fields?.geometry.dispose(); this.fields?.removeFromParent();
    const pos: number[] = [], col: number[] = [], G = new THREE.Color("#3FD07A"), G2 = new THREE.Color("#2FB566"), R = new THREE.Color("#E5484D"), R2 = new THREE.Color("#B9333B");
    for (let s = 0; s < SECTORS; s++) for (const [a, b, c] of [[0, chance, s % 2 ? G : G2], [chance, 1, s % 2 ? R : R2]] as const) { const n = Math.max(1, Math.ceil((b - a) * 24)); for (let i = 0; i < n; i++) { const f = (u: number) => Math.PI / 2 - ((s + a + (b - a) * u) / SECTORS) * TAU, p = f(i / n), q = f((i + 1) / n); pos.push(0, 0, 0, Math.cos(q) * 1.4, Math.sin(q) * 1.4, 0, Math.cos(p) * 1.4, Math.sin(p) * 1.4, 0); for (let k = 0; k < 3; k++) col.push(c.r, c.g, c.b); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); this.fields = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false })); this.fields.position.z = 0.055; this.wheel.add(this.fields);
  }
  private updateWheel(l: LastState | undefined, now: number, dt: number) {
    const on = !!l; this.hall.visible = on; if (!l || !this.wheel) { this.run = null; return; } this.paint(l.chance);
    if (l.at === undefined) this.turn += dt * 0.25;
    else if (l.stop === undefined) this.turn += dt * 7.4 * clamp((now - l.at) * 1.4);
    else { // the place is known: it runs out evenly and stands still at the end of the time
      if (!this.run) { const sector = Math.floor(l.stop * 7919) % SECTORS, goal = ((sector + l.stop) / SECTORS) * TAU, least = this.turn + 7.2, long = Math.max(0.05, l.at + LAST.spin - now); this.run = { from: this.turn, to: goal + Math.ceil((least - goal) / TAU) * TAU, at: now, long }; if (long < 0.2) this.run.from = this.run.to; }
      this.turn = this.run.from + (this.run.to - this.run.from) * out3((now - this.run.at) / this.run.long);
    }
    this.wheel.rotation.z = this.turn;
  }
  /** What the camera looks at while the wheel decides. */
  shot(s: GameState | null, now: number, aspect: number): { at: THREE.Vector3; from: THREE.Vector3 } | null {
    const l = s?.phase === "payday" && !s.paidAt ? s.last : undefined; if (!l || !this.ready) return null; const k = l.at === undefined ? 0 : clamp((now - l.at) / 3), far = aspect < 1 ? 7.2 : 5.6; // room below for the lever on the screen
    return { at: V.set(0, FINALE_Y + WHEEL_AT.y - 1.35 + k * 1.05, WHEEL_AT.z).clone(), from: new THREE.Vector3(Math.sin(now * 0.3) * 0.25, FINALE_Y + 2.25, WHEEL_AT.z + far - k * 1.3) };
  }
  private updateCards(s: GameState, now: number) {
    const c = s.crazy, on = !!c && s.phase === "harbour"; this.signs[0].visible = on;
    this.cards.forEach((q, i) => {
      const id = c?.cards[i]; q.root.visible = on && !!id; if (!id || !on) return; let icon = q.icons.get(id); if (!icon) { icon = this.mesh(`d_c_${id}`, q.root, 0, 0.1, 0.035); icon.scale.setScalar(1.18); q.icons.set(id, icon); } for (const [k, m] of q.icons) m.visible = k === id;
      q.name.set(T.spice.rules[id][0]); const n = Object.values(c.votes).filter((v) => v === i).length; q.votes.visible = n > 0; if (n) q.votes.set(String(n)); q.root.rotation.z = Math.sin(now * 1.1 + i * 1.7) * 0.035; q.root.position.y = 1.28 + (n ? 0.07 : 0) + Math.sin(now * 1.6 + i) * 0.012;
    });
  }
  private updateDuel(d: Duel | undefined, now: number, dt: number, time: number) {
    const kind = d?.kind ?? "arm", live = !!d?.b; for (const n of ["off", "wait", "go"]) this.m[n].visible = (!live || kind !== "quick" ? "off" : d!.phase === "play" ? "go" : d!.phase === "calm" ? "wait" : "off") === n;
    if (live && kind === "quick" && d!.phase === "play") { const key = `${d!.at}`; if (duelOut.key !== key) { duelOut.key = key; duelOut.lampAt = performance.now(); } } // from the picture in which the lamp is green the reaction counts
    const arms = this.m.arms; arms.visible = !live || kind === "arm"; const want = live && kind === "arm" ? d!.tilt : 0; this.tilt += (want - this.tilt) * Math.min(1, dt * 9); const fight = live && kind === "arm" && d!.phase === "play" ? 1 : 0; arms.rotation.z = this.tilt * 1.12 + Math.sin(time * 31) * 0.018 * fight; arms.position.y = TOP + 0.08 + Math.sin(time * 2) * 0.004;
    [d?.a, d?.b].forEach((s, i) => {
      const cup = this.cups[i], side = i ? 1 : -1, on = live && kind === "dice"; cup.visible = on; const t = on && s?.at !== undefined ? now - s.at : -1, x = DUEL_AT.x + side * 0.42, shaking = on && d!.phase === "play" && t < 0;
      if (on) { const over = t >= 0 ? clamp(t / 0.35) * (1 - clamp((t - 0.55) / 0.4)) : 0; cup.position.set(x + (shaking ? Math.sin(time * 26 + i) * 0.03 : 0) - side * over * 0.08, TOP + 0.05 + (shaking ? Math.abs(Math.sin(time * 19 + i)) * 0.06 : over * 0.24), DUEL_AT.z - 0.3 + over * 0.14); cup.rotation.set(over * 2.1, 0, 0); }
      [0, 1].forEach((k) => { const die = this.dice[i * 2 + k], show = on && !!s?.dice && t > 0.3; die.visible = show; if (!show) return; const q = clamp((t - 0.3) / 0.6), f = FACE[s!.dice![k]], spin = (1 - q) * 9; die.position.set(DUEL_AT.x + side * (0.3 + k * 0.17), TOP + 0.1 + Math.abs(Math.sin(q * Math.PI * 2.5)) * 0.16 * (1 - q), DUEL_AT.z - 0.16 + q * 0.28 + k * 0.05); die.rotation.set(f[0] + spin, f[1], f[2] + spin * 0.7); });
    });
    if (live) [d!.a, d!.b!].forEach((s, i) => { if (kind === "arm" && s.at !== undefined && s.at !== this.pushed[i]) { this.pushed[i] = s.at; if ((s.q ?? 0) > 0.6) this.fx.burst(V.set(DUEL_AT.x, 1.55, DUEL_AT.z + 0.05).clone(), (s.q ?? 0) > 0.9 ? 12 : 5, i ? "#8FC4F0" : "#FF8A6B", 1.2); } });
    const key = d?.phase === "over" ? `${d.at}` : ""; if (key && key !== this.seen) this.fx.coins(V.set(DUEL_AT.x + (d!.winner === d!.a.pid ? -0.9 : 0.9), 1.9, DUEL_AT.z).clone(), 16); this.seen = key;
    // Kuno plays himself if nobody else dares
    const k = counterOf(cityHouse("duel")), up = d?.b?.pid === HOUSE, M = this.m.kuno, x = up ? DUEL_AT.x + 1.25 : k.x, z = up ? DUEL_AT.z : k.z - 0.85; M.position.x += (x - M.position.x) * Math.min(1, dt * 5); M.position.z += (z - M.position.z) * Math.min(1, dt * 5); const turn = up ? -Math.PI / 2 : Math.sin(time * 0.5) * 0.25; M.rotation.y += (turn - M.rotation.y) * Math.min(1, dt * 6); M.position.y = (up ? 0.06 : 0.46) + Math.abs(Math.sin(time * (up ? 5 : 1.8))) * (up ? 0.05 : 0.03); M.rotation.z = Math.sin(time * 1.3) * 0.03;
  }
  update(s: GameState | null, now: number, dt: number, time: number, me: { x: number; z: number } | null) {
    this.build(); if (!this.ready) return;
    if (this.kind === "run") { this.updateWheel(s?.phase === "payday" && !s.paidAt ? s.last : undefined, now, dt); return; }
    const near = !me || me.z > -75; this.town.visible = near && !!s; if (!near || !s) return;
    this.updateCards(s, now); this.updateDuel(s.duel, now, dt, time); const P = this.m.perla; P.rotation.y = Math.sin(time * 0.6) * 0.3; P.rotation.z = Math.sin(time * 1.1) * 0.025; P.position.y = 0.06 + Math.sin(time * 1.7) * 0.012;
  }
  /** Where the fighters' words belong: above the table. */
  static open(d: Duel | undefined, name: string) { return d?.phase === "wait" ? fmt(T.spice.duelJoin, { name, n: d.stake }) : ""; }
  dispose() { for (const m of this.own) m.dispose(); this.town.removeFromParent(); this.hall.removeFromParent(); for (const c of this.cards) { c.name.dispose(); c.votes.dispose(); } for (const s of this.signs) s.dispose(); this.fields?.geometry.dispose(); (this.fields?.material as THREE.Material | undefined)?.dispose(); }
}
