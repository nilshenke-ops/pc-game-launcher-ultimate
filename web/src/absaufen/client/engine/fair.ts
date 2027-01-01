// The fair behind the north street, the park with the big rides and the cable car. The models come from Blender (absaufen-assets/blender/park.py);
// what turns, swings and rolls is moved here by the clock of the server.
import * as THREE from "three";
import { STREET } from "../../shared/city";
import { BOOTHS, HALTS, PARK_GATE, PARK_TREES, PINES, PRIZES } from "../../shared/park";
import { CABLE, CAROUSEL, KRAKEN, krakenRun, ridePose, RIDES, SHIP, shipAngle, TOWER, towerY, trainSpot, WHEEL } from "../../shared/rides";
import { HARBOUR } from "../../shared/level";
import type { Pose } from "../../shared/wreck";
import { T } from "../i18n";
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
  { far: 80, parts: [s1("p_fence"), ...BOOTHS.slice(0, 4).map(([x, z, n]) => s1(`p_booth${n}`, x, z)), s1("p_balloons", -6.6, -87.8), s1("p_balloons", 6.6, -87.8), ...PARK_TREES.map(([x, z, k], i) => s1("p_tree", x, z, i * 1.7, k)), ...PINES.map(([x, z], i) => s1("p_pines", x, z, Math.abs(x) > 42 ? Math.PI / 2 + (i % 3) * 0.2 : (i % 3) * 0.2, 1.05 + ((i * 7) % 5) * 0.09))] },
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
  }
  update(now: number, me: { x: number; z: number } | null) {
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
  dispose() { for (const s of this.signs) s.dispose(); for (const a of this.all) a.m.removeFromParent(); }
}
