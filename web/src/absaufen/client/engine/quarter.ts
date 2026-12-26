// The harbour quarter, built in code from the same numbers the server uses for the walls (shared/level.ts): the ground, the
// four houses with a station each, the way over the roofs, the lighthouse, the fish stall, the can stall, the houseboats and
// the town behind. All original shapes; no text, the houses are told apart by their colour and the thing on their roof.
import { HARBOUR, HOUSES, RESIDENTS, ROOFWAY, type House } from "../../shared/level";
import type { Kit } from "./kit";

const W = "#FFF2DC", WOOD = "#8A5232", DARK = "#5A3522", GOLD = "#FFC53A", INK = "#17303C", CORAL = "#FF6B57", SEA = "#18A999", STONE = "#8E8494";
const LIGHT = "#FFD48A";

function ground(k: Kit) {
  const { x: hx, z: hz } = HARBOUR.half;
  k.box(hx * 2, 0.2, hz * 2, 0, -0.11, 0, "#6E5A66");
  // cobbles on the square and in the alleys: rows of slightly different stones
  const stones = ["#9B8593", "#87748A", "#A8909A", "#7C6B80"];
  for (let i = 0; i < 36; i++) for (let j = 0; j < 22; j++) {
    const x = -19.5 + i * 1.11 + (j % 2) * 0.55, z = -13 + j * 1.0;
    if (x > hx - 0.6) continue;
    k.box(1.02, 0.03, 0.92, x, -0.005, z, stones[(i * 7 + j * 3) % 4]);
  }
  // the quay is wood, with a stone kerb towards the water
  for (let i = 0; i < 50; i++) k.box(0.76, 0.04, 10.6, -19.6 + i * 0.8, -0.004, 14.6, i % 3 === 0 ? "#A2653C" : i % 3 === 1 ? "#935A34" : "#AD7044");
  for (const x of [-12.2, 14]) for (let i = 0; i < 20; i++) k.box(0.55, 0.04, 6, x - 5.6 + i * 0.6, -0.002, -16.6, i % 2 ? "#7E5640" : "#6F4A38"); // back lane
}

