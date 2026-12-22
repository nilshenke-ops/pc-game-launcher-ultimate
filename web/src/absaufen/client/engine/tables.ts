// The moving parts of the eight games. Every view only plays back what the server already decided.
import * as THREE from "three";
import { BOILER, CANNON, CRABS, DICE, type GameId } from "../../shared/balance";
import type { TableSpot } from "../../shared/level";
import type { TableState } from "../../shared/protocol";
import { de, factor } from "../i18n/de";
import type { Assets } from "./assets";
import { PAL, TextSprite, type SolidMaterial } from "./materials";
import type { Fx } from "./fx";

export interface ViewCtx { assets: Assets; mat: SolidMaterial; fx: Fx; sound(name: string, at?: THREE.Vector3, o?: { gain?: number; rate?: number }): void; name(pid: string): string; }
const V = new THREE.Vector3();
const ease = (x: number) => 1 - (1 - x) ** 3;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export abstract class TableView {
  root = new THREE.Group();
  sign: TextSprite;
  big: TextSprite;
  /** Where to look while playing, relative to the table */
  aim = new THREE.Vector3(0, 1.15, 0);
  /** How far the view steps back while playing, in metres */
  back = 0.55; lift = 0.14; /** Extra distance on narrow portrait screens */ wide = 0.5;
  protected parts: THREE.Mesh[] = [];
  protected prev = "idle";
  constructor(protected c: ViewCtx, public spot: TableSpot, signY: number, bigY: number) {
    this.root.position.set(spot.x, spot.y, spot.z);
    this.sign = new TextSprite({ size: 0.3, font: "AbsaufenDisplay, serif", back: PAL.night, border: PAL.brass, color: PAL.cream });
    this.sign.position.y = signY; this.sign.set(de.games[spot.game].name);
    this.big = new TextSprite({ size: 0.4, depthTest: false }); this.big.renderOrder = 5;
    this.big.position.y = Math.min(2.15, bigY); this.big.visible = false;
    this.root.add(this.sign, this.big);
  }
  protected add(name: string, pivot?: [number, number, number], mat: THREE.Material = this.c.mat): THREE.Mesh {
    const m = new THREE.Mesh(pivot ? this.c.assets.pivoted(name, ...pivot) : this.c.assets.geometry(name), mat);
    if (pivot) m.position.set(...pivot);
    m.castShadow = true; m.receiveShadow = true;
    this.parts.push(m); this.root.add(m);
    return m;
  }
  protected world(x: number, y: number, z: number) { return V.set(x, y, z).add(this.root.position).clone(); }
  tick(t: TableState, now: number, dt: number) {
    const entered = t.state !== this.prev;
    this.update(t, now, dt, entered);
    this.prev = t.state;
  }
  abstract update(t: TableState, now: number, dt: number, entered: boolean): void;
  /** Where the cannonball player is right now (only the cannon uses this). */
  passenger: { pid: string; pos: THREE.Vector3; spin: number } | null = null;
  dispose() { this.sign.dispose(); this.big.dispose(); this.root.removeFromParent(); }
}

class BoilerView extends TableView {
  private needle = this.add("boiler_needle", [0, 1.72, 0.45]);
  private steam = 0;
  update(t: TableState, now: number, dt: number, entered: boolean) {
    const running = t.state === "running", m = running ? Math.min(BOILER.cap, Math.exp(BOILER.growth * Math.max(0, now - t.startedAt))) : t.state === "show" ? t.multiplier ?? 1 : 1;
    const f = clamp01(Math.log(m) / Math.log(12));
    const target = 2.0 - f * 4.0 + (running ? Math.sin(now * 37) * 0.04 * (0.4 + f) : 0);
    this.needle.rotation.z += (target - this.needle.rotation.z) * Math.min(1, dt * 10);
    if (running) {
      this.big.visible = true; this.big.set(`×${factor(Math.floor(m * 100) / 100)}`, m > 5 ? PAL.coral : m > 2 ? "#FFD98A" : PAL.cream);
      this.root.position.x = this.spot.x + Math.sin(now * 61) * 0.008 * f * 2; this.root.position.z = this.spot.z + Math.cos(now * 53) * 0.008 * f * 2;
      this.steam += dt * (3 + f * 22);
      while (this.steam > 1) { this.steam--; this.c.fx.puff(this.world(0.92, 2.55, -0.2), 0.2 + f * 0.3, 0.8 + f, "#DDEBE6"); }
    } else this.root.position.set(this.spot.x, this.spot.y, this.spot.z);
    if (entered && t.state === "show") {
      this.big.set(`×${factor(t.multiplier ?? 1)}`, PAL.coral);
      for (let i = 0; i < 26; i++) this.c.fx.puff(this.world(Math.sin(i) * 0.5, 1.7 + Math.cos(i * 2) * 0.4, Math.cos(i) * 0.5), 0.5, 2.2, "#F3EFE2");
      this.c.fx.burst(this.world(0, 2.1, 0), 18, PAL.brass, 4);
    }
    if (t.state === "idle") this.big.visible = false;
    if (t.state === "betting") { this.big.visible = true; this.big.set(String(Math.max(1, Math.ceil(t.until - now)))); }
  }
}

