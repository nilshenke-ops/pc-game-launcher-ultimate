// The moving parts of the eleven newer games. Felts and scales are printed from shared/balance.ts.
import * as THREE from "three";
import { CROSSING, HELM, KENO, MINES, PLINKO, ROULETTE_RED, ROULETTE_WHEEL, TOWER, type GameId } from "../../shared/balance";
import type { TableSpot } from "../../shared/level";
import type { TableState } from "../../shared/protocol";
import { FELT, rouletteField, rouletteSpot, wayOf } from "../../shared/spots";
import { fmt, pickName, short, T, wayName } from "../i18n";
import { fieldPays, HELMS, isArm, KENOS, laneFactor, PLINKOS, POKERS, towerLevels, towerPays } from "../../shared/ways";
import { pokerRank } from "../../server/games/poker";
import { primitive } from "./assets";
import { PAL } from "./materials";
import { CardSet, clamp01, ease, GOLD, label, rnd, TableView, throwDie, type ViewCtx, type WantedCard } from "./tableview";

const TAU = Math.PI * 2, M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), E = new THREE.Euler();
const wrap = (a: number) => ((a % TAU) + TAU) % TAU;
const colorOfNumber = (n: number) => (n === 0 ? "#2F9E7C" : ROULETTE_RED.includes(n) ? "#D8503A" : "#122A33");

