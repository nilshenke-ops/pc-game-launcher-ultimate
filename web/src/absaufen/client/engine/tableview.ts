// What every table shares: sign, big number, betting console with what lies on the table, canvas felts and cards.
import * as THREE from "three";
import { slanted } from "./slant";
import { COLORS } from "../../shared/balance";
import { LEAN, NOTES, TABLE_SOLID, type TableSpot } from "../../shared/level";
import type { TableState } from "../../shared/protocol";
import { fmt, gameName, money, T } from "../i18n";
import { merge, primitive, type Assets } from "./assets";
import { PAL, TextSprite, type SolidMaterial } from "./materials";
import type { Fx } from "./fx";
import { proc } from "./kit";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { screenOf } from "../../shared/screen";

export interface ViewCtx {
  assets: Assets; mat: SolidMaterial; fx: Fx; sheets: Sheets;
  sound(name: string, at?: THREE.Vector3, o?: { gain?: number; rate?: number }): void; name(pid: string): string; color(pid: string): number;
}
export const V = new THREE.Vector3();
export const ease = (x: number) => 1 - (1 - x) ** 3;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const GOLD = "#FFD98A";
type Draw = (g: CanvasRenderingContext2D, w: number, h: number) => void;

/** Everything printed (felts, scales, cards) is drawn once per level and shared by all copies of a table. */
export class Sheets {
  private tex = new Map<string, THREE.CanvasTexture>(); private mats = new Map<string, THREE.MeshBasicMaterial>(); private geos: THREE.BufferGeometry[] = [];
  readonly chip = primitive(new THREE.CylinderGeometry(0.042, 0.042, 0.02, 14), PAL.cream, "tint");
  private chipMats: THREE.MeshLambertMaterial[] = [];
  material(key: string, w: number, h: number, draw: Draw): THREE.MeshBasicMaterial {
    let m = this.mats.get(key);
    if (!m) {
      const t = canvasTexture(w, h, draw); this.tex.set(key, t);
      m = new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide, color: "#e6e0d2", toneMapped: false }); this.mats.set(key, m);
    }
    return m;
  }
  chipMaterial(color: number) { return (this.chipMats[color] ??= new THREE.MeshLambertMaterial({ color: COLORS[color], emissive: COLORS[color], emissiveIntensity: 0.35 })); }
  private once = new Map<string, THREE.BufferGeometry>(); private pane?: THREE.Material;
  /** A shape that all tables use together, made the first time it is needed. */
  shared(key: string, make: () => THREE.BufferGeometry) { let g = this.once.get(key); if (!g) { g = this.geometry(make()); this.once.set(key, g); } return g; }
  glass() { return (this.pane ??= new THREE.MeshBasicMaterial({ color: "#FFD6CC", transparent: true, opacity: 0.38, depthWrite: false })); }
  geometry(g: THREE.BufferGeometry) { this.geos.push(g); return g; }
  dispose() { for (const t of this.tex.values()) t.dispose(); for (const m of this.mats.values()) m.dispose(); for (const m of this.chipMats) m?.dispose(); for (const g of this.geos) g.dispose(); this.chip.dispose(); this.pane?.dispose(); this.once.clear(); this.tex.clear(); this.mats.clear(); }
}
function canvasTexture(w: number, h: number, draw: Draw) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d")!, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; slanted(t);
  return t;
}
export const TEXT = (px: number) => `700 ${px}px AbsaufenText, sans-serif`;
/** Writes centred text that never gets wider than `max`. */
export function label(g: CanvasRenderingContext2D, text: string, x: number, y: number, px: number, color: string, max = 1e4) {
  g.font = TEXT(px); g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = color;
  g.fillText(text, x, y + px * 0.05, max);
}
/** A small screen whose content changes during the game. */
export class Board {
  mesh: THREE.Mesh; private key = ""; private tex: THREE.CanvasTexture; private g: CanvasRenderingContext2D;
  constructor(w: number, h: number, private px: number, private py: number) {
    const c = document.createElement("canvas"); c.width = px; c.height = py; this.g = c.getContext("2d")!;
    this.tex = new THREE.CanvasTexture(c); this.tex.colorSpace = THREE.SRGBColorSpace; slanted(this.tex);
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: this.tex, toneMapped: false, transparent: true }));
  }
  show(key: string, draw: Draw) { if (key === this.key) return; this.key = key; this.g.clearRect(0, 0, this.px, this.py); draw(this.g, this.px, this.py); this.tex.needsUpdate = true; }
  dispose() { this.tex.dispose(); this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); }
}