/** Walls, floor, roof with its rail, windows and a lit doorway; `sign` puts the house's mark over the door. */
function house(k: Kit, h: House, sign: (x: number, y: number, z: number) => void) {
  const w = h.x1 - h.x0, d = h.z1 - h.z0, mid = (h.x0 + h.x1) / 2, mz = (h.z0 + h.z1) / 2, a = mid - h.door / 2, c = mid + h.door / 2;
  const trim = W, front = h.z1 - 0.15;
  k.box(w, 0.06, d, mid, 0.01, mz, "#A9744C");
  for (let i = 1; i < w / 0.7; i++) k.box(0.02, 0.012, d - 0.6, h.x0 + i * 0.7, 0.046, mz, "#8C5E3C");
  k.box(w, h.h, 0.3, mid, h.h / 2, h.z0 + 0.15, h.wall).box(0.3, h.h, d, h.x0 + 0.15, h.h / 2, mz, h.wall).box(0.3, h.h, d, h.x1 - 0.15, h.h / 2, mz, h.wall);
  for (const [x0, x1] of [[h.x0, a], [c, h.x1]]) {
    const seg = x1 - x0, cx = (x0 + x1) / 2;
    k.box(seg, h.h, 0.3, cx, h.h / 2, front, h.wall);
    if (seg > 1) { // a window with shutters, glowing from inside
      const ww = Math.min(1.3, seg - 0.6);
      k.box(ww + 0.16, 1.16, 0.08, cx, 1.55, h.z1 + 0.01, trim).box(ww, 1.0, 0.04, cx, 1.55, h.z1 + 0.05, LIGHT, "glow").box(0.06, 1.0, 0.04, cx, 1.55, h.z1 + 0.08, trim).box(ww, 0.06, 0.04, cx, 1.55, h.z1 + 0.08, trim)
        .box(ww + 0.3, 0.1, 0.2, cx, 0.94, h.z1 + 0.08, trim);
    }
  }
  k.box(h.door, 0.6, 0.3, mid, h.h - 0.3, front, h.wall).box(h.door + 0.2, 0.12, 0.36, mid, h.h - 0.62, front, trim);
  for (const x of [a, c]) k.box(0.14, h.h - 0.62, 0.36, x, (h.h - 0.62) / 2, front, trim);
  // striped awning over the door
  for (let i = 0; i < Math.round(h.door / 0.4); i++) k.box(0.4, 0.06, 0.9, a + 0.2 + i * 0.4, h.h - 0.56, h.z1 + 0.34, i % 2 ? W : h.roof, "matte", 0.32);
  // roof you can stand on: boards, a cornice and a low rail at the back and sides
  k.box(w + 0.2, 0.16, d + 0.2, mid, h.h - 0.07, mz, h.roof).box(w + 0.34, 0.1, 0.14, mid, h.h - 0.06, h.z1 + 0.14, trim);
  k.box(w, 0.08, 0.08, mid, h.h + 0.5, h.z0 + 0.06, trim);
  for (let i = 0; i <= w / 1.4; i++) k.box(0.07, 0.5, 0.07, h.x0 + 0.04 + i * 1.4, h.h + 0.25, h.z0 + 0.06, trim);
  k.box(0.5, 0.9, 0.5, h.x1 - 0.7, h.h + 0.45, h.z0 + 0.7, "#7A4A55").box(0.64, 0.12, 0.64, h.x1 - 0.7, h.h + 0.94, h.z0 + 0.7, INK);
  // inside: a rug, shelves on the side walls and a hanging lamp
  k.cyl(Math.min(1.5, w / 3), Math.min(1.5, w / 3), 0.02, mid, 0.05, mz + 0.6, h.roof, "matte", 20);
  k.cyl(0.02, 0.02, 0.5, mid, h.h - 0.4, mz + 0.4, INK).cyl(0.14, 0.32, 0.24, mid, h.h - 0.75, mz + 0.4, GOLD, "brass", 16).ball(0.12, mid, h.h - 0.86, mz + 0.4, LIGHT, "glow");
  for (const [x, s] of [[h.x0 + 0.45, 1], [h.x1 - 0.45, -1]] as const) for (const y of [1.3, 2.05]) {
    k.box(0.34, 0.06, 2.2, x, y, mz - 0.6, WOOD);
    for (let i = 0; i < 4; i++) k.box(0.22, 0.2 + ((i + (s > 0 ? 1 : 0)) % 3) * 0.08, 0.26, x, y + 0.16, mz - 1.4 + i * 0.52, [CORAL, SEA, GOLD, W][(i + Math.round(y)) % 4]);
  }
  sign(mid, h.h + 0.1, h.z1 + 0.1);
}

const SIGNS: Record<House["id"], (k: Kit, x: number, y: number, z: number) => void> = {
  office(k, x, y, z) { // an open ledger with a coin
    for (const s of [-1, 1]) k.soft(0.9, 0.9, 0.1, x + s * 0.46, y + 0.5, z, W, 0.05, "matte", 0, s * -0.22).box(0.6, 0.05, 0.03, x + s * 0.46, y + 0.66, z + 0.1, INK).box(0.5, 0.05, 0.03, x + s * 0.46, y + 0.48, z + 0.1, INK);
    k.cyl(0.3, 0.3, 0.12, x + 0.95, y + 0.3, z + 0.14, GOLD, "brass", 20, Math.PI / 2);
  },
  shop(k, x, y, z) { // a bulging bag
    k.ball(0.52, x, y + 0.46, z, "#D9B16A", "matte", 1, 0.95, 0.6).cyl(0.16, 0.26, 0.24, x, y + 0.96, z, "#D9B16A").ring(0.17, 0.05, x, y + 0.92, z, CORAL).ring(0.2, 0.05, x, y + 0.46, z + 0.3, GOLD, "brass", 0);
  },
  wardrobe(k, x, y, z) { // a tall hat
    k.cyl(0.72, 0.72, 0.08, x, y + 0.14, z, INK, "matte", 24).cyl(0.42, 0.4, 0.86, x, y + 0.6, z, INK, "matte", 24).cyl(0.43, 0.42, 0.18, x, y + 0.3, z, CORAL, "matte", 24);
  },
  press(k, x, y, z) { // a big cog
    k.cyl(0.5, 0.5, 0.16, x, y + 0.66, z, GOLD, "brass", 24, Math.PI / 2).cyl(0.18, 0.18, 0.2, x, y + 0.66, z, INK, "matte", 16, Math.PI / 2);
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; k.box(0.22, 0.26, 0.16, x + Math.sin(a) * 0.58, y + 0.66 + Math.cos(a) * 0.58, z, GOLD, "brass", 0, 0, -a); }
  },
};

