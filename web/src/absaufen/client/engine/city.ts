// The town around the harbour quarter, put together in code: streets, blocks, twelve shops with an inside of their own, the hotel, the park and the market.
import { FAIR_PROCS, fairGround } from "./fair";
import { WRECK_PROCS } from "./wrecks";
import * as THREE from "three";
import { LANDMARK_PROCS, rowHouse, sails, upperHouse } from "./houses";
import { LIVED, lifeZone } from "./zones";
import { EDGE, EDGE_X } from "../../shared/lands";
import { ROADS } from "../../shared/traffic";
import { BED, boardOf, CITY, STREET, CITY_HOUSES, CLOCK, counterOf, FLATS, GAZEBO, POND, STALLS, TREES, type CityHouse } from "../../shared/city";
import type { Kit } from "./kit";
import { gear, house, LEAF, LIGHT, onWall, plinth, resident, residentArm, residentLeg, tone, windowAt } from "./quarter";

const W = "#FFF2DC", WOOD = "#8A5232", DARK = "#5A3522", GOLD = "#FFC53A", INK = "#17303C", CORAL = "#FF6B57", SEA = "#18A999", STONE = "#8E8494", COPPER = "#C58A50", STEEL = "#AAB4C0";
const BLOOM = [CORAL, "#FFD36B", "#F4A0C0", W, "#8C7BE0"];

/** Drains lie in the gutter at the edge of a road, never under its markings. */
export const DRAINS = [[-31, -16.75], [33, -20.85], [-10.5, -37.95], [17.5, -40.05], [-36, -37.95], [36, -40.05]] as const;
// ───────────────────────── ground ─────────────────────────
/** Zebra crossings: middle, and how far they reach along and across the road. */
export const CROSSINGS = [[-21.6, -18.8], [21.4, -18.8], [-14, -39], [14, -39]] as const;
function streets(k: Kit) {
  k.edge = true; // of a slab in the ground only the top is ever seen
  const pave = ["#A08C97", "#94818F", "#AC98A2", "#8C798A"];
  /** big slabs with a joint between them */
  const slabs = (x0: number, x1: number, z0: number, z1: number, size = 1.9, tones = pave) => {
    const n = Math.max(1, Math.round((x1 - x0) / size)), m = Math.max(1, Math.round((z1 - z0) / size)), a = (x1 - x0) / n, b = (z1 - z0) / m;
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) k.box(a - 0.06, 0.03, b - 0.06, x0 + (i + 0.5) * a, -0.003, z0 + (j + 0.5) * b, tones[(i * 5 + j * 3 + ((i * j) % 3)) % tones.length]);
  };
  const road = ["#5E5768", "#655D6E", "#585162"];
  slabs(-44, -20.4, -13, 9.2); slabs(20.4, 44, -13, 9.2); // around the quay street
  slabs(-44, 44, -26.6, -21.8, 1.6); slabs(-44, -20.4, -15.8, -13, 1.4); slabs(20.4, 44, -15.8, -13, 1.4); slabs(-20.4, 20.4, -21.8, -19.6, 1.1);
  slabs(-44, 44, -50, -33.4, 2.2);
  k.edge = false;
  // roads, a hair above the slabs, with a kerb on both sides and a dashed line
  const lane = (x0: number, x1: number, z0: number, z1: number) => {
    const long = x1 - x0 > z1 - z0, n = Math.round((long ? x1 - x0 : z1 - z0) / 2.4), len = (long ? x1 - x0 : z1 - z0) / n;
    for (let i = 0; i < n; i++) for (let r = 0; r < 2; r++) {
      const w = (long ? z1 - z0 : x1 - x0) / 2, at = (long ? x0 : z0) + (i + 0.5) * len, off = (long ? z0 : x0) + (r + 0.5) * w;
      k.box(long ? len - 0.04 : w - 0.04, 0.03, long ? w - 0.04 : len - 0.04, long ? at : off, 0.012, long ? off : at, road[(i + r * 2) % 3]);
      const mx = long ? at : (x0 + x1) / 2, mz = long ? (z0 + z1) / 2 : at; // no dash under a crossing or where two roads meet: one of the two would flicker through the other
      if (r && i % 2 && !CROSSINGS.some(([a, b]) => Math.abs(a - mx) < 1.9 && Math.abs(b - mz) < 3) && !ROADS.some((q) => !(q[0] === x0 && q[1] === x1 && q[2] === z0 && q[3] === z1) && mx > q[0] - 0.8 && mx < q[1] + 0.8 && mz > q[2] - 0.8 && mz < q[3] + 0.8)) k.box(long ? 1.3 : 0.12, 0.012, long ? 0.12 : 1.3, long ? at : (x0 + x1) / 2, 0.032, long ? (z0 + z1) / 2 : at, "#E9D9B4");
    }
    for (const s of [0, 1]) k.box(long ? x1 - x0 : 0.18, 0.07, long ? 0.18 : z1 - z0, long ? (x0 + x1) / 2 : s ? x1 : x0, 0.02, long ? (s ? z1 : z0) : (z0 + z1) / 2, "#C9BBAF");
  };
  for (const [x0, x1, z0, z1] of ROADS) lane(x0, x1, z0, z1);
  k.edge = true; fairGround(k); k.edge = false;
  // crossings
  for (const [x, z] of CROSSINGS) for (let i = 0; i < 6; i++) k.box(1.7, 0.012, 0.4, x, 0.036, z - (z < -30 ? 1.4 : 2.3) + i * (z < -30 ? 0.56 : 0.92), W);
  // the quay goes on to both ends of the town
  for (const s of [-1, 1]) for (let i = 0; i < 30; i++) k.box(0.76, 0.04, 10.6, s * (20.4 + i * 0.8), -0.004, 14.6, i % 3 === 0 ? "#A2653C" : i % 3 === 1 ? "#935A34" : "#AD7044");
  // the park: lawn with a path around the pond
  k.box(22, 0.05, 15.4, -32, 0.012, 6, "#4E8B4F"); for (let i = 0; i < 90; i++) { const a = i * 2.399, x = -32 + Math.cos(a) * ((i * 7) % 105) / 10, z = 6 + Math.sin(a) * ((i * 5) % 74) / 10; k.box(0.9, 0.012, 0.7, x, 0.04, z, i % 2 ? "#5B9A58" : "#468047", "matte", 0, a); }
  k.ring(3.5, 0.55, POND.x, -0.485, POND.z, "#D8C3A0").box(1.5, 0.02, 7.4, -30.6, 0.045, 1.6, "#D8C3A0").box(5, 0.02, 1.4, -29, 0.047, 6, "#D8C3A0");
}

