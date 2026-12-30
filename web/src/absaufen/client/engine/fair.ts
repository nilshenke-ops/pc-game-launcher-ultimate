// The fair behind the north street and the cable car: what stands still, what turns, and moving it by the clock of the server.
import * as THREE from "three";
import { CABLE, CAROUSEL, ridePose, RIDES, TOWER, towerY, WHEEL } from "../../shared/rides";
import type { Pose } from "../../shared/wreck";
import { T } from "../i18n";
import type { Kit } from "./kit";
import { TextSprite } from "./materials";
import { CORAL, DARK, GOLD, INK, LIGHT, SEA, STONE, tone, W, WOOD } from "./quarter";

const BLUE = "#3D6FB5", PINK = "#F4A0C0", LILA = "#8C5BB5", MIX = [CORAL, GOLD, SEA, PINK, BLUE, W, LILA, "#7FB24A"], BULB = [LIGHT, "#FF9F7A", "#8FE3DA", "#FFB3D9"];
/** A row of bulbs from one point to the other. */
const bulbs = (k: Kit, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, gap = 0.45, r = 0.075) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0, z1 - z0) / gap)); for (let i = 0; i <= n; i++) k.ball(r, x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, z0 + ((z1 - z0) * i) / n, BULB[i % 4], "glow", 1, 1, 1, 6); };
const bar = (k: Kit, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, t: number, c: string, kind: "matte" | "brass" = "matte") => { const l = Math.hypot(x1 - x0, y1 - y0, z1 - z0), flat = Math.hypot(x1 - x0, z1 - z0); k.box(t, l, t, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, c, kind, Math.atan2(flat, y1 - y0), Math.atan2(x1 - x0, z1 - z0)); };