function roofway(k: Kit) {
  for (const [x, z, y] of ROOFWAY.steps) for (let b = 0; b < y; b += 0.8) {
    k.soft(1.3, 0.78, 1.3, x, b + 0.39, z, b % 1.6 ? "#B67B45" : "#C58A50", 0.04);
    for (const s of [-1, 1]) k.box(1.34, 0.1, 0.06, x, b + 0.39 + s * 0.28, z + 0.65, DARK).box(0.06, 0.1, 1.34, x + 0.65, b + 0.39 + s * 0.28, z, DARK);
  }
  const f = ROOFWAY.from;
  k.box(f.x1 - f.x0, 0.14, f.z1 - f.z0, (f.x0 + f.x1) / 2, 3.13, (f.z0 + f.z1) / 2, WOOD);
  for (const [x0, x1] of ROOFWAY.planks) {
    for (let i = 0; i < 3; i++) k.box(x1 - x0 + 0.3, 0.08, 0.3, (x0 + x1) / 2, 3.16, -9.62 + i * 0.32, i % 2 ? "#B67B45" : "#A2653C");
    for (const z of [-9.82, -8.78]) k.cyl(0.025, 0.025, x1 - x0 + 0.3, (x0 + x1) / 2, 3.75, z, "#D9C08A", "matte", 6, 0, 0, Math.PI / 2).cyl(0.04, 0.04, 0.6, x0, 3.45, z, DARK).cyl(0.04, 0.04, 0.6, x1, 3.45, z, DARK);
  }
}

/** Muräne's lighthouse; the barred door at its foot leads down to her grotto. */
function lighthouse(k: Kit) {
  const { x, z } = HARBOUR.lighthouse;
  k.cyl(2.2, 2.5, 0.9, x, 0.45, z, STONE, "matte", 10);
  for (let i = 0; i < 5; i++) k.cyl(1.7 - i * 0.16, 1.86 - i * 0.16, 1.6, x, 1.7 + i * 1.6, z, i % 2 ? W : CORAL, "matte", 20);
  k.cyl(1.45, 1.45, 0.16, x, 9.0, z, INK, "matte", 20).cyl(0.85, 0.85, 1.1, x, 9.6, z, LIGHT, "glow", 16).cyl(0, 1.2, 0.9, x, 10.6, z, INK, "matte", 16).ball(0.14, x, 11.15, z, GOLD, "brass");
  for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5; k.cyl(0.03, 0.03, 0.6, x + Math.sin(a) * 1.36, 9.36, z + Math.cos(a) * 1.36, INK); }
  k.ring(1.36, 0.04, x, 9.66, z, INK);
  k.soft(1.3, 2.1, 0.2, x, 1.5, z + 1.95, DARK, 0.06).ring(0.65, 0.09, x, 2.55, z + 2.05, GOLD, "brass", 0, 0, 0, Math.PI);
  for (let i = -2; i <= 2; i++) k.cyl(0.03, 0.03, 1.9, x + i * 0.24, 1.45, z + 2.08, INK);
  for (let i = 0; i < 3; i++) k.box(1.9 - i * 0.2, 0.15, 0.4, x, 0.075 + i * 0.15, z + 3.0 - i * 0.36, STONE);
}

function fishStall(k: Kit) {
  const x = -16.8, z = 10.2;
  k.soft(2.6, 0.9, 1.1, x, 0.45, z, "#2E7F95", 0.05).box(2.7, 0.08, 1.2, x, 0.93, z, W);
  for (let i = 0; i < 7; i++) { const fx = x - 1.05 + i * 0.35; k.ball(0.13, fx, 1.04, z + 0.18, i % 2 ? "#B9D7E0" : "#F59E7A", "matte", 0.7, 0.45, 2).cyl(0, 0.1, 0.16, fx, 1.04, z - 0.14, i % 2 ? "#B9D7E0" : "#F59E7A", "matte", 6, Math.PI / 2); }
  for (const s of [-1, 1]) k.cyl(0.05, 0.05, 2.4, x + s * 1.25, 1.2, z - 0.5, DARK);
  for (let i = 0; i < 7; i++) k.box(0.4, 0.06, 1.3, x - 1.2 + i * 0.4, 2.42, z - 0.1, i % 2 ? W : SEA, "matte", 0.22);
}