// ───────────────────────── green and street furniture ─────────────────────────
function tree(k: Kit, x: number, z: number, n: number) {
  k.to(x, 0, z, n * 1.7);
  k.ring(0.62, 0.09, 0, 0.05, 0, STONE).cyl(0.13, 0.2, 1.9, 0, 0.95, 0, "#7A4E33", "matte", 10).cyl(0.05, 0.08, 0.9, 0.3, 1.9, 0, "#7A4E33", "matte", 8, 0, 0, -0.7).cyl(0.05, 0.08, 0.8, -0.26, 1.85, 0.1, "#7A4E33", "matte", 8, 0.2, 0, 0.65);
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i ? 0.62 : 0; k.ball(0.62 - (i % 3) * 0.1, Math.cos(a) * r, 2.5 + (i % 4) * 0.27, Math.sin(a) * r, LEAF[(i + n) % 3], "matte", 1.1, 0.85, 1.1, 10); }
  if (n % 2) for (let i = 0; i < 10; i++) { const a = i * 2.1; k.ball(0.07, Math.cos(a) * 1.02, 2.4 + (i % 5) * 0.2, Math.sin(a) * 1.02, BLOOM[(i + n) % 5], "matte", 1, 1, 1, 6); }
  k.to();
}
const grove = (k: Kit) => TREES.forEach(([x, z], i) => { if (z < -50) tree(k, x, z, i); });
function park(k: Kit) {
  TREES.forEach(([x, z], i) => { if (z > -50) tree(k, x, z, i); });
  const { x, z } = POND; // a pond with water lilies and a duck that never moves
  for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8; k.soft(0.95, 0.42, 0.5, x + Math.sin(a) * 2.35, 0.2, z + Math.cos(a) * 2.35, ["#9A8F9C", "#857A8A", "#A89BA6"][i % 3], 0.1, "matte", 0, a); }
  k.cyl(2.2, 2.2, 0.1, x, 0.26, z, "#2E9AA0", "matte", 30).cyl(0.35, 0.5, 0.7, x, 0.6, z, STONE, "matte", 14).cyl(0.75, 0.4, 0.16, x, 1.0, z, STONE, "matte", 18).ball(0.2, x, 1.24, z, "#8FE3DA", "matte", 1, 1.3, 1);
  for (let i = 0; i < 6; i++) { const a = i * 1.1; k.cyl(0.24, 0.24, 0.02, x + Math.cos(a) * 1.5, 0.32, z + Math.sin(a) * 1.5, LEAF[i % 3], "matte", 12); if (i % 2) k.ball(0.09, x + Math.cos(a) * 1.5, 0.37, z + Math.sin(a) * 1.5, "#F4A0C0", "matte", 1, 0.7, 1, 8); }
  k.ball(0.2, x + 1.1, 0.42, z - 0.8, "#FFD36B", "matte", 1.3, 0.8, 1).ball(0.12, x + 1.32, 0.62, z - 0.8, "#FFD36B").cyl(0, 0.05, 0.12, x + 1.47, 0.6, z - 0.8, CORAL, "matte", 8, 0, 0, -Math.PI / 2);
  k.to(GAZEBO.x, 0, GAZEBO.z); // a pavilion for the band
  k.cyl(3.0, 3.1, 0.06, 0, 0.04, 0, "#A9744C", "matte", 8);
  for (const a of [-1.9, 1.9]) for (const b of [-1.9, 1.9]) k.cyl(0.09, 0.11, 2.6, a, 1.3, b, W, "matte", 12).cyl(0.17, 0.17, 0.12, a, 2.55, b, GOLD, "brass", 12).ball(0.12, a, 2.2, b, LIGHT, "glow");
  k.cyl(0.2, 3.1, 1.3, 0, 3.25, 0, CORAL, "matte", 8).cyl(3.15, 3.15, 0.14, 0, 2.62, 0, W, "matte", 8).ball(0.2, 0, 4.0, 0, GOLD, "brass"); k.to();
  STALLS.forEach(([sx, sz], n) => { // the market
    k.to(sx, 0, sz); const col = [CORAL, SEA, GOLD][n];
    k.soft(3, 0.9, 1.1, 0, 0.45, 0, WOOD, 0.04).box(3.1, 0.06, 1.2, 0, 0.96, 0, W); for (let i = 0; i < 6; i++) k.box(0.42, 0.7, 0.03, -1.22 + i * 0.49, 0.45, 0.56, i % 2 ? "#9C6238" : "#7E4A2B");
    for (const a of [-1.4, 1.4]) k.cyl(0.05, 0.05, 2.5, a, 1.25, -0.5, DARK).cyl(0.04, 0.04, 2.2, a, 1.1, 0.56, DARK);
    for (let i = 0; i < 8; i++) k.box(0.4, 0.06, 1.6, -1.4 + i * 0.4, 2.42, 0.05, i % 2 ? W : col, "matte", 0.24);
    for (let i = 0; i < 5; i++) { k.box(0.5, 0.16, 0.8, -1.12 + i * 0.56, 1.06, 0.05, "#B67B45"); for (let j = 0; j < 7; j++) { const c = [["#E2483B", "#F59E3A"], ["#7FB24A", "#F2D24B"], ["#8C5BB5", "#E2483B"]][n][i % 2]; k.ball(0.1, -1.27 + i * 0.56 + (j % 3) * 0.15, 1.17 + (j > 5 ? 0.09 : 0), -0.2 + Math.floor(j / 3) * 0.24, c, "matte", 1, 0.95, 1, 8); } }
    k.to();
  });
  // people of the town
  ([[-36, -3.4, 0.4, "#2E7F95", W, CORAL, "#F2B98F"], [25.5, 1.1, 0, CORAL, W, "#27497A", "#C98A62"], [35.5, 1.1, 0, SEA, GOLD, "#B23A48", "#8D5A41"], [-16.6, -24.4, 0.6, "#7B3F6B", "#F4A0C0", GOLD, "#E9A57E"], [5.6, -40.2, -0.5, "#3D6FB5", W, "#5A3522", "#F2B98F"], [-6.2, -39.9, 0.9, "#C58A50", SEA, INK, "#8D5A41"]] as const).forEach(([x2, z2, turn, coat, apron, cap, skin]) => resident(k, x2, z2, turn, coat, apron, cap, skin));
}
const FLOWERS = ["#F4A0C0", "#FFD36B", CORAL, W, "#8C7BE0"];
/** What stands about in the streets, garlands of light across them, and lids in the road. */
function streetlife(k: Kit, zone: number) {
  STREET.forEach(([kind, x, z, turn], n) => {
    if (lifeZone(x, z) !== zone) return;
    k.to(x, 0, z, turn);
    if (kind === "tub") { k.soft(1.7, 0.42, 0.7, 0, 0.21, 0, n % 2 ? "#9C6238" : STONE, 0.05).box(1.74, 0.07, 0.74, 0, 0.42, 0, n % 2 ? WOOD : "#A89BA6"); for (let i = 0; i < 7; i++) k.ball(0.2, -0.66 + i * 0.22, 0.6 + (i % 2) * 0.05, (i % 3 - 1) * 0.08, LEAF[(i + n) % 3], "matte", 1, 0.9, 1, 8); for (let i = 0; i < 9; i++) k.ball(0.055, -0.7 + i * 0.175, 0.78 + (i % 3) * 0.03, (i % 2 ? 0.14 : -0.1), FLOWERS[(i + n) % 5], "matte", 1, 1, 1, 6); }
    else if (kind === "post") k.cyl(0.24, 0.26, 1.05, 0, 0.55, 0, "#D9402F", "matte", 18).ball(0.25, 0, 1.08, 0, "#D9402F", "matte", 1, 0.55, 1, 18).box(0.26, 0.05, 0.04, 0, 0.92, 0.235, INK).box(0.2, 0.14, 0.03, 0, 0.7, 0.245, W).cyl(0.29, 0.31, 0.09, 0, 0.05, 0, INK, "matte", 18);
    else if (kind === "bin") { k.cyl(0.24, 0.2, 0.66, 0, 0.38, 0, "#2F5A4E", "matte", 14).cyl(0.26, 0.26, 0.06, 0, 0.73, 0, GOLD, "brass", 14).cyl(0.2, 0.2, 0.03, 0, 0.75, 0, INK, "matte", 14); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; k.box(0.03, 0.56, 0.02, Math.sin(a) * 0.23, 0.38, Math.cos(a) * 0.23, "#3F7565", "matte", 0, a); } }
    else if (kind === "hydrant") { k.cyl(0.12, 0.14, 0.5, 0, 0.27, 0, GOLD, "brass", 12).ball(0.14, 0, 0.54, 0, CORAL, "matte", 1, 0.8, 1).cyl(0.17, 0.17, 0.06, 0, 0.05, 0, INK, "matte", 12); for (const q of [-1, 1]) k.cyl(0.06, 0.06, 0.12, q * 0.16, 0.38, 0, CORAL, "matte", 10, 0, 0, Math.PI / 2); }
    else if (kind === "bike") return; // from Blender, see fair.ts
    else if (kind === "cart") { k.soft(1.2, 0.4, 0.8, 0, 0.55, 0, "#9C6238", 0.04); for (const q of [-1, 1]) k.ring(0.32, 0.04, -0.15, 0.32, q * 0.46, DARK, "matte", 0).cyl(0.05, 0.05, 0.1, -0.15, 0.32, q * 0.46, GOLD, "brass", 8, Math.PI / 2).box(0.8, 0.05, 0.05, 0.85, 0.72, q * 0.3, WOOD, "matte", 0, 0, 0.1); for (let i = 0; i < 9; i++) k.ball(0.13, -0.42 + (i % 4) * 0.27, 0.82 + (i > 7 ? 0.14 : 0), -0.22 + Math.floor(i / 4) * 0.22, [CORAL, "#F59E3A", "#7FB24A"][(i + n) % 3], "matte", 1, 0.95, 1, 8); }
    else if (kind === "crates") { k.soft(0.7, 0.5, 0.62, -0.36, 0.26, 0, "#B67B45", 0.03).soft(0.62, 0.44, 0.6, 0.36, 0.23, 0.05, "#C58A50", 0.03).soft(0.5, 0.4, 0.5, -0.2, 0.7, 0, "#A2653C", 0.03, "matte", 0, 0.3); for (const y of [0.12, 0.4]) k.box(0.74, 0.06, 0.03, -0.36, y, 0.32, DARK).box(0.66, 0.05, 0.03, 0.36, y - 0.02, 0.36, DARK); k.ring(0.16, 0.04, 0.4, 0.5, 0.1, "#D9B16A"); }
    else { k.box(1.3, 0.9, 0.8, 0, 0.5, 0, CORAL); for (let i = 0; i < 6; i++) k.box(0.22, 0.05, 1.0, -0.55 + i * 0.22, 2.0, 0.02, i % 2 ? W : CORAL, "matte", 0.15); for (const q of [-0.6, 0.6]) k.cyl(0.03, 0.03, 1.1, q, 1.45, -0.3, DARK); k.box(1.36, 0.06, 0.86, 0, 0.97, 0, W); for (let i = 0; i < 8; i++) k.box(0.2, 0.02, 0.28, -0.48 + (i % 4) * 0.32, 1.01 + Math.floor(i / 4) * 0.02, i > 3 ? 0.18 : -0.16, [W, "#BFD9E6", "#F4D9B0"][i % 3], "matte", 0, 0.1 * (i % 3)); }
  });
  k.to();
}
/** Strings of lamps from house to house. */
function garlands(k: Kit) {
  for (const [x0, z0, x1, z1, y] of [[-33.2, -5.4, -31.2, -5.4, 4.4], [-37, -12.4, -37, -26, 5], [-27.5, -12.2, -27.5, -26, 5], [27.4, -12.2, 27.4, -26, 5], [37, -12.2, 37, -26, 5], [-35, -33.2, -35, -42, 5.2], [-22.5, -33, -22.5, -42, 5], [18.2, -33, 18.2, -42, 5], [32, -33, 32, -42, 5.2], [-6, -52, -12, -57, 4.6], [6, -52, 12, -57, 4.6], [-15.4, -61, -14, -74.6, 3.6], [14, -74.6, 23, -69, 3.6], [-34, -75, -14, -74.6, 3.6], [14, -74.6, 34, -75, 3.6], [25, 9, 39, 9, 3.6], [-38, 12.6, -24, 12.6, 3.6]] as const) {
    const n = Math.max(3, Math.round(Math.hypot(x1 - x0, z1 - z0) / 1.25)), yaw = Math.atan2(-(z1 - z0), x1 - x0), step = Math.hypot(x1 - x0, z1 - z0) / n;
    for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, sag = (u: number) => Math.sin(u * Math.PI) * 0.7; if (i < n) k.box(step + 0.04, 0.022, 0.022, x + (x1 - x0) / n / 2, y - sag((i + 0.5) / n), z + (z1 - z0) / n / 2, INK, "matte", 0, yaw); if (i && i < n) k.ball(0.11, x, y - sag(t) - 0.15, z, [LIGHT, "#FF9F7A", "#8FE3DA", "#FFD36B"][i % 4], "glow", 1, 1.25, 1, 6); }
  }
  for (const [x, z] of [[25, 9], [39, 9], [-38, 12.6], [-24, 12.6]]) k.cyl(0.05, 0.08, 3.7, x, 1.85, z, DARK).ball(0.09, x, 3.72, z, GOLD, "brass");
  for (const [x, z] of DRAINS) { k.cyl(0.42, 0.42, 0.02, x, 0.032, z, "#4A4452", "matte", 18).ring(0.4, 0.025, x, 0.04, z, STEEL, "brass"); for (let i = 0; i < 3; i++) k.box(0.5, 0.01, 0.05, x, 0.046, z - 0.14 + i * 0.14, "#6B6474"); }
}
/** Four faces, a bell and a pointed roof: seen from everywhere in town. */
function clockTower(k: Kit) {
  k.to(CLOCK.x, 0, CLOCK.z);
  k.soft(3.4, 0.5, 3.4, 0, 0.25, 0, STONE, 0.1).box(2.4, 8, 2.4, 0, 4.4, 0, "#B7604C").box(2.7, 0.22, 2.7, 0, 3.4, 0, W).box(2.8, 0.26, 2.8, 0, 6.4, 0, W);
  for (const a of [-1.15, 1.15]) for (const b of [-1.15, 1.15]) k.box(0.3, 8, 0.3, a, 4.4, b, W);
  k.box(2.9, 0.3, 2.9, 0, 8.5, 0, W); for (const a of [-1.05, 1.05]) for (const b of [-1.05, 1.05]) k.cyl(0.12, 0.14, 1.5, a, 9.4, b, W);
  k.cyl(0.24, 0.55, 0.7, 0, 9.4, 0, GOLD, "brass", 18).ball(0.12, 0, 9.0, 0, INK).box(2.9, 0.2, 2.9, 0, 10.2, 0, W).cyl(0, 2.05, 2.6, 0, 11.6, 0, "#39506E", "matte", 4, 0, Math.PI / 4).ball(0.16, 0, 12.95, 0, GOLD, "brass");
  for (let s = 0; s < 4; s++) {
    k.to(CLOCK.x, 0, CLOCK.z, (s * Math.PI) / 2);
    k.cyl(0.86, 0.86, 0.08, 0, 7.4, 1.24, GOLD, "brass", 30, Math.PI / 2).cyl(0.74, 0.74, 0.04, 0, 7.4, 1.29, LIGHT, "glow", 30, Math.PI / 2).box(0.06, 0.5, 0.03, 0, 7.62, 1.33, INK).box(0.4, 0.06, 0.03, 0.17, 7.4, 1.33, INK);
    for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; k.box(0.045, 0.12, 0.02, Math.sin(a) * 0.62, 7.4 + Math.cos(a) * 0.62, 1.32, INK, "matte", 0, 0, -a); }
    k.to(CLOCK.x, 4.9, CLOCK.z, (s * Math.PI) / 2); k.to(CLOCK.x + Math.sin((s * Math.PI) / 2) * 1.2, 4.9, CLOCK.z + Math.cos((s * Math.PI) / 2) * 1.2, (s * Math.PI) / 2); windowAt(k, 0.7, 1.3, "#B7604C", "#39506E", false, false);
  }
  k.to(CLOCK.x, 0, CLOCK.z); k.soft(1.0, 2.0, 0.14, 0, 1.45, 1.24, DARK, 0.05).ring(0.5, 0.07, 0, 2.45, 1.28, GOLD, "brass", 0, 0, 0, Math.PI); k.to();
}
/** The rows of houses at both ends of the town: fronts to the streets inside and to the country outside, and streets between them. */
const houses = (n: number) => Math.round((EDGE[n][1] - EDGE[n][0]) / 4.4);
/** They are drawn in pieces of at most six houses, so that only the near ones have to be fine. */
export const EDGE_PARTS = ([-1, 1] as const).flatMap((side) => EDGE.flatMap(([a, b], n) => { const all = houses(n), parts = Math.ceil(all / 6), w = (b - a) / all; return Array.from({ length: parts }, (_, q) => { const from = Math.round((q * all) / parts), to = Math.round(((q + 1) * all) / parts); return { side, n, from, to, x0: side < 0 ? -EDGE_X.out : EDGE_X.in, x1: side < 0 ? -EDGE_X.in : EDGE_X.out, z0: a + from * w, z1: a + to * w }; }); }));
const flank = ({ side, n: one, from, to }: (typeof EDGE_PARTS)[number]) => (k: Kit) => {
  k.edge = true; const wide = EDGE_X.out - EDGE_X.in, mid = side * (EDGE_X.in + wide / 2);
  EDGE.forEach(([a, b], n) => {
    if (n !== one) return; const count = houses(n), w = (b - a) / count; if (!from) k.box(wide - 1.4, 6.5, b - a - 1.4, mid, 3.25, (a + b) / 2, "#5A4A5E").box(wide - 0.2, 0.16, b - a - 0.2, mid, 6.5, (a + b) / 2, "#4A3B52");
    for (let i = from; i < to; i++) { const z = a + (i + 0.5) * w, h = (q: number) => 6.6 + ((i * 29 + n * 11 + side * 5 + q) % 6) * 0.6; k.to(side * (EDGE_X.in + 0.05), 0, z, (-side * Math.PI) / 2); rowHouse(k, w - 0.06, h(9), i * 5 + n * 3 + (side > 0 ? 2 : 0)); k.to(side * (EDGE_X.out - 0.05), 0, z, (side * Math.PI) / 2); rowHouse(k, w - 0.06, h(9), i * 3 + n * 4 + (side > 0 ? 1 : 5)); }
    if (n && !from) { k.to(mid, 0, a + 0.05, Math.PI); rowHouse(k, wide - 0.1, 7.2, n * 2 + 1); } if (to === count) { k.to(mid, 0, b - 0.05); rowHouse(k, wide - 0.1, 7.2, n * 2 + 2 + side); } k.to();
  });
};
function flats(k: Kit, one: number) {
  FLATS.forEach(([x0, x1, z0, z1, h], n) => {
    if (n !== one) return; k.least = 0.5; const hid = (a: number, wall: number) => Math.abs(a - wall) < 3; // sides close to the edge of the town are never seen
    const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, count = Math.round(w / 4.1), wide = w / count;
    k.box(w - 2.2, h - 0.2, d - 2.2, cx, h / 2 - 0.1, cz, "#5A4A5E").box(w, 0.16, d, cx, h, cz, "#4A3B52");
    for (let i = 0; i < count; i++) { k.to(x0 + (i + 0.5) * wide, 0, z1 - 0.05); rowHouse(k, wide - 0.06, h - 0.2, i * 2 + n); if (hid(z0, CITY.north)) continue; k.to(x0 + (i + 0.5) * wide, 0, z0 + 0.05, Math.PI); rowHouse(k, wide - 0.06, h - 0.2, i * 2 + n + 5); }
    const sides = Math.round(d / 4.1), deep = d / sides; for (const s of [-1, 1]) if (!hid(s < 0 ? x0 : x1, s * CITY.x)) for (let i = 0; i < sides; i++) { k.to(s < 0 ? x0 + 0.05 : x1 - 0.05, 0, z0 + (i + 0.5) * deep, (s * Math.PI) / 2); rowHouse(k, deep - 0.06, h - 0.2, i + n * 3 + (s > 0 ? 4 : 1)); }
    k.to();
  });
}