class CannonView extends TableView {
  private wheel = this.add("wheel_disc", [0, 1.95, -0.55]);
  private barrel = this.add("cannon_barrel", [0, 0.72, 0.9]);
  private base = this.add("cannon_base");
  private angle = 0; private fired = false; private stop = 0;
  update(t: TableState, now: number, dt: number, entered: boolean) {
    void this.base;
    this.passenger = null;
    const e = now - t.startedAt;
    if (entered && t.state === "running") { this.fired = false; this.stop = this.angle; }
    if (t.state === "betting") { this.angle += dt * 1.5; this.big.visible = true; this.big.set(String(Math.max(1, Math.ceil(t.until - now)))); }
    else if (t.state === "running") {
      this.big.visible = false;
      // the diver sticks to the winning field; the wheel then rolls out until it stands under the pointer
      const D = CANNON.flightSeconds, base = this.stop % (Math.PI * 2), field = ((t.result! + 0.5) / 24) * Math.PI * 2;
      let delta = (field - base) % (Math.PI * 2); if (delta < 0) delta += Math.PI * 2;
      const full = 5 * Math.PI * 2 + delta, turned = (x: number) => base + full * ease(clamp01(x / (D - 0.8)));
      this.angle = turned(e);
      if (t.turn) {
        const hit = 1.9, r = 0.8, seat = (x: number) => Math.PI / 2 + turned(x) - (base + full);
        if (e < 1.2) this.passenger = { pid: t.turn, pos: this.world(0, 0.75 + Math.sin(e * 30) * 0.02, 0.35), spin: 0.9 };
        else if (e < hit) {
          const q = (e - 1.2) / (hit - 1.2), a = seat(hit);
          this.passenger = { pid: t.turn, pos: this.world(Math.cos(a) * r * q, 1.5 + (1.95 + Math.sin(a) * r - 0.6 - 1.5) * q + Math.sin(q * Math.PI) * 0.4, 0.1 - q * 0.38), spin: q * 6 };
        } else { const a = seat(e); this.passenger = { pid: t.turn, pos: this.world(Math.cos(a) * r, 1.95 + Math.sin(a) * r - 0.6, -0.28), spin: a - Math.PI / 2 }; }
        if (e >= 1.2 && !this.fired) { this.fired = true; for (let i = 0; i < 16; i++) this.c.fx.puff(this.world((Math.random() - 0.5) * 0.4, 1.8, -0.2), 0.35, 1.8, "#D8D2C2"); this.c.sound("cannon_boom", this.world(0, 1, 0)); }
      }
      this.barrel.position.z = 0.9 + (e > 1.2 && e < 1.6 ? Math.sin((e - 1.2) * 7.8) * 0.18 : 0);
    } else if (t.state === "show" && entered && t.result !== undefined) {
      this.big.visible = true;
      const f = t.result; const kind = f === 0 || f === 12 ? 2 : f < 12 ? (f % 2 ? 0 : 1) : f % 2 ? 1 : 0;
      this.big.set(de.games.cannon.picks[kind], [PAL.coral, "#6FC7BE", PAL.cream][kind]);
    } else if (t.state === "idle") { this.big.visible = false; this.angle += dt * 0.12; }
    this.wheel.rotation.z = this.angle;
  }
}