/** Three cans on a shelf, stacked: the balls lie beside them (they are things the server moves). */
function canStall(k: Kit) {
  const { x, z } = HARBOUR.cans;
  k.box(0.5, 1.0, 2.0, x - 0.4, 0.5, z, WOOD).box(0.8, 0.1, 2.2, x - 0.3, 1.04, z, DARK);
  k.box(0.14, 2.2, 2.6, x - 1.0, 1.1, z, "#7B3F6B");
  for (let i = 0; i < 6; i++) k.box(0.9, 0.06, 0.44, x - 0.6, 2.4, z - 1.1 + i * 0.44, i % 2 ? W : CORAL, "matte", 0, 0, -0.2);
}

function houseboat(k: Kit, x: number, z: number, hull: string, roof: string) {
  k.soft(3.4, 0.9, 7, x, -0.4, z, hull, 0.35).box(3.6, 0.12, 7.2, x, 0.08, z, W).soft(2.4, 1.7, 3.6, x, 1.0, z - 0.6, "#F6DDB8", 0.12);
  k.cyl(1.35, 1.35, 3.8, x, 1.8, z - 0.6, roof, "matte", 16, Math.PI / 2);
  for (const s of [-1, 1]) for (const dz of [-1.6, 0.2]) k.ring(0.25, 0.05, x + s * 1.22, 1.15, z + dz, GOLD, "brass", 0, Math.PI / 2).cyl(0.22, 0.22, 0.02, x + s * 1.21, 1.15, z + dz, LIGHT, "glow", 16, 0, 0, Math.PI / 2);
  k.cyl(0.06, 0.06, 2.6, x, 1.4, z + 2.6, DARK).box(0.02, 0.5, 0.8, x, 2.4, z + 3.0, CORAL);
}

/** Stalls, lines with lanterns and washing, mooring posts and the town behind the wall of the quarter. */
function dressing(k: Kit) {
  const { x: hx, z: hz } = HARBOUR.half;
  for (let i = 0; i < 24; i++) { const x = -hx + 0.8 + i * 1.72; if (x > HARBOUR.boat.x0 - 0.6 && x < HARBOUR.boat.x1 + 0.6) continue; k.cyl(0.14, 0.17, 0.8, x, 0.3, hz - 0.15, DARK).cyl(0.18, 0.18, 0.08, x, 0.72, hz - 0.15, GOLD, "brass"); }
  // strings of lanterns over the square and in the alleys
  for (const [x0, x1, z, y] of [[-10.2, -8.4, -6.8, 3], [1.6, 3, -6.8, 3], [8.8, 10.8, -6.8, 3], [-7, 7, 1, 3.3], [-17, -8, 9, 3.3], [8, 17, 9, 3.3]] as const) {
    const n = Math.max(2, Math.round((x1 - x0) / 1.3));
    for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, sag = Math.sin(t * Math.PI) * 0.4; if (i < n) k.box((x1 - x0) / n + 0.05, 0.02, 0.02, x + (x1 - x0) / n / 2, y - Math.sin(((i + 0.5) / n) * Math.PI) * 0.4, z, INK); k.ball(0.13, x, y - sag - 0.16, z, [LIGHT, "#FF9F7A", "#8FE3DA"][i % 3], "glow", 1, 1.25, 1); }
  }
  for (const x of [-7, 7, -17, -8, 8, 17]) k.cyl(0.06, 0.08, 3.3, x, 1.65, x === -7 || x === 7 ? 1 : 9, DARK);
  // washing in the west alley
  k.box(1.8, 0.02, 0.02, -9.3, 2.5, -10.4, INK);
  [CORAL, W, SEA, GOLD].forEach((c, i) => k.box(0.34, 0.45 + (i % 2) * 0.15, 0.03, -9.95 + i * 0.44, 2.22 - (i % 2) * 0.07, -10.4, c));
  // the town behind: rows of tall narrow houses with lit windows
  const fronts = ["#4B3A63", "#5C3C55", "#36506B", "#6A4550", "#3F4A68"];
  for (let i = 0; i < 17; i++) {
    const w = 2.3, x = -hx + 1.2 + i * 2.36, h = 4.6 + ((i * 37) % 7) * 0.45;
    if (Math.abs(x - HARBOUR.lighthouse.x) < 3) continue;
    k.box(w, h, 0.6, x, h / 2, -hz - 0.2, fronts[i % 5]).cyl(0, w * 0.72, 1.1, x, h + 0.55, -hz - 0.2, i % 2 ? "#7A3247" : "#2C3E55", "matte", 4, 0, Math.PI / 4);
    for (let r = 0; r < 3; r++) for (const s of [-0.5, 0.5]) if ((i + r * 2 + (s > 0 ? 1 : 0)) % 3) k.box(0.42, 0.6, 0.05, x + s, 1.2 + r * 1.3, -hz + 0.12, LIGHT, "glow");
  }
  for (const side of [-1, 1]) for (let i = 0; i < 12; i++) {
    const z = -hz + 1.4 + i * 2.6, h = 3 + ((i * 29 + side * 5 + 9) % 6) * 0.5;
    if (z > 12) continue;
    k.box(0.6, h, 2.5, side * (hx + 0.25), h / 2, z, fronts[(i + (side > 0 ? 2 : 0)) % 5]).cyl(0, 1.8, 0.9, side * (hx + 0.25), h + 0.45, z, "#2C3E55", "matte", 4, 0, Math.PI / 4);
    for (let r = 0; r < 2; r++) for (const s of [-0.55, 0.55]) if ((i + r + (s > 0 ? 1 : 0)) % 2) k.box(0.05, 0.55, 0.4, side * (hx - 0.08), 1.2 + r * 1.2, z + s, LIGHT, "glow");
  }
  // a low stone parapet closes the quay at the sides
  for (const side of [-1, 1]) k.box(0.4, 0.9, 8, side * (hx + 0.1), 0.45, 16, STONE);
}

