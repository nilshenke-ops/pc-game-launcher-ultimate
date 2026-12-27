// The moving parts of the first eight games. Every view only plays back what the server already decided.
import * as THREE from "three";
import { ALLIN, BOILER, CANNON, CHESTS, CRABS, DICE } from "../../shared/balance";
import type { TableSpot } from "../../shared/level";
import type { TableState } from "../../shared/protocol";
import { BLACK_Z, blackHand, FIELDS } from "../../shared/spots";
import { handInfo } from "../../server/games/blackjack";
import { factor, fmt, short, T } from "../i18n";
import { merge, primitive } from "./assets";
import { PAL, TextSprite } from "./materials";
import { CardSet, clamp01, ease, GOLD, rnd, TableView, throwDie, type ViewCtx, type WantedCard } from "./tableview";
import { NEW_VIEWS } from "./tables2";

export type { TableView, ViewCtx } from "./tableview";

class BoilerView extends TableView {
  private needle = this.add("boiler_needle", [0, 1.72, 0.45]);
  private steam = 0; private whistle = 0; private heat = this.glow();
  /** The boiler gets red-hot from inside. */
  private glow() {
    const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!, r = g.createRadialGradient(64, 64, 8, 64, 64, 64); r.addColorStop(0, "#FF7A2E"); r.addColorStop(0.55, "#E8341E88"); r.addColorStop(1, "#E8341E00"); g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    const t = this.keep(new THREE.CanvasTexture(c)), m = this.keep(new THREE.SpriteMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false })), s = new THREE.Sprite(m); s.position.set(0, 1.75, 0.5); s.scale.setScalar(2.6); this.root.add(s); return m;
  }
  update(t: TableState, now: number, dt: number, entered: boolean) {
    const running = t.state === "running", m = running ? Math.min(BOILER.cap, Math.exp(BOILER.growth * Math.max(0, now - t.startedAt))) : t.state === "show" ? t.multiplier ?? 1 : 1;
    const f = clamp01(Math.log(m) / Math.log(12));
    const target = 2.0 - f * 4.0 + (running ? Math.sin(now * 37) * 0.04 * (0.4 + f) : 0);
    this.heat.opacity += ((running ? f * (0.75 + 0.2 * Math.sin(now * (6 + f * 14))) : 0) - this.heat.opacity) * Math.min(1, dt * 6);
    if (running && m > 1.3 && now > this.whistle) { this.whistle = now + 0.75 - f * 0.45; this.c.sound("kettle", this.world(0, 2.4, 0), { gain: 0.25 + f * 0.5, rate: 0.8 + f * 0.9 }); }
    this.needle.rotation.z += (target - this.needle.rotation.z) * Math.min(1, dt * 10);
    if (running) {
      this.big.visible = true; this.big.set(`×${factor(Math.floor(m * 100) / 100)}`, m > 5 ? PAL.coral : m > 2 ? GOLD : PAL.cream);
      this.root.position.x = this.spot.x + Math.sin(now * 61) * 0.02 * f; this.root.position.z = this.spot.z + Math.cos(now * 53) * 0.02 * f;
      this.steam += dt * (3 + f * 22);
      while (this.steam > 1) { this.steam--; this.c.fx.puff(this.world(0.92, 2.55, -0.2), 0.2 + f * 0.3, 0.8 + f, "#DDEBE6"); }
    } else this.root.position.set(this.spot.x, this.spot.y, this.spot.z);
    if (entered && t.state === "show") {
      this.big.set(`×${factor(t.multiplier ?? 1)}`, PAL.coral);
      for (let i = 0; i < 26; i++) this.c.fx.puff(this.world(Math.sin(i) * 0.5, 1.7 + Math.cos(i * 2) * 0.4, Math.cos(i) * 0.5), 0.5, 2.2, "#F3EFE2");
      this.c.fx.burst(this.world(0, 2.1, 0), 18, PAL.brass, 4);
    }
    if (t.state === "idle") this.big.visible = false;
    if (t.state === "betting") { this.countdown(t, now); }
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
    if (t.state === "betting") { this.angle += dt * 1.5; this.countdown(t, now); }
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
      this.big.set(T.picks.cannon![kind], [PAL.coral, "#6FC7BE", PAL.cream][kind]);
    } else if (t.state === "idle") { this.big.visible = false; this.angle += dt * 0.12; }
    this.wheel.rotation.z = this.angle;
  }
}