// ───────────────────────── the shops ─────────────────────────
/** The storeys above a shop: windows all around, a cornice for each floor, and a roof with a character of its own. */
/** A sign that reaches into the street, so that one sees from afar who lives here. */
function shopSign(k: Kit, h: CityHouse) {
  const y0 = h.h;
  for (const s of [-1, 1]) { const x = s < 0 ? h.x0 + 0.5 : h.x1 - 0.5, y = y0 + 0.75, z = h.z1; k.box(0.05, 0.05, 1.15, x, y + 0.72, z + 0.58, INK).box(0.04, 0.7, 0.04, x, y + 0.5, z + 0.05, INK).cyl(0.02, 0.02, 0.62, x, y + 0.52, z + 0.35, INK, "matte", 6, 0.9); k.cyl(0.5, 0.5, 0.06, x, y + 0.12, z + 0.68, W, "matte", 26, 0, 0, Math.PI / 2).ring(0.5, 0.035, x, y + 0.12, z + 0.68, GOLD, "brass", 0, Math.PI / 2); for (const f of [-1, 1]) { k.to(x + f * 0.05, y - 0.16, z + 0.68, (f * Math.PI) / 2, 0, 0, 0.42); SIGNS[h.id](k); k.to(); } if (h.x1 - h.x0 < 12) break; }
}
/** What the owners put out in front: baskets with flowers beside the door, and ivy up one corner. */
function frontage(k: Kit, h: CityHouse) {
  const n = CITY_HOUSES.indexOf(h), mx = (h.x0 + h.x1) / 2, side = n % 2 ? 1 : -1, z = h.z1;
  for (const s of [-1, 1]) {
    const x = mx + s * (h.door / 2 + 0.62); if (x < h.x0 + 0.3 || x > h.x1 - 0.3) continue;
    k.box(0.04, 0.04, 0.44, x, 2.74, z + 0.22, INK).cyl(0.012, 0.012, 0.3, x, 2.58, z + 0.4, INK, "matte", 5).cyl(0.2, 0.1, 0.18, x, 2.36, z + 0.4, WOOD, "matte", 12);
    for (let i = 0; i < 8; i++) { const a = i * 0.785; k.ball(0.095, x + Math.cos(a) * 0.15, 2.46 - (i % 3) * 0.06, z + 0.4 + Math.sin(a) * 0.15, LEAF[i % 3], "matte", 1, 0.9, 1, 7); if (i % 2) k.ball(0.05, x + Math.cos(a) * 0.2, 2.51 - (i % 3) * 0.05, z + 0.4 + Math.sin(a) * 0.2, BLOOM[(i + n) % 5], "matte", 1, 1, 1, 6); }
  }
  if (n % 3 !== 1) for (let i = 0, top = h.h + (n % 3 ? 0.4 : 1.8); i < 26; i++) { const t = i / 25, x = (side < 0 ? h.x0 + 0.16 : h.x1 - 0.16) - side * Math.abs(Math.sin(i * 2.4)) * 0.3 * (1 - t * 0.5); k.ball(0.15 - t * 0.04, x, 0.2 + t * top, z + 0.14, LEAF[(i * 2 + n) % 3], "matte", 1.15, 0.9, 0.55, 7); }
}
function storeys(k: Kit, h: CityHouse) {
  const w = h.x1 - h.x0, d = h.z1 - h.z0, mx = (h.x0 + h.x1) / 2, mz = (h.z0 + h.z1) / 2, y0 = h.h, n = Math.max(1, Math.round((h.top - y0) / 2.9)), each = (h.top - y0) / n, pale = tone(h.wall, 1.18), shutter = tone(h.roof, 1.05);
  frontage(k, h);
  if (h.style > 3) { upperHouse(k, h); shopSign(k, h); return; }
  k.box(w, h.top - y0, d, mx, (h.top + y0) / 2, mz, h.wall);
  for (let f = 0; f < n; f++) {
    const y = y0 + f * each, mid = y + each * 0.52;
    if (f) k.box(w + 0.24, 0.12, d + 0.24, mx, y, mz, W).box(w + 0.12, 0.08, d + 0.12, mx, y - 0.12, mz, tone(W, 0.86));
    if (h.style === 2) for (let i = 0; i < 4; i++) k.box(w + 0.03, 0.14, d + 0.03, mx, y + 0.5 + i * (each / 4), mz, i % 2 ? pale : tone(h.wall, 0.92));
    const count = Math.max(2, Math.floor((w - 0.6) / 1.75));
    for (let i = 0; i < count; i++) {
      const x = h.x0 + 0.3 + (i + 0.5) * ((w - 0.6) / count), centre = Math.abs(x - mx) < 0.9;
      if (h.style === 0 && centre) { // a balcony with a door and an iron rail
        k.to(x, 0, h.z1); k.box(1.0, 2.0, 0.06, 0, y + 1.15, 0.03, W).box(0.84, 1.84, 0.06, 0, y + 1.12, 0.05, LIGHT, "glow").box(0.05, 1.84, 0.05, 0, y + 1.12, 0.09, W).box(0.84, 0.05, 0.05, 0, y + 1.4, 0.09, W);
        k.box(1.7, 0.12, 0.8, 0, y + 0.16, 0.4, W).box(1.7, 0.05, 0.05, 0, y + 0.98, 0.78, INK); for (let j = 0; j < 9; j++) k.cyl(0.015, 0.015, 0.76, -0.8 + j * 0.2, y + 0.6, 0.78, INK, "matte", 6);
        for (const s of [-0.84, 0.84]) k.box(0.05, 0.05, 0.78, s, y + 0.98, 0.4, INK).box(0.12, 0.3, 0.5, s * 0.8, y - 0.04, 0.26, tone(W, 0.86)); for (let j = 0; j < 6; j++) k.ball(0.11, -0.65 + j * 0.26, y + 0.42, 0.7, j % 2 ? LEAF[0] : BLOOM[j % 5], "matte", 1, 1, 1, 8); k.to(); continue;
      }
      if (h.style === 2 && centre) { // a round bay
        k.cyl(0.95, 0.95, each - 0.3, x, y + each / 2, h.z1, pale, "matte", 20).cyl(1.05, 1.05, 0.12, x, y + 0.2, h.z1, W, "matte", 20).cyl(1.05, 1.05, 0.12, x, y + each - 0.15, h.z1, W, "matte", 20);
        for (const a of [-0.75, 0, 0.75]) { k.to(x + Math.sin(a) * 0.93, mid, h.z1 + Math.cos(a) * 0.93, a); windowAt(k, 0.5, 1.2, h.wall, shutter, false, false); } k.to(); continue;
      }
      k.to(x, mid, h.z1); windowAt(k, 0.86, h.style === 3 ? 1.45 : 1.2, h.wall, shutter, (i + f) % 2 === 0, h.style !== 3 && w / count > 1.6, false);
      if (h.style === 3) k.ring(0.5, 0.07, 0, 0.86, 0.04, W, "matte", 0, 0, 0, Math.PI).ball(0.09, 0, 1.36, 0.06, GOLD, "brass"); k.to();
    }
    const back = Math.max(2, Math.floor(w / 2.4)), side = Math.max(1, Math.floor(d / 2.5));
    for (let i = 0; i < back; i++) { k.to(h.x0 + (i + 0.5) * (w / back), mid, h.z0, Math.PI); windowAt(k, 0.8, 1.1, h.wall, shutter, false, false); }
    for (const s of [-1, 1]) for (let i = 0; i < side; i++) { k.to(s < 0 ? h.x0 : h.x1, mid, h.z0 + (i + 0.5) * (d / side), (s * Math.PI) / 2); windowAt(k, 0.8, 1.1, h.wall, shutter, i % 2 === 0, false); }
    k.to();
  }
  for (const x of [h.x0, h.x1]) for (const z of [h.z0, h.z1]) if (h.style === 3 || h.style === 0) k.box(0.28, h.top - y0, 0.28, x, (h.top + y0) / 2, z, W); else for (let i = 0; i < (h.top - y0) / 0.42 - 1; i++) k.box(i % 2 ? 0.34 : 0.24, 0.36, i % 2 ? 0.24 : 0.34, x, y0 + 0.24 + i * 0.42, z, tone(W, i % 2 ? 1 : 0.9));
  shopSign(k, h);
  // the roof
  k.box(w + 0.5, 0.16, d + 0.5, mx, h.top - 0.02, mz, W).box(w + 0.3, 0.1, d + 0.3, mx, h.top + 0.09, mz, h.roof);
  for (let i = 0; i <= w / 0.5; i++) k.box(0.16, 0.16, 0.18, h.x0 + i * 0.5, h.top - 0.2, h.z1 + 0.12, tone(W, 0.9));
  if (h.style === 1) for (let i = 0; i < 5; i++) { // steep tiles with dormers
    const t = i * 0.16; k.box(w + 0.2 - t * 2, 0.24, d + 0.2 - t * 2, mx, h.top + 0.2 + i * 0.23, mz, tone(h.roof, i % 2 ? 1.25 : 1.05));
    if (i === 1) for (const x of [mx - w / 4, mx + w / 4]) k.box(0.9, 1.0, 0.7, x, h.top + 0.75, h.z1 - 0.2, pale).box(0.6, 0.6, 0.06, x, h.top + 0.76, h.z1 + 0.17, LIGHT, "glow").box(0.05, 0.6, 0.05, x, h.top + 0.76, h.z1 + 0.21, W).cyl(0.62, 0.62, 0.8, x, h.top + 1.2, h.z1 - 0.18, h.roof, "matte", 3, -Math.PI / 2);
  } else {
    for (const s of [-1, 1]) k.box(w + 0.2, 0.42, 0.12, mx, h.top + 0.32, s < 0 ? h.z0 : h.z1, pale).box(0.12, 0.42, d + 0.2, s < 0 ? h.x0 : h.x1, h.top + 0.32, mz, pale);
    if (h.style === 3) { k.cyl(1.3, 1.3, 0.24, mx, h.top + 0.62, h.z1, W, "matte", 28, Math.PI / 2, 0, 0).cyl(1.05, 1.05, 0.26, mx, h.top + 0.62, h.z1 + 0.01, h.roof, "matte", 28, Math.PI / 2).cyl(0.04, 0.05, 2.4, mx, h.top + 2.6, h.z1 - 0.4, DARK).box(1.0, 0.6, 0.03, mx + 0.52, h.top + 3.4, h.z1 - 0.4, CORAL); }
    if (h.style === 2) k.cyl(1.5, 1.5, 1.1, mx, h.top + 0.6, mz, pale, "matte", 22).ball(1.5, mx, h.top + 1.1, mz, h.roof, "matte", 1, 0.8, 1, 22).cyl(0.04, 0.04, 0.8, mx, h.top + 2.6, mz, GOLD, "brass").ball(0.13, mx, h.top + 3.0, mz, GOLD, "brass");
    if (h.style === 0) { k.cyl(0.75, 0.75, 1.1, h.x0 + 1.5, h.top + 1.2, h.z0 + 1.5, "#9C6238", "matte", 16).cyl(0, 0.9, 0.6, h.x0 + 1.5, h.top + 2.05, h.z0 + 1.5, h.roof, "matte", 16); for (const a of [-0.5, 0.5]) for (const b of [-0.5, 0.5]) k.cyl(0.04, 0.04, 0.6, h.x0 + 1.5 + a, h.top + 0.4, h.z0 + 1.5 + b, DARK); }
  }
  for (let i = 0; i < 5; i++) k.box(0.52, 0.2, 0.52, h.x1 - 0.8, h.top + 0.3 + i * 0.2 + (h.style === 1 ? 0.9 : 0), h.z0 + 0.8, i % 2 ? "#7A4A55" : "#8E5864"); for (const s of [-0.13, 0.13]) k.cyl(0.08, 0.1, 0.26, h.x1 - 0.8 + s, h.top + 1.42 + (h.style === 1 ? 0.9 : 0), h.z0 + 0.8, "#C9704E", "matte", 10);
  void plinth;
}

