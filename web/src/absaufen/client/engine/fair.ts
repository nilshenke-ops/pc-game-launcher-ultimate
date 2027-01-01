// The fair behind the north street, the park with the big rides and the cable car. The models come from Blender (absaufen-assets/blender/park.py);
// what turns, swings and rolls is moved here by the clock of the server.
import * as THREE from "three";
import { departs, LUKAS } from "../../shared/rides";
import { STREET } from "../../shared/city";
import { BOOTHS, HALTS, PARK_GATE, PRIZES } from "../../shared/park";
import { CABLE, CAROUSEL, KRAKEN, krakenRun, ridePose, RIDES, SHIP, shipAngle, TOWER, towerY, trainSpot, WHEEL } from "../../shared/rides";
import { HARBOUR } from "../../shared/level";
import type { Pose } from "../../shared/wreck";
import { fmt, T } from "../i18n";
import type { Assets } from "./assets";
import type { Kit } from "./kit";
import { TextSprite } from "./materials";
import { CORAL, GOLD, resident, W } from "./quarter";

/** The ground of the fair: a chequered square in warm colours, a round place for every ride. */
export function fairGround(k: Kit) {
  const c = ["#B08A7C", "#9C7A86", "#C09A84", "#8F7080"]; for (let i = 0; i < 40; i++) for (let j = 0; j < 16; j++) k.box(2.14, 0.03, 2.14, -42.9 + i * 2.2, -0.003, -51.1 - j * 2.2, c[(i * 3 + j * 5 + ((i * j) % 2)) % 4]);
  const round = (x: number, z: number, r: number, a: string, b: string) => { k.cyl(r, r, 0.03, x, 0.006, z, a, "matte", 40).cyl(r - 0.35, r - 0.35, 0.03, x, 0.012, z, b, "matte", 40); for (let i = 0; i < 12; i++) { const w = (i * Math.PI) / 6; k.box(0.5, 0.012, r - 1.2, x + Math.sin(w) * (r - 1) * 0.55, 0.029, z + Math.cos(w) * (r - 1) * 0.55, a, "matte", 0, w); } };
  round(CAROUSEL.x, CAROUSEL.z, 7.2, "#C9574A", "#E8C79A"); round(TOWER.x, TOWER.z, 4.6, "#27497A", "#8FB3C9"); k.box(17.6, 0.03, 4.6, WHEEL.x, 0.008, WHEEL.z, "#2F6F5E").box(17, 0.03, 4, WHEEL.x, 0.014, WHEEL.z, "#A9CDB4"); round(CABLE.x, CABLE.z1, 2.9, "#8C5BB5", "#D9C3E8");
  k.box(4, 0.03, 26.4, 0, 0.004, -64.4 + 0.2, "#D8B08C"); // the way to the cinema
}
export const FAIR_PROCS: Record<string, (k: Kit) => void> = {
  cart_driver(k) { resident(k, 0, 0, 0, "#1F4E6B", GOLD, W, "#C98A62"); },
  /** somebody behind every counter */
  fair_staff(k) {
    const coats = ["#B23A48", "#27497A", "#2F6F5E", "#7B3F6B", "#C2702E", "#3D6FB5"], skin = ["#E9A57E", "#C98A62", "#8A5A3C"];
    BOOTHS.forEach(([x, z], i) => resident(k, x, z - 0.2, 0, coats[i % 6], W, GOLD, skin[i % 3])); PRIZES.forEach(([x, z], i) => resident(k, x + 0.5, z - 0.75, 0, coats[(i + 2) % 6], W, CORAL, skin[(i + 1) % 3]));
  },
};
/** Everything that stands still: model, x, z, turn, size. `far` = from how many metres away it is still drawn, 0 = from everywhere. */
export interface Still { name: string; x: number; z: number; rot?: number; size?: number; /** height, on the mountain */ y?: number }
const s1 = (name: string, x = 0, z = 0, rot = 0, size = 1): Still => ({ name, x, z, rot, size });
export const STILLS: readonly { far: number; parts: readonly Still[] }[] = [
  { far: 0, parts: [s1("p_cable_line"), s1("p_wheel_stand", WHEEL.x, WHEEL.z), s1("p_tower_mast", TOWER.x, TOWER.z), s1("p_lighthouse", HARBOUR.lighthouse.x, HARBOUR.lighthouse.z), s1("p_gate", 0, -52)] },
  { far: 45, parts: [s1("p_fountain", HARBOUR.fountain.x, HARBOUR.fountain.z), ...STREET.filter((q) => q[0] === "bike").map(([, x, z, turn], i) => s1(`v_bikestill${i % 3}`, x, z, turn + Math.PI / 2)), ...HALTS.map(([x, z]) => s1("v_stop", x, z))] },
  { far: 60, parts: [...PRIZES.map(([x, z]) => s1("p_prizes", x, z)), ...BOOTHS.slice(4).map(([x, z, n]) => s1(`p_booth${n}`, x, z)), s1("p_balloons", -9.4, -54.2), s1("p_balloons", 9.4, -54.2)] },
  { far: 100, parts: [s1("p_ground"), s1("p_pond"), s1("p_coaster_track"), s1("p_flume_track"), s1("p_gate2", PARK_GATE.x, PARK_GATE.z), s1("p_ship_stand", SHIP.x, SHIP.z), s1("p_kraken_base", KRAKEN.x, KRAKEN.z)] },
  { far: 80, parts: [s1("p_lukas", LUKAS.x, LUKAS.z), s1("p_fence"), ...BOOTHS.slice(0, 4).map(([x, z, n]) => s1(`p_booth${n}`, x, z)), s1("p_balloons", -6.6, -87.8), s1("p_balloons", 6.6, -87.8)] },
];
const AT: Pose = { x: 0, y: 0, z: 0, on: true };
const CARS = ["p_coaster_head", "p_coaster_mid2", "p_coaster_mid", "p_coaster_mid2", "p_coaster_tail"];
export class Fair {
  private rides: (THREE.Mesh | null)[]; private rim: THREE.Mesh; private round: THREE.Mesh; private hull: THREE.Mesh; private head: THREE.Mesh; private arms: THREE.Mesh[]; private signs: TextSprite[]; private wasY = 0; private wasGo: boolean[] = [];
  private all: { m: THREE.Mesh; x: number; z: number; r: number }[] = [];
  /** plays a sound at a place */ sound: (name: string, x: number, y: number, z: number) => void = () => undefined;
  constructor(assets: Assets, mat: THREE.Material, root: THREE.Object3D, private rich: boolean) {
    const make = (name: string, x: number, y: number, z: number, r: number) => { const m = new THREE.Mesh(assets.geometry(name), mat); m.position.set(x, y, z); root.add(m); this.all.push({ m, x, z, r }); return m; };
    this.rides = RIDES.map((r) => { const name = { wheel: `p_cabin${r.n % 4}`, tower: "p_tower_car", cable: "p_cable_car", coaster: CARS[r.n % 5], flume: "p_log", ship: "", kraken: "p_kraken_cup", cart: "" }[r.kind]; return name ? make(name, 0, 0, 0, 0) : null; });
    this.rim = make("p_wheel_rim", WHEEL.x, WHEEL.y + 1.95, WHEEL.z, 8); this.round = make("p_carousel", CAROUSEL.x, CAROUSEL.y, CAROUSEL.z, 5); this.hull = make("p_ship_boat", SHIP.x, SHIP.y, SHIP.z, 8); this.head = make("p_kraken_head", KRAKEN.x, 0, KRAKEN.z, 2);
    this.arms = Array.from({ length: KRAKEN.arms }, () => { const m = make("p_kraken_arm", KRAKEN.x, 1.4, KRAKEN.z, 6); m.rotation.order = "YZX"; return m; }); this.rides.forEach((m) => { if (m) m.rotation.order = "YZX"; });
    const t = T.fair; this.signs = ([[t.title, 0, 7.9, -51.6, 0.9], [t.wheel, WHEEL.x - 7.4, 4.5, WHEEL.z + 4.4, 0.4], [t.carousel, CAROUSEL.x, 7.7, CAROUSEL.z, 0.5], [t.tower, TOWER.x, 3.4, TOWER.z + 2.9, 0.42], [t.cable, CABLE.x, 5.5, CABLE.z0 + 1.4, 0.42], [t.cable, CABLE.x, 5.5, CABLE.z1 - 1.4, 0.42],
      [t.park, PARK_GATE.x, 7.0, PARK_GATE.z + 0.6, 0.85], [t.coaster, -27.1, 5.1, -96.4, 0.62], [t.flume, 21.4, 5.0, -99.4, 0.56], [t.ship, SHIP.x, 9.4, SHIP.z + 2.4, 0.56], [t.kraken, KRAKEN.x, 6.4, KRAKEN.z + 0.6, 0.56]] as const).map(([text, x, y, z, size]) => { const s = new TextSprite({ size, back: "#FFF2DC", color: "#17303C", border: CORAL }); s.set(text); s.position.set(x, y, z); root.add(s); return s; });
    this.addClocks(root, assets, mat);
  }
  /** under the names of the big rides: when it starts */ private clocks: { s: TextSprite; of: readonly number[]; x: number; z: number; was: string }[] = []; private puck: THREE.Mesh | null = null; private blow = { n: 0, at: -9 }; private best: TextSprite | null = null; private bestWas = "";
  /** The puck shoots up as high as somebody has struck. */
  strike(n: number, now: number) { this.blow = { n, at: now }; }
  /** The best of this trip on the board of the strongman. */
  record(r: { n: number; name: string } | undefined) { const t = r ? fmt(T.fair.best, { n: r.n, name: r.name }) : T.fair.lukas; if (this.best && t !== this.bestWas) { this.bestWas = t; this.best.set(t); } }
  private addClocks(root: THREE.Object3D, assets: Assets, mat: THREE.Material) {
    const of = (k: string) => RIDES.flatMap((r, i) => (r.kind === k ? [i] : [])), one = (k: string) => of(k).slice(0, 1); for (const [l, x, y, z] of [[one("tower"), TOWER.x, 2.75, TOWER.z + 2.9], [one("coaster"), -27.1, 4.3, -96.4], [of("flume"), 21.4, 4.25, -99.4], [one("ship"), SHIP.x, 8.7, SHIP.z + 2.4], [one("kraken"), KRAKEN.x, 5.7, KRAKEN.z + 0.6]] as const) { const s = new TextSprite({ size: 0.4, back: "#17303C", color: "#FFD04A", border: "#FFF2DC" }); s.position.set(x, y, z); root.add(s); this.clocks.push({ s, of: l, x, z, was: "" }); }
    if (assets.has("p_lukas_puck")) { this.puck = new THREE.Mesh(assets.geometry("p_lukas_puck"), mat); root.add(this.puck); } this.best = new TextSprite({ size: 0.34, back: "#FFF2DC", color: "#17303C", border: CORAL }); this.best.position.set(LUKAS.x, 6.15, LUKAS.z); root.add(this.best); this.record(undefined);
  }
  private fairness(now: number, me: { x: number; z: number } | null) {
    for (const c of this.clocks) { const far = me ? Math.hypot(me.x - c.x, me.z - c.z) : 9, near = far < 34 && far > 4; /* not in the face of whoever sits below it */ c.s.visible = near; if (!near) continue; let best = 0; for (const i of c.of) { const d = departs(i, now); if (d > 0 ? !(best > 0) || d < best : !(best > 0) && d && (!best || d > best)) best = d; } const t = best > 0 ? fmt(T.fair.go, { n: Math.ceil(best) }) : best < 0 ? fmt(T.fair.wait, { n: Math.ceil(-best) }) : ""; if (t !== c.was) { c.was = t; c.s.set(t); } }
    const t = now - this.blow.at, top = LUKAS.low + (LUKAS.high - LUKAS.low) * Math.min(1, this.blow.n / 100), up = 0.42, y = t < 0 || t > 2.4 ? LUKAS.low : t < up ? LUKAS.low + (top - LUKAS.low) * (1 - (1 - t / up) ** 2) : Math.max(LUKAS.low, top - 4.2 * (t - up) ** 2); this.puck?.position.set(LUKAS.x, y, LUKAS.z + 0.02); if (this.puck) this.puck.visible = !me || Math.hypot(me.x - LUKAS.x, me.z - LUKAS.z) < 50; if (this.best) this.best.visible = !me || Math.hypot(me.x - LUKAS.x, me.z - LUKAS.z) < 20;
  }
  update(now: number, me: { x: number; z: number } | null) {
    this.fairness(now, me);
    RIDES.forEach((r, i) => {
      const m = this.rides[i]; if (!m) return; ridePose(i, now, AT); m.position.set(AT.x, AT.y, AT.z);
      if (r.kind === "coaster" || r.kind === "flume") { const q = trainSpot(r, now), flat = Math.hypot(q.dx, q.dz); m.rotation.set(r.kind === "coaster" ? q.roll : Math.sin(now * 2.3 + i) * 0.02, Math.atan2(-q.dz, q.dx), Math.atan2(q.dy, flat)); }
      else if (r.kind === "wheel") m.rotation.z = Math.sin(now * 1.1 + i) * 0.03; else if (r.kind === "cable") m.rotation.z = Math.sin(now * 0.9 + i) * 0.02;
      else if (r.kind === "kraken") { const a = Math.atan2(AT.x - KRAKEN.x, AT.z - KRAKEN.z), arm = this.arms[r.n]; m.rotation.y = a + Math.PI; arm.position.set(KRAKEN.x + Math.sin(a) * 0.9, 1.4, KRAKEN.z + Math.cos(a) * 0.9); arm.rotation.set(0, a - Math.PI / 2, Math.atan2(AT.y - KRAKEN.low, 4.45)); }
    });
    const k = krakenRun(now); this.head.rotation.y = k.turn; this.head.position.y = Math.sin(k.wave) * 0.12 * k.lift; this.hull.rotation.z = shipAngle(now); this.rim.rotation.z = -(now / WHEEL.turn) * Math.PI * 2; this.round.rotation.y = -now * CAROUSEL.spin;
    for (const a of this.all) { const x = a.r ? a.x : a.m.position.x, z = a.r ? a.z : a.m.position.z, d = me ? Math.hypot(me.x - x, me.z - z) - a.r : 0; a.m.visible = d < (this.rich ? 75 : 38); a.m.castShadow = d < (this.rich ? 16 : 6); }
    const y = towerY(now); if (me && me.z < -45 && this.wasY >= TOWER.top && y < TOWER.top) this.sound("whistle", TOWER.x, y, TOWER.z); this.wasY = y;
    if (me && me.z < -80) for (const [n, i] of [11, 16].entries()) { ridePose(i, now, AT); const down = AT.y > (n ? 8.6 : 13.6); if (this.wasGo[n] && !down && AT.y > 6) this.sound("whistle", AT.x, AT.y, AT.z); this.wasGo[n] = down; } // over the top, and down
    for (const [i, s] of this.signs.entries()) s.visible = !me || i === 4 || (i < 6 ? me.z < -20 : i === 6 ? me.z < -48 : me.z < -72);
  }
  dispose() { for (const s of this.signs) s.dispose(); for (const c of this.clocks) c.s.dispose(); this.best?.dispose(); this.puck?.removeFromParent(); for (const a of this.all) a.m.removeFromParent(); }
}