/** The people who live here. Feet at RESIDENTS in shared/level.ts; `apron` and `cap` set them apart. */
function resident(k: Kit, x: number, z: number, turn: number, coat: string, apron: string, cap: string, skin: string) {
  k.to(x, 0, z, turn);
  for (const s of [-1, 1]) k.cyl(0.11, 0.13, 0.42, s * 0.16, 0.21, 0, INK).soft(0.24, 0.12, 0.36, s * 0.16, 0.06, 0.06, DARK, 0.05);
  k.cyl(0.3, 0.42, 0.75, 0, 0.79, 0, coat, "matte", 16).box(0.42, 0.5, 0.04, 0, 0.74, 0.39, apron, "matte", -0.08).ring(0.37, 0.035, 0, 0.66, 0, GOLD, "brass");
  for (const s of [-1, 1]) k.cyl(0.09, 0.11, 0.62, s * 0.42, 0.86, 0.02, coat, "matte", 10, 0, 0, s * 0.3).ball(0.13, s * 0.54, 0.56, 0.02, skin);
  k.ball(0.31, 0, 1.47, 0, skin, "matte", 1, 0.95, 0.95, 20);
  for (const s of [-1, 1]) k.ball(0.075, s * 0.11, 1.53, 0.26, "#FFFFFF").ball(0.035, s * 0.11, 1.53, 0.33, INK);
  k.ball(0.07, 0, 1.43, 0.3, "#E88C6A").ring(0.09, 0.018, 0, 1.36, 0.27, DARK, "matte", 0.2, 0, Math.PI, Math.PI);
  k.cyl(0.3, 0.34, 0.16, 0, 1.73, 0, cap, "matte", 16).ball(0.28, 0, 1.78, 0, cap, "matte", 1, 0.45, 1).box(0.34, 0.04, 0.2, 0, 1.68, 0.32, cap, "matte", 0.15);
  k.to();
}
function residents(k: Kit) {
  const look = [["#2E7F95", W, "#B23A48", "#F2B98F"], ["#3B3350", "#8E8494", GOLD, "#C98A62"], ["#1F4E6B", "#27497A", W, "#E9A57E"], [CORAL, SEA, "#27497A", "#8D5A41"]] as const;
  RESIDENTS.forEach((r, i) => { const [coat, apron, cap, skin] = look[i]; resident(k, r.x, r.z, r.turn, coat, apron, cap, skin); });
  const l = RESIDENTS[1]; k.cyl(0.025, 0.025, 2.1, l.x + 0.62, 1.05, l.z, DARK).ball(0.11, l.x + 0.62, 2.15, l.z, LIGHT, "glow"); // the lamplighter's pole
}