/** The people who take a walk: coat, apron, cap, skin. */
export const WALKERS = [["#B23A48", W, INK, "#F2B98F"], ["#2E7F95", "#FFD36B", CORAL, "#8D5A41"], ["#6FA067", W, "#D9B16A", "#E9A57E"], ["#8A5AA8", "#F4A0C0", W, "#C98A62"], ["#D98A4E", "#3D6FB5", "#5A3522", "#F2C79F"], ["#3B3350", CORAL, SEA, "#8D5A41"], ["#E79BB4", "#4F8F9A", "#7B3F6B", "#F2B98F"], ["#5B6F7E", GOLD, "#B23A48", "#E9A57E"], ["#1F8A80", W, GOLD, "#C98A62"], ["#C9574A", "#BFD9E6", "#27497A", "#F2B98F"], ["#8E7A6B", "#7FB24A", W, "#8D5A41"], ["#27497A", CORAL, "#FFD36B", "#E9A57E"],
  ["#F4A0C0", "#8C5BB5", W, "#F2B98F"], ["#27497A", GOLD, CORAL, "#8D5A41"], ["#7FB24A", W, "#7FB24A", "#E9A57E"], [GOLD, "#B23A48", INK, "#C98A62"]] as const;
const KEEPERS: Partial<Record<CityHouse["id"], readonly [string, string, string, string]>> = {
  bakery: [W, "#E9C98A", W, "#F2B98F"], florist: ["#6FA067", "#F4A0C0", "#D9B16A", "#E9A57E"], ice: ["#E79BB4", W, "#4F8F9A", "#C98A62"], grill: ["#2E7F95", INK, CORAL, "#8D5A41"], post: ["#27497A", GOLD, "#27497A", "#F2B98F"], tailor: ["#4A2F62", W, "#8A5AA8", "#C98A62"],
  hotel: ["#7A2F3A", GOLD, "#7A2F3A", "#E9A57E"], noodles: [INK, CORAL, W, "#F2C79F"], gym: [CORAL, W, SEA, "#8D5A41"], music: ["#3B3350", CORAL, INK, "#F2B98F"], toys: [GOLD, CORAL, "#3D6FB5", "#E9A57E"], workshop: ["#5B6F7E", COPPER, GOLD, "#C98A62"], cinema: ["#B23A48", GOLD, "#B23A48", "#F2B98F"], candy: ["#F4A0C0", W, "#8C5BB5", "#8D5A41"], books: ["#2F5A5E", W, "#6B4A3A", "#E9A57E"],
};
/** The counter with a bell and a till, and whoever stands behind it. */
function counter(k: Kit, h: CityHouse, front: string) {
  const c = counterOf(h);
  k.soft(3.0, 0.9, 0.6, c.x, 0.47, c.z, front, 0.05).box(3.1, 0.08, 0.72, c.x, 0.96, c.z, "#E8D3B0"); for (let i = 0; i < 5; i++) k.box(0.48, 0.6, 0.03, c.x - 1.16 + i * 0.58, 0.48, c.z + 0.305, tone(front, 1.22)).box(0.36, 0.46, 0.03, c.x - 1.16 + i * 0.58, 0.48, c.z + 0.315, tone(front, 0.9));
  k.box(3.0, 0.12, 0.64, c.x, 0.08, c.z, INK).cyl(0.2, 0.2, 0.03, c.x + 1.05, 1.015, c.z + 0.06, WOOD, "matte", 18).add(new THREE.SphereGeometry(0.15, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), GOLD, c.x + 1.05, 1.03, c.z + 0.06, "brass").cyl(0.022, 0.022, 0.07, c.x + 1.05, 1.21, c.z + 0.06, STEEL, "brass", 8);
  k.soft(0.5, 0.3, 0.4, c.x - 1.1, 1.15, c.z, COPPER, 0.05, "brass").box(0.42, 0.2, 0.05, c.x - 1.1, 1.4, c.z - 0.08, INK).box(0.32, 0.1, 0.02, c.x - 1.1, 1.41, c.z - 0.05, LIGHT, "glow");
  const who = KEEPERS[h.id]; if (who) resident(k, c.x + 0.1, c.z - 0.95, 0, ...who);
}
/** Boards along a wall with something on them; `thing` puts item i of a row at x, y. */
function shelves(k: Kit, h: CityHouse, side: "left" | "right" | "back", rows: number[], per: number, thing: (x: number, y: number, i: number, r: number) => void) {
  onWall(k, h, side, (len) => rows.forEach((y, r) => { k.box(len - 0.2, 0.06, 0.4, 0, y, 0.2, WOOD).box(len - 0.2, 0.05, 0.03, 0, y + 0.05, 0.4, tone(WOOD, 1.3)); for (let i = 0; i < per; i++) thing(-len / 2 + 0.4 + i * ((len - 0.8) / Math.max(1, per - 1)), y + 0.03, i, r); }));
}
const pot = (k: Kit, x: number, y: number, z: number, i: number, s = 1) => { k.cyl(0.12 * s, 0.09 * s, 0.2 * s, x, y + 0.1 * s, z, ["#C9704E", SEA, W][i % 3], "matte", 12); for (let j = 0; j < 6; j++) { const a = j * 1.05 + i; k.ball(0.075 * s, x + Math.cos(a) * 0.1 * s, y + (0.32 + (j % 3) * 0.07) * s, z + Math.sin(a) * 0.09 * s, j % 2 ? BLOOM[(i + j) % 5] : LEAF[j % 3], "matte", 1, 1, 1, 7); } };
const INSIDE: Record<CityHouse["id"], (k: Kit, h: CityHouse) => void> = {
  cinema(k, h) { // red rows in front of a bright screen, popcorn at the counter
    counter(k, h, "#B23A48"); const c = counterOf(h); for (let i = 0; i < 5; i++) { k.box(0.2, 0.28, 0.2, c.x - 0.55 + i * 0.25, 1.15, c.z, i % 2 ? W : CORAL); for (let j = 0; j < 5; j++) k.ball(0.06, c.x - 0.6 + i * 0.25 + (j % 3) * 0.05, 1.31 + (j % 2) * 0.05, c.z - 0.05 + (j % 2) * 0.09, "#FFF3C4", "matte", 1, 1, 1, 6); }
    onWall(k, h, "left", (len) => { k.box(len - 0.6, 2.2, 0.06, 0, 1.75, 0.04, INK).box(len - 0.9, 1.9, 0.04, 0, 1.75, 0.08, "#CFE8F5", "glow").box(1.6, 0.5, 0.03, -0.4, 1.35, 0.11, "#2E7F95").ball(0.34, 0.9, 2.1, 0.1, GOLD, "glow", 1, 1, 0.2); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.cyl(0.09, 0.11, 2.6, s * (len / 2 - 0.18 - i * 0.05), 1.4, 0.16 + i * 0.05, i % 2 ? "#8E2A36" : "#B23A48", "matte", 8); });
    for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) { const x = h.x0 + 2.6 + r * 1.15, z = h.z0 + 1.2 + i * 0.95; k.soft(0.6, 0.2, 0.66, x, 0.42, z, "#B23A48", 0.05).soft(0.16, 0.8, 0.66, x + 0.3, 0.72, z, "#8E2A36", 0.05).box(0.5, 0.3, 0.08, x, 0.2, z, INK); }
    onWall(k, h, "right", (len) => { for (let i = 0; i < 4; i++) k.box(0.9, 1.3, 0.05, -len / 2 + 0.8 + i * 1.2, 1.9, 0.04, GOLD, "brass").box(0.78, 1.16, 0.04, -len / 2 + 0.8 + i * 1.2, 1.9, 0.07, [SEA, CORAL, "#8C5BB5", "#3D6FB5"][i]).ball(0.2, -len / 2 + 0.8 + i * 1.2, 2.05, 0.09, [GOLD, W, LIGHT, CORAL][i], "matte", 1, 1, 0.3).box(0.5, 0.07, 0.02, -len / 2 + 0.8 + i * 1.2, 1.5, 0.1, W); });
    k.box(3.04, 0.03, h.z1 - h.z0 - 0.8, (h.x0 + h.x1) / 2, 0.06, (h.z0 + h.z1) / 2, "#B23A48");
  },
  candy(k, h) { // jars, lollies as big as wheels, a fountain of chocolate
    counter(k, h, "#E79BB4"); const c = [CORAL, "#F4A0C0", GOLD, SEA, "#8C7BE0", W, "#7FB24A"];
    for (const s of ["left", "right"] as const) shelves(k, h, s, [0.6, 1.25, 1.9], 6, (x, y, i, r) => { k.cyl(0.13, 0.13, 0.3, x, y + 0.15, 0.22, "#DDF3F5", "matte", 14).cyl(0.1, 0.1, 0.06, x, y + 0.33, 0.22, c[(i + r) % 7], "matte", 14); for (let j = 0; j < 4; j++) k.ball(0.05, x - 0.06 + (j % 2) * 0.12, y + 0.08 + (j >> 1) * 0.1, 0.34, c[(i + r + j) % 7], "matte", 1, 1, 1, 7); });
    for (const x of [h.x0 + 1.3, h.x1 - 1.3]) { const z = h.z1 - 1.3; k.cyl(0.04, 0.04, 1.6, x, 0.8, z, W, "matte", 8); for (let i = 0; i < 4; i++) k.ring(0.42 - i * 0.1, 0.055, x, 1.85, z, c[(i * 2 + (x > 0 ? 1 : 0)) % 7], "matte", 0); k.cyl(0.3, 0.34, 0.16, x, 0.08, z, "#8C5BB5", "matte", 16); }
    const q = counterOf(h); k.cyl(0.26, 0.3, 0.08, q.x - 0.3, 1.04, q.z, STEEL, "brass", 20).cyl(0.05, 0.05, 0.5, q.x - 0.3, 1.3, q.z, STEEL, "brass", 10); for (let i = 0; i < 3; i++) k.cyl(0.08 + i * 0.05, 0.12 + i * 0.06, 0.1, q.x - 0.3, 1.5 - i * 0.16, q.z, "#6B4632", "matte", 18);
  },
  books(k, h) { // books up to the ceiling, a ladder, a chair to read in
    counter(k, h, "#5A3A2C"); const c = ["#B23A48", "#2F5A5E", "#D9A441", "#3D6FB5", "#6B4A3A", "#8C5BB5", W, "#3F6B52"];
    for (const s of ["left", "right"] as const) shelves(k, h, s, [0.3, 0.95, 1.6, 2.25], 22, (x, y, i, r) => { const t = 0.32 + ((i * 7 + r * 3) % 5) * 0.045; k.box(0.13, t, 0.26, x, y + t / 2, 0.2, c[(i * 5 + r * 3) % 8], "matte", 0, 0, (i * 3 + r) % 9 === 0 ? 0.2 : 0); });
    onWall(k, h, "left", () => { for (const q of [-0.22, 0.22]) k.box(0.06, 2.7, 0.06, 0.8 + q, 1.35, 0.62, WOOD, "matte", -0.16); for (let i = 0; i < 7; i++) k.box(0.44, 0.05, 0.05, 0.8, 0.3 + i * 0.36, 0.78 - i * 0.058, WOOD); });
    const x = h.x1 - 1.6, z = h.z1 - 1.5; k.soft(0.9, 0.3, 0.8, x, 0.35, z, "#3F6B52", 0.08).soft(0.9, 0.8, 0.2, x, 0.75, z - 0.35, "#3F6B52", 0.08).soft(0.18, 0.5, 0.8, x - 0.42, 0.5, z, "#355A46", 0.06).soft(0.18, 0.5, 0.8, x + 0.42, 0.5, z, "#355A46", 0.06).cyl(0.025, 0.025, 1.6, x + 0.8, 0.8, z - 0.2, GOLD, "brass", 8).cyl(0.12, 0.26, 0.26, x + 0.8, 1.66, z - 0.2, LIGHT, "glow", 14); for (let i = 0; i < 5; i++) k.box(0.4, 0.07, 0.3, x - 0.95, 0.04 + i * 0.075, z + 0.1, c[i], "matte", 0, i * 0.3);
  },
  bakery(k, h) { // bread on every shelf and an oven with a fire
    counter(k, h, "#B5793F"); const loaf = (x: number, y: number, i: number, r: number) => { if ((i + r) % 3 === 0) k.ball(0.17, x, y + 0.11, 0.22, "#C98442", "matte", 1.4, 0.75, 0.9, 12); else if ((i + r) % 3 === 1) for (let j = 0; j < 3; j++) k.cyl(0.045, 0.045, 0.55, x - 0.1 + j * 0.1, y + 0.27, 0.16, "#D99A55", "matte", 8, 0.2); else for (let j = 0; j < 4; j++) k.ring(0.075, 0.035, x - 0.1 + (j % 2) * 0.2, y + 0.04 + (j >> 1) * 0.07, 0.22, "#D08A45"); };
    shelves(k, h, "left", [0.8, 1.45, 2.1], 6, loaf); shelves(k, h, "right", [1.45, 2.1], 6, loaf);
    onWall(k, h, "right", () => k.soft(2.4, 1.15, 0.9, 0, 0.58, 0.45, "#A2503C", 0.06).box(1.1, 0.5, 0.06, 0, 0.6, 0.91, INK).box(0.9, 0.34, 0.04, 0, 0.58, 0.93, "#FF9F4A", "glow"));
    const c = counterOf(h); for (let i = 0; i < 5; i++) k.ring(0.09, 0.045, c.x - 0.5 + i * 0.25, 1.05, c.z + 0.1, i % 2 ? "#D99A55" : "#B9713A", "matte", Math.PI / 2, 0, 0, Math.PI * 1.5);
  },
  florist(k, h) { // flowers up to the ceiling
    counter(k, h, "#4E8B4F"); for (const s of ["left", "right"] as const) shelves(k, h, s, [0.5, 1.2, 1.9], 6, (x, y, i, r) => pot(k, x, y, 0.22, i + r * 2, 1.1));
    for (let i = 0; i < 9; i++) { const x = h.x0 + 0.8 + i * ((h.x1 - h.x0 - 1.6) / 8); k.cyl(0.01, 0.01, 0.4 + (i % 3) * 0.15, x, 2.85 - (i % 3) * 0.07, h.z1 - 1.4, INK, "matte", 6); pot(k, x, 2.2 - (i % 3) * 0.15, h.z1 - 1.4, i, 1); }
    for (const x of [h.x0 + 1.2, h.x1 - 1.2]) { k.to(x, 0, h.z1 + 0.9); k.soft(1.4, 0.4, 0.5, 0, 0.2, 0, WOOD, 0.05); for (let i = 0; i < 4; i++) pot(k, -0.5 + i * 0.33, 0.4, 0, i); k.to(); }
  },
  ice(k, h) { // tubs of ice cream under glass and a giant cone
    counter(k, h, "#7FC7C4"); const c = counterOf(h), taste = ["#F7D6E0", "#A9DDB3", "#6B4632", "#FFE08A", "#B79BE0", CORAL];
    taste.forEach((t, i) => k.box(0.3, 0.1, 0.34, c.x - 0.72 + i * 0.29, 1.05, c.z, STEEL, "brass").ball(0.13, c.x - 0.72 + i * 0.29, 1.12, c.z, t, "matte", 1, 0.6, 1.1, 12));
    shelves(k, h, "back", [1.7, 2.3], 7, (x, y, i, r) => k.cyl(0.1, 0.05, 0.22, x, y + 0.11, 0.2, "#8FE3DA", "matte", 12).ball(0.1, x, y + 0.26, 0.2, taste[(i + r) % 6], "matte", 1, 1, 1, 10));
    for (const s of [-1, 1]) { const x = s < 0 ? h.x0 + 0.95 : h.x1 - 0.95, z = h.z1 - 1.5; k.cyl(0.32, 0.03, 1.1, x, 1.0, z, "#D99A55", "matte", 16).ball(0.38, x, 1.7, z, taste[s < 0 ? 0 : 3], "matte", 1, 0.9, 1, 16).ball(0.3, x, 2.1, z, taste[s < 0 ? 1 : 4], "matte", 1, 0.9, 1, 16).ball(0.09, x, 2.43, z, CORAL).cyl(0.35, 0.4, 0.44, x, 0.22, z, W, "matte", 16); }
  },
  grill(k, h) { // fish on the grate, lemons, nets
    counter(k, h, "#2F6F8F"); onWall(k, h, "right", (len) => { k.soft(len - 0.4, 0.9, 0.8, 0, 0.45, 0.42, INK, 0.05).box(len - 0.7, 0.05, 0.6, 0, 0.92, 0.42, "#FF8A3D", "glow"); for (let i = 0; i < 14; i++) k.box(0.03, 0.03, 0.66, -len / 2 + 0.5 + i * ((len - 1) / 13), 0.97, 0.42, STEEL, "brass"); for (let i = 0; i < 4; i++) k.ball(0.14, -len / 2 + 0.9 + i * 0.85, 1.05, 0.42, i % 2 ? "#D9A066" : "#E7B07C", "matte", 2, 0.45, 0.8).cyl(0, 0.1, 0.16, -len / 2 + 1.22 + i * 0.85, 1.05, 0.42, "#C98442", "matte", 6, 0, 0, Math.PI / 2); k.box(len - 0.3, 0.5, 0.9, 0, 2.6, 0.45, COPPER, "brass"); });
    shelves(k, h, "left", [0.9, 1.6, 2.3], 6, (x, y, i, r) => (r === 1 ? k.ball(0.11, x, y + 0.1, 0.22, "#F2D24B", "matte", 1.25, 1, 1, 10) : k.cyl(0.09, 0.09, 0.26, x, y + 0.13, 0.22, [CORAL, SEA, GOLD][i % 3], "matte", 12).cyl(0.092, 0.092, 0.08, x, y + 0.13, 0.22, W, "matte", 12)));
  },
  post(k, h) { // parcels, pigeonholes and a map of the town
    counter(k, h, "#C08A2E"); shelves(k, h, "left", [0.35, 1.0, 1.65, 2.3], 6, (x, y, i, r) => { const s = 0.24 + ((i * 3 + r) % 4) * 0.05; k.box(s * 1.2, s, 0.32, x, y + s / 2, 0.22, i % 2 ? "#C79A62" : "#B5854C").box(0.04, s + 0.01, 0.33, x, y + s / 2, 0.22, [CORAL, W, SEA][(i + r) % 3]); });
    onWall(k, h, "right", (len) => { for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) { const x = -len / 2 + 0.4 + i * ((len - 0.8) / 8), y = 0.75 + j * 0.38; k.box(0.36, 0.34, 0.06, x, y, 0.06, WOOD).box(0.29, 0.27, 0.03, x, y, 0.09, DARK); if ((i * 3 + j) % 4) k.box(0.22, 0.03, 0.14, x, y - 0.1 + ((i + j) % 3) * 0.04, 0.12, [W, "#F4D9B0", "#BFD9E6"][(i + j) % 3]); } });
    onWall(k, h, "back", () => { k.box(2.4, 1.1, 0.05, 1.6, 2.2, 0.04, DARK).box(2.24, 0.96, 0.03, 1.6, 2.2, 0.07, "#BFD9E6"); for (const [a, b, u, v] of [[-0.7, 0.2, 0.5, 0.3], [0.1, 0.25, 0.7, 0.24], [0.75, 0.1, 0.3, 0.5], [-0.3, -0.25, 1.2, 0.2]]) k.box(u, v, 0.02, 1.6 + a, 2.2 + b, 0.09, "#E4C08A"); k.ball(0.05, 1.7, 2.2, 0.11, CORAL); });
  },
  tailor(k, h) { // rolls of cloth, dummies and a sewing machine
    counter(k, h, "#6B4287"); const cloth = [CORAL, SEA, GOLD, "#3D6FB5", "#F4A0C0", "#8C7BE0", W];
    shelves(k, h, "left", [0.7, 1.3, 1.9, 2.5], 5, (x, y, i, r) => k.cyl(0.1, 0.1, 0.55, x, y + 0.11, 0.22, cloth[(i * 2 + r) % 7], "matte", 14, 0, 0, Math.PI / 2).cyl(0.03, 0.03, 0.6, x, y + 0.11, 0.22, DARK, "matte", 8, 0, 0, Math.PI / 2));
    [[h.x1 - 0.9, h.z0 + 1.6, "#B23A48"], [h.x1 - 0.9, h.z0 + 3, "#1F4E6B"], [h.x1 - 0.9, h.z0 + 4.4, "#3F6B52"]].forEach(([x, z, c], i) => { const q = c as string; k.to(x as number, 0, z as number, -Math.PI / 2); k.cyl(0.26, 0.3, 0.05, 0, 0.03, 0, DARK, "matte", 16).cyl(0.03, 0.03, 0.8, 0, 0.42, 0, GOLD, "brass").cyl(0.24, 0.4, 0.7, 0, 1.05, 0, q, "matte", 18).ball(0.26, 0, 1.42, 0, q, "matte", 1.1, 0.7, 0.85, 16).ball(0.1, 0, 1.68, 0, "#E4C9A0"); for (let j = 0; j < 4; j++) k.ball(0.025, 0, 0.85 + j * 0.16, 0.33 - j * 0.03, GOLD, "brass", 1, 1, 1, 6); if (i === 1) k.ring(0.24, 0.05, 0, 1.52, 0.04, GOLD); k.to(); });
    const c = counterOf(h); k.box(0.5, 0.06, 0.24, c.x - 0.2, 1.03, c.z, INK).box(0.1, 0.3, 0.12, c.x + 0.0, 1.18, c.z, INK).box(0.42, 0.1, 0.12, c.x - 0.16, 1.32, c.z, INK).cyl(0.09, 0.09, 0.04, c.x + 0.09, 1.2, c.z, GOLD, "brass", 14, 0, 0, Math.PI / 2);
  },
  hotel(k, h) { // the key board and the carpets; the rooms come from Blender, the beds are put up by the stage
    counter(k, h, "#7A2F3A"); const c = counterOf(h);
    k.to(c.x, 0, h.z0 + 0.3); k.box(2.6, 1.3, 0.06, 0, 2.1, 0.03, DARK); for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) k.cyl(0.02, 0.02, 0.08, -1.1 + i * 0.31, 2.5 - j * 0.4, 0.1, GOLD, "brass", 6, Math.PI / 2).box(0.06, 0.16, 0.02, -1.1 + i * 0.31, 2.38 - j * 0.4, 0.12, (i * 5 + j) % 4 ? GOLD : COPPER, "brass"); k.to();
    k.box(1.9, 0.02, 6.2, 0, 0.06, h.z1 - 3.2, "#B23A48").box(0.08, 0.024, 6.2, -0.86, 0.062, h.z1 - 3.2, GOLD).box(0.08, 0.024, 6.2, 0.86, 0.062, h.z1 - 3.2, GOLD).box(11.4, 0.02, 1.5, 3.3, 0.056, h.z0 + 5.5, "#B23A48").box(11.4, 0.024, 0.07, 3.3, 0.058, h.z0 + 4.84, GOLD).box(11.4, 0.024, 0.07, 3.3, 0.058, h.z0 + 6.16, GOLD);
    for (const x of [h.x0 + 1, h.x1 - 1]) { pot(k, x, 0, h.z1 - 1, 1, 2.6); }
    k.cyl(0.02, 0.02, 0.4, 0, 2.95, h.z1 - 3, GOLD, "brass"); for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5; k.ball(0.09, Math.sin(a) * 0.62, 2.68, h.z1 - 3 + Math.cos(a) * 0.62, LIGHT, "glow").cyl(0.03, 0.03, 0.62, Math.sin(a) * 0.31, 2.62, h.z1 - 3 + Math.cos(a) * 0.31, GOLD, "brass", 6, Math.PI / 2, a); }
  },
  noodles(k, h) { // steaming pots, red lanterns and stools at the counter
    counter(k, h, "#7F2631"); const c = counterOf(h); for (const [x, s] of [[-0.5, 1], [0.15, 0.8]] as const) k.cyl(0.26 * s, 0.22 * s, 0.3 * s, c.x + x, 1 + 0.15 * s, c.z, STEEL, "brass", 18).cyl(0.24 * s, 0.24 * s, 0.02, c.x + x, 1 + 0.29 * s, c.z, "#E9B45C", "matte", 18).ring(0.27 * s, 0.02, c.x + x, 1 + 0.28 * s, c.z, INK);
    for (let i = 0; i < 6; i++) { const x = h.x0 + 1 + i * ((h.x1 - h.x0 - 2) / 5), y = 2.55 - (i % 2) * 0.18; k.cyl(0.01, 0.01, 0.4, x, y + 0.42, h.z1 - 1.8, INK).ball(0.2, x, y, h.z1 - 1.8, "#F0503C", "glow", 1, 0.85, 1, 14).cyl(0.1, 0.1, 0.05, x, y + 0.18, h.z1 - 1.8, GOLD, "brass").cyl(0.1, 0.1, 0.05, x, y - 0.18, h.z1 - 1.8, GOLD, "brass"); }
    shelves(k, h, "left", [0.8, 1.5, 2.2], 7, (x, y, i, r) => k.cyl(0.15, 0.08, 0.13, x, y + 0.07, 0.22, [W, "#3D6FB5", CORAL][(i + r) % 3], "matte", 16).ring(0.15, 0.012, x, y + 0.13, 0.22, GOLD, "brass"));
    onWall(k, h, "right", (len) => { for (let i = 0; i < 4; i++) k.box(0.5, 1.5, 0.03, -len / 2 + 0.7 + i * 1.1, 1.8, 0.05, [W, CORAL][i % 2]).box(0.3, 0.05, 0.02, -len / 2 + 0.7 + i * 1.1, 2.2, 0.075, INK).box(0.34, 0.05, 0.02, -len / 2 + 0.7 + i * 1.1, 2.0, 0.075, INK).ball(0.12, -len / 2 + 0.7 + i * 1.1, 1.6, 0.06, [CORAL, GOLD][i % 2], "matte", 1, 1, 0.2); });
  },
  home(k, h) { // the crew's own four walls
    onWall(k, h, "left", (len) => { k.soft(1.5, 1.9, 0.5, -len / 2 + 0.95, 0.95, 0.27, WOOD, 0.05).box(0.02, 1.6, 0.02, -len / 2 + 0.95, 0.95, 0.53, DARK).ball(0.04, -len / 2 + 0.85, 0.95, 0.54, GOLD, "brass").ball(0.04, -len / 2 + 1.05, 0.95, 0.54, GOLD, "brass"); k.box(1.5, 1.0, 0.05, 0.9, 1.9, 0.03, GOLD, "brass").box(1.36, 0.86, 0.03, 0.9, 1.9, 0.06, "#2E9AA0").box(0.6, 0.12, 0.02, 0.9, 1.72, 0.08, CORAL).box(0.05, 0.4, 0.02, 0.9, 1.95, 0.08, W); });
    onWall(k, h, "right", (len) => { k.soft(1.9, 1.3, 0.6, 0.3, 0.65, 0.32, "#8E5864", 0.05).box(1.0, 0.7, 0.06, 0.3, 0.5, 0.63, INK).ball(0.22, 0.3, 0.36, 0.64, "#FF9F4A", "glow", 1.5, 1, 0.3).box(2.1, 0.1, 0.7, 0.3, 1.34, 0.32, WOOD); pot(k, -len / 2 + 0.7, 0, 0.5, 2, 2.2); for (let i = 0; i < 3; i++) k.cyl(0.05, 0.05, 0.2, -0.3 + i * 0.6, 1.5, 0.3, W).ball(0.035, -0.3 + i * 0.6, 1.64, 0.3, LIGHT, "glow"); });
    k.box(6, 0.02, 1.6, (h.x0 + h.x1) / 2, 0.056, h.z0 + 3.6, SEA);
  },
  gym(k, h) { // weights made of pumpkins, a rope and the trampoline
    counter(k, h, "#3E5680"); shelves(k, h, "left", [0.45, 1.05, 1.65], 5, (x, y, i, r) => { const s = 0.08 + ((i + r) % 3) * 0.03; for (const q of [-0.14, 0.14]) k.ball(s, x + q, y + s, 0.22, ["#F59E3A", CORAL, SEA][r], "matte", 0.8, 1, 1, 10); k.cyl(0.02, 0.02, 0.3, x, y + s, 0.22, STEEL, "brass", 8, 0, 0, Math.PI / 2); });
    onWall(k, h, "right", (len) => { for (let i = 0; i < 9; i++) k.cyl(0.03, 0.03, len - 1, 0, 0.5 + i * 0.28, 0.24, "#D9B16A", "matte", 8, 0, 0, Math.PI / 2); for (const x of [-len / 2 + 0.5, 0, len / 2 - 0.5]) k.box(0.1, 2.7, 0.24, x, 1.4, 0.14, WOOD); });
    for (let i = 0; i < 9; i++) k.box(1.3, 0.05, 1.3, h.x1 - 2.2 - (i % 3) * 1.34, 0.07, h.z1 - 1.1 - Math.floor(i / 3) * 1.34, [SEA, GOLD, CORAL][(i + Math.floor(i / 3)) % 3]);
  },
  music(k, h) { // horns on the wall, a big drum, records
    counter(k, h, "#5A2B4C"); shelves(k, h, "left", [0.7, 1.35], 8, (x, y, i, r) => k.box(0.05, 0.36, 0.34, x, y + 0.18, 0.2, [CORAL, SEA, GOLD, "#8C7BE0"][(i + r) % 4], "matte", 0, 0, 0.08));
    onWall(k, h, "left", (len) => { for (let i = 0; i < 4; i++) k.cyl(0.24, 0.24, 0.02, -len / 2 + 0.7 + i * 1.05, 2.35, 0.05, INK, "matte", 24, Math.PI / 2).cyl(0.09, 0.09, 0.03, -len / 2 + 0.7 + i * 1.05, 2.35, 0.06, [CORAL, GOLD, SEA, W][i], "matte", 16, Math.PI / 2); });
    onWall(k, h, "right", () => { for (const [x, y] of [[-1.4, 1.9], [0, 2.2], [1.4, 1.9]]) k.cyl(0.3, 0.05, 0.5, x, y, 0.3, GOLD, "brass", 18, 0, 0, -1.2).ring(0.16, 0.035, x - 0.42, y - 0.12, 0.3, GOLD, "brass", 0).cyl(0.03, 0.03, 0.5, x - 0.5, y + 0.06, 0.3, GOLD, "brass", 8, 0, 0, 1.4); });
    const x = h.x1 - 1.3, z = h.z1 - 1.5; k.cyl(0.62, 0.62, 0.5, x, 0.72, z, CORAL, "matte", 26, 0, 0, Math.PI / 2).cyl(0.6, 0.6, 0.53, x, 0.72, z, W, "matte", 26, 0, 0, Math.PI / 2).ring(0.62, 0.03, x - 0.26, 0.72, z, GOLD, "brass", 0, Math.PI / 2).ring(0.62, 0.03, x + 0.26, 0.72, z, GOLD, "brass", 0, Math.PI / 2);
  },
  toys(k, h) { // blocks, balls, boats and a rocking whale
    counter(k, h, "#E0593F"); const c = [CORAL, SEA, GOLD, "#3D6FB5", "#F4A0C0"];
    for (const s of ["left", "right"] as const) shelves(k, h, s, [0.55, 1.2, 1.85], 6, (x, y, i, r) => { const col = c[(i + r * 2) % 5]; if ((i + r) % 3 === 0) k.ball(0.14, x, y + 0.14, 0.22, col, "matte", 1, 1, 1, 14).ring(0.14, 0.012, x, y + 0.14, 0.22, W); else if ((i + r) % 3 === 1) { k.box(0.2, 0.2, 0.2, x - 0.06, y + 0.1, 0.22, col).box(0.18, 0.18, 0.18, x + 0.05, y + 0.29, 0.22, c[(i + 3) % 5], "matte", 0, 0.5); } else k.soft(0.36, 0.12, 0.16, x, y + 0.07, 0.22, col, 0.05).cyl(0.012, 0.012, 0.3, x, y + 0.26, 0.22, DARK, "matte", 6).box(0.16, 0.18, 0.01, x + 0.09, y + 0.28, 0.22, W); });
    const x = h.x1 - 1.6, z = h.z1 - 1.5; k.ball(0.5, x, 0.65, z, "#3D6FB5", "matte", 1.5, 0.9, 0.9, 20).ball(0.36, x - 0.2, 0.48, z, W, "matte", 1.6, 0.7, 0.95, 16).cyl(0.02, 0.2, 0.4, x + 0.86, 0.86, z, "#3D6FB5", "matte", 8, 0, 0, -0.8).ball(0.05, x - 0.55, 0.76, z + 0.36, INK); for (const s of [-0.3, 0.3]) k.ring(0.9, 0.05, x, 0.94, z + s, WOOD, "matte", 0, 0, -2.36, 1.57);
  },
  workshop(k, h) { // cogs, tools in rows and a machine nobody understands
    counter(k, h, "#5B4A3E"); onWall(k, h, "left", (len) => { k.box(len - 0.3, 1.5, 0.05, 0, 1.95, 0.03, "#C79A62"); for (let i = 0; i < 9; i++) { const x = -len / 2 + 0.5 + i * ((len - 1) / 8); k.box(0.05, 0.5 + (i % 3) * 0.12, 0.04, x, 2.0, 0.08, [WOOD, CORAL, SEA][i % 3]).box(i % 2 ? 0.2 : 0.1, 0.1, 0.06, x, 2.3 + (i % 3) * 0.06, 0.09, STEEL, "brass"); } k.soft(len - 0.4, 0.85, 0.7, 0, 0.43, 0.36, WOOD, 0.04); for (let i = 0; i < 4; i++) k.cyl(0.1, 0.1, 0.2, -1.2 + i * 0.8, 0.96, 0.36, COPPER, "brass", 12); });
    onWall(k, h, "right", (len) => { gear(k, -len / 2 + 0.9, 2.1, 0.6, GOLD); gear(k, -len / 2 + 1.9, 1.5, 0.36, COPPER); gear(k, len / 2 - 0.9, 2.2, 0.45, STEEL); k.soft(1.6, 1.3, 0.8, 0.5, 0.65, 0.42, "#3F6B7A", 0.08); for (let i = 0; i < 3; i++) k.cyl(0.14, 0.14, 0.04, 0.1 + i * 0.4, 0.95, 0.84, W, "matte", 16, Math.PI / 2).box(0.015, 0.1, 0.01, 0.1 + i * 0.4, 0.98, 0.865, CORAL); k.cyl(0.12, 0.12, 1.1, 0.9, 1.8, 0.4, COPPER, "brass", 14).cyl(0.2, 0.12, 0.2, 0.9, 2.4, 0.4, COPPER, "brass", 14); });
  },
};
/** What every room has: a panelled wall, a ceiling with beams, and the mark of the house behind the counter. */
/** The mark of the shop behind the counter; walls, ceiling, floor and carpet come from Blender (inside.py). */
function room(k: Kit, h: CityHouse) {
  if (h.id !== "ice" && h.id !== "hotel" && h.id !== "home") { k.to(h.cx, 0, h.z0 + 0.3); k.cyl(0.92, 0.92, 0.06, 0, 2.15, 0.03, GOLD, "brass", 30, Math.PI / 2).cyl(0.84, 0.84, 0.05, 0, 2.15, 0.06, tone(h.roof, 0.95), "matte", 30, Math.PI / 2); k.to(h.cx, 1.68, h.z0 + 0.46, 0, 0, 0, 0.66); SIGNS[h.id](k); k.to(); for (const s of [-1.5, 1.5]) k.box(0.7, 0.05, 0.3, h.cx + s, 1.75, h.z0 + 0.46, WOOD).ball(0.12, h.cx + s - 0.16, 1.9, h.z0 + 0.46, [CORAL, SEA][s > 0 ? 1 : 0]).cyl(0.08, 0.1, 0.3, h.cx + s + 0.14, 1.93, h.z0 + 0.46, GOLD, "brass", 12); }
}
const SIGNS: Record<CityHouse["id"], (k: Kit) => void> = {
  cinema: (k) => { k.box(1.3, 0.8, 0.14, 0, 0.5, 0, INK).box(1.36, 0.22, 0.16, 0, 1.05, 0, W, "matte", 0, 0, 0.18); for (let i = 0; i < 4; i++) k.box(0.18, 0.24, 0.17, -0.48 + i * 0.33, 0.99 + i * 0.06, 0, INK, "matte", 0, 0, 0.18 - 0.5); k.cyl(0, 0.2, 0.3, 0.02, 0.48, 0.09, GOLD, "matte", 3, 0, 0, -Math.PI / 2); },
  candy: (k) => { k.cyl(0.035, 0.035, 0.9, 0, 0.2, 0, W, "matte", 8); [CORAL, W, "#F4A0C0", W].forEach((c, i) => k.ring(0.44 - i * 0.11, 0.06, 0, 0.98, 0, c, "matte", 0)); k.ball(0.07, 0, 0.98, 0, CORAL); },
  books: (k) => { for (const s of [-1, 1]) { k.box(0.72, 0.95, 0.06, s * 0.35, 0.62, 0, W, "matte", 0, s * -0.28); k.box(0.78, 1.02, 0.05, s * 0.36, 0.62, -0.06, CORAL, "matte", 0, s * -0.28); for (let i = 0; i < 4; i++) k.box(0.46, 0.035, 0.02, s * 0.36, 0.88 - i * 0.16, 0.06, INK, "matte", 0, s * -0.28); } },
  bakery: (k) => { k.ring(0.42, 0.17, 0, 0.62, 0, "#D99A55", "matte", 0, 0, 0.5, Math.PI * 1.65); for (let i = 0; i < 4; i++) k.box(0.05, 0.3, 0.06, Math.cos(1 + i * 1.1) * 0.42, 0.62 + Math.sin(1 + i * 1.1) * 0.42, 0.17, "#B9713A", "matte", 0, 0, 1 + i * 1.1 + Math.PI / 2); },
  florist: (k) => { for (let i = 0; i < 7; i++) { const a = (i * Math.PI * 2) / 7; k.ball(0.24, Math.cos(a) * 0.36, 0.72 + Math.sin(a) * 0.36, 0, "#F4A0C0", "matte", 1, 1, 0.5); } k.ball(0.24, 0, 0.72, 0.08, GOLD); },
  ice: (k) => { k.cyl(0.36, 0.03, 0.85, 0, 0.45, 0, "#D99A55", "matte", 16).ball(0.4, 0, 1.0, 0, "#F7D6E0").ball(0.28, 0, 1.38, 0, "#A9DDB3").ball(0.09, 0, 1.68, 0, CORAL); },
  grill: (k) => { k.ball(0.38, 0, 0.62, 0, "#F59E7A", "matte", 1.7, 0.8, 0.45).cyl(0, 0.38, 0.5, 0.78, 0.62, 0, "#F59E7A", "matte", 4, 0, 0, Math.PI / 2).ball(0.06, -0.4, 0.72, 0.16, INK); },
  post: (k) => { k.box(1.4, 0.9, 0.12, 0, 0.6, 0, W).box(0.82, 0.05, 0.04, -0.33, 0.78, 0.08, CORAL, "matte", 0, 0, -0.6).box(0.82, 0.05, 0.04, 0.33, 0.78, 0.08, CORAL, "matte", 0, 0, 0.6).ball(0.13, 0, 0.55, 0.08, "#B23A48", "matte", 1, 1, 0.5); },
  tailor: (k) => { k.cyl(0.32, 0.32, 0.12, 0, 0.18, 0, WOOD, "matte", 20).cyl(0.32, 0.32, 0.12, 0, 1.0, 0, WOOD, "matte", 20).cyl(0.25, 0.25, 0.7, 0, 0.6, 0, CORAL, "matte", 20); for (let i = 0; i < 6; i++) k.ring(0.255, 0.014, 0, 0.32 + i * 0.11, 0, "#C94A3A"); k.cyl(0.02, 0.02, 1.3, 0.5, 0.65, 0, STEEL, "brass", 8, 0, 0, 0.3); },
  hotel: (k) => { k.soft(1.5, 0.3, 0.2, 0, 0.32, 0, "#3D6FB5", 0.06).soft(0.42, 0.2, 0.22, -0.48, 0.55, 0, W, 0.06).box(0.1, 0.8, 0.22, -0.78, 0.45, 0, GOLD, "brass").box(0.1, 0.55, 0.22, 0.78, 0.33, 0, GOLD, "brass"); k.ring(0.3, 0.09, 0.3, 1.15, 0, LIGHT, "glow", 0, 0, 0.9, Math.PI * 1.2); },
  noodles: (k) => { k.cyl(0.62, 0.3, 0.5, 0, 0.42, 0, CORAL, "matte", 22).cyl(0.56, 0.56, 0.04, 0, 0.68, 0, "#F2D08A", "matte", 22); for (let i = 0; i < 5; i++) k.ring(0.12, 0.03, -0.3 + i * 0.15, 0.72, 0.1, "#FFE9BE", "matte", 0.6); for (const s of [0, 0.1]) k.cyl(0.02, 0.025, 1.1, 0.35 + s, 1.05, 0, DARK, "matte", 6, 0, 0, -0.5); },
  home: (k) => { k.box(0.9, 0.62, 0.14, 0, 0.44, 0, W).cyl(0.75, 0.75, 0.16, 0, 0.94, 0, CORAL, "matte", 3, Math.PI / 2, Math.PI).box(0.22, 0.36, 0.05, 0, 0.32, 0.09, SEA); },
  gym: (k) => { k.cyl(0.05, 0.05, 1.5, 0, 0.6, 0, STEEL, "brass", 10, 0, 0, Math.PI / 2); for (const s of [-1, 1]) k.ball(0.32, s * 0.68, 0.6, 0, "#F59E3A", "matte", 0.8, 1, 1).cyl(0.04, 0.05, 0.14, s * 0.68, 0.96, 0, LEAF[0]); },
  music: (k) => { for (const s of [-0.3, 0.35]) k.ball(0.22, s, 0.36, 0, INK, "matte", 1.2, 0.85, 0.6).box(0.07, 0.95, 0.07, s + 0.2, 0.82, 0, INK); k.box(0.74, 0.18, 0.08, 0.22, 1.24, 0, INK, "matte", 0, 0, 0.12); },
  toys: (k) => { [CORAL, SEA, GOLD].forEach((c, i) => k.box(0.5, 0.5, 0.3, i === 2 ? 0 : i ? 0.29 : -0.29, i === 2 ? 0.86 : 0.33, 0, c, "matte", 0, 0, i === 2 ? 0.2 : 0)); k.ball(0.17, 0.05, 1.28, 0, "#3D6FB5"); },
  workshop: (k) => { gear(k, -0.2, 0.62, 0.46, GOLD); k.box(0.16, 1.1, 0.1, 0.55, 0.65, 0, STEEL, "brass", 0, 0, -0.5).ring(0.17, 0.07, 0.86, 1.16, 0, STEEL, "brass", 0, 0, 1.3, Math.PI * 1.5); },
};
/** The board beside the door; the mark above it (a thing of its own) shows whether there is work today. */
function noticeboard(k: Kit, h: CityHouse) {
  const b = boardOf(h); k.to(b.x, 0, b.z, 0.12);
  for (const s of [-0.34, 0.34]) k.box(0.07, 1.5, 0.07, s, 0.75, 0, DARK); k.box(0.86, 0.72, 0.06, 0, 1.12, 0.02, WOOD).box(0.76, 0.62, 0.03, 0, 1.12, 0.055, "#C79A62").box(1.0, 0.07, 0.24, 0, 1.54, 0.03, h.roof, "matte", 0.25);
  k.box(0.32, 0.4, 0.012, -0.16, 1.14, 0.078, W, "matte", 0, 0, 0.05).box(0.24, 0.3, 0.012, 0.2, 1.1, 0.08, "#FFE9BE", "matte", 0, 0, -0.07); for (let i = 0; i < 4; i++) k.box(0.2, 0.022, 0.006, -0.16, 1.25 - i * 0.07, 0.088, INK); k.ball(0.022, -0.16, 1.32, 0.09, CORAL, "matte", 1, 1, 1, 6).ball(0.022, 0.2, 1.23, 0.09, SEA, "matte", 1, 1, 1, 6);
  k.to();
}