class SlotsView extends TableView {
  private lever = this.add("slot_lever", [1.08, 1.2, -0.05]);
  private reels: THREE.Mesh[][] = [];
  private offs = [0, 1.7, 3.1];
  private speeds = [13, 13, 13]; private spin = -1; private mix = false;
  constructor(c: ViewCtx, s: TableSpot) {
    super(c, s, 3.15, 2.62); this.back = 1; this.aim.set(0, 1.5, 0);
    for (let r = 0; r < 3; r++) this.reels.push([0, 1, 2, 3, 4].map((i) => { const m = this.add(`sym_${i}`); m.scale.setScalar(1.35); m.castShadow = false; return m; }));
  }
  update(t: TableState, now: number, dt: number, entered: boolean) {
    const e = now - t.startedAt, spinning = t.state === "running";
    const pull = spinning && e < 0.7 ? Math.sin(clamp01(e / 0.7) * Math.PI) : 0;
    this.lever.rotation.x = Math.max(pull, this.moved("go")) * 1.25;
    if (entered && t.state === "show") {
      if (t.result) { this.c.fx.coins(this.world(0, 0.9, 0.6), Math.min(40, 8 + t.result * 3)); this.big.visible = true; this.big.set(`×${short(t.result)}`, GOLD); }
    }
    if (t.state === "idle") this.big.visible = false;
    // every pull mixes the three reels anew: after a row of three they must not run in step and show the same picture
    if (spinning && this.spin !== t.startedAt) { this.spin = t.startedAt; this.speeds = [0, 1, 2].map((r) => 10 + r * 2.3 + Math.random() * 3); this.mix = true; }
    if (this.mix && e > 0.3) { this.mix = false; this.offs = this.offs.map(() => Math.random() * 5); }
    for (let r = 0; r < 3; r++) {
      const stop = 1.6 + r * 1.1;
      const target = t.reels ? t.reels[r] : -1;
      // nothing moves towards the result before its reel stops: it would give the outcome away
      if (spinning && e < stop) { if (e > 0.3) this.offs[r] += dt * this.speeds[r]; }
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
      const n = new TextSprite({ size: 0.15, depthTest: false }); n.renderOrder = 6; n.set(T.picks.crabs![i], color); this.names.push(n); this.root.add(n);
    });
  }
  /** Same winner and same race for everybody: the running style is derived from the start time. */
  private progress(i: number, x: number, winner: number, seed: number): number {
    // everybody gets the same kind of wobble; who is really fastest only shows on the last metre
    const late = x ** 5, slow = i === winner ? 1 : 1 - (0.05 + 0.13 * rnd(seed + i * 3.3)) * late, hump = Math.sin(x * Math.PI);
    const w = hump * (0.085 * Math.sin(x * (6 + 3 * rnd(seed + i)) + seed * 1.7 + i * 2.4) + 0.05 * Math.sin(x * 13 + i * 1.9 + seed));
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
      this.names[i].position.set(m.position.x, m.position.y + 0.22 + i * 0.075, m.position.z); // the lanes further back carry their names higher: none lies on another
    }
    if (entered && t.state === "show") { this.c.fx.burst(this.world(1.3, 1.2, 0.6 - (t.result ?? 0) * 0.29), 24, PAL.brass, 3); this.big.visible = true; this.big.set(T.picks.crabs![t.result ?? 0], GOLD); }
    if (t.state === "betting") { this.countdown(t, now); }
    if (running || t.state === "idle") this.big.visible = false;
    this.chips(t.state === "idle" ? [] : t.bets.map((b) => { const f = FIELDS.crabs![b.pick]; return { x: f.x - 0.2, y: 0.96, z: f.z, pid: b.pid, amount: b.amount }; }));
  }
  override dispose() { for (const n of this.names) n.dispose(); super.dispose(); }
}