function fishingSpot(k: Kit) {
  const { x, z } = HARBOUR.fishing;
  k.cyl(0.26, 0.22, 0.4, x - 1.1, 0.2, z + 0.3, "#3D6FB5", "matte", 14).ring(0.26, 0.025, x - 1.1, 0.4, z + 0.3, GOLD, "brass").box(0.7, 0.34, 0.5, x + 1.15, 0.17, z + 0.2, WOOD);
  for (const s of [-0.8, 0.8]) k.cyl(0.02, 0.035, 2.2, x + s, 1.0, z + 0.55, DARK, "matte", 8, 0.55).ball(0.07, x + s, 0.55, z + 0.3, CORAL);
}

/** What the town puts up once the crew has paid a bill: bunting across the square, posters and a carpet to the boat. */
function cheer(k: Kit) {
  const flags = [CORAL, GOLD, SEA, W];
  for (const [z, y] of [[-4.6, 3.6], [5, 3.9], [13, 4.1]] as const) {
    for (const x of [-10, 10]) k.cyl(0.06, 0.08, y + 0.2, x, (y + 0.2) / 2, z, DARK);
    for (let i = 0; i <= 26; i++) { const t = i / 26, x = -10 + 20 * t, drop = Math.sin(t * Math.PI) * 0.45; k.cyl(0, 0.17, 0.34, x, y - drop - 0.17, z, flags[i % 4], "matte", 3, Math.PI).box(0.8, 0.02, 0.02, x, y - drop, z, INK); }
  }
  for (const h of HOUSES) for (const s of [-1, 1]) { // posters beside every door
    const x = (h.x0 + h.x1) / 2 + s * (h.door / 2 + 0.34), z = h.z1 + 0.03;
    if (x < h.x0 + 0.3 || x > h.x1 - 0.3) continue;
    k.box(0.5, 0.7, 0.02, x, 1.5, z + 0.1, W).box(0.38, 0.2, 0.01, x, 1.68, z + 0.115, CORAL).ball(0.09, x, 1.45, z + 0.115, GOLD, "matte", 1, 1, 0.2).box(0.34, 0.04, 0.01, x, 1.27, z + 0.115, INK);
  }
}
/** After four rounds: flags on the roofs, a red carpet and lanterns along the way to the boat. */
function fame(k: Kit) {
  for (const h of HOUSES) for (const x of [h.x0 + 0.4, h.x1 - 0.4]) k.cyl(0.03, 0.03, 1.3, x, h.h + 0.65, h.z1 - 0.3, DARK).box(0.6, 0.36, 0.03, x + 0.32, h.h + 1.1, h.z1 - 0.3, GOLD);
  const b = HARBOUR.boat, mid = (b.x0 + b.x1) / 2;
  k.box(1.8, 0.03, 9, mid, 0.02, b.z0 - 4.6, "#B23A48").box(0.1, 0.035, 9, mid - 0.95, 0.022, b.z0 - 4.6, GOLD).box(0.1, 0.035, 9, mid + 0.95, 0.022, b.z0 - 4.6, GOLD);
  for (let i = 0; i < 5; i++) for (const s of [-1.3, 1.3]) k.cyl(0.03, 0.04, 0.9, mid + s, 0.45, b.z0 - 8.6 + i * 2, DARK).ball(0.13, mid + s, 0.98, b.z0 - 8.6 + i * 2, LIGHT, "glow");
}

export const QUARTER: Record<string, (k: Kit) => void> = {
  q_ground: ground,
  ...Object.fromEntries(HOUSES.map((h) => [`q_${h.id}`, (k: Kit) => house(k, h, (x, y, z) => SIGNS[h.id](k, x, y, z))])),
  q_roofway: roofway, q_cheer: cheer, q_fame: fame, q_residents: residents, q_fishing: fishingSpot,
  can(k) { k.cyl(0.11, 0.11, 0.25, 0, 0.125, 0, "#D8DEE6", "brass", 16).cyl(0.113, 0.113, 0.11, 0, 0.125, 0, CORAL, "matte", 16).cyl(0.095, 0.095, 0.012, 0, 0.254, 0, "#AAB4C0", "brass", 16); }, q_lighthouse: lighthouse, q_fishstall: fishStall, q_canstall: canStall,
  q_boats(k) { houseboat(k, -23.2, 13, "#3D6FB5", "#9C4327"); houseboat(k, 23.4, 6, "#7B3F6B", "#1F8A80"); houseboat(k, -5, 25.4, "#1F8A80", "#B23A48"); },
  q_dressing: dressing,
};