class SlotsView extends TableView {
  private lever = this.add("slot_lever", [1.08, 1.2, -0.05]);
  private reels: THREE.Mesh[][] = [];
  private offs = [0, 1.7, 3.1];
  constructor(c: ViewCtx, s: TableSpot) {
    super(c, s, 3.15, 2.62); this.back = 1; this.aim.set(0, 1.5, 0);
    for (let r = 0; r < 3; r++) this.reels.push([0, 1, 2, 3, 4].map((i) => { const m = this.add(`sym_${i}`); m.scale.setScalar(1.35); m.castShadow = false; return m; }));
  }
  update(t: TableState, now: number, dt: number, entered: boolean) {
    const e = now - t.startedAt, spinning = t.state === "running";
    const pull = spinning && e < 0.7 ? Math.sin(clamp01(e / 0.7) * Math.PI) : 0;
    this.lever.rotation.x = pull * 1.25;
    if (entered && t.state === "show") {
      if (t.result) { this.c.fx.coins(this.world(0, 0.9, 0.6), Math.min(40, 8 + t.result * 3)); this.big.visible = true; this.big.set(`×${factor(t.result)}`, "#FFD98A"); }
    }
    if (t.state === "idle") this.big.visible = false;
    for (let r = 0; r < 3; r++) {
      const stop = 1.6 + r * 1.1;
      const target = t.reels ? t.reels[r] : -1;
      if (spinning && e > 0.5 && e < stop) this.offs[r] += dt * 13;
      else if (target >= 0) { const d = target - (((this.offs[r] % 5) + 5) % 5); const w = d > 2.5 ? d - 5 : d < -2.5 ? d + 5 : d; this.offs[r] += w * Math.min(1, dt * 11); }
      else this.offs[r] += (Math.round(this.offs[r]) - this.offs[r]) * Math.min(1, dt * 8);
      for (let i = 0; i < 5; i++) {
        let y = i - (((this.offs[r] % 5) + 5) % 5); if (y > 2.5) y -= 5; if (y < -2.5) y += 5;
        const m = this.reels[r][i];
        m.visible = Math.abs(y) < 0.62;
        m.position.set(-0.52 + r * 0.52, 1.65 + y * 0.42, 0.19);
        const squash = 1.35 * (1 - Math.max(0, Math.abs(y) - 0.3) * 1.9); m.scale.set(1.35, Math.max(0.05, squash), 1.35);
        m.rotation.y = t.state === "show" && t.result ? Math.sin(now * 8) * 0.5 : 0;
      }
    }
  }
}

class CrabsView extends TableView {
  private crabs: THREE.Mesh[] = [];
  private names: TextSprite[] = [];
  constructor(c: ViewCtx, s: TableSpot) {
    super(c, s, 2.4, 1.95); this.back = 0.35; this.lift = 0.75; this.wide = 1.75; this.aim.set(0, 0.8, 0);
    ["#F2694B", "#D9A441", "#F6E7C8", "#C85C8E", "#8FB8DE"].forEach((color, i) => {
      const m = this.add("crab"); m.geometry = this.c.assets.recolored("crab", color); m.scale.setScalar(0.36);
      this.crabs.push(m);
      const n = new TextSprite({ size: 0.13 }); n.set(de.games.crabs.picks[i], color); this.names.push(n); this.root.add(n);
    });
  }
  /** Same winner and same race for everybody: the running style is derived from the start time. */
  private progress(i: number, x: number, winner: number, seed: number): number {
    const slow = i === winner ? 1 : 0.8 + 0.14 * rnd(seed + i * 3.3);
    const w = 0.05 * Math.sin(x * (7 + i * 1.7) + seed + i * 2) * Math.sin(x * Math.PI) + 0.07 * Math.sin(x * 3.1 + i * 1.9 + seed) * Math.sin(x * Math.PI);
    return clamp01((x + w) * slow);
  }
  update(t: TableState, now: number, _dt: number, entered: boolean) {
    const running = t.state === "running", x = running ? clamp01((now - t.startedAt) / (CRABS.raceSeconds - 0.7)) : t.state === "show" ? 1 : 0;
    for (let i = 0; i < 5; i++) {
      const m = this.crabs[i];
      const p = x > 0 ? this.progress(i, x, t.result ?? 0, t.startedAt) : 0;
      const move = running && x < 1 ? 1 : 0;
      m.position.set(-1.28 + p * 2.56, 0.95 + move * Math.abs(Math.sin(now * 17 + i * 2)) * 0.05, 0.6 - i * 0.29);
      m.rotation.set(0, Math.sin(now * 3 + i) * 0.1, move * Math.sin(now * 17 + i * 2) * 0.16);
      if (t.state === "show" && i === t.result) { m.position.y += Math.abs(Math.sin(now * 9)) * 0.2; m.rotation.y = now * 6; }
      this.names[i].position.set(m.position.x, m.position.y + 0.24, m.position.z);
    }
    if (entered && t.state === "show") { this.c.fx.burst(this.world(1.3, 1.2, 0.6 - (t.result ?? 0) * 0.29), 24, PAL.brass, 3); this.big.visible = true; this.big.set(de.games.crabs.picks[t.result ?? 0], "#FFD98A"); }
    if (t.state === "betting") { this.big.visible = true; this.big.set(String(Math.max(1, Math.ceil(t.until - now)))); }
    if (running || t.state === "idle") this.big.visible = false;
  }
  override dispose() { for (const n of this.names) n.dispose(); super.dispose(); }
}