/** So far in front of its bar a landmark may reach. */
const CROWN_FRONT = 0.4;
export abstract class TableView {
  root = new THREE.Group();
  sign: TextSprite;
  big: TextSprite;
  /** Who plays for how much, readable for everybody who passes by */
  who: TextSprite;
  /** Where to look while playing, relative to the table */
  aim = new THREE.Vector3(0, 1.15, 0);
  /** How far the view steps back while playing, in metres */
  back = 0.55; lift = 0.14; /** Extra distance on narrow portrait screens */ wide = 0.5;
  protected parts: THREE.Mesh[] = [];
  protected prev = "idle";
  private boards: { dispose(): void }[] = [];
  constructor(protected c: ViewCtx, public spot: TableSpot, signY: number, bigY: number) {
    this.root.position.set(spot.x, spot.y, spot.z);
    const lean = LEAN[spot.game];
    if (lean) { this.root.matrixAutoUpdate = false; this.root.matrix.set(1, 0, 0, spot.x, 0, 1, -lean, spot.y + lean * TABLE_SOLID[spot.game][1], 0, 0, 1, spot.z, 0, 0, 0, 1); this.root.matrixWorldNeedsUpdate = true; }
    this.sign = new TextSprite({ size: 0.3, font: "AbsaufenDisplay, serif", back: PAL.night, border: PAL.brass, color: PAL.cream });
    this.sign.position.y = signY; this.sign.set(spot.vip ? `★ ${gameName(spot.game)} ★` : gameName(spot.game), spot.vip ? "#FFE27A" : undefined);
    this.big = new TextSprite({ size: 0.4, depthTest: false }); this.big.renderOrder = 5;
    this.big.position.y = Math.min(2.15, bigY); this.big.visible = false;
    this.who = new TextSprite({ size: 0.17, depthTest: false }); this.who.renderOrder = 10; this.who.position.set(0, Math.min(2.62, signY - 0.3), 0.1); this.who.visible = false;
    this.root.add(this.sign, this.big, this.who);
    this.crown(spot, signY);
    const [, hz, dz] = TABLE_SOLID[spot.game], z = dz - hz + 0.58;
    this.screen = this.board(1.9, 0.66, 512, 178); this.screen.mesh.position.set(0, Math.min(3.45, signY + 0.3) - (LEAN[spot.game] ?? 0) * (hz - z), z); this.screen.mesh.visible = false; this.screen.mesh.renderOrder = 4;
  }
  /** The landmark over the back edge, on two brass posts. It stays below the gallery, and on a leaning table it stays upright. */
  private crown(spot: TableSpot, signY: number) {
    const [hx, hz, dz] = TABLE_SOLID[spot.game], z = dz - hz + 0.08, lift = (LEAN[spot.game] ?? 0) * (hz - z), y = Math.min(3.55, signY + 0.7) - lift;
    // landmark, two posts and the bar between them are one piece: one draw call per table
    const make = () => {
      const part = (name: string, x: number, py: number, tall = 1, turn = 0) => proc(name, 0).clone().scale(1, tall, 1).rotateZ(turn).translate(x, py, z);
      // the display hangs half a metre in front: whatever is deeper than that moves back, or it would stick through the figures
      const top = part(`crown_${spot.game}`, 0, y); top.computeBoundingBox(); top.translate(0, 0, Math.min(0, z + CROWN_FRONT - top.boundingBox!.max.z));
      return mergeGeometries([top, ...[-1, 1].map((s) => part("crown_post", s * (hx - 0.12), 0.8 - lift, y - 1.15 + lift)), part("crown_post", -(hx - 0.12), y - 0.35, 2 * (hx - 0.12), -Math.PI / 2)]);
    };
    const m = new THREE.Mesh(this.c.sheets.shared(`crown_full_${spot.game}_${y.toFixed(2)}`, make), this.c.mat); m.castShadow = true; this.root.add(m);
  }
  protected add(name: string, pivot?: [number, number, number], mat: THREE.Material = this.c.mat): THREE.Mesh {
    const m = new THREE.Mesh(pivot ? this.c.assets.pivoted(name, ...pivot) : this.c.assets.geometry(name), mat);
    if (pivot) m.position.set(...pivot);
    m.castShadow = true; m.receiveShadow = true;
    this.parts.push(m); this.root.add(m);
    return m;
  }
  protected keep<X extends { dispose(): void }>(x: X): X { this.boards.push(x); return x; }
  protected text(size: number, o: { back?: string; depthTest?: boolean } = {}) { const s = this.keep(new TextSprite({ size, ...o })); s.visible = false; this.root.add(s); return s; }
  protected board(w: number, h: number, px: number, py: number) { const b = this.keep(new Board(w, h, px, py)); this.root.add(b.mesh); return b; }
  /** Hangs a sheet on its brass stand beside the machine; `y` is the middle of the sheet. */
  protected stand(sheet: THREE.Mesh, y: number) {
    const [x, z, turn] = NOTES[this.spot.game]!, at = (h: number) => new THREE.Matrix4().setPosition(0, h, 0); sheet.position.set(x, y, z + 0.03); sheet.rotation.y = turn;
    const m = new THREE.Mesh(this.c.sheets.shared("gear:note", () => merge([{ geo: primitive(new THREE.CylinderGeometry(0.028, 0.028, 2.02, 12), PAL.brass, "brass"), matrix: at(1.01) }, { geo: primitive(new THREE.CylinderGeometry(0.2, 0.22, 0.05, 20), PAL.brass, "brass"), matrix: at(0.025) }, { geo: primitive(new THREE.SphereGeometry(0.055, 14, 10), PAL.brass, "brass"), matrix: at(2.05) }])), this.c.mat);
    m.position.set(x - Math.sin(turn) * 0.03, 0, z - 0.02); m.castShadow = true; this.root.add(m);
  }
  /** A printed sheet lying on the table (or standing, with `up`). */
  protected felt(key: string, w: number, d: number, px: number, draw: Draw, up = false): THREE.Mesh {
    const m = new THREE.Mesh(this.c.sheets.geometry(new THREE.PlaneGeometry(w, d)), this.c.sheets.material(`${this.spot.game}:${key}`, px, Math.round((px * d) / w), draw));
    if (!up) m.rotation.x = -Math.PI / 2;
    this.root.add(m);
    return m;
  }
  /** The same model many times in one draw call. */
  protected many(name: string, n: number) { const m = new THREE.InstancedMesh(this.c.assets.geometry(name), this.c.mat, n); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.castShadow = true; this.keep(m); this.root.add(m); return m; }
  /** Little piles of chips in the colour of the person who put them there, one upon the other on the same field, with the sum on top. */
  private stakes: THREE.Mesh[] = [];
  private sumsOf: TextSprite[] = [];
  protected chips(list: { x: number; y: number; z: number; pid: string; amount: number }[]) {
    const piles = new Map<string, { x: number; y: number; z: number; sum: number }>(); let n = 0;
    for (const b of list) {
      const key = `${b.x.toFixed(2)}:${b.z.toFixed(2)}`, o = piles.get(key) ?? { x: b.x, y: b.y, z: b.z, sum: 0 }, high = Math.max(1, Math.min(7, Math.round(Math.log2(Math.max(1, b.amount / 40)) + 1)));
      for (let i = 0; i < high && o.y < b.y + 0.36; i++, n++) {
        let m = this.stakes[n]; if (!m) { m = new THREE.Mesh(this.c.sheets.chip, this.c.sheets.chipMaterial(0)); this.stakes.push(m); this.root.add(m); }
        m.visible = true; m.material = this.c.sheets.chipMaterial(this.c.color(b.pid)); m.position.set(o.x + rnd(n * 1.7) * 0.008, o.y, o.z + rnd(n * 2.9) * 0.008); m.rotation.y = n * 1.3; o.y += 0.021;
      }
      o.sum += b.amount; piles.set(key, o);
    }
    for (; n < this.stakes.length; n++) this.stakes[n].visible = false;
    const all = [...piles.values()].sort((a, b) => b.sum - a.sum).slice(0, 12);
    while (this.sumsOf.length < all.length) this.sumsOf.push(this.text(0.105, { back: PAL.night }));
    this.sumsOf.forEach((s, i) => { const o = all[i]; s.visible = !!o; if (o) { s.position.set(o.x, o.y + 0.09, o.z); s.set(money(o.sum), PAL.cream); } });
  }
  protected countdown(t: TableState, now: number) { this.big.visible = true; this.big.set(String(Math.max(1, Math.ceil(t.until - now)))); }
  protected world(x: number, y: number, z: number) { return V.set(x, y, z).add(this.root.position).clone(); }
  /** What a hand holds right now, and what was pressed a moment ago (1 … 0). */
  grip: { id: string; k: number } | null = null;
  private pulse = new Map<string, number>();
  touched(id: string) { this.pulse.set(id, 1); }
  protected moved(id: string) { return Math.max(this.grip?.id === id ? this.grip.k : 0, Math.sin((this.pulse.get(id) ?? 0) * Math.PI)); }
  /** Dice rest at their place; in the hand (`k`) they come up, shake and rattle. */
  protected shaken(m: THREE.Mesh, x: number, y: number, z: number, i: number, k: number, now: number) {
    m.position.set(x * (1 - k * 0.45) + Math.sin(now * 31 + i * 2) * 0.03 * k, y + k * 0.34 + Math.sin(now * 37 + i * 3) * 0.035 * k, z + k * 0.22); m.rotation.set(k * now * 9 + i * k, i * 0.6 + 0.2, k * now * 7);
  }
  private wobble = 0; private home: number | null = null;
  /** The machine coughs or somebody bangs on it. */
  bump() { this.wobble = 0.55; }
  private shakeIt(dt: number) {
    if (this.wobble <= 0 && this.home === null) return;
    this.wobble -= dt; this.home ??= this.spot.x; const x = this.home + (this.wobble > 0 ? Math.sin(this.wobble * 55) * 0.05 * this.wobble * 2 : 0);
    this.root.position.x = x; if (!this.root.matrixAutoUpdate) { this.root.matrix.elements[12] = x; this.root.matrixWorldNeedsUpdate = true; }
    if (this.wobble <= 0) this.home = null;
  }
  tick(t: TableState, now: number, dt: number) {
    this.shakeIt(dt);
    for (const [k, v] of this.pulse) if (v <= dt * 3) this.pulse.delete(k); else this.pulse.set(k, v - dt * 3);
    const entered = t.state !== this.prev;
    this.update(t, now, dt, entered);
    this.prev = t.state;
    this.console(t);
    this.showScreen(t);
  }
  private screen: Board;
  /** How high the big display above the table reaches, while it is there. */
  top(): number { return this.screen.mesh.visible ? this.screen.mesh.position.y + 0.34 : 0; }
  /** Huge over every running game: the factor and what it can bring. */
  private showScreen(t: TableState) {
    const v = screenOf(t); this.screen.mesh.visible = !!v; this.sign.visible = !v; if (!v) return; // the screen takes the place of the sign
    const x = `×${new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(v.factor)}`;
    const [top, under, color] = v.kind === "done" ? [`${v.net > 0 ? "+" : v.net < 0 ? "−" : "±"}${money(Math.abs(v.net))}`, x, v.net > 0 ? GOLD : v.net < 0 ? "#FF7F68" : PAL.cream]
      : v.kind === "now" ? [x, `→ ${money(v.win)}`, GOLD] : [`≤ ${money(v.win)}`, `≤ ${x}`, PAL.cream];
    this.screen.show(`${top}|${under}|${color}`, (g, w, h) => {
      g.fillStyle = PAL.night; g.strokeStyle = PAL.brass; g.lineWidth = 10; g.beginPath(); g.roundRect(5, 5, w - 10, h - 10, 30); g.fill(); g.stroke();
      label(g, top, w / 2, h * 0.38, 92, color, w - 40); label(g, under, w / 2, h * 0.76, 46, "#8FD6D2", w - 40);
    });
  }
  /** The line above the table repeats what the server booked, nothing else. */
  private console(t: TableState) {
    const byPid = new Map<string, { bet: number; paid: number; done: boolean }>();
    for (const b of t.bets) { const e = byPid.get(b.pid) ?? { bet: 0, paid: 0, done: true }; e.bet += b.amount; e.paid += b.paid ?? 0; e.done &&= b.paid !== undefined; byPid.set(b.pid, e); }
    const rows = [...byPid].map(([pid, e]) => ({ name: this.c.name(pid), pid, ...e }));
    const line = t.state === "idle" ? "" : rows.slice(0, 2).map((r) => `${r.name} ${r.done ? (r.paid > r.bet ? fmt(T.table.won, { amount: r.paid }) : r.paid ? fmt(T.table.back, { amount: r.paid }) : fmt(T.table.lost, { amount: r.bet })) : money(r.bet)}`).join("   ") + (rows.length > 2 ? "  …" : "");
    if (line !== this.whoText) { this.whoText = line; this.who.set(line); }
  }
  whoText = "";
  abstract update(t: TableState, now: number, dt: number, entered: boolean): void;
  /** Where the cannonball player is right now (only the cannon uses this). */
  passenger: { pid: string; pos: THREE.Vector3; spin: number } | null = null;
  private signBase?: THREE.Vector3; private signY = 0;
  /** Far away the sign grows, so that every table can be found from across the hall. */
  signSize(k: number) { if (!this.signBase) { this.signBase = this.sign.scale.clone(); this.signY = this.sign.position.y; } this.sign.scale.copy(this.signBase).multiplyScalar(k); this.sign.position.y = this.signY + (k - 1) * 0.16; }
  dispose() { this.sign.dispose(); this.big.dispose(); this.who.dispose(); for (const b of this.boards) b.dispose(); this.root.removeFromParent(); }
}