/** The ground of the fair: a chequered square in warm colours, a round place for every ride. */
export function fairGround(k: Kit) {
  const c = ["#B08A7C", "#9C7A86", "#C09A84", "#8F7080"]; for (let i = 0; i < 40; i++) for (let j = 0; j < 16; j++) k.box(2.14, 0.03, 2.14, -42.9 + i * 2.2, -0.003, -51.1 - j * 2.2, c[(i * 3 + j * 5 + ((i * j) % 2)) % 4]);
  const round = (x: number, z: number, r: number, a: string, b: string) => { k.cyl(r, r, 0.03, x, 0.006, z, a, "matte", 40).cyl(r - 0.35, r - 0.35, 0.03, x, 0.012, z, b, "matte", 40); for (let i = 0; i < 12; i++) { const w = (i * Math.PI) / 6; k.box(0.5, 0.012, r - 1.2, x + Math.sin(w) * (r - 1) * 0.55, 0.029, z + Math.cos(w) * (r - 1) * 0.55, a, "matte", 0, w); } };
  round(CAROUSEL.x, CAROUSEL.z, 7.2, "#C9574A", "#E8C79A"); round(TOWER.x, TOWER.z, 4.6, "#27497A", "#8FB3C9"); k.box(17.6, 0.03, 4.6, WHEEL.x, 0.008, WHEEL.z, "#2F6F5E").box(17, 0.03, 4, WHEEL.x, 0.014, WHEEL.z, "#A9CDB4"); round(CABLE.x, CABLE.z1, 2.9, "#8C5BB5", "#D9C3E8");
  k.box(4, 0.03, 26.4, 0, 0.004, -64.4 + 0.2, "#D8B08C"); // the way to the cinema
}
/** Gate, legs, masts, pylons, stations: everything of the fair that does not move. */
function still(k: Kit) {
  for (const s of [-1, 1]) { k.to(s * 6.2, 0, -52); k.box(0.7, 5, 0.7, 0, 2.5, 0, CORAL); for (let i = 0; i < 6; i++) k.box(0.74, 0.4, 0.74, 0, 0.5 + i * 0.82, 0, i % 2 ? W : GOLD); k.ball(0.55, 0, 5.4, 0, GOLD, "brass", 1, 1, 1, 18).box(1, 0.3, 1, 0, 0.15, 0, STONE); k.to(); }
  for (let i = 0; i < 24; i++) { const a = Math.PI * ((i + 0.5) / 24), x = Math.cos(a) * 6.2, y = 5 + Math.sin(a) * 2.3; k.box(0.9, 0.5, 0.5, x, y, -52, i % 2 ? W : CORAL, "matte", 0, 0, a + Math.PI / 2 - (Math.cos(a) * 0.5)); k.ball(0.09, x, y + 0.02, -51.7, BULB[i % 4], "glow", 1, 1, 1, 7).ball(0.09, x, y + 0.02, -52.3, BULB[i % 4], "glow", 1, 1, 1, 7); }
  { // big wheel: two A-frames and a ticket booth
    const { x, y, z } = WHEEL; for (const q of [-1.5, 1.5]) { for (const s of [-1, 1]) bar(k, x + s * 3.6, 0, z + q, x, y, z + q * 0.75, 0.32, BLUE); bar(k, x - 2.1, y * 0.42, z + q * 0.9, x + 2.1, y * 0.42, z + q * 0.9, 0.16, W); bulbs(k, x - 3.6, 0.2, z + q * 1.12, x, y - 0.2, z + q * 0.92, 0.6); bulbs(k, x + 3.6, 0.2, z + q * 1.12, x, y - 0.2, z + q * 0.92, 0.6); }
    k.cyl(0.3, 0.3, 3, x, y, z, GOLD, "brass", 18, Math.PI / 2).soft(1.7, 2.2, 1.5, x - 7.4, 1.1, z + 4.2, PINK, 0.06).box(1.1, 0.8, 0.06, x - 7.4, 1.4, z + 4.98, LIGHT, "glow").cyl(0, 1.4, 1, x - 7.4, 2.7, z + 4.2, CORAL, "matte", 4, 0, Math.PI / 4);
  }
  { // drop tower
    const { x, z, top } = TOWER; for (const a of [-0.3, 0.3]) for (const b of [-0.3, 0.3]) k.box(0.12, 18, 0.12, x + a, 9, z + b, CORAL); for (let i = 0; i < 18; i++) { k.box(0.7, 0.1, 0.7, x, 0.6 + i, z, i % 2 ? W : CORAL); k.box(0.86, 0.07, 0.07, x, 1.1 + i, z + 0.3, W, "matte", 0, 0, i % 2 ? 0.9 : -0.9).box(0.86, 0.07, 0.07, x, 1.1 + i, z - 0.3, W, "matte", 0, 0, i % 2 ? -0.9 : 0.9); }
    for (const [a, b] of [[-0.38, -0.38], [0.38, 0.38], [-0.38, 0.38], [0.38, -0.38]]) bulbs(k, x + a, 1, z + b, x + a, top + 2.4, z + b, 0.9); k.cyl(0.9, 0.9, 0.5, x, 18.2, z, GOLD, "brass", 20).cyl(0, 0.8, 1.4, x, 19.1, z, BLUE, "matte", 16).ball(0.2, x, 19.9, z, LIGHT, "glow");
  }
  { // cable car: pylons with rollers, a rope there and one back, two stations
    const { x, z0, z1, up, side } = CABLE, rope = 0.3 + up + 2.75; for (const z of [-6.6, -34]) { k.box(0.4, 15.6, 0.4, x, 7.8, z, SEA); for (let i = 0; i < 5; i++) k.box(0.46, 0.4, 0.46, x, 1.4 + i * 3, z, W); k.box(side * 2 + 0.9, 0.3, 0.3, x, rope + 0.24, z, SEA).box(1, 0.2, 1, x, 0.1, z, STONE); for (const q of [-side, side]) k.cyl(0.2, 0.2, 0.16, x + q, rope + 0.04, z, GOLD, "brass", 14, 0, 0, Math.PI / 2); }
    for (const [z, s] of [[z0, 1], [z1, -1]] as const) { // from the station the ropes climb to their height
      for (const q of [-side, side]) for (let i = 0; i < 10; i++) { const h = (d: number) => { const u = Math.min(1, d / CABLE.climb); return 0.3 + up * u * u * (3 - 2 * u) + 2.75; }, a = i * 1.4, b = a + 1.4; bar(k, x + q, h(a), z - s * a, x + q, h(b), z - s * b, 0.05, INK); }
      const back = z + s * 2.5; k.box(6.4, 0.22, 0.24, x, 4.1, back, SEA); for (const q of [-side, side]) k.cyl(0.6, 0.6, 0.16, x + q, 3.2, back - s * 0.4, GOLD, "brass", 24, Math.PI / 2); for (const q of [-3, 3]) k.box(0.24, 4.1, 0.24, x + q, 2.05, back, SEA); for (let i = 0; i < 12; i++) k.box(0.54, 0.09, 3.4, x - 3.03 + i * 0.55, 4.32, back - s * 1.2, i % 2 ? W : SEA, "matte", s * 0.16); bulbs(k, x - 3, 3.95, back - s * 0.16, x + 3, 3.95, back - s * 0.16);
    }
    for (const q of [-side, side]) bar(k, x + q, rope, z0 - CABLE.climb, x + q, rope, z1 + CABLE.climb, 0.05, INK);
  }
  // booths with prizes, balloons
  for (const [x, z, c, t] of [[-38.6, -53.6, CORAL, 0], [38.6, -53.6, BLUE, 0]] as const) { k.to(x, 0, z, t); k.box(3, 1, 0.8, 0, 0.5, 0, WOOD).box(3.1, 0.08, 0.95, 0, 1.02, 0, W); for (const q of [-1.45, 1.45]) k.cyl(0.05, 0.05, 2.7, q, 1.35, 0.3, DARK).cyl(0.05, 0.05, 2.7, q, 1.35, -1.2, DARK); for (let i = 0; i < 8; i++) k.box(0.4, 0.07, 2, -1.4 + i * 0.4, 2.75, -0.35, i % 2 ? W : c, "matte", 0.14); for (let i = 0; i < 12; i++) k.ball(0.17, -1.2 + (i % 6) * 0.48, 1.5 + Math.floor(i / 6) * 0.6, -1.1, MIX[i % 8], "matte", 1, 1.1, 1, 10); k.to(); }
  for (const [x, z] of [[-9.4, -54.2], [9.4, -54.2]]) for (let i = 0; i < 7; i++) { const a = i * 0.9; k.ball(0.26, x + Math.cos(a) * 0.4, 2.9 + (i % 3) * 0.32, z + Math.sin(a) * 0.4, MIX[i % 8], "matte", 1, 1.2, 1, 12).cyl(0.008, 0.008, 1.7, x + Math.cos(a) * 0.2, 2 + (i % 3) * 0.16, z + Math.sin(a) * 0.2, W, "matte", 4, Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12); }
}
export const FAIR_PROCS: Record<string, (k: Kit) => void> = {
  fair_still: still,
  /** the turning rims with spokes and bulbs */
  fair_wheel(k) { const { r, cabins } = WHEEL; for (const z of [-1.05, 1.05]) { for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2, b = ((i + 1) / 48) * Math.PI * 2; for (const q of [r, r * 0.62]) bar(k, Math.sin(a) * q, Math.cos(a) * q, z, Math.sin(b) * q, Math.cos(b) * q, z, 0.13, W); k.ball(0.085, Math.sin(a) * (r + 0.02), Math.cos(a) * (r + 0.02), z * 1.09, BULB[i % 4], "glow", 1, 1, 1, 6); } for (let i = 0; i < cabins * 2; i++) { const a = (i / (cabins * 2)) * Math.PI * 2; bar(k, 0, 0, z, Math.sin(a) * r, Math.cos(a) * r, z, 0.09, MIX[i % 8]); } k.cyl(0.8, 0.8, 0.14, 0, 0, z * 1.05, GOLD, "brass", 24, Math.PI / 2).cyl(0.5, 0.5, 0.16, 0, 0, z * 1.08, CORAL, "matte", 24, Math.PI / 2); } for (let i = 0; i < cabins; i++) { const a = (i / cabins) * Math.PI * 2; k.cyl(0.06, 0.06, 2.2, Math.sin(a) * r, Math.cos(a) * r, 0, INK, "matte", 8, Math.PI / 2); } },
  fair_tower(k) { const h = TOWER.hx; for (const [x, z, w, d] of [[0, h - 0.65, h * 2, 1.3], [0, -h + 0.65, h * 2, 1.3], [h - 0.65, 0, 1.3, h * 2 - 2.6], [-h + 0.65, 0, 1.3, h * 2 - 2.6]]) k.box(w, 0.12, d, x, -0.06, z, BLUE).box(w - 0.1, 0.02, d - 0.1, x, 0.001, z, "#6C93C9"); for (const s of [-1, 1]) { k.box(h * 2, 0.1, 0.1, 0, 0.95, s * h, GOLD, "brass").box(0.1, 0.1, h * 2, s * h, 0.95, 0, GOLD, "brass"); for (let i = 0; i < 5; i++) k.box(0.07, 0.95, 0.07, -h + i * (h / 2), 0.48, s * h, W).box(0.07, 0.95, 0.07, s * h, 0.48, -h + i * (h / 2), W); } bulbs(k, -h, -0.2, h, h, -0.2, h, 0.4); bulbs(k, -h, -0.2, -h, h, -0.2, -h, 0.4); k.box(0.9, 0.5, 0.9, 0, 0.25, 0, CORAL); },
  fair_cable(k) { const { hx, hz } = CABLE; k.box(hx * 2, 0.12, hz * 2, 0, -0.06, 0, "#B9A3D0").soft(hx * 2 + 0.1, 0.3, hz * 2 + 0.1, 0, -0.26, 0, LILA, 0.08); for (const x of [-1, 1]) { k.box(0.08, 0.85, hz * 2, x * hx, 0.42, 0, LILA).box(0.1, 0.08, hz * 2 + 0.06, x * hx, 0.88, 0, GOLD, "brass"); for (const z of [-1, 1]) k.cyl(0.045, 0.045, 2.1, x * (hx - 0.05), 1.05, z * (hz - 0.05), W, "matte", 8); } for (let i = 0; i < 6; i++) k.box(0.4, 0.1, hz * 2 + 0.3, -1 + i * 0.4, 2.14, 0, i % 2 ? W : LILA); k.cyl(0.05, 0.05, 0.7, 0, 2.5, 0, INK).box(0.16, 0.18, 0.7, 0, 2.8, 0, GOLD, "brass").ball(0.1, 0, 2.02, 0, LIGHT, "glow"); },
  /** floor, middle, roof and animals of the carousel in one turning piece */
  fair_carousel(k) {
    const { r } = CAROUSEL; k.cyl(r, r - 0.1, 0.3, 0, -0.15, 0, CORAL, "matte", 40).cyl(r - 0.05, r - 0.05, 0.02, 0, 0, 0, "#E8C79A", "matte", 40); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; k.box(0.1, 0.012, r - 1, Math.sin(a) * (r * 0.6), 0.012, Math.cos(a) * (r * 0.6), "#B98A5E", "matte", 0, a); }
    k.cyl(0.8, 0.9, 3.6, 0, 1.8, 0, W, "matte", 16); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; k.box(0.5, 1.7, 0.05, Math.sin(a) * 0.86, 1.7, Math.cos(a) * 0.86, MIX[i], "matte", 0, a).box(0.34, 1.4, 0.06, Math.sin(a) * 0.87, 1.7, Math.cos(a) * 0.87, "#BFE8F0", "brass", 0, a); }
    for (let i = 0; i < 24; i++) { const a = ((i + 0.5) / 24) * Math.PI * 2, c = i % 2 ? W : CORAL; k.box(1.24, 0.08, r + 0.35, Math.sin(a) * (r + 0.2) * 0.5, 4.1 + 0.5, Math.cos(a) * (r + 0.2) * 0.5, c, "matte", 0.24, a).box(1.27, 0.5, 0.08, Math.sin(a) * (r + 0.25), 3.85, Math.cos(a) * (r + 0.25), i % 2 ? GOLD : BLUE, "matte", 0, a); k.ball(0.08, Math.sin(a) * (r + 0.32), 3.62, Math.cos(a) * (r + 0.32), BULB[i % 4], "glow", 1, 1, 1, 7); } k.cyl(0, 0.7, 0.9, 0, 5.5, 0, GOLD, "brass", 16).ball(0.16, 0, 6, 0, CORAL);
    for (let i = 0; i < 8; i++) { // four seahorses, four fat fish
      const a = (i / 8) * Math.PI * 2, x = Math.sin(a) * 3.3, z = Math.cos(a) * 3.3, y = 0.75 + (i % 2) * 0.22, c = MIX[(i * 3) % 8]; k.cyl(0.04, 0.04, 3.7, x, 1.85, z, GOLD, "brass", 8); k.to(x, y, z, a + Math.PI / 2);
      if (i % 2) k.ball(0.36, 0, 0, 0, c, "matte", 0.8, 0.95, 1.5, 16).cyl(0, 0.3, 0.4, 0, 0, -0.66, tone(c, 0.8), "matte", 4, Math.PI / 2).ball(0.07, 0.24, 0.12, 0.34, W).ball(0.07, -0.24, 0.12, 0.34, W).ball(0.035, 0.28, 0.12, 0.39, INK).ball(0.035, -0.28, 0.12, 0.39, INK).box(0.06, 0.26, 0.4, 0, 0.4, -0.05, tone(c, 0.8)).box(0.5, 0.08, 0.42, 0, 0.32, 0, W);
      else k.ball(0.28, 0, 0.05, 0, c, "matte", 0.85, 1.15, 1, 14).cyl(0.14, 0.2, 0.5, 0, 0.42, 0.12, c, "matte", 12, 0.4).ball(0.2, 0, 0.72, 0.24, c, "matte", 0.9, 0.95, 1.1, 14).cyl(0.06, 0.09, 0.3, 0, 0.66, 0.5, c, "matte", 10, Math.PI / 2).ball(0.05, 0.15, 0.78, 0.32, INK).ball(0.05, -0.15, 0.78, 0.32, INK).ring(0.2, 0.08, 0, -0.34, -0.08, tone(c, 0.85), "matte", 0, Math.PI / 2, 0, Math.PI * 1.4).box(0.05, 0.4, 0.2, 0, 0.6, -0.04, GOLD).box(0.44, 0.08, 0.36, 0, 0.3, -0.02, W);
      k.to();
    }
  },
};
for (let n = 0; n < 4; n++) FAIR_PROCS[`fair_cabin${n}`] = (k) => { // a teacup that hangs from the wheel
  const c = [CORAL, SEA, GOLD, PINK][n], { hx, hz } = WHEEL; k.box(hx * 2, 0.1, hz * 2, 0, -0.05, 0, tone(c, 0.7)).soft(hx * 2 + 0.08, 0.22, hz * 2 + 0.08, 0, -0.2, 0, c, 0.08); for (const x of [-1, 1]) k.box(0.08, 0.62, hz * 2, x * hx, 0.31, 0, c).box(0.1, 0.07, hz * 2 + 0.05, x * hx, 0.64, 0, W).cyl(0.035, 0.035, 2, x * (hx - 0.03), 1.0, 0, GOLD, "brass", 8);
  k.box(0.1, 0.09, 0.2, 0, 2.02, 0, INK); for (let i = 0; i < 6; i++) k.box(0.34, 0.07, hz * 2 + 0.2, -0.85 + i * 0.34, 1.86 + (i > 0 && i < 5 ? 0.06 : 0), 0, i % 2 ? W : c); k.ball(0.08, 0, 1.72, 0, LIGHT, "glow");
};
const AT: Pose = { x: 0, y: 0, z: 0, on: true };
export class Fair {
  private rides: THREE.Mesh[]; private rim: THREE.Mesh; private round: THREE.Mesh; private signs: TextSprite[]; private wasY = 0;
  /** plays a sound at a place */ sound: (name: string, x: number, y: number, z: number) => void = () => undefined;
  constructor(make: (name: string) => THREE.Mesh, root: THREE.Object3D) {
    make("fair_still").castShadow = false; this.rides = RIDES.map((r) => make(r.kind === "wheel" ? `fair_cabin${r.n % 4}` : `fair_${r.kind}`)); this.rim = make("fair_wheel"); this.rim.position.set(WHEEL.x, WHEEL.y + 1.95, WHEEL.z); this.round = make("fair_carousel"); this.round.position.set(CAROUSEL.x, CAROUSEL.y, CAROUSEL.z);
    const t = T.fair; this.signs = ([[t.title, 0, 8, -51.9, 0.9], [t.wheel, WHEEL.x - 7.4, 3.7, WHEEL.z + 4.2, 0.4], [t.carousel, CAROUSEL.x, 6.9, CAROUSEL.z, 0.5], [t.tower, TOWER.x, 3.6, TOWER.z + 2.6, 0.42], [t.cable, CABLE.x, 4.9, CABLE.z0 + 1.4, 0.42], [t.cable, CABLE.x, 4.9, CABLE.z1 - 1.4, 0.42]] as const).map(([text, x, y, z, size]) => { const s = new TextSprite({ size, back: "#FFF2DC", color: "#17303C", border: CORAL }); s.set(text); s.position.set(x, y, z); root.add(s); return s; });
  }
  update(now: number, me: { x: number; z: number } | null) {
    RIDES.forEach((r, i) => { const m = this.rides[i]; ridePose(i, now, AT); m.position.set(AT.x, AT.y, AT.z); m.rotation.z = r.kind === "wheel" ? Math.sin(now * 1.1 + i) * 0.03 : r.kind === "cable" ? Math.sin(now * 0.9 + i) * 0.02 : 0; });
    this.rim.rotation.z = -(now / WHEEL.turn) * Math.PI * 2; this.round.rotation.y = -now * CAROUSEL.spin;
    const y = towerY(now); if (me && me.z < -45 && this.wasY >= TOWER.top && y < TOWER.top) this.sound("whistle", TOWER.x, y, TOWER.z); this.wasY = y;
    const near = !me || me.z < -20; for (const [i, s] of this.signs.entries()) s.visible = near || i === 4;
  }
  dispose() { for (const s of this.signs) s.dispose(); }
}