class DiceView extends TableView {
  private octo = this.add("octopus");
  private dice: THREE.Mesh[] = [];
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
        throwDie(m, t.dice[i], k, sd, Math.cos(a) * R, 1.11, Math.sin(a) * R, -1.3);
        if (e > land) settled++;
      } else this.shaken(m, Math.cos(a) * 0.5, 1.11, Math.sin(a) * 0.5, i, this.moved("go"), now);
    }
    if (rolling && settled > this.rattled) { this.rattled = settled; this.c.sound("die_land", this.world(0, 1, 0)); }
    if (rolling || t.state === "show") {
      this.big.visible = settled > 0;
      const sum = (t.dice ?? []).slice(0, t.state === "show" ? 8 : settled).reduce((p, c) => p + c, 0);
      this.big.set(fmt(T.table.sum, { n: String(sum) }), t.state === "show" ? GOLD : PAL.cream);
    } else if (t.state === "betting") { this.countdown(t, now); } else this.big.visible = false;
    this.chips(t.state === "idle" ? [] : t.bets.map((b) => { const f = FIELDS.dice![b.pick]; return { x: f.x, y: f.y + 0.015, z: f.z, pid: b.pid, amount: b.amount }; }));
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
    if (t.state === "running") this.big.set(n ? `×${short(CHESTS.factors[n - 1])}` : "?"); else if (t.state === "show") this.big.set(bad ? T.shout.puffer : `×${factor(t.result ?? 1)}`, bad ? PAL.coral : GOLD);
  }
}

class BlackjackView extends TableView {
  private octo = this.add("octopus");
  private cards = this.keep(new CardSet(this.c, this.root));
  private sums = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(() => this.text(0.17));
  constructor(c: ViewCtx, s: TableSpot) {
    super(c, s, 2.75, 2.35); this.back = 0.1; this.lift = 0.5; this.aim.set(0, 0.95, 0.1);
    this.octo.position.set(0, 0.15, -1.55); this.octo.scale.setScalar(0.95);
  }
  update(t: TableState, now: number, dt: number) {
    this.octo.position.y = 0.15 + Math.sin(now * 1.4) * 0.04; this.octo.rotation.z = Math.sin(now * 0.9) * 0.05;
    const want: WantedCard[] = [], hands = t.state === "idle" ? [] : t.hands ?? [], dealer = t.state === "idle" ? [] : t.dealer ?? [], n = hands.length, wide = Math.min(0.8, 2.7 / Math.max(1, n));
    hands.forEach((h, j) => {
      const cx = (j - (n - 1) / 2) * wide, step = Math.min(0.24, (wide - 0.2) / Math.max(2, h.cards.length)), on = t.state === "running" && t.active === j;
      h.cards.forEach((card, i) => want.push({ key: `${j}:${i}`, card, x: cx + (i - (h.cards.length - 1) / 2) * step, y: 1.1 + i * 0.004 + (on ? 0.1 + Math.sin(now * 4) * 0.02 : 0), z: 0.6 + i * 0.006, tilt: -0.95 }));
      const s = this.sums[j + 1];
      if (s) { s.visible = true; s.position.set(cx, 1.42, 0.52); s.set(`${this.c.name(t.bets[h.bet]?.pid ?? "")} ${handInfo(h.cards).sum}${h.factor !== undefined ? (h.factor > 1 ? ` ×${short(h.factor)}` : h.factor === 1 ? ` ${T.shout.push}` : "") : ""}`.trim(), h.factor !== undefined ? (h.factor > 1 ? GOLD : h.factor ? PAL.cream : PAL.coral) : on ? GOLD : PAL.cream); }
    });
    dealer.forEach((card, i) => want.push({ key: `d${i}`, card, x: (i - (dealer.length - 1) / 2) * 0.26, y: 1.16, z: -0.62, tilt: -0.95 }));
    if (dealer.length === 1) want.push({ key: "d1", card: -1, x: 0.28, y: 1.16, z: -0.62, tilt: -0.95 });
    for (let j = n + 1; j < this.sums.length; j++) this.sums[j].visible = false;
    const d = this.sums[0]; d.visible = dealer.length > 0; if (dealer.length) { d.position.set(0, 1.5, -0.72); d.set(String(handInfo(dealer).sum), "#C9E8E2"); }
    this.cards.sync(want, dt, () => { for (let i = 0; i < 5; i++) this.c.fx.drop(this.world((Math.random() - 0.5) * 0.4, 1.1, (Math.random() - 0.5) * 0.4), 2.2); });
    this.big.visible = t.state === "betting"; if (t.state === "betting") this.countdown(t, now);
    // the stakes lie in front of the cards; before they are dealt side by side
    this.chips(t.state === "idle" ? [] : n ? hands.map((h, j) => ({ x: blackHand(j, n), y: 0.955, z: BLACK_Z, pid: t.bets[h.bet]?.pid ?? "", amount: t.bets[h.bet]?.amount ?? 0 })) : t.bets.map((b, i) => ({ x: (i - (t.bets.length - 1) / 2) * 0.4, y: 0.955, z: BLACK_Z, pid: b.pid, amount: b.amount })));
  }
}