export const FACE_UP: THREE.Quaternion[] = (() => {
  const n = [null, [0, 1, 0], [0, 0, 1], [1, 0, 0], [-1, 0, 0], [0, 0, -1], [0, -1, 0]];
  return n.map((a) => (a ? new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(...(a as [number, number, number])), new THREE.Vector3(0, 1, 0)) : new THREE.Quaternion()));
})();
const Q = new THREE.Quaternion(), E = new THREE.Euler();
/** A die that tumbles from `from` to its place; k = 0 … 1, `face` ends on top. */
export function throwDie(m: THREE.Mesh, face: number, k: number, seed: number, x: number, y: number, z: number, fromZ: number) {
  const e = ease(k), bounce = Math.abs(Math.cos(k * Math.PI * 2.5)) * (1 - k), spin = (1 - k) * 14;
  m.position.set(x * e, y + bounce, z * e + fromZ * (1 - e));
  Q.setFromEuler(E.set(spin * (rnd(seed) + 0.4), spin * rnd(seed + 2), spin * (rnd(seed + 5) - 0.5)));
  m.quaternion.setFromAxisAngle(V.set(0, 1, 0), rnd(seed + 7) * 6.28).multiply(Q).multiply(FACE_UP[face]);
}

const SUITS = ["#F2694B", "#10202B", "#C85C8E", "#2F7F79"];
export const cardLabel = (c: number) => T.cards[c % 13];
export const cardSuit = (c: number) => Math.floor(c / 13);
export const cardColor = (c: number) => SUITS[cardSuit(c)];
/** Original suits: shell, anchor, starfish, fish. Shared by the 3D cards and the panel. */
export function drawSuit(g: CanvasRenderingContext2D, suit: number, x: number, y: number, r: number) {
  g.save(); g.translate(x, y); g.scale(r, r); g.fillStyle = g.strokeStyle = SUITS[suit]; g.lineWidth = 0.22; g.lineCap = "round"; g.beginPath();
  if (suit === 0) { g.moveTo(0, 0.85); for (let i = 0; i <= 6; i++) { const a = Math.PI + (i / 6) * Math.PI; g.lineTo(Math.cos(a) * 0.95, Math.sin(a) * 0.95 + 0.05); } g.closePath(); g.fill(); }
  else if (suit === 1) { g.moveTo(0, -0.6); g.lineTo(0, 0.85); g.moveTo(-0.4, -0.25); g.lineTo(0.4, -0.25); g.stroke(); g.beginPath(); g.arc(0, 0.1, 0.75, 0.3, Math.PI - 0.3); g.stroke(); g.beginPath(); g.arc(0, -0.78, 0.2, 0, 7); g.stroke(); }
  else if (suit === 2) { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? 0.42 : 1; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fill(); }
  else { g.ellipse(-0.12, 0, 0.72, 0.45, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(0.45, 0); g.lineTo(1, -0.5); g.lineTo(1, 0.5); g.closePath(); g.fill(); }
  g.restore();
}

export interface WantedCard { key: string; card: number; x: number; y: number; z: number; tilt: number; scale?: number }
/** Cards that jump out of the water onto their place. card -1 = face down. */
export class CardSet {
  private list = new Map<string, { mesh: THREE.Mesh; card: number; t: number }>();
  private geo: THREE.PlaneGeometry;
  constructor(private c: ViewCtx, private root: THREE.Group, w = 0.26) { this.geo = new THREE.PlaneGeometry(w, w * 1.46); }
  private mat(card: number) {
    return this.c.sheets.material(`card:${card}`, 208, 304, (g) => {
      g.scale(2, 2);
      g.fillStyle = card < 0 ? PAL.sea : PAL.cream; g.beginPath(); g.roundRect(0, 0, 104, 152, 14); g.fill();
      if (card < 0) { g.strokeStyle = PAL.brass; g.lineWidth = 6; g.beginPath(); g.roundRect(10, 10, 84, 132, 8); g.stroke(); drawSuit(g, 3, 52, 76, 26); }
      else { g.strokeStyle = cardColor(card); g.lineWidth = 4; g.beginPath(); g.roundRect(3, 3, 98, 146, 12); g.stroke(); label(g, cardLabel(card), 52, 47, 74, cardColor(card), 88); drawSuit(g, cardSuit(card), 52, 113, 27); }
    });
  }
  sync(want: WantedCard[], dt: number, splash?: (x: number, y: number, z: number) => void) {
    for (const [k, o] of this.list) if (!want.some((w) => w.key === k && w.card === o.card)) { o.mesh.removeFromParent(); this.list.delete(k); }
    for (const w of want) {
      let o = this.list.get(w.key);
      if (!o) { o = { mesh: new THREE.Mesh(this.geo, this.mat(w.card)), card: w.card, t: 0 }; this.root.add(o.mesh); this.list.set(w.key, o); splash?.(w.x, w.y, w.z); }
      o.t = Math.min(1, o.t + dt * 2.2);
      const k = ease(o.t);
      o.mesh.position.set(w.x * k, w.y + Math.sin(o.t * Math.PI) * 0.8, w.z * k); o.mesh.rotation.set(w.tilt, (1 - k) * 7, 0); o.mesh.scale.setScalar(w.scale ?? 1);
    }
  }
  dispose() { this.geo.dispose(); }
}