const FACE_UP: THREE.Quaternion[] = (() => {
  const n = [null, [0, 1, 0], [0, 0, 1], [1, 0, 0], [-1, 0, 0], [0, 0, -1], [0, -1, 0]];
  return n.map((a) => (a ? new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(...(a as [number, number, number])), new THREE.Vector3(0, 1, 0)) : new THREE.Quaternion()));
})();
class DiceView extends TableView {
  private octo = this.add("octopus");
  private dice: THREE.Mesh[] = [];
  private q = new THREE.Quaternion(); private e = new THREE.Euler();
  private rattled = 0;
  constructor(c: ViewCtx, s: TableSpot) {
    super(c, s, 3.0, 2.45);
    this.octo.position.set(0, 0.1, -1.75); this.octo.scale.setScalar(1.05);
    for (let i = 0; i < DICE.count; i++) this.dice.push(this.add("die"));
  }
  update(t: TableState, now: number, _dt: number, entered: boolean) {
    const e = now - t.startedAt, rolling = t.state === "running";
    this.octo.position.y = 0.1 + Math.sin(now * 1.6) * 0.04 + (rolling && e < 0.8 ? Math.sin(e * 4) * 0.35 : 0);
    this.octo.scale.set(1.05 + Math.sin(now * 1.6) * 0.02, 1.05 - Math.sin(now * 1.6) * 0.03, 1.05); this.octo.rotation.y = Math.sin(now * 0.7) * 0.15;
    if (entered && rolling) this.rattled = 0;
    let settled = 0;
    for (let i = 0; i < this.dice.length; i++) {
      const m = this.dice[i], a = (i / 8) * Math.PI * 2 + 0.2, R = i % 2 ? 0.42 : 0.72;
      const land = 1.1 + i * 0.5;
      if ((rolling || t.state === "show") && t.dice) {
        const k = clamp01((e - 0.35 - i * 0.05) / (land - 0.35)), sd = t.startedAt + i;
        const x = Math.cos(a) * R * ease(k), z = Math.sin(a) * R * ease(k) - 1.3 * (1 - ease(k));
        const bounce = Math.abs(Math.cos(k * Math.PI * 2.5)) * (1 - k) * 1.0;
        m.position.set(x, 1.11 + bounce, z);
        const spin = (1 - k) * 14;
        this.q.setFromEuler(this.e.set(spin * (rnd(sd) + 0.4), spin * rnd(sd + 2), spin * (rnd(sd + 5) - 0.5)));
        m.quaternion.setFromAxisAngle(V.set(0, 1, 0), rnd(sd + 7) * 6.28).multiply(this.q).multiply(FACE_UP[t.dice[i]]);
        if (e > land) settled++;
      } else { m.position.set(Math.cos(a) * 0.5, 1.11, Math.sin(a) * 0.5); }
    }
    if (rolling && settled > this.rattled) { this.rattled = settled; this.c.sound("die_land", this.world(0, 1, 0)); }
    if (rolling || t.state === "show") {
      this.big.visible = settled > 0;
      const sum = (t.dice ?? []).slice(0, t.state === "show" ? 8 : settled).reduce((p, c) => p + c, 0);
      this.big.set(de.table.sum.replace("{n}", String(sum)), t.state === "show" ? "#FFD98A" : PAL.cream);
    } else if (t.state === "betting") { this.big.visible = true; this.big.set(String(Math.max(1, Math.ceil(t.until - now)))); } else this.big.visible = false;
  }
}