class AllinView extends TableView {
  /** One long bar for everybody: the crew hangs on to it together. */
  private bar = this.lever();
  private lever() {
    const at = (x: number, y: number, z: number, rx = 0, rz = 0) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, 0, rz)).setPosition(x, y, z), rod = (r: number, h: number, c: string, m: THREE.Matrix4, k: "matte" | "brass" = "matte") => ({ geo: primitive(new THREE.CylinderGeometry(r, r, h, 14), c, k), matrix: m });
    const m = new THREE.Mesh(this.c.sheets.shared("gear:allin", () => merge([rod(0.075, 1.5, "#F2694B", at(0, 0, 0.62, 0, Math.PI / 2)), ...[-0.76, 0, 0.76].map((x) => rod(0.1, 0.07, PAL.brass, at(x, 0, 0.62, 0, Math.PI / 2), "brass")), ...[-0.42, 0.42].map((x) => rod(0.045, 0.66, PAL.brass, at(x, 0, 0.3, Math.PI / 2), "brass")), rod(0.16, 1.04, "#7A2E22", at(0, 0, 0, 0, Math.PI / 2))])), this.c.mat);
    m.position.set(0, 1.5, -0.1); m.castShadow = true; this.root.add(m); return m;
  }
  update(t: TableState, now: number, dt: number, entered: boolean) {
    const ready = t.state === "betting" || (t.state === "running" && t.result === undefined), down = (t.pressed?.length ?? 0) > 0 || t.used ? 1 : Math.max(this.moved("go"), this.moved("press")) * 0.6;
    this.bar.rotation.x += (down * 0.62 + (ready && !down ? Math.sin(now * 12) * 0.05 : 0) - this.bar.rotation.x) * Math.min(1, dt * 14);
    if (t.state === "betting") { this.big.visible = true; this.big.set(String(Math.max(1, Math.ceil(t.until - now))), PAL.coral); }
    else if (t.state === "running") { this.big.visible = true; if (t.result === undefined) this.big.set(T.shout.now, PAL.coral); else { this.big.set("…"); if (Math.random() < dt * 30) this.c.fx.drop(this.world((Math.random() - 0.5) * 6, 2.8, (Math.random() - 0.5) * 6), 1); } }
    else if (t.state === "show") {
      if (entered) {
        if (t.result === 1) this.c.fx.coins(this.world(0, 2, 0), 60);
        else if (t.result === 0) for (let i = 0; i < 70; i++) this.c.fx.drop(this.world((Math.random() - 0.5) * 3, 2.4 + Math.random(), (Math.random() - 0.5) * 3), 4);
      }
      this.big.visible = t.result !== undefined; if (t.result !== undefined) this.big.set(t.result === 1 ? `×${short(ALLIN.factor)}` : T.shout.splash, t.result === 1 ? GOLD : "#8FD6D2");
    } else this.big.visible = false;
  }
}

export function makeView(c: ViewCtx, s: TableSpot): TableView {
  switch (s.game) {
    case "boiler": return new BoilerView(c, s, 2.95, 3.0);
    case "cannon": return new CannonView(c, s, 3.0, 2.4);
    case "slots": return new SlotsView(c, s);
    case "crabs": return new CrabsView(c, s);
    case "dice": return new DiceView(c, s);
    case "chests": return new ChestsView(c, s);
    case "blackjack": return new BlackjackView(c, s);
    case "allin": return new AllinView(c, s, 2.5, 1.85);
    default: return new NEW_VIEWS[s.game](c, s);
  }
}