class RouletteView extends TableView {
  private rotor = this.add("roulette_rotor");
  private ball: THREE.Mesh;
  constructor(c: ViewCtx, s: TableSpot) {
    super(c, s, 2.45, 1.95); this.back = 0.25; this.lift = 0.75; this.aim.set(0.1, 0.9, 0.1); this.wide = 1.4;
    this.rotor.position.set(-1, 0.985, 0);
    const ring = new THREE.Mesh(c.sheets.geometry(new THREE.CircleGeometry(0.6, 74)), c.sheets.material("roulette:wheel", 512, 512, (g, w) => {
      g.translate(w / 2, w / 2);
      ROULETTE_WHEEL.forEach((n, i) => {
        const a0 = (i / 37) * TAU, a1 = ((i + 1) / 37) * TAU; g.fillStyle = colorOfNumber(n); g.beginPath(); g.arc(0, 0, 254, -a1, -a0); g.arc(0, 0, 178, -a0, -a1, true); g.fill();
        g.strokeStyle = PAL.brass; g.lineWidth = 2; g.stroke();
        g.save(); g.rotate(-(a0 + a1) / 2); g.translate(226, 0); g.rotate(Math.PI / 2); label(g, String(n), 0, 0, 25, PAL.cream); g.restore();
      });
    }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.034; this.rotor.add(ring);
    this.ball = new THREE.Mesh(c.sheets.geometry(new THREE.SphereGeometry(0.032, 12, 8)), new THREE.MeshLambertMaterial({ color: "#FFFDF4", emissive: "#8A8474" })); this.keep(this.ball.material as THREE.Material); this.root.add(this.ball);
    const f = this.felt("felt", 1.72, 1.32, 1024, (g, w, h) => {
      g.fillStyle = "#17594F"; g.fillRect(0, 0, w, h); g.strokeStyle = PAL.cream; g.lineWidth = 3;
      const cell = (cx: number, cy: number, cw: number, ch: number, text: string, fill: string, px: number) => { g.fillStyle = fill; g.fillRect(cx * w, cy * h, cw * w, ch * h); g.strokeRect(cx * w, cy * h, cw * w, ch * h); label(g, text, (cx + cw / 2) * w, (cy + ch / 2) * h, px, PAL.cream, cw * w - 10); };
      cell(0, 0, 0.07, 0.6, "0", colorOfNumber(0), 44);
      for (let n = 1; n <= 36; n++) { const [x, y] = rouletteSpot(n); cell(x - 0.03625, y - 0.1, 0.0725, 0.2, String(n), colorOfNumber(n), 38); }
      for (let i = 0; i < 3; i++) { const [x, y] = rouletteSpot(43 + i); cell(x - 0.145, y - 0.09, 0.29, 0.18, T.outside[(["dozen1", "dozen2", "dozen3"] as const)[i]], "#17594F", 34); const [cx, cy] = rouletteSpot(46 + i); cell(cx - 0.03, cy - 0.1, 0.058, 0.2, "×3", "#17594F", 30); }
      (["red", "black", "even", "odd", "low", "high"] as const).forEach((k, i) => { const [x, y] = rouletteSpot(37 + i); cell(x - 0.0725, y - 0.09, 0.145, 0.2, T.outside[k], i === 0 ? "#D8503A" : i === 1 ? "#122A33" : "#17594F", 32); });
    });
    f.position.set(0.72, 0.948, 0);
  }
  update(t: TableState, now: number, _dt: number, entered: boolean) {
    const turn = now * 0.5; this.rotor.rotation.y = turn;
    const spin = t.state === "running", k = spin ? clamp01((now - t.startedAt) / 6.2) : 1, known = t.result !== undefined && t.state !== "betting";
    this.ball.visible = t.state !== "idle";
    const field = known ? ((ROULETTE_WHEEL.indexOf(t.result!) + 0.5) / 37) * TAU : 0;
    const a = known ? turn + field + (1 - ease(k)) * TAU * 6 : -now * 5, r = known ? 0.71 - 0.24 * clamp01((k - 0.72) / 0.28) : 0.71, hop = known && k > 0.72 && k < 1 ? Math.abs(Math.sin((k - 0.72) * 60)) * 0.05 * (1 - k) * 4 : 0;
    this.ball.position.set(-1 + Math.cos(a) * r, (k < 0.75 && t.state !== "show" ? 1.03 : 1.045) + hop, -Math.sin(a) * r);
    if (t.state === "betting") this.countdown(t, now); else this.big.visible = t.state === "show" && known;
    if (t.state === "show" && known) this.big.set(String(t.result), t.result === 0 ? "#6FE0B8" : ROULETTE_RED.includes(t.result!) ? "#FF7F68" : PAL.cream);
    if (entered && t.state === "show") this.c.fx.burst(this.world(-1, 1.3, 0), 14, PAL.brass, 2.5);
    this.chips(t.state === "idle" ? [] : t.bets.map((b) => { const [x, z] = rouletteField(b.pick); return { x, y: FELT.y, z, pid: b.pid, amount: b.amount }; }));
  }
}

class HelmView extends TableView {
  private wheel = this.add("helm_rotor", undefined); private faces: THREE.Mesh[];
  private angle = 0; private from = 0;
  constructor(c: ViewCtx, s: TableSpot) {
    super(c, s, 3.42, 2.4); this.back = 0.9; this.lift = 0.15; this.aim.set(0, 1.75, 0); this.wide = 0.6;
    this.wheel.position.set(0, 1.78, 0.03);
    const tone = (f: number) => (f >= 5 ? "#F2694B" : f >= 3 ? "#C85C8E" : f >= 2 ? "#D9A441" : f > 1 ? "#3F9E95" : f >= 0.5 ? "#255A66" : "#163944");
    this.faces = HELMS.map((fields, k) => { const n = fields.length, m = new THREE.Mesh(c.sheets.shared("helm:disc", () => new THREE.CircleGeometry(0.91, 72)), c.sheets.material(`helm:face${k}`, 768, 768, (g, w) => {
      g.translate(w / 2, w / 2);
      fields.forEach((f, i) => {
        const a0 = (i / n) * TAU, a1 = ((i + 1) / n) * TAU; g.fillStyle = tone(f); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, w / 2 - 2, -a1, -a0); g.fill(); g.strokeStyle = "#F6E7C8"; g.lineWidth = 3; g.stroke();
        g.save(); g.rotate(-(a0 + a1) / 2); g.translate(w * 0.4, 0); g.rotate(Math.PI / 2); label(g, f ? `×${short(f)}` : "–", 0, 0, f >= 3 ? 46 : 36, f === 2 ? PAL.ink : PAL.cream, 92); g.restore();
      });
    })); m.position.z = 0.012; m.visible = !k; this.wheel.add(m); return m; });
  }
  update(t: TableState, now: number, dt: number, entered: boolean) {
    const way = wayOf(t), fields = HELMS[way]; this.faces.forEach((f, k) => { f.visible = k === way; });
    if (entered && t.state === "running") this.from = this.angle;
    if (t.state === "running" && t.result !== undefined) {
      const goal = Math.PI / 2 - ((t.result + 0.5) / fields.length) * TAU, full = 5 * TAU + wrap(goal - this.from);
      this.angle = this.from + full * ease(clamp01((now - t.startedAt) / (HELM.spinSeconds - 0.7)));
    } else if (t.state === "idle" || t.state === "betting") this.angle += dt * 0.08;
    this.wheel.rotation.z = this.angle - this.moved("go") * 0.7; // whoever holds it winds it up
    if (t.state === "betting") this.countdown(t, now); else this.big.visible = t.state === "show" && t.result !== undefined;
    if (t.state === "show" && t.result !== undefined) { const f = fields[t.result]; this.big.set(`×${short(f)}`, f > 1 ? GOLD : PAL.cream); if (entered && f > 1) this.c.fx.coins(this.world(0, 1.4, 0.5), Math.min(40, 8 + f * 6)); }
  }
}

const points = (cards: number[]) => cards.reduce((n, c) => n + ((c % 13) + 1 >= 10 ? 0 : (c % 13) + 1), 0) % 10;
class BaccaratView extends TableView {
  private cards = this.keep(new CardSet(this.c, this.root, 0.25));
  private crew = this.text(0.3); private kraken = this.text(0.3); private cloth = this.board(2.5, 0.62, 1024, 254);
  constructor(c: ViewCtx, s: TableSpot) {
    super(c, s, 2.45, 1.95); this.back = 0.25; this.lift = 0.55; this.aim.set(0, 0.95, 0); this.wide = 1.2;
    this.crew.position.set(-0.78, 1.62, -0.36); this.kraken.position.set(0.78, 1.62, -0.36);
    this.cloth.mesh.rotation.x = -Math.PI / 2; this.cloth.mesh.position.set(0, 1.0, 0.45);
  }
  update(t: TableState, now: number, dt: number, entered: boolean) {
    const way = wayOf(t); this.cloth.show(String(way), (g, w, h) => { const x = [0, 2, 1], back = ["#8E3B2C", "#6B2C52", "#1C5E57"]; [0, 1, 2].forEach((i) => { g.fillStyle = back[i]; g.strokeStyle = PAL.brass; g.lineWidth = 6; g.beginPath(); g.roundRect(x[i] * (w / 3) + 8, 8, w / 3 - 16, h - 16, 24); g.fill(); g.stroke(); label(g, pickName("baccarat", way * 10 + i), (x[i] + 0.5) * (w / 3), h * 0.38, 54, PAL.cream, w / 3 - 50); label(g, `×${short(fieldPays("baccarat", way * 10 + i))}`, (x[i] + 0.5) * (w / 3), h * 0.7, 44, GOLD); }); });
    const live = t.state === "running" || t.state === "show", e = t.state === "show" ? 99 : now - t.startedAt, want: WantedCard[] = [], order = [0, 1.2, 3.1];
    const side = (cards: number[], x: number, name: string, late: number) => cards.forEach((card, i) => { const at = 0.3 + order[i] + late; want.push({ key: `${name}${i}`, card: e > at + 0.7 ? card : -1, x: x + (i - 0.5) * 0.24, y: 1.2 + i * 0.01, z: -0.28 + i * 0.02, tilt: -0.75 }); if (e < at) want.pop(); });
    if (live) { side(t.hand ?? [], -0.78, "c", 0); side(t.dealer ?? [], 0.78, "k", 0.6); }
    this.cards.sync(want, dt);
    const seen = (p: string, all: number[]) => points(all.filter((_, i) => want.some((w) => w.key === `${p}${i}` && w.card >= 0)));
    this.crew.visible = this.kraken.visible = live;
    if (live) { this.crew.set(String(seen("c", t.hand ?? [])), t.state === "show" && t.result === 0 ? GOLD : PAL.cream); this.kraken.set(String(seen("k", t.dealer ?? [])), t.state === "show" && t.result === 1 ? GOLD : PAL.cream); }
    if (t.state === "betting") this.countdown(t, now); else this.big.visible = t.state === "show" && t.result !== undefined;
    if (t.state === "show" && t.result !== undefined) this.big.set(T.picks.baccarat![t.result], GOLD);
    if (entered && t.state === "show") this.c.fx.burst(this.world(t.result === 1 ? 0.78 : t.result === 0 ? -0.78 : 0, 1.4, -0.3), 18, PAL.brass, 3);
    this.chips(t.state === "idle" ? [] : t.bets.map((b) => ({ x: [-0.83, 0.83, 0][b.pick % 10], y: 1.012, z: 0.62, pid: b.pid, amount: b.amount })));
  }
}

class PokerView extends TableView {
  private cards = this.keep(new CardSet(this.c, this.root, 0.29)); private list = this.board(1.15, 1.32, 690, 792);
  constructor(c: ViewCtx, s: TableSpot) {
    super(c, s, 2.75, 2.05); this.back = 0.15; this.lift = 0.4; this.aim.set(0, 1.05, 0);
    this.list.mesh.position.set(-1.62, 1.72, -0.1); this.list.mesh.rotation.y = 0.32;
  }
  update(t: TableState, _now: number, dt: number, entered: boolean) {
    const live = t.state !== "idle", held = t.held, pays = POKERS[wayOf(t)], rank = live && t.hand ? pokerRank(t.hand) : 0;
    // the list beside the cards: what every hand pays, and which one you have right now
    this.list.show(`${wayOf(t)}|${rank}|${t.state}`, (g, w, h) => { g.fillStyle = PAL.night; g.beginPath(); g.roundRect(0, 0, w, h, 34); g.fill(); g.strokeStyle = PAL.brass; g.lineWidth = 9; g.stroke(); for (let i = 9; i >= 1; i--) { const y = 48 + (9 - i) * 87; if (i === rank) { g.fillStyle = t.state === "show" ? "#D9A441" : "#8A3A1E"; g.beginPath(); g.roundRect(18, y - 38, w - 36, 78, 16); g.fill(); } const ink = i === rank && t.state === "show" ? PAL.ink : PAL.cream; label(g, T.pokerHands[i], w * 0.39, y, 46, ink, w * 0.64); label(g, `×${short(pays[i])}`, w * 0.86, y, 48, i === rank && t.state === "show" ? PAL.ink : GOLD, w * 0.24); } });
    this.cards.sync(live ? (t.hand ?? []).map((card, i) => ({ key: `${i}`, card, x: (i - 2) * 0.3, y: 1.18 + (held?.includes(i) ? 0.06 : 0), z: -0.12, tilt: -0.55 })) : [], dt);
    this.big.visible = t.state === "show" && t.result !== undefined;
    if (this.big.visible) this.big.set(T.pokerHands[t.result!], pays[t.result!] > 0 ? GOLD : PAL.cream);
    if (entered && t.state === "show" && pays[t.result ?? 0] > 1) this.c.fx.coins(this.world(0, 1.2, 0.2), Math.min(45, 6 + pays[t.result!] * 2));
  }
}

class CrossingView extends TableView {
  private boat = this.add("cross_boat");
  private traffic = this.many("cross_boat", CROSSING.lanes);
  private x = -1.44; private sunk = 0; private lanes = this.board(2.6, 0.15, 1300, 75);
  constructor(c: ViewCtx, s: TableSpot) {
    super(c, s, 2.4, 1.85); this.back = 0.3; this.lift = 0.6; this.aim.set(0, 0.9, 0.05); this.wide = 1.5;
    this.lanes.mesh.position.set(0, 0.99, 0.61); this.lanes.mesh.rotation.x = -0.9;
  }
  update(t: TableState, now: number, dt: number, entered: boolean) {
    const way = wayOf(t); this.lanes.show(`${way}|${t.state === "idle" ? 0 : t.opened ?? 0}`, (g, _w, h) => { for (let i = 0; i < CROSSING.lanes; i++) { const on = t.state !== "idle" && i < (t.opened ?? 0); g.fillStyle = on ? "#D9A441" : "#123C47"; g.beginPath(); g.roundRect(i * 130 + 4, 4, 122, h - 8, 14); g.fill(); label(g, `×${short(laneFactor(way, i + 1))}`, i * 130 + 65, h / 2, 38, on ? PAL.ink : PAL.cream, 112); } });
    const n = t.state === "idle" ? 0 : t.opened ?? 0, hit = t.state === "show" && t.result === -1, goal = n === 0 ? -1.44 : n >= CROSSING.lanes && !hit ? 1.44 : -1.17 + (n - 1) * 0.26;
    this.x += (goal - this.x) * Math.min(1, dt * (goal < this.x ? 12 : 5));
    if (entered && hit) { this.sunk = 0.001; for (let i = 0; i < 22; i++) this.c.fx.drop(this.world(goal, 1.05, 0), 3); }
    if (t.state === "idle") this.sunk = 0;
    if (this.sunk) this.sunk = Math.min(1, this.sunk + dt * 0.9);
    this.boat.position.set(this.x, 0.9 + Math.sin(now * 3) * 0.008 - this.sunk * 0.16, 0.05); this.boat.rotation.set(this.sunk * 1.1, Math.PI / 2, Math.sin(now * 2.3) * 0.06 + this.sunk * 0.7); this.boat.scale.setScalar(1.25);
    for (let i = 0; i < CROSSING.lanes; i++) {
      const dir = i % 2 ? 1 : -1, z = (((now * (0.24 + 0.05 * ((i * 3) % 4)) + i * 0.37) % 1.1) - 0.55) * dir, crash = hit && i === n - 1;
      M.compose(P.set(-1.17 + i * 0.26, 0.895 + Math.sin(now * 2 + i) * 0.006, crash ? 0.02 : z), Q.setFromEuler(E.set(0, dir > 0 ? 0 : Math.PI, crash ? 0.3 : 0)), S.setScalar(!crash && Math.abs(-1.17 + i * 0.26 - this.x) < 0.16 ? 0.001 : 0.8));
      this.traffic.setMatrixAt(i, M);
    }
    this.traffic.instanceMatrix.needsUpdate = true;
    this.big.visible = t.state !== "idle";
    if (hit) this.big.set(T.shout.hit, PAL.coral); else if (t.state !== "idle") this.big.set(n ? `×${short(laneFactor(way, n))}` : "0", t.state === "show" ? GOLD : PAL.cream);
    if (entered && t.state === "show" && !hit) this.c.fx.coins(this.world(goal, 1.1, 0), 6 + n * 3);
  }
}

class KenoView extends TableView {
  private wall = this.board(2.5, 1.46, 1000, 584); private pays = this.board(2.5, 0.2, 1500, 120);
  constructor(c: ViewCtx, s: TableSpot) { super(c, s, 2.95, 2.0); this.back = 0.7; this.lift = 0.2; this.aim.set(0, 1.55, 0); this.wide = 0.9; this.wall.mesh.position.set(0, 1.72, -0.335); this.pays.mesh.position.set(0, 1.02, 0.62); this.pays.mesh.rotation.x = -0.9; }
  update(t: TableState, now: number, _dt: number, entered: boolean) {
    const drawn = t.state === "idle" ? [] : t.drawn ?? [], n = t.state === "show" ? drawn.length : t.state === "running" ? Math.min(drawn.length, Math.floor(((now - t.startedAt) / (KENO.drawSeconds - 0.6)) * drawn.length)) : 0, open = drawn.slice(0, n);
    const picks = t.state === "idle" ? [] : t.bets, way = wayOf(t); this.pays.show(`${way}|${t.state === "show" ? t.result : ""}`, (g, w, h) => { const l = KENOS[way].map((f, k) => [k, f]).filter(([, f]) => f), cw = w / l.length; l.forEach(([k, f], i) => { const on = t.state === "show" && t.result === f; g.fillStyle = on ? "#D9A441" : "#123C47"; g.beginPath(); g.roundRect(i * cw + 5, 4, cw - 10, h - 8, 18); g.fill(); label(g, `${k} ✓`, (i + 0.5) * cw, h * 0.3, 40, on ? PAL.ink : "#8FD6D2", cw - 24); label(g, `×${short(f)}`, (i + 0.5) * cw, h * 0.7, 50, on ? PAL.ink : GOLD, cw - 24); }); });
    this.wall.show(`${open.join()}|${picks.map((b) => b.pid + b.nums?.join(".")).join()}`, (g, w, h) => {
      const cw = w / 8, ch = h / 5;
      for (let i = 0; i < KENO.fields; i++) {
        const x = (i % 8 + 0.5) * cw, y = (Math.floor(i / 8) + 0.5) * ch, on = open.includes(i + 1), mine = picks.filter((b) => b.nums?.includes(i + 1));
        g.fillStyle = on ? "#F6E7C8" : "#1B4C57"; g.strokeStyle = on ? PAL.brass : "#2F7F79"; g.lineWidth = 6; g.beginPath(); g.ellipse(x, y, cw * 0.42, ch * 0.4, 0, 0, 7); g.fill(); g.stroke();
        if (on) { g.fillStyle = mine.length ? "#F2694B" : "#fff"; g.beginPath(); g.arc(x + cw * 0.24, y - ch * 0.18, 13, 0, 7); g.fill(); }
        label(g, String(i + 1), x, y, 50, on ? PAL.ink : PAL.cream);
        mine.slice(0, 6).forEach((b, k) => { g.fillStyle = ["#F2694B", "#D9A441", "#4FB3AC", "#F6E7C8", "#8FB8DE", "#C85C8E", "#7BA05B", "#8F93D0"][this.c.color(b.pid)]; g.strokeStyle = PAL.ink; g.lineWidth = 3; g.beginPath(); g.arc(x - cw * 0.36 + k * 17, y + ch * 0.32, 10, 0, 7); g.fill(); g.stroke(); });
      }
    });
    if (n > this.seen && t.state === "running") this.c.sound("clack", this.world(0, 1.6, 0), { rate: 0.8 + n * 0.05 });
    this.seen = n;
    if (t.state === "betting") this.countdown(t, now); else this.big.visible = t.state === "show" && !!t.result;
    if (t.state === "show" && t.result) { this.big.set(`×${short(t.result)}`, GOLD); if (entered) this.c.fx.coins(this.world(0, 1.4, 0.3), Math.min(45, 8 + t.result * 2)); }
  }
  private seen = 0;
}

class TowerView extends TableView {
  private hatches = this.many("tower_hatch", TOWER.levels * TOWER.doors);
  private arm = this.add("tentacle");
  private turn = new Float32Array(TOWER.levels * TOWER.doors);
  private marks = this.board(0.34, TOWER.levels * 0.285, 102, 684);
  constructor(c: ViewCtx, s: TableSpot) {
    super(c, s, 3.15, 2.72); this.back = 0.8; this.lift = 0.15; this.aim.set(0, 1.45, 0); this.wide = 0.5; this.arm.visible = false;
    this.marks.mesh.position.set(-0.98, 0.3 + TOWER.levels * 0.1425, 0.16);
  }
  update(t: TableState, now: number, dt: number, entered: boolean) {
    const way = wayOf(t), top = towerLevels(way), open = t.state === "idle" ? [] : t.open ?? [], bad = t.state === "show" && t.result === -1, arms = t.state === "show" ? t.mines : undefined, D = TOWER.doors;
    for (let l = 0; l < TOWER.levels; l++) for (let d = 0; d < D; d++) {
      const i = l * D + d, next = t.state === "running" && l === open.length, want = open[l] === d ? 1.9 : arms && l < top && isArm(way, arms[l], d) ? 0.8 : 0;
      this.turn[i] += (want - this.turn[i]) * Math.min(1, dt * 9);
      M.compose(P.set((d - 1) * 0.46, 0.335 + l * 0.285, 0.15), Q.setFromEuler(E.set(this.turn[i] + (next ? Math.sin(now * 9 + d) * 0.04 : 0), 0, 0)), S.setScalar(next ? 1.04 : 1)); this.hatches.setMatrixAt(i, M);
    }
    this.hatches.instanceMatrix.needsUpdate = true;
    this.marks.show(`${way}|${open.length}|${t.state}|${bad}`, (g, w, h) => { for (let l = 0; l < TOWER.levels; l++) { const y = h - (l + 0.5) * (h / TOWER.levels), on = open.length > l; g.fillStyle = on ? (bad && l === open.length - 1 ? "#F2694B" : "#D9A441") : "#123C47"; g.beginPath(); g.roundRect(3, y - 36, w - 6, 72, 14); g.fill(); label(g, l < top ? `×${short(towerPays(way, l + 1))}` : "–", w / 2, y, 34, on ? PAL.ink : PAL.cream, w - 14); } });
    this.arm.visible = bad;
    if (bad) { const l = open.length - 1, k = Math.min(1, (now - t.until + 3) * 3); this.arm.position.set((open[l] - 1) * 0.46, 0.36 + l * 0.285, 0.12); this.arm.scale.setScalar(Math.max(0.05, k) * (1 + Math.sin(now * 9) * 0.05)); if (entered) this.c.fx.burst(this.world((open[l] - 1) * 0.46, 0.5 + l * 0.285, 0.3), 16, "#C85C8E", 3); }
    this.big.visible = t.state !== "idle" && (open.length > 0 || bad); this.big.position.z = 0.4;
    if (this.big.visible) this.big.set(bad ? T.shout.arm : `×${short(towerPays(way, open.length))}`, bad ? PAL.coral : t.state === "show" ? GOLD : PAL.cream);
    if (entered && t.state === "show" && !bad) this.c.fx.coins(this.world(0, 1.2, 0.4), 6 + open.length * 5);
  }
}

class PlinkoView extends TableView {
  private bubbles: THREE.Mesh[] = [];
  private landed = 0; private pots = this.board(13 * 0.135, 0.16, 1300, 119);
  constructor(c: ViewCtx, s: TableSpot) {
    super(c, s, 3.1, 1.9); this.back = 0.75; this.lift = 0.2; this.aim.set(0, 1.55, 0); this.wide = 0.5;
    const geo = c.sheets.geometry(new THREE.SphereGeometry(0.052, 14, 10)), mat = this.keep(new THREE.MeshLambertMaterial({ color: "#CFF5EF", emissive: "#4FB3AC", emissiveIntensity: 0.9, transparent: true, opacity: 0.88 }));
    for (let i = 0; i < PLINKO.maxBalls; i++) { const m = new THREE.Mesh(geo, mat); m.visible = false; this.root.add(m); this.bubbles.push(m); }
    this.pots.mesh.position.set(0, 2.68, 0.1);
  }
  update(t: TableState, now: number, _dt: number, entered: boolean) {
    const way = wayOf(t); this.pots.show(String(way), (g, w, h) => PLINKOS[way].forEach((p, i) => { const x = (i + 0.5) * (w / 13); g.fillStyle = p >= 8 ? "#F2694B" : p >= 3 ? "#D9A441" : p > 1 ? "#2F7F79" : "#163944"; g.beginPath(); g.roundRect(x - w / 26 + 4, 6, w / 13 - 8, h - 12, 12); g.fill(); label(g, short(p), x, h / 2, 48, p >= 3 && p < 8 ? PAL.ink : PAL.cream, w / 13 - 14); }));
    const drops = t.state === "idle" ? [] : t.drops ?? [], e = t.state === "show" ? 99 : now - t.startedAt;
    if (entered && t.state === "running") this.landed = 0;
    let done = 0;
    this.bubbles.forEach((m, i) => {
      const path = drops[i]; m.visible = !!path && e > i * 0.5; if (!path || !m.visible) return;
      const k = clamp01((e - i * 0.5) / 5) * (PLINKO.rows + 1), row = Math.min(PLINKO.rows, Math.floor(k)), f = Math.min(1, k - row), ones = (n: number) => path.slice(0, n).reduce((a, b) => a + b, 0);
      const x0 = (ones(row) - row / 2) * 0.135, x1 = row < PLINKO.rows ? (ones(row + 1) - (row + 1) / 2) * 0.135 : x0, y = 0.86 + Math.min(PLINKO.rows + 0.6, row + (f < 0.5 ? 2 * f * f : 1 - 2 * (1 - f) ** 2)) * 0.115;
      m.position.set(x0 + (x1 - x0) * ease(f), y, -0.1 + Math.sin(f * Math.PI) * 0.05); m.scale.setScalar(1 + Math.sin(now * 8 + i) * 0.06);
      if (k >= PLINKO.rows) done++;
    });
    if (done > this.landed) { this.landed = done; if (t.state === "running") this.c.sound("bubble", this.world(0, 2.4, 0), { gain: 0.5 }); }
    this.big.visible = t.state === "show"; if (this.big.visible) this.big.set(`×${short(t.result ?? 0)}`, (t.result ?? 0) > 1 ? GOLD : PAL.cream);
    if (entered && t.state === "show" && (t.result ?? 0) > 1) this.c.fx.coins(this.world(0, 2.2, 0.3), Math.min(45, 6 + t.result! * 4));
  }
}

class DepthView extends TableView {
  private lead = this.add("plumb");
  private rope: THREE.Mesh; private zone: THREE.Mesh; private zoneMat: THREE.MeshBasicMaterial;
  private y = 2.45;
  constructor(c: ViewCtx, s: TableSpot) {
    super(c, s, 3.3, 1.9); this.back = 0.75; this.lift = 0.2; this.aim.set(0, 1.6, 0); this.wide = 0.5;
    this.lead.scale.setScalar(0.7);
    this.rope = new THREE.Mesh(c.sheets.geometry(new THREE.CylinderGeometry(0.012, 0.012, 1, 6).translate(0, 0.5, 0)), c.sheets.chipMaterial(3)); this.root.add(this.rope);
    this.zoneMat = this.keep(new THREE.MeshBasicMaterial({ color: "#7BE0A8", transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide }));
    this.zone = new THREE.Mesh(c.sheets.geometry(new THREE.PlaneGeometry(1.02, 1).translate(0, -0.5, 0)), this.zoneMat); this.zone.position.set(0, 0, 0.1); this.zone.visible = false; this.root.add(this.zone);
    const f = this.felt("scale", 0.24, 1.66, 120, (g, w, h) => { g.fillStyle = "#0B2C33"; g.fillRect(0, 0, w, h); for (let m = 0; m <= 100; m += 10) { const y = 20 + (m / 100) * (h - 40); g.fillStyle = PAL.brass; g.fillRect(0, y - 2, m % 20 ? 18 : 30, 4); if (m % 20 === 0) label(g, String(m), 74, y, 38, PAL.cream); } }, true);
    f.position.set(-0.74, 1.72, 0.2);
  }
  /** 0 … 99 metres on the scale of the tank */
  private at(m: number) { return 2.525 - (m / 100) * 1.61; }
  update(t: TableState, now: number, dt: number, entered: boolean) {
    const b = t.bets[0], k = t.state === "running" ? clamp01((now - t.startedAt) / 3) : 1, known = t.result !== undefined && t.state !== "idle";
    const goal = known ? this.at(t.result! * ease(k) + (t.state === "running" ? Math.sin(k * 9) * 9 * (1 - k) : 0)) : 2.5;
    this.y = t.state === "running" ? goal : this.y + (goal - this.y) * Math.min(1, dt * 5);
    this.lead.position.set(0, this.y, 0); this.rope.position.set(0, this.y + 0.26, 0); this.rope.scale.y = Math.max(0.01, 2.95 - this.y - 0.26);
    this.zone.visible = t.state !== "idle" && t.target !== undefined && !!b;
    if (this.zone.visible) { const deep = !!b.nums?.[0], cut = this.at(t.target!), top = deep ? cut : this.at(0), end = deep ? this.at(100) : cut; this.zone.position.y = top; this.zone.scale.y = Math.max(0.01, top - end); }
    this.big.visible = known && k > 0.95;
    if (this.big.visible) { const won = !!b && (b.nums?.[0] ? t.result! >= t.target! : t.result! < t.target!); this.big.set(fmt(T.table.metres, { n: String(t.result) }), won ? GOLD : PAL.coral); if (entered && t.state === "show") { if (won) this.c.fx.coins(this.world(0, 1.7, 0.4), 18); else for (let i = 0; i < 12; i++) this.c.fx.bubble(this.world(0, this.y, 0.3)); } }
  }
}

class CrapsView extends TableView {
  private dice = [this.add("die"), this.add("die")];
  private puck = this.text(0.26, { back: PAL.cream });
  private rolls = 0; private at = -9; private rule = this.board(2.5, 0.5, 1250, 250);
  constructor(c: ViewCtx, s: TableSpot) {
    super(c, s, 2.4, 1.95); this.back = 0.2; this.lift = 0.6; this.aim.set(0, 0.9, 0); this.wide = 1.4;
    const f = this.felt("felt", 2.9, 1.25, 1160, (g, w, h) => {
      g.fillStyle = "#1C5E57"; g.fillRect(0, 0, w, h); g.strokeStyle = PAL.brass; g.lineWidth = 6; g.beginPath(); g.roundRect(20, 20, w - 40, h - 40, 60); g.stroke();
      [4, 5, 6, 8, 9, 10].forEach((n, i) => { const x = 130 + i * 180; g.strokeRect(x - 70, 60, 140, 110); label(g, String(n), x, 117, 70, PAL.cream); });
      
    });
    f.position.set(0, 0.925, 0);
  }
  update(t: TableState, now: number, _dt: number, entered: boolean) {
    const n = t.state === "idle" ? 0 : t.rolls ?? 0, way = wayOf(t);
    this.rule.mesh.rotation.x = -Math.PI / 2; this.rule.mesh.position.set(0, 0.932, 0.3);
    this.rule.show(`${way}|${t.point ?? 0}|${t.state === "idle"}`, (g, w) => { const p = t.state === "idle" ? 0 : t.point ?? 0, good = way === 2 ? [2, 3, 4, 9, 10, 11, 12] : way === 1 ? (p ? [7] : [2, 3]) : p ? [p] : [7, 11], bad = way === 2 ? [5, 6, 7, 8] : way === 1 ? (p ? [p] : [7, 11]) : p ? [7] : [2, 3, 12]; label(g, wayName("craps", way), w / 2, 34, 50, "#FFE9A8", w - 100); const row = (l: number[], x: number, c: string, sign: string) => { label(g, sign, x, 100, 64, c); l.forEach((v, i) => { const u = x + (i - (l.length - 1) / 2) * 78; g.fillStyle = c; g.beginPath(); g.roundRect(u - 35, 142, 70, 82, 16); g.fill(); label(g, String(v), u, 184, 54, PAL.ink); }); }; row(good, w * 0.29, "#7FE6B4", "✓"); row(bad, w * 0.75, "#FF9C85", "✗"); });
    if (n !== this.rolls) { this.rolls = n; if (n) this.at = now; }
    const e = now - this.at, k = clamp01(e / 1.7);
    this.dice.forEach((m, i) => {
      m.scale.setScalar(1.1);
      if (t.dice && t.state !== "idle" && n) throwDie(m, t.dice[i], k, n * 3 + i + Math.floor(t.startedAt), (i ? 0.28 : -0.3) + rnd(n + i) * 0.16, 1.02, -0.05 + (rnd(n * 2 + i) - 0.5) * 0.4, 0.8);
      else m.position.set(0, 0, 0);
      if (!(t.dice && t.state !== "idle" && n) || this.moved("roll") > 0.02) this.shaken(m, i ? 0.14 : -0.14, 1.02, 0.42, i, Math.max(this.moved("go"), this.moved("roll")), now);
    });
    if (t.point && t.state !== "idle") { this.puck.visible = true; this.puck.set(String(t.point), PAL.ink); this.puck.position.set((130 + [4, 5, 6, 8, 9, 10].indexOf(t.point) * 180) / 400 - 1.45, 1.08, -0.45); } else this.puck.visible = false;
    if (t.state === "betting") this.countdown(t, now);
    else { this.big.visible = t.state !== "idle" && !!t.dice && k > 0.9; if (this.big.visible) this.big.set(String(t.dice![0] + t.dice![1]), t.state === "show" ? ((t.multiplier ?? 0) > 1 ? GOLD : PAL.coral) : PAL.cream); }
    if (entered && t.state === "show" && (t.multiplier ?? 0) > 1) this.c.fx.coins(this.world(0, 1.2, 0.1), 20);
    this.chips(t.state === "idle" ? [] : t.bets.map((b, i) => ({ x: -0.9 + i * 0.16, y: 0.94, z: 0.44, pid: b.pid, amount: b.amount })));
  }
}

class MinesView extends TableView {
  private caps = this.many("mine_cap", MINES.fields); private bombs = this.many("seamine", MINES.max);
  private gems: THREE.InstancedMesh; private lift5 = new Float32Array(MINES.fields);
  constructor(c: ViewCtx, s: TableSpot) {
    super(c, s, 2.4, 1.9); this.back = 0.1; this.lift = 0.65; this.aim.set(0, 0.88, 0); this.wide = 0.9;
    this.gems = this.keep(new THREE.InstancedMesh(c.sheets.geometry(primitive(new THREE.SphereGeometry(0.05, 10, 8), "#F6E7C8", "glow")), c.mat, MINES.fields)); this.gems.frustumCulled = false; this.root.add(this.gems);
  }
  update(t: TableState, now: number, dt: number, entered: boolean) {
    const open = t.state === "idle" ? [] : t.open ?? [], mines = t.state === "show" ? t.mines ?? [] : [], bad = t.state === "show" && t.result === -1, last = open.at(-1) ?? 0;
    for (let i = 0; i < MINES.fields; i++) {
      const x = -0.52 + (i % 5) * 0.26, z = -0.52 + Math.floor(i / 5) * 0.26, gone = open.includes(i) || mines.includes(i);
      this.lift5[i] += ((gone ? 1 : 0) - this.lift5[i]) * Math.min(1, dt * 10);
      const k = this.lift5[i];
      M.compose(P.set(x, 0.895 + k * 0.5, z), Q.setFromEuler(E.set(k * 2, 0, k)), S.setScalar(Math.max(0.001, 1 - k * 1.05))); this.caps.setMatrixAt(i, M);
      M.compose(P.set(x, 0.95 + Math.sin(now * 3 + i) * 0.01, z), Q.identity(), S.setScalar(gone && !mines.includes(i) && !(bad && i === last) ? 1 : 0.001)); this.gems.setMatrixAt(i, M);
    }
    for (let j = 0; j < MINES.max; j++) { const i = mines[j]; M.compose(i === undefined ? P.set(0, 0.5, 0) : P.set(-0.52 + (i % 5) * 0.26, 0.9, -0.52 + Math.floor(i / 5) * 0.26), Q.identity(), S.setScalar(i === undefined ? 0.001 : bad && i === last ? 1.5 + Math.sin(now * 14) * 0.1 : 1)); this.bombs.setMatrixAt(j, M); }
    this.caps.instanceMatrix.needsUpdate = this.bombs.instanceMatrix.needsUpdate = this.gems.instanceMatrix.needsUpdate = true;
    if (entered && bad) { const p = this.world(-0.52 + (last % 5) * 0.26, 1, -0.52 + Math.floor(last / 5) * 0.26); for (let i = 0; i < 18; i++) this.c.fx.puff(p, 0.3, 1.8, "#D8D2C2"); this.c.fx.burst(p, 16, PAL.coral, 3.5); }
    if (entered && t.state === "show" && !bad) this.c.fx.coins(this.world(0, 1.1, 0), Math.min(45, 6 + (t.result ?? 1) * 2));
    this.big.visible = t.state === "show" || (t.state === "running" && open.length > 0);
    if (this.big.visible) this.big.set(bad ? T.shout.boom : t.state === "show" ? `×${short(t.result ?? 1)}` : `${open.length}`, bad ? PAL.coral : t.state === "show" ? GOLD : PAL.cream);
  }
}

type NewGame = Exclude<GameId, "boiler" | "cannon" | "slots" | "crabs" | "dice" | "chests" | "blackjack" | "allin">;
export const NEW_VIEWS: Record<NewGame, new (c: ViewCtx, s: TableSpot) => TableView> = {
  roulette: RouletteView, helm: HelmView, baccarat: BaccaratView, poker: PokerView, crossing: CrossingView, keno: KenoView, tower: TowerView, plinko: PlinkoView, depth: DepthView, craps: CrapsView, mines: MinesView,
};