class ChestsView extends TableView {
  private lids: THREE.Mesh[] = []; private open: number[] = [];
  private puffer = this.add("puffer");
  private seen = 0; private puff = 0;
  constructor(c: ViewCtx, s: TableSpot) {
    super(c, s, 2.35, 1.95); this.lift = 0.3; this.wide = 1.5;
    for (let i = 0; i < 6; i++) {
      const b = this.add("chest_base"); b.position.set((i - 2.5) * 0.52, 0.86, 0.12);
      const l = this.add("chest_lid", [0, 0.2, -0.17]); l.position.set((i - 2.5) * 0.52, 1.06, -0.05);
      this.lids.push(l); this.open.push(0);
    }
    this.puffer.visible = false;
  }
  update(t: TableState, now: number, dt: number, entered: boolean) {
    const n = t.opened ?? 0, bad = t.result === -1;
    if (n > this.seen) { for (let i = this.seen; i < n; i++) this.c.fx.coins(this.world((i - 2.5) * 0.52, 1.2, 0.1), 7); }
    this.seen = n;
    if (entered && t.state === "show" && bad) { this.puff = 1; this.c.fx.burst(this.world((n - 2.5) * 0.52, 1.3, 0.1), 20, "#F1C155", 3); }
    for (let i = 0; i < 6; i++) {
      const want = t.state !== "idle" && (i < n || (bad && i === n)) ? 1 : 0;
      this.open[i] += (want - this.open[i]) * Math.min(1, dt * 9);
      this.lids[i].rotation.x = -1.75 * this.open[i] + (t.state === "running" && i === n ? Math.sin(now * 14) * 0.05 : 0);
    }
    if (t.state === "idle") this.puff = 0;
    this.puffer.visible = this.puff > 0;
    if (this.puff > 0) { this.puff += dt; const k = Math.min(1, (this.puff - 1) * 4); this.puffer.position.set((n - 2.5) * 0.52, 1.15 + Math.sin(now * 6) * 0.05 + k * 0.25, 0.15); this.puffer.scale.setScalar(0.15 + k * 0.75 + Math.sin(now * 20) * 0.02); }
    this.big.visible = t.state !== "idle";
    if (t.state === "running") this.big.set(n ? `×${factor([1.16, 1.45, 1.94, 2.91, 5.82][n - 1])}` : "?"); else if (t.state === "show") this.big.set(bad ? "Pffft!" : `×${factor(t.result ?? 1)}`, bad ? PAL.coral : "#FFD98A");
  }
}