export const CITY_PROCS: Record<string, (k: Kit) => void> = {
  ...LANDMARK_PROCS, ...WRECK_PROCS, sails, c_streets: streets, c_garlands: garlands, ...Object.fromEntries(LIVED.map((i) => [`c_life${i}`, (k: Kit) => streetlife(k, i)])), c_park: park, c_grove: grove, c_clock: clockTower, ...Object.fromEntries(EDGE_PARTS.map((q, i) => [`c_edge${i}`, flank(q)])), ...Object.fromEntries(FLATS.map((_, i) => [`c_flats${i}`, (k: Kit) => flats(k, i)])), ...FAIR_PROCS,
  ...Object.fromEntries(CITY_HOUSES.map((h) => [`c_${h.id}`, (k: Kit) => {
    k.least = 0.33; house(k, h, (x, y, z) => { k.to(x, y, z + 0.12); SIGNS[h.id](k); k.to(); }, () => {}, true); k.to(); storeys(k, h); if (h.id !== "home") noticeboard(k, h);
  }])),
  // the rooms are drawn only while somebody is near
  ...Object.fromEntries(CITY_HOUSES.map((h) => [`ci_${h.id}`, (k: Kit) => { room(k, h); INSIDE[h.id](k, h); }])),
  ...Object.fromEntries(WALKERS.map((w, i) => [`walker${i}`, (k: Kit) => resident(k, 0, 0, 0, w[0], w[1], w[2], w[3])])), ...Object.fromEntries(WALKERS.flatMap((w, i) => [[`walkbody${i}`, (k: Kit) => resident(k, 0, 0, 0, w[0], w[1], w[2], w[3], false)], [`walkarm${i}`, residentArm(w[0], w[3])]])), walkleg: residentLeg,
  /** a rowing boat on wheels with an awning, a bell and somebody at the helm */
  buggy(k) {
    k.soft(1.3, 0.5, 2.5, 0, 0.55, 0, "#3D6FB5", 0.2).box(1.36, 0.08, 2.4, 0, 0.8, 0, W).soft(0.9, 0.42, 0.5, 0, 0.56, 1.35, "#3D6FB5", 0.18).ball(0.1, 0, 0.78, 1.6, LIGHT, "glow").ring(0.12, 0.025, 0, 0.78, 1.58, GOLD, "brass", 0);
    for (const x of [-0.62, 0.62]) for (const z of [-0.8, 0.8]) k.cyl(0.3, 0.3, 0.14, x, 0.3, z, INK, "matte", 16, 0, 0, Math.PI / 2).cyl(0.12, 0.12, 0.17, x, 0.3, z, GOLD, "brass", 12, 0, 0, Math.PI / 2);
    for (const x of [-0.56, 0.56]) for (const z of [-1.05, 0.75]) k.cyl(0.03, 0.03, 1.5, x, 1.55, z, WOOD); for (let i = 0; i < 8; i++) k.box(1.4, 0.06, 0.26, 0, 2.3, -1.1 + i * 0.27, i % 2 ? W : CORAL);
    k.box(1.1, 0.1, 0.4, 0, 0.98, -0.85, "#9C6238").box(1.1, 0.5, 0.08, 0, 1.2, -1.06, "#9C6238").ring(0.2, 0.03, 0, 1.25, 0.72, GOLD, "brass", 0.5).cyl(0.03, 0.03, 0.5, 0, 1.02, 0.78, INK); k.add(new THREE.SphereGeometry(0.1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), GOLD, 0.45, 0.86, 1.0, "brass");
    resident(k, 0, 0.1, 0, "#1F4E6B", GOLD, W, "#C98A62"); k.box(0.02, 0.4, 0.6, 0.6, 2.6, -0.9, SEA).cyl(0.015, 0.015, 0.9, 0.6, 2.5, -1.15, DARK);
  },
  bed(k) { // head against the wall, feet to the room
    const l = BED.long, w = BED.half; k.soft(w * 2, 0.24, l * 2, 0, 0.24, 0, WOOD, 0.04).soft(w * 2 - 0.08, 0.2, l * 2 - 0.1, 0, 0.44, 0, W, 0.07).soft(w * 2, 0.16, l * 1.25, 0, 0.5, 0.36, "#3D6FB5", 0.07).soft(w * 2 + 0.01, 0.17, 0.3, 0, 0.51, -0.32, "#BFD9E6", 0.05).soft(0.72, 0.17, 0.42, 0, 0.6, -l + 0.36, W, 0.08);
    k.soft(w * 2 + 0.08, 0.95, 0.1, 0, 0.62, -l, WOOD, 0.05).soft(w * 2 + 0.08, 0.5, 0.1, 0, 0.36, l, WOOD, 0.05); for (const s of [-1, 1]) k.ball(0.07, s * w, 1.12, -l, GOLD, "brass").ball(0.06, s * w, 0.64, l, GOLD, "brass"); for (let i = 0; i < 4; i++) k.box(w * 2 - 0.1, 0.012, 0.05, 0, 0.585, 0.05 + i * 0.24, i % 2 ? GOLD : W);
  },
  /** hangs over a board where there is work; the colour comes with the difficulty */
  jobmark1: (k) => mark(k, SEA), jobmark2: (k) => mark(k, GOLD), jobmark3: (k) => mark(k, CORAL),
  lost(k) { k.soft(0.5, 0.34, 0.2, 0, 0.2, 0, CORAL, 0.05).box(0.52, 0.05, 0.22, 0, 0.26, 0, GOLD, "brass").ring(0.09, 0.022, 0, 0.4, 0, INK, "matte", 0, 0, 0, Math.PI).ball(0.09, 0, 0.75, 0, LIGHT, "glow").cyl(0, 0.05, 0.16, 0, 0.63, 0, LIGHT, "glow", 8, Math.PI); },
  croissant(k) { for (let i = 0; i < 7; i++) { const a = -1.15 + i * 0.383, r = 0.045 + 0.035 * Math.cos(a * 1.25); k.ball(r, Math.sin(a) * 0.17, 0.12 - Math.cos(a) * 0.09 + 0.05, 0, i % 2 ? "#D99A55" : "#C07F3C", "matte", 1, 1.2, 1, 10); } },
  cone(k) { k.cyl(0.075, 0.012, 0.2, 0, 0.1, 0, "#D99A55", "matte", 12).ball(0.09, 0, 0.23, 0, "#F7D6E0").ball(0.07, 0, 0.33, 0, "#A9DDB3").ball(0.024, 0.02, 0.41, 0, CORAL, "matte", 1, 1, 1, 8); },
  fishbun(k) { k.ball(0.14, 0, 0.09, 0, "#D99A55", "matte", 1.3, 0.55, 0.9).box(0.3, 0.03, 0.2, 0, 0.13, 0, LEAF[1]).ball(0.12, 0.03, 0.17, 0, "#E7B07C", "matte", 1.5, 0.4, 0.8).cyl(0, 0.06, 0.1, 0.23, 0.17, 0, "#C98442", "matte", 6, 0, 0, Math.PI / 2).ball(0.14, 0, 0.21, 0, "#C98442", "matte", 1.3, 0.5, 0.9); for (let i = 0; i < 6; i++) k.ball(0.01, -0.1 + i * 0.04, 0.277, (i % 2) * 0.05 - 0.02, W, "matte", 1, 1, 1, 5); },
  bowl: (k) => bowl(k, 4), ...Object.fromEntries([0, 1, 2, 3].map((n) => [`bowl_${n}`, (k: Kit) => bowl(k, n)])),
};
/** A bowl of noodles; the soup sinks with every mouthful, in the end only the chopsticks are left. */
function bowl(k: Kit, left: number) {
  k.cyl(0.17, 0.08, 0.13, 0, 0.07, 0, CORAL, "matte", 18).ring(0.17, 0.012, 0, 0.135, 0, W).cyl(0.158, 0.158, 0.004, 0, 0.136, 0, left === 4 ? "#E9B45C" : "#7A2F22", "matte", 18);
  if (left) { const r = 0.09 + left * 0.016; k.cyl(r, r, 0.006, 0, 0.139, 0, "#E9B45C", "matte", 18); for (let i = 0; i < left + 2; i++) k.ring(0.04, 0.011, Math.cos(i) * r * 0.45, 0.145, Math.sin(i) * r * 0.45, "#FFE9BE", "matte", Math.PI / 2 - 0.3, i); if (left > 2) k.ball(0.035, 0.07, 0.155, 0.04, W).ball(0.018, 0.07, 0.175, 0.04, GOLD); }
  for (const s of [0, 0.03]) k.cyl(0.006, 0.008, 0.3, 0.05 + s, left ? 0.25 : 0.16, -0.05, DARK, "matte", 5, left ? 0.5 : 1.35, 0, -0.3);
}
function mark(k: Kit, c: string) { k.cyl(0.11, 0.06, 0.4, 0, 0.42, 0, c, "matte", 12).ball(0.11, 0, 0.62, 0, c).ball(0.085, 0, 0.1, 0, c).ring(0.34, 0.03, 0, 0.36, 0, W, "matte", 0); }
