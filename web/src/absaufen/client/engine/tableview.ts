// What every table shares: sign, big number, betting console with what lies on the table, canvas felts and cards.
import * as THREE from "three";
import { COLORS } from "../../shared/balance";
import { TABLE_SOLID, type TableSpot } from "../../shared/level";
import type { TableState } from "../../shared/protocol";
import { fmt, gameName, money, T } from "../i18n";
import { primitive, type Assets } from "./assets";
import { PAL, TextSprite, type SolidMaterial } from "./materials";
import type { Fx } from "./fx";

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
  geometry(g: THREE.BufferGeometry) { this.geos.push(g); return g; }
  dispose() { for (const t of this.tex.values()) t.dispose(); for (const m of this.mats.values()) m.dispose(); for (const m of this.chipMats) m?.dispose(); for (const g of this.geos) g.dispose(); this.chip.dispose(); this.tex.clear(); this.mats.clear(); }
}
function canvasTexture(w: number, h: number, draw: Draw) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d")!, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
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
    this.tex = new THREE.CanvasTexture(c); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: this.tex, toneMapped: false, transparent: true }));
  }
  show(key: string, draw: Draw) { if (key === this.key) return; this.key = key; this.g.clearRect(0, 0, this.px, this.py); draw(this.g, this.px, this.py); this.tex.needsUpdate = true; }
  dispose() { this.tex.dispose(); this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); }
}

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
  private screen = new Board(0.21, 0.2, 168, 160);
  private boards: { dispose(): void }[] = [];
  constructor(protected c: ViewCtx, public spot: TableSpot, signY: number, bigY: number) {
    this.root.position.set(spot.x, spot.y, spot.z);
    this.sign = new TextSprite({ size: 0.3, font: "AbsaufenDisplay, serif", back: PAL.night, border: PAL.brass, color: PAL.cream });
    this.sign.position.y = signY; this.sign.set(gameName(spot.game));
    this.big = new TextSprite({ size: 0.4, depthTest: false }); this.big.renderOrder = 5;
    this.big.position.y = Math.min(2.15, bigY); this.big.visible = false;
    this.who = new TextSprite({ size: 0.17 }); this.who.position.set(0, Math.min(2.62, signY - 0.3), 0.1); this.who.visible = false;
    this.root.add(this.sign, this.big, this.who);
    if (spot.game !== "allin") {
      const [hx, hz, dz] = TABLE_SOLID[spot.game], k = new THREE.Group(), body = new THREE.Mesh(c.assets.geometry("bet_console"), c.mat);
      this.screen.mesh.position.set(-0.1, 1.026, 0.012); this.screen.mesh.rotation.x = -Math.PI / 2 + 0.5;
      k.add(body, this.screen.mesh); k.position.set(hx + 0.1, 0, dz + hz + 0.1); k.rotation.y = -0.35; this.root.add(k);
    }
    this.boards.push(this.screen);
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
  /** A printed sheet lying on the table (or standing, with `up`). */
  protected felt(key: string, w: number, d: number, px: number, draw: Draw, up = false): THREE.Mesh {
    const m = new THREE.Mesh(this.c.sheets.geometry(new THREE.PlaneGeometry(w, d)), this.c.sheets.material(`${this.spot.game}:${key}`, px, Math.round((px * d) / w), draw));
    if (!up) m.rotation.x = -Math.PI / 2;
    this.root.add(m);
    return m;
  }
  /** The same model many times in one draw call. */
  protected many(name: string, n: number) { const m = new THREE.InstancedMesh(this.c.assets.geometry(name), this.c.mat, n); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.castShadow = true; this.keep(m); this.root.add(m); return m; }
  /** Little stakes in the colour of the person who put them there. */
  private stakes: THREE.Mesh[] = [];
  protected chips(list: { x: number; y: number; z: number; pid: string }[]) {
    while (this.stakes.length < list.length) { const m = new THREE.Mesh(this.c.sheets.chip, this.c.sheets.chipMaterial(0)); this.stakes.push(m); this.root.add(m); }
    this.stakes.forEach((m, i) => { const s = list[i]; m.visible = !!s; if (s) { m.position.set(s.x, s.y, s.z); m.material = this.c.sheets.chipMaterial(this.c.color(s.pid)); } });
  }
  protected countdown(t: TableState, now: number) { this.big.visible = true; this.big.set(String(Math.max(1, Math.ceil(t.until - now)))); }
  protected world(x: number, y: number, z: number) { return V.set(x, y, z).add(this.root.position).clone(); }
  tick(t: TableState, now: number, dt: number) {
    const entered = t.state !== this.prev;
    this.update(t, now, dt, entered);
    this.prev = t.state;
    this.console(t);
  }
  /** The console and the line above the table repeat what the server booked, nothing else. */
  private console(t: TableState) {
    const byPid = new Map<string, { bet: number; paid: number; done: boolean }>();
    for (const b of t.bets) { const e = byPid.get(b.pid) ?? { bet: 0, paid: 0, done: true }; e.bet += b.amount; e.paid += b.paid ?? 0; e.done &&= b.paid !== undefined; byPid.set(b.pid, e); }
    const rows = [...byPid].map(([pid, e]) => ({ name: this.c.name(pid), pid, ...e }));
    const key = rows.map((r) => `${r.pid}${r.bet}/${r.paid}${r.done}`).join() + `|${t.limit}|${t.boosts}|${t.used}`;
    this.screen.show(key, (g, w, h) => {
      g.fillStyle = "#0B2C33"; g.beginPath(); g.roundRect(0, 0, w, h, 14); g.fill();
      if (!rows.length) { label(g, T.table.limit.replace(" {amount}", "").replace("{amount}", ""), w / 2, 40, 24, "#9CC9C4", w - 16); label(g, t.limit ? money(t.limit) : "∞", w / 2, 88, 40, t.boosts ? "#FFE27A" : PAL.cream, w - 16); if (t.boosts) label(g, "⚡".repeat(t.boosts), w / 2, 132, 26, "#FFE27A"); return; }
      rows.slice(0, 4).forEach((r, i) => {
        const y = 22 + i * 38;
        g.fillStyle = COLORS[this.c.color(r.pid)]; g.beginPath(); g.arc(18, y, 9, 0, 7); g.fill();
        g.font = TEXT(27); g.textAlign = "right"; g.textBaseline = "middle"; g.fillStyle = r.done ? (r.paid > r.bet ? GOLD : r.paid ? PAL.cream : "#FF9C85") : PAL.cream;
        g.fillText(money(r.done ? r.paid : r.bet), w - 10, y + 2, w - 46);
      });
    });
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
    return this.c.sheets.material(`card:${card}`, 104, 152, (g) => {
      g.fillStyle = card < 0 ? PAL.sea : PAL.cream; g.beginPath(); g.roundRect(0, 0, 104, 152, 14); g.fill();
      if (card < 0) { g.strokeStyle = PAL.brass; g.lineWidth = 6; g.beginPath(); g.roundRect(10, 10, 84, 132, 8); g.stroke(); drawSuit(g, 3, 52, 76, 26); }
      else { label(g, cardLabel(card), 52, 38, 48, cardColor(card)); drawSuit(g, cardSuit(card), 52, 104, 27); }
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