const SUITS = ["#F2694B", "#10202B", "#C85C8E", "#2F7F79"];
export const cardLabel = (c: number) => ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "B", "D", "K"][c % 13];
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
class BlackjackView extends TableView {
  private octo = this.add("octopus");
  private cards: { mesh: THREE.Mesh; card: number; t: number; dealer: boolean; i: number }[] = [];
  private geo = new THREE.PlaneGeometry(0.26, 0.38);
  private tex = new Map<number, THREE.CanvasTexture>();
  constructor(c: ViewCtx, s: TableSpot) {
    super(c, s, 2.75, 2.35); this.back = 0.1; this.lift = 0.5; this.aim.set(0, 0.95, 0.1);
    this.octo.position.set(0, 0.15, -1.55); this.octo.scale.setScalar(0.95);
  }
  private texture(card: number): THREE.CanvasTexture {
    let t = this.tex.get(card);
    if (t) return t;
    const c = document.createElement("canvas"); c.width = 104; c.height = 152;
    const g = c.getContext("2d")!;
    g.fillStyle = card < 0 ? PAL.sea : PAL.cream; g.beginPath(); g.roundRect(0, 0, 104, 152, 14); g.fill();
    if (card < 0) { g.strokeStyle = PAL.brass; g.lineWidth = 6; g.beginPath(); g.roundRect(10, 10, 84, 132, 8); g.stroke(); drawSuit(g, 3, 52, 76, 26); }
    else { g.fillStyle = cardColor(card); g.font = "700 46px AbsaufenText, sans-serif"; g.textAlign = "center"; g.fillText(cardLabel(card), 52, 54); drawSuit(g, cardSuit(card), 52, 104, 27); }
    t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; this.tex.set(card, t);
    return t;
  }
  update(t: TableState, now: number, dt: number) {
    this.octo.position.y = 0.15 + Math.sin(now * 1.4) * 0.04; this.octo.rotation.z = Math.sin(now * 0.9) * 0.05;
    const want: { card: number; dealer: boolean; i: number }[] = [];
    if (t.state !== "idle") {
      (t.hand ?? []).forEach((card, i) => want.push({ card, dealer: false, i }));
      (t.dealer ?? []).forEach((card, i) => want.push({ card, dealer: true, i }));
      if (t.dealer?.length === 1) want.push({ card: -1, dealer: true, i: 1 });
    }
    for (const c of this.cards.slice()) if (!want.some((w) => w.dealer === c.dealer && w.i === c.i && w.card === c.card)) { c.mesh.removeFromParent(); (c.mesh.material as THREE.Material).dispose(); this.cards.splice(this.cards.indexOf(c), 1); }
    for (const w of want) if (!this.cards.some((c) => w.dealer === c.dealer && w.i === c.i)) {
      const mesh = new THREE.Mesh(this.geo, new THREE.MeshBasicMaterial({ map: this.texture(w.card), transparent: true, side: THREE.DoubleSide }));
      this.root.add(mesh); this.cards.push({ mesh, ...w, t: 0 });
      for (let i = 0; i < 6; i++) this.c.fx.drop(this.world((Math.random() - 0.5) * 0.4, 1.1, (Math.random() - 0.5) * 0.4), 2.2);
    }
    for (const c of this.cards) {
      c.t = Math.min(1, c.t + dt * 2.2);
      const k = ease(c.t), x = (c.i - 1) * 0.3, z = c.dealer ? -0.62 : 0.62;
      c.mesh.position.set(x * k, 1.05 + Math.sin(c.t * Math.PI) * 0.9 + 0.12 * k, z * k);
      c.mesh.rotation.set(-0.95, (1 - k) * 7, 0);
    }
    this.big.visible = t.state === "show";
    if (t.state === "show") this.big.set((t.result ?? 0) > 1 ? `×${factor(t.result ?? 0)}` : t.result === 1 ? "=" : "Krake!", (t.result ?? 0) > 1 ? "#FFD98A" : PAL.coral);
  }
  override dispose() { for (const c of this.cards) (c.mesh.material as THREE.Material).dispose(); for (const x of this.tex.values()) x.dispose(); this.geo.dispose(); super.dispose(); }
}

class AllinView extends TableView {
  private button = this.add("allin_button", [0, 1.2, 0]);
  update(t: TableState, now: number, dt: number, entered: boolean) {
    const ready = t.state === "betting" || (t.state === "running" && t.result === undefined), down = (t.pressed?.length ?? 0) > 0 || t.used ? 1 : 0;
    this.button.position.y += (1.2 - down * 0.12 - this.button.position.y) * Math.min(1, dt * 16);
    this.button.scale.setScalar(ready ? 1 + Math.sin(now * 12) * 0.05 : 1);
    if (t.state === "betting") { this.big.visible = true; this.big.set(String(Math.max(1, Math.ceil(t.until - now))), PAL.coral); }
    else if (t.state === "running") { this.big.visible = true; if (t.result === undefined) this.big.set("JETZT!", PAL.coral); else { this.big.set("…"); if (Math.random() < dt * 30) this.c.fx.drop(this.world((Math.random() - 0.5) * 6, 2.8, (Math.random() - 0.5) * 6), 1); } }
    else if (t.state === "show") {
      if (entered) {
        if (t.result === 1) this.c.fx.coins(this.world(0, 2, 0), 60);
        else if (t.result === 0) for (let i = 0; i < 70; i++) this.c.fx.drop(this.world((Math.random() - 0.5) * 3, 2.4 + Math.random(), (Math.random() - 0.5) * 3), 4);
      }
      this.big.visible = t.result !== undefined; if (t.result !== undefined) this.big.set(t.result === 1 ? "×2,2" : "Platsch!", t.result === 1 ? "#FFD98A" : "#8FD6D2");
    } else this.big.visible = false;
  }
}

export function makeView(c: ViewCtx, s: TableSpot): TableView {
  switch (s.game as GameId) {
    case "boiler": return new BoilerView(c, s, 2.95, 3.0);
    case "cannon": return new CannonView(c, s, 3.0, 2.4);
    case "slots": return new SlotsView(c, s);
    case "crabs": return new CrabsView(c, s);
    case "dice": return new DiceView(c, s);
    case "chests": return new ChestsView(c, s);
    case "blackjack": return new BlackjackView(c, s);
    default: return new AllinView(c, s, 2.5, 1.85);
  }
}
