// The harbour quarter, built in code from the same numbers the server uses for the walls (shared/level.ts): the ground, the
// four houses with a station each, the way over the roofs, the lighthouse, the fish stall, the can stall, the houseboats and
// the town behind. All original shapes; no text, the houses are told apart by their colour and the thing on their roof.
import { WRECK } from "../../shared/wreck";
import { HARBOUR, HOUSES, RESIDENTS, ROOFWAY, type House } from "../../shared/level";
import * as THREE from "three";
import type { Kit } from "./kit";

export const W = "#FFF2DC", WOOD = "#8A5232", DARK = "#5A3522", GOLD = "#FFC53A", INK = "#17303C", CORAL = "#FF6B57", SEA = "#18A999", STONE = "#8E8494";
export const LIGHT = "#FFD48A";

function ground(k: Kit) {
  const { x: wide } = HARBOUR.half, hx = 20;
  k.box(wide * 2, 0.2, HARBOUR.half.z - HARBOUR.north, 0, -0.11, (HARBOUR.half.z + HARBOUR.north) / 2, "#6E5A66");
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

/** A wall to hang things on: `x` runs along it, `z` out into the room. */
export function onWall(k: Kit, h: Omit<House, "id" | "door" | "wall" | "roof">, side: "left" | "right" | "back", draw: (len: number) => void) {
  const mz = (h.z0 + h.z1) / 2;
  if (side === "left") k.to(h.x0 + 0.3, 0, mz - 0.3, Math.PI / 2); else if (side === "right") k.to(h.x1 - 0.3, 0, mz - 0.3, -Math.PI / 2); else k.to((h.x0 + h.x1) / 2, 0, h.z0 + 0.3);
  draw(side === "back" ? h.x1 - h.x0 - 0.6 : h.z1 - h.z0 - 1.4); k.to();
}
/** A small round table for the thing of the house that can be touched. */
const stand = (k: Kit, i: number) => { const at = HARBOUR.touch[i]; k.to().cyl(0.3, 0.3, 0.06, at.x, 0.92, at.z, WOOD, "matte", 18).cyl(0.05, 0.05, 0.9, at.x, 0.45, at.z, DARK).cyl(0.2, 0.24, 0.05, at.x, 0.03, at.z, DARK, "matte", 16); };
const files = (k: Kit, x: number, z: number, n: number) => { for (let i = 0; i < n; i++) k.box(0.42, 0.09, 0.32, x + Math.sin(i * 2.3) * 0.04, 0.05 + i * 0.095, z + Math.cos(i * 1.7) * 0.03, [W, "#E4C9A0", "#B23A48", W, "#2E7F95"][i % 5], "matte", 0, Math.sin(i * 3.1) * 0.22); };
/** Muräne, framed: a long green head with spectacles and a fur collar. */
function portrait(k: Kit, x: number, y: number, s: number) {
  k.box(0.72 * s, 0.9 * s, 0.05, x, y, 0.03, GOLD, "brass").box(0.6 * s, 0.78 * s, 0.02, x, y, 0.065, "#4A2245")
    .ball(0.17 * s, x, y - 0.17 * s, 0.08, W, "matte", 1.4, 0.55, 0.3).cyl(0.085 * s, 0.11 * s, 0.26 * s, x, y - 0.03 * s, 0.08, "#4F8A45", "matte", 12).ball(0.14 * s, x + 0.02 * s, y + 0.14 * s, 0.09, "#4F8A45", "matte", 1.25, 1, 0.45)
    .box(0.13 * s, 0.022 * s, 0.01, x + 0.09 * s, y + 0.08 * s, 0.16, INK);
  for (const e of [-0.05, 0.08]) k.ball(0.035 * s, x + e * s, y + 0.18 * s, 0.15, "#FFFFFF").ball(0.017 * s, x + e * s, y + 0.18 * s, 0.18, INK).ring(0.052 * s, 0.008, x + e * s, y + 0.18 * s, 0.18, GOLD, "brass", 0);
}
export function gear(k: Kit, x: number, y: number, r: number, color: string) {
  k.cyl(r, r, 0.08, x, y, 0.07, color, "brass", 22, Math.PI / 2).cyl(r * 0.3, r * 0.3, 0.12, x, y, 0.08, INK, "matte", 12, Math.PI / 2);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; k.box(r * 0.3, r * 0.34, 0.08, x + Math.sin(a) * r * 1.08, y + Math.cos(a) * r * 1.08, 0.07, color, "brass", 0, 0, -a); }
}
/** A dressed dummy on a pole. */
function dummy(k: Kit, x: number, coat: string, tie: string, hat: string, tall: number) {
  k.cyl(0.2, 0.24, 0.05, x, 0.03, 0.45, DARK, "matte", 16).cyl(0.035, 0.035, 0.75, x, 0.4, 0.45, WOOD).cyl(0.17, 0.27, 0.72, x, 1.1, 0.45, coat, "matte", 14).box(0.1, 0.42, 0.03, x, 1.18, 0.69, W, "matte", -0.1).box(0.05, 0.28, 0.03, x, 1.16, 0.71, tie, "matte", -0.1);
  for (const s of [-1, 1]) k.cyl(0.06, 0.07, 0.6, x + s * 0.27, 1.1, 0.45, coat, "matte", 10, 0, 0, s * 0.22);
  k.ball(0.14, x, 1.6, 0.45, "#E4C9A0").cyl(0.22, 0.22, 0.03, x, 1.72, 0.45, hat, "matte", 18).cyl(0.13, 0.13, tall, x, 1.72 + tall / 2, 0.45, hat, "matte", 16).cyl(0.135, 0.135, 0.05, x, 1.77, 0.45, tie, "matte", 16);
}
const INSIDE: Record<House["id"], (k: Kit, h: House) => void> = {
  office(k, h) { // paper everywhere, her own portraits and a clock that reminds you
    for (const side of ["left", "right"] as const) onWall(k, h, side, (len) => {
      for (const y of [0.9, 1.6]) { k.box(len, 0.05, 0.36, 0, y, 0.18, WOOD); for (let i = 0; i < 5; i++) { const x = -len / 2 + 0.3 + i * ((len - 0.6) / 4); for (let n = 0; n < 2 + ((i * 3 + (y > 1 ? 1 : 0)) % 3); n++) k.box(0.34, 0.075, 0.28, x + Math.sin(n * 2.1) * 0.03, y + 0.065 + n * 0.078, 0.18, [W, "#E4C9A0", "#B23A48", "#2E7F95"][(n + i) % 4], "matte", 0, Math.sin(n + i) * 0.2); } }
      files(k, -len / 2 + 0.3, 0.3, 7); files(k, len / 2 - 0.35, 0.34, 4);
      portrait(k, side === "left" ? -0.6 : 0.6, 2.45, 0.9);
    });
    onWall(k, h, "back", (len) => {
      portrait(k, -len / 2 + 0.9, 2.1, 1.25); portrait(k, -len / 2 + 2.0, 2.35, 0.8);
      const x = len / 2 - 1.1; // the clock
      k.cyl(0.46, 0.46, 0.08, x, 2.25, 0.05, GOLD, "brass", 28, Math.PI / 2).cyl(0.39, 0.39, 0.02, x, 2.25, 0.1, W, "matte", 28, Math.PI / 2).box(0.035, 0.28, 0.02, x, 2.37, 0.13, INK).box(0.2, 0.035, 0.02, x + 0.09, 2.25, 0.13, INK);
      for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; k.box(0.03, 0.06, 0.01, x + Math.sin(a) * 0.32, 2.25 + Math.cos(a) * 0.32, 0.12, INK, "matte", 0, 0, -a); }
      files(k, x + 0.2, 0.35, 10); files(k, x - 0.4, 0.3, 6);
    });
    stand(k, 0); const t = HARBOUR.touch[0]; k.box(0.22, 0.015, 0.16, t.x - 0.14, 0.958, t.z + 0.12, W);
  },
  shop(k, h) { // ropes, nets, barrels and a pair of scales beside the shelf with the goods
    onWall(k, h, "left", (len) => {
      for (let i = 0; i <= 8; i++) k.box(0.02, 1.5, 0.02, -len / 2 + 0.2 + i * 0.2, 1.7, 0.06, "#D9C08A", "matte", 0, 0, 0.5).box(0.02, 1.5, 0.02, -len / 2 + 0.2 + i * 0.2, 1.7, 0.07, "#D9C08A", "matte", 0, 0, -0.5);
      for (const [x, y] of [[0.5, 2.1], [1.2, 1.5]] as const) k.ring(0.24, 0.045, x, y, 0.1, "#D9B16A", "matte", 0).ring(0.16, 0.045, x, y, 0.12, "#C58A50", "matte", 0).ring(0.09, 0.04, x, y, 0.13, "#D9B16A", "matte", 0);
      for (const x of [-len / 2 + 0.45, -len / 2 + 1.15]) k.cyl(0.28, 0.24, 0.66, x, 0.33, 0.4, "#B67B45", "matte", 16).ring(0.285, 0.022, x, 0.55, 0.4, INK).ring(0.27, 0.022, x, 0.12, 0.4, INK);
    });
    onWall(k, h, "right", (len) => {
      k.box(len - 0.4, 0.06, 0.4, 0, 1.0, 0.22, WOOD);
      k.cyl(0.03, 0.03, 0.4, -0.5, 1.22, 0.22, GOLD, "brass").box(0.7, 0.03, 0.03, -0.5, 1.42, 0.22, GOLD, "brass");
      for (const s of [-0.32, 0.32]) k.cyl(0.15, 0.1, 0.05, -0.5 + s, 1.2, 0.22, GOLD, "brass", 16).box(0.008, 0.2, 0.008, -0.5 + s, 1.32, 0.22, INK);
      for (let i = 0; i < 4; i++) k.cyl(0.09, 0.09, 0.2, 0.2 + i * 0.24, 1.13, 0.22, [CORAL, SEA, GOLD, "#3D6FB5"][i], "matte", 14).cyl(0.092, 0.092, 0.03, 0.2 + i * 0.24, 1.25, 0.22, W, "matte", 14);
      for (const x of [-0.8, 0, 0.8]) k.cyl(0.012, 0.012, 0.3, x, 2.45, 0.2, INK).cyl(0.1, 0.13, 0.22, x, 2.2, 0.2, GOLD, "brass", 8).ball(0.08, x, 2.2, 0.2, LIGHT, "glow");
    });
    stand(k, 1);
  },
  wardrobe(k, h) { // dressed dummies and a board full of hats
    onWall(k, h, "left", (len) => { dummy(k, -len / 2 + 0.55, "#27497A", CORAL, INK, 0.34); dummy(k, len / 2 - 0.85, "#7B3F6B", GOLD, "#B23A48", 0.12); });
    onWall(k, h, "right", (len) => { dummy(k, len / 2 - 0.55, "#2E7F95", GOLD, W, 0.2); dummy(k, -len / 2 + 0.85, "#4A2245", SEA, "#2C3E55", 0.46); });
    onWall(k, h, "back", (len) => {
      for (let i = 0; i < 4; i++) { const x = -len / 2 + 0.35 + i * 0.42, y = i % 2 ? 2.55 : 2.2, c = [CORAL, INK, GOLD, SEA][i]; k.cyl(0.19, 0.19, 0.03, x, y, 0.14, c, "matte", 18, Math.PI / 2 - 0.5).cyl(0.11, 0.11, 0.1 + (i % 3) * 0.07, x, y + 0.04, 0.2, c, "matte", 14, Math.PI / 2 - 0.5); }
    });
    stand(k, 2);
  },
  press(k, h) { // cogs, pipes and what others have pawned
    onWall(k, h, "left", (len) => {
      gear(k, -len / 2 + 0.7, 2.0, 0.5, GOLD); gear(k, -len / 2 + 1.55, 1.42, 0.3, "#C58A50"); gear(k, len / 2 - 0.7, 2.3, 0.34, "#AAB4C0");
      for (const [y, c] of [[0.5, "#C58A50"], [0.75, "#AAB4C0"]] as const) k.cyl(0.07, 0.07, len, 0, y, 0.14, c, "brass", 12, 0, 0, Math.PI / 2);
      for (const x of [-len / 2 + 0.4, 0, len / 2 - 0.4]) k.ring(0.085, 0.025, x, 0.5, 0.14, INK, "matte", 0, Math.PI / 2).ring(0.085, 0.025, x, 0.75, 0.14, INK, "matte", 0, Math.PI / 2);
    });
    onWall(k, h, "right", (len) => {
      for (const y of [0.95, 1.7]) k.box(len - 0.3, 0.05, 0.4, 0, y, 0.22, DARK);
      // an anchor, a trumpet, a case, a globe, a kettle and a paddle wheel: each with its pawn tag
      k.box(0.06, 0.44, 0.06, -1.0, 2.0, 0.22, "#5A6472").ring(0.2, 0.035, -1.0, 1.9, 0.22, "#5A6472", "matte", 0, 0, Math.PI, Math.PI).ring(0.06, 0.02, -1.0, 2.27, 0.22, "#5A6472", "matte", 0);
      k.cyl(0.03, 0.03, 0.4, -0.2, 1.86, 0.22, GOLD, "brass", 10, 0, 0, Math.PI / 2).cyl(0.14, 0.03, 0.2, 0.1, 1.86, 0.22, GOLD, "brass", 14, 0, 0, -Math.PI / 2);
      k.soft(0.5, 0.32, 0.22, 0.8, 1.89, 0.22, "#8A5232", 0.05).box(0.16, 0.05, 0.04, 0.8, 2.09, 0.22, INK);
      k.ball(0.2, -0.8, 1.27, 0.22, "#2E7F95").ring(0.22, 0.012, -0.8, 1.27, 0.22, GOLD, "brass", 0, 0, 0.4).cyl(0.02, 0.12, 0.1, -0.8, 1.02, 0.22, GOLD, "brass");
      k.ball(0.17, 0.05, 1.14, 0.22, CORAL, "matte", 1, 0.85, 1).cyl(0.02, 0.035, 0.24, 0.24, 1.18, 0.22, CORAL, "matte", 8, 0, 0, -0.9).ring(0.11, 0.018, 0.05, 1.3, 0.22, INK, "matte", 0, 0, 0, Math.PI);
      gear(k, 0.85, 1.22, 0.19, "#AAB4C0");
      for (const [x, y] of [[-1.0, 1.66], [0, 1.66], [0.8, 1.66], [-0.8, 0.91], [0.05, 0.91], [0.85, 0.91]] as const) k.box(0.14, 0.09, 0.01, x, y - 0.06, 0.43, W).box(0.09, 0.015, 0.005, x, y - 0.06, 0.437, CORAL);
    });
    const t = HARBOUR.touch[3]; k.to().cyl(0.06, 0.06, 1.25, t.x, 0.62, t.z - 0.1, "#C58A50", "brass", 12).ring(0.075, 0.025, t.x, 0.4, t.z - 0.1, INK).cyl(0.11, 0.11, 0.05, t.x, 0.03, t.z - 0.1, INK);
  },
};

/** A colour made lighter (f > 1) or darker. */
export const tone = (hex: string, f: number) => `#${[1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * f))).toString(16).padStart(2, "0")).join("")}`;
export const LEAF = ["#3F8F4E", "#57A85A", "#2F7440"], BLOOM = [CORAL, "#FFD36B", "#F4A0C0", W];
/** A window that looks towards +z at the origin of the kit: frame, arch, panes, shutters, sill on brackets and a box of flowers. */
export function windowAt(k: Kit, w: number, h: number, wall: string, shutter: string, flowers = true, shutters = true, fine = true) {
  k.box(w + 0.2, h + 0.12, 0.08, 0, 0, 0.02, W).box(w, h, 0.05, 0, 0, 0.05, LIGHT, "glow");
  k.box(0.05, h, 0.05, 0, 0, 0.085, W).box(w, 0.05, 0.05, 0, h * 0.16, 0.085, W).box(w + 0.02, h * 0.24, 0.03, 0, h * 0.36, 0.07, "#FFE9BE", "glow");
  { // curtains, now and then somebody's plant or a dark room, always the same ones at the same place
    const q = Math.abs(Math.round(k.at.x * 13 + k.at.z * 7 + k.turn * 5)) % 7, cloth = [CORAL, "#FFD36B", SEA, "#F4A0C0", "#8C7BE0", W, "#D97A5A"][q];
    if (q === 3) k.box(w - 0.02, h - 0.02, 0.012, 0, 0, 0.078, "#33406A"); // nobody at home
    else { for (const s of [-1, 1]) k.box(w * 0.17, h * 0.94, 0.016, s * w * 0.4, 0, 0.082, cloth); k.box(w * 0.96, h * 0.1, 0.02, 0, h * 0.44, 0.084, cloth); }
    if (fine && q % 3 === 1) k.cyl(0.07, 0.05, 0.12, w * 0.16, -h / 2 + 0.07, 0.1, "#C9704E", "matte", 9).ball(0.1, w * 0.16, -h / 2 + 0.2, 0.1, LEAF[1], "matte", 1, 1.2, 0.7, 8);
  }
  k.box(w + 0.42, 0.1, 0.16, 0, h / 2 + 0.1, 0.05, W).box(w + 0.26, 0.07, 0.12, 0, h / 2 + 0.18, 0.04, tone(wall, 1.25)); // lintel
  for (const s of shutters ? [-1, 1] : []) { // shutters with slats
    const x = s * (w / 2 + 0.27); k.box(0.32, h + 0.04, 0.05, x, 0, 0.05, shutter);
    if (fine) for (let i = 0; i < 6; i++) k.box(0.24, 0.035, 0.025, x, -h / 2 + 0.14 + i * ((h - 0.28) / 5), 0.085, tone(shutter, 1.35), "matte", -0.35);
    k.box(0.07, 0.14, 0.12, s * w * 0.36, -h / 2 - 0.2, 0.08, tone(wall, 0.7));
  }
  k.box(w + 0.34, 0.09, 0.24, 0, -h / 2 - 0.1, 0.1, W);
  if (!flowers) return;
  k.soft(w + 0.1, 0.2, 0.22, 0, -h / 2 + 0.05, 0.2, WOOD, 0.03).box(w + 0.12, 0.03, 0.235, 0, -h / 2 + 0.11, 0.2, DARK);
  const n = fine ? 7 : 5; // upstairs nobody counts them
  for (let i = 0; i < n; i++) { const x = -w / 2 + 0.06 + (i * (w - 0.12)) / (n - 1), y = -h / 2 + 0.18 + (i % 2) * 0.05; k.ball(0.1, x, y, 0.2 + (i % 3) * 0.02, LEAF[i % 3], "matte", 1, 0.9, 1, 8).ball(0.045, x + 0.03, y + 0.09, 0.26, BLOOM[(i * 3) % 4], "matte", 1, 1, 1, 7); }
}
/** Overlapping boards on the outside of a wall of length `len`, from the plinth to the cornice, leaving out what `skip` covers. */
export function boards(k: Kit, len: number, top: number, wall: string, skip: [x0: number, x1: number, y0: number, y1: number][] = []) {
  for (let i = 0, y = 0.44; y < top - 0.2; i++, y += 0.2) {
    let runs: [number, number][] = [[-len / 2, len / 2]];
    for (const [x0, x1, y0, y1] of skip) if (y > y0 && y < y1) runs = runs.flatMap(([a, b]) => [[a, Math.min(b, x0)], [Math.max(a, x1), b]] as [number, number][]).filter(([a, b]) => b - a > 0.05);
    for (const [a, b] of runs) k.box(b - a, 0.19, 0.035, (a + b) / 2, y, 0.005, tone(wall, [1, 1.07, 0.95, 1.03][i % 4]), "matte", 0.09);
  }
}
/** A plinth of single stones. */
export function plinth(k: Kit, x0: number, x1: number, z: number) {
  const n = Math.max(1, Math.round((x1 - x0) / 0.46)), w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) k.soft(w - 0.02, 0.34, 0.1, x0 + (i + 0.5) * w, 0.17, z, ["#9A8F9C", "#857A8A", "#A89BA6", "#7B7082"][(i * 5 + 2) % 4], 0.03);
}
/** Walls, floor, roof with its rail, windows and a lit doorway; `sign` puts the house's mark over the door. */
export function house(k: Kit, h: Omit<House, "id">, sign: (x: number, y: number, z: number) => void, inside: (k: Kit) => void, flats = false) {
  const w = h.x1 - h.x0, d = h.z1 - h.z0, mid = (h.x0 + h.x1) / 2, mz = (h.z0 + h.z1) / 2, a = mid - h.door / 2, c = mid + h.door / 2;
  const trim = W, front = h.z1 - 0.15, top = h.h - 0.16, shutter = tone(h.roof, 0.9);
  k.box(w, 0.06, d, mid, 0.01, mz, "#A9744C");
  for (let i = 1; i < w / 0.7; i++) k.box(0.02, 0.012, d - 0.6, h.x0 + i * 0.7, 0.046, mz, "#8C5E3C");
  k.box(w, h.h, 0.3, mid, h.h / 2, h.z0 + 0.15, h.wall).box(0.3, h.h, d, h.x0 + 0.15, h.h / 2, mz, h.wall).box(0.3, h.h, d, h.x1 - 0.15, h.h / 2, mz, h.wall);
  for (const [x0, x1] of [[h.x0, a], [c, h.x1]]) {
    const seg = x1 - x0, cx = (x0 + x1) / 2, wide = seg > 1.9, ww = wide ? Math.min(1.1, seg - 1.05) : seg - 0.8, win = seg > 1.4, half = ww / 2 + (wide ? 0.46 : 0.2);
    k.box(seg, h.h, 0.3, cx, h.h / 2, front, h.wall);
    const many = seg > 4 ? Math.floor(seg / 2.2) : 1, spots = Array.from({ length: many }, (_, i) => (many === 1 ? 0 : -seg / 2 + (i + 0.5) * (seg / many)));
    k.to(cx, 0, h.z1); boards(k, seg - 0.3, top, h.wall, win ? spots.map((x) => [x - half, x + half, 0.74, 2.3] as [number, number, number, number]) : []); k.to();
    plinth(k, x0 + 0.04, x1 - 0.1, h.z1 + 0.03);
    if (win) for (const x of spots) { k.to(cx + x, 1.55, h.z1); windowAt(k, ww, 1.1, h.wall, shutter, true, wide); k.to(); }
  }
  // the alleys see the sides: boards, stones and one more window
  for (const s of [-1, 1]) { k.to(s < 0 ? h.x0 : h.x1, 0, mz, (s * Math.PI) / 2); boards(k, d - 0.3, top, h.wall, [[-0.95, 0.95, 0.74, 2.3]]); plinth(k, -d / 2 + 0.1, d / 2 - 0.1, 0.03); k.to(s < 0 ? h.x0 : h.x1, 1.55, mz, (s * Math.PI) / 2); windowAt(k, 0.95, 1.1, h.wall, shutter, false); k.to(); }
  { // the back: boards, a door with a lamp, windows, a pipe – one sees it from the street behind
    const n = Math.max(2, Math.floor((w - 1.6) / 2.1)), at = Array.from({ length: n }, (_, i) => -w / 2 + 0.8 + (i + 0.5) * ((w - 1.6) / n)), door = Math.floor(n / 2);
    k.to(mid, 0, h.z0, Math.PI); boards(k, w - 0.3, top, h.wall, at.map((x, i) => (i === door ? [x - 0.62, x + 0.62, 0, 2.45] : [x - 0.72, x + 0.72, 0.74, 2.3]) as [number, number, number, number])); plinth(k, -w / 2 + 0.1, w / 2 - 0.1, 0.03);
    at.forEach((x, i) => {
      if (i !== door) { k.to(mid - x, 1.55, h.z0, Math.PI); windowAt(k, 0.85, 1.05, h.wall, shutter, i % 2 === 0, true, false); return; }
      k.to(mid - x, 0, h.z0, Math.PI); k.box(1.16, 2.3, 0.08, 0, 1.17, 0.02, trim).box(0.96, 2.14, 0.08, 0, 1.09, 0.05, tone(h.roof, 0.8)).box(0.36, 0.7, 0.03, -0.22, 1.5, 0.1, tone(h.roof, 1.2)).box(0.36, 0.7, 0.03, 0.22, 1.5, 0.1, tone(h.roof, 1.2)).box(0.8, 0.5, 0.03, 0, 0.5, 0.1, tone(h.roof, 1.2)).ball(0.045, 0.36, 1.05, 0.13, GOLD, "brass").box(1.3, 0.1, 0.5, 0, 0.05, 0.25, "#A89BA6");
      k.box(0.06, 0.06, 0.24, 0, 2.62, 0.12, INK).cyl(0.08, 0.1, 0.2, 0, 2.5, 0.26, LIGHT, "glow", 6).cyl(0.02, 0.13, 0.09, 0, 2.65, 0.26, INK, "matte", 6);
    });
    k.to(mid, 0, h.z0, Math.PI); k.cyl(0.045, 0.045, h.h - 0.2, -w / 2 + 0.3, h.h / 2, 0.08, "#C58A50", "brass", 8); k.to();
  }
  // corner posts with a foot and a capital
  for (const x of [h.x0 + 0.08, h.x1 - 0.08]) for (const z of [h.z0 + 0.08, h.z1 - 0.06]) k.box(0.26, h.h - 0.2, 0.26, x, h.h / 2 - 0.1, z, trim).box(0.34, 0.3, 0.34, x, 0.2, z, tone(trim, 0.86)).box(0.34, 0.12, 0.34, x, h.h - 0.3, z, tone(trim, 0.92));
  k.box(h.door, 0.6, 0.3, mid, h.h - 0.3, front, h.wall).box(h.door + 0.2, 0.12, 0.36, mid, h.h - 0.62, front, trim);
  for (const x of [a, c]) k.box(0.14, h.h - 0.62, 0.36, x, (h.h - 0.62) / 2, front, trim).box(0.24, 0.26, 0.42, x, 0.13, front, tone(trim, 0.86));
  k.box(h.door + 0.5, 0.07, 0.5, mid, 0.02, h.z1 + 0.2, "#A89BA6"); // the doorstep
  // striped awning with a scalloped edge, on two brass rods
  const strips = Math.round((h.door + 0.4) / 0.4), aw = (h.door + 0.4) / strips;
  for (let i = 0; i < strips; i++) { const x = a - 0.2 + (i + 0.5) * aw, col = i % 2 ? W : tone(h.roof, 1.5); k.box(aw, 0.05, 1.2, x, h.h - 0.66, h.z1 + 0.5, col, "matte", 0.55).box(aw, 0.12, 0.035, x, h.h - 1.02, h.z1 + 1.01, col).add(new THREE.CylinderGeometry(aw / 2, aw / 2, 0.035, 14, 1, false, -Math.PI / 2, Math.PI), col, x, h.h - 1.08, h.z1 + 1.01, "matte", Math.PI / 2); }
  k.cyl(0.03, 0.03, h.door + 0.44, mid, h.h - 0.97, h.z1 + 0.98, GOLD, "brass", 8, 0, 0, Math.PI / 2);
  for (const s of [-1, 1]) k.cyl(0.02, 0.02, 1.06, mid + s * (h.door / 2 + 0.2), h.h - 1.0, h.z1 + 0.5, GOLD, "brass", 6, Math.PI / 2);
  // a lantern on each side of the door
  for (const x of [a - 0.24, c + 0.24]) if (x > h.x0 + 0.15 && x < h.x1 - 0.15) k.box(0.05, 0.05, 0.2, x, 2.32, h.z1 + 0.12, INK).cyl(0.07, 0.09, 0.2, x, 2.16, h.z1 + 0.22, LIGHT, "glow", 6).cyl(0.02, 0.12, 0.1, x, 2.31, h.z1 + 0.22, INK, "matte", 6).cyl(0.09, 0.07, 0.04, x, 2.05, h.z1 + 0.22, INK, "matte", 6);
  // cornice with little blocks under it, a gutter and its pipe
  k.box(w + 0.36, 0.1, 0.24, mid, h.h - 0.13, h.z1 + 0.1, trim);
  for (let i = 0; i <= Math.floor(w / 0.42); i++) k.box(0.13, 0.12, 0.13, h.x0 + 0.14 + i * ((w - 0.28) / Math.floor(w / 0.42)), h.h - 0.24, h.z1 + 0.08, tone(trim, 0.92));
  k.cyl(0.045, 0.045, h.h - 0.3, h.x1 + 0.06, h.h / 2 - 0.1, h.z1 + 0.13, "#C58A50", "brass", 8).cyl(0.06, 0.06, 0.05, h.x1 + 0.06, 1.0, h.z1 + 0.13, "#8A5232", "brass", 8).cyl(0.06, 0.06, 0.05, h.x1 + 0.06, 2.3, h.z1 + 0.13, "#8A5232", "brass", 8);
  // a stepped gable in front of the roof edge carries the sign
  const gw = Math.min(w - 0.6, 3.4);
  k.box(gw, 0.3, 0.12, mid, h.h + 0.08, h.z1 + 0.13, tone(h.wall, 0.9)).box(gw + 0.16, 0.07, 0.18, mid, h.h + 0.25, h.z1 + 0.13, trim);
  // roof you can stand on: boards, a cornice and a low rail at the back and sides
  k.box(w + 0.2, 0.16, d + 0.2, mid, h.h - 0.07, mz, h.roof).box(w + 0.34, 0.1, 0.14, mid, h.h - 0.06, h.z1 + 0.14, trim);
  if (!flats) {
  k.box(w, 0.08, 0.08, mid, h.h + 0.5, h.z0 + 0.06, trim);
  for (let i = 0; i <= w / 1.4; i++) k.box(0.07, 0.5, 0.07, h.x0 + 0.04 + i * 1.4, h.h + 0.25, h.z0 + 0.06, trim);
  for (let i = 0; i < 5; i++) k.box(0.5 - (i % 2) * 0.02, 0.17, 0.5 - (i % 2) * 0.02, h.x1 - 0.7, h.h + 0.1 + i * 0.18, h.z0 + 0.7, i % 2 ? "#7A4A55" : "#8E5864");
  k.box(0.64, 0.12, 0.64, h.x1 - 0.7, h.h + 0.98, h.z0 + 0.7, tone(INK, 1.4)); for (const s of [-0.13, 0.13]) k.cyl(0.08, 0.1, 0.22, h.x1 - 0.7 + s, h.h + 1.14, h.z0 + 0.7, "#C9704E", "matte", 10);
  }
  // inside: a rug, shelves on the side walls and a hanging lamp
  k.cyl(Math.min(1.5, w / 3), Math.min(1.5, w / 3), 0.02, mid, 0.05, mz + 0.6, h.roof, "matte", 20);
  k.cyl(0.02, 0.02, 0.5, mid, h.h - 0.4, mz + 0.4, INK).cyl(0.14, 0.32, 0.24, mid, h.h - 0.75, mz + 0.4, GOLD, "brass", 16).ball(0.12, mid, h.h - 0.86, mz + 0.4, LIGHT, "glow");
  inside(k);
  sign(mid, h.h + 0.28, h.z1 + 0.13);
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
  // a pennant at each end of the two ways up, so that one sees where they lead
  for (const [x, z, y] of [[HARBOUR.frame.x + 0.9, HARBOUR.frame.z - 0.9, 4.1], [HOUSES[3].x1 - 0.5, HOUSES[3].z0 + 0.6, HOUSES[3].h]] as const) k.cyl(0.04, 0.04, 1.6, x, y + 0.8, z, "#FFC53A", "brass", 8).ball(0.09, x, y + 1.65, z, "#FFF3B0", "glow").box(0.62, 0.36, 0.03, x - 0.33, y + 1.38, z, "#FF4FA3", "glow");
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

const FRONTS = ["#6B4A8E", "#8A4A6B", "#3E6E93", "#9A5A55", "#4F5F9A", "#3F7F7A", "#A0703F"], TILES = ["#7A3247", "#39506E", "#5A3A5E", "#8A4A35"];
/** One house of the town, its front towards +z: storeys with cornices, windows with frames and shutters, a tiled gable or a stepped one. */
export function townhouse(k: Kit, w: number, h: number, n: number) {
  const wall = FRONTS[n % 7], roof = TILES[(n * 3) % 4], pale = tone(wall, 1.75), rows = Math.max(2, Math.floor((h - 1.4) / 1.15));
  k.box(w, h, 0.5, 0, h / 2, -0.25, wall).box(w, 0.4, 0.06, 0, 0.2, 0.02, tone(wall, 0.6)).box(w, 0.09, 0.12, 0, h - 0.05, 0.03, pale).box(w, 0.06, 0.08, 0, 1.38, 0.02, pale);
  for (const s of [-1, 1]) k.box(0.1, h - 0.1, 0.05, s * (w / 2 - 0.05), h / 2, 0.015, tone(wall, 1.3));
  const door = n % 3 === 1 ? -0.5 : 0.5; // a door and a shop window below
  k.box(0.62, 1.12, 0.05, door, 0.56, 0.03, pale).box(0.5, 1.02, 0.05, door, 0.52, 0.05, tone(roof, 0.8)).ball(0.03, door + 0.16, 0.52, 0.09, GOLD, "brass", 1, 1, 1, 6).box(0.5, 0.12, 0.04, door, 0.98, 0.065, LIGHT, "glow").box(0.72, 0.62, 0.05, -door, 0.72, 0.03, pale).box(0.62, 0.52, 0.05, -door, 0.72, 0.05, n % 4 ? LIGHT : "#2B3350", n % 4 ? "glow" : "matte").box(0.04, 0.52, 0.03, -door, 0.72, 0.085, pale);
  if (n % 2) for (let i = 0; i < 4; i++) k.box(0.2, 0.03, 0.3, -door - 0.3 + i * 0.2, 1.14, 0.16, i % 2 ? W : roof, "matte", 0.4);
  for (let r = 0; r < rows; r++) for (const s of [-0.52, 0.52]) {
    const y = 1.95 + r * 1.15, lit = (n + r * 2 + (s > 0 ? 1 : 0)) % 3 > 0; if (y > h - 0.45) continue;
    k.box(0.52, 0.72, 0.05, s, y, 0.02, pale).box(0.42, 0.62, 0.05, s, y, 0.04, lit ? LIGHT : "#2B3350", lit ? "glow" : "matte").box(0.03, 0.62, 0.03, s, y, 0.07, pale).box(0.42, 0.03, 0.03, s, y + 0.1, 0.07, pale).box(0.62, 0.05, 0.12, s, y - 0.39, 0.06, pale);
    if ((n + r) % 2) for (const q of [-1, 1]) k.box(0.13, 0.66, 0.04, s + q * 0.33, y, 0.03, tone(roof, 1.15)); else if (r === 0) for (let i = 0; i < 4; i++) k.ball(0.06, s - 0.18 + i * 0.12, y - 0.31, 0.12, i % 2 ? LEAF[0] : BLOOM[(n + i) % 4], "matte", 1, 1, 1, 6);
  }
  if (n % 4 === 2) { // stepped gable
    for (let i = 0; i < 4; i++) k.box(w - 0.1 - i * 0.56, 0.32, 0.3, 0, h + 0.16 + i * 0.32, -0.15, i % 2 ? tone(wall, 1.08) : wall).box(w - i * 0.56, 0.05, 0.36, 0, h + 0.33 + i * 0.32, -0.14, pale);
    k.cyl(0.17, 0.17, 0.04, 0, h + 0.5, 0.03, LIGHT, "glow", 14, Math.PI / 2);
  } else { // a pitched roof with rows of tiles
    const rise = 1.0 + (n % 3) * 0.18; for (let i = 0; i < 6; i++) { const t = i / 6; k.box((w + 0.24) * (1 - t), rise / 6 + 0.02, 0.66 - t * 0.3, 0, h + rise * (t + 1 / 12), -0.2, tone(roof, i % 2 ? 1.15 : 0.95)); }
    k.box(0.36, 0.4, 0.1, 0, h + 0.34, 0.12, pale).box(0.26, 0.3, 0.06, 0, h + 0.34, 0.16, LIGHT, "glow");
  }
  k.box(0.26, 0.9, 0.26, w * 0.3, h + 0.6, -0.3, tone(roof, 0.75)).box(0.34, 0.07, 0.34, w * 0.3, h + 1.06, -0.3, tone(roof, 0.5));
}

/** Stalls, lines with lanterns and washing, mooring posts and the town behind the wall of the quarter. */
function dressing(k: Kit) {
  const { x: hx, z: hz } = HARBOUR.half;
  for (let i = 0; i < 38; i++) { const x = -hx + 0.8 + i * 2.33; if ((x > HARBOUR.boat.x0 - 0.6 && x < HARBOUR.boat.x1 + 0.6) || (x > WRECK.gate[0] - 0.2 && x < WRECK.gate[1] + 0.2)) continue; k.cyl(0.14, 0.17, 0.8, x, 0.3, hz - 0.15, DARK).cyl(0.18, 0.18, 0.08, x, 0.72, hz - 0.15, GOLD, "brass"); }
  // strings of lanterns over the square and in the alleys
  for (const [x0, x1, z, y] of [[-10.2, -8.4, -6.8, 3], [1.6, 3, -6.8, 3], [8.8, 10.8, -6.8, 3], [-7, 7, 1, 3.3], [-17, -8, 9, 3.3], [8, 15.4, 9, 3.3]] as const) {
    const n = Math.max(2, Math.round((x1 - x0) / 1.3));
    for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, sag = Math.sin(t * Math.PI) * 0.4; if (i < n) k.box((x1 - x0) / n + 0.05, 0.02, 0.02, x + (x1 - x0) / n / 2, y - Math.sin(((i + 0.5) / n) * Math.PI) * 0.4, z, INK); k.ball(0.13, x, y - sag - 0.16, z, [LIGHT, "#FF9F7A", "#8FE3DA"][i % 3], "glow", 1, 1.25, 1); }
  }
  for (const x of [-7, 7, -17, -8, 8, 15.4]) k.cyl(0.06, 0.08, 3.3, x, 1.65, x === -7 || x === 7 ? 1 : 9, DARK);
  // washing in the west alley
  k.box(1.8, 0.02, 0.02, -9.3, 2.5, -10.4, INK);
  [CORAL, W, SEA, GOLD].forEach((c, i) => k.box(0.34, 0.45 + (i % 2) * 0.15, 0.03, -9.95 + i * 0.44, 2.22 - (i % 2) * 0.07, -10.4, c));
  // a low stone parapet closes the quay at the sides
  for (const side of [-1, 1]) k.box(0.4, 0.9, 8, side * (hx + 0.1), 0.45, 16, STONE);
}

/** The people who live here. Feet at RESIDENTS in shared/level.ts; `apron` and `cap` set them apart. */
/** Arms and legs of somebody who walks: each hangs from its joint at the origin. */
export const residentLeg = (k: Kit) => { k.cyl(0.13, 0.115, 0.44, 0, -0.2, 0, INK, "matte", 14).soft(0.24, 0.12, 0.36, 0, -0.36, 0.06, DARK, 0.05); };
export const residentArm = (coat: string, skin: string) => (k: Kit) => { k.ball(0.115, 0, 0, 0, coat).cyl(0.105, 0.09, 0.56, 0, -0.28, 0, coat, "matte", 14).cyl(0.1, 0.1, 0.05, 0, -0.52, 0, tone(coat, 0.75), "matte", 14).ball(0.12, 0, -0.62, 0, skin); };
export function resident(k: Kit, x: number, z: number, turn: number, coat: string, apron: string, cap: string, skin: string, limbs = true) {
  k.to(x, 0, z, turn);
  if (limbs) for (const s of [-1, 1]) k.cyl(0.11, 0.13, 0.42, s * 0.16, 0.21, 0, INK).soft(0.24, 0.12, 0.36, s * 0.16, 0.06, 0.06, DARK, 0.05);
  k.cyl(0.3, 0.42, 0.75, 0, 0.79, 0, coat, "matte", 16).box(0.42, 0.5, 0.04, 0, 0.74, 0.39, apron, "matte", -0.08).ring(0.37, 0.035, 0, 0.66, 0, GOLD, "brass");
  if (limbs) for (const s of [-1, 1]) k.cyl(0.09, 0.11, 0.62, s * 0.42, 0.86, 0.02, coat, "matte", 10, 0, 0, s * 0.3).ball(0.13, s * 0.54, 0.56, 0.02, skin);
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
  for (const h of HOUSES) { // garlands with rosettes under every cornice
    const w = h.x1 - h.x0 - 0.5, n = Math.max(3, Math.round(w / 1.1));
    for (let g = 0; g < n; g++) for (let i = 0; i <= 6; i++) { const x = h.x0 + 0.25 + (g + i / 6) * (w / n), y = h.h - 0.34 - Math.sin((i / 6) * Math.PI) * 0.16; if (i % 6 === 0) k.ball(0.09, x, y, h.z1 + 0.24, CORAL, "matte", 1, 1, 0.5, 10).ball(0.045, x, y, h.z1 + 0.29, GOLD, "matte", 1, 1, 0.5, 8); else k.ball(0.055, x, y, h.z1 + 0.22, i % 2 ? LEAF[0] : LEAF[1], "matte", 1.5, 1, 1, 6); }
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
  ...Object.fromEntries(HOUSES.map((h) => [`q_${h.id}`, (k: Kit) => house(k, h, (x, y, z) => SIGNS[h.id](k, x, y, z), (kit) => INSIDE[h.id](kit, h))])),
  q_roofway: roofway, q_cheer: cheer, q_fame: fame, q_residents: residents, q_fishing: fishingSpot,
  can(k) { k.cyl(0.11, 0.11, 0.25, 0, 0.125, 0, "#D8DEE6", "brass", 16).cyl(0.113, 0.113, 0.11, 0, 0.125, 0, CORAL, "matte", 16).cyl(0.095, 0.095, 0.012, 0, 0.254, 0, "#AAB4C0", "brass", 16); }, q_lighthouse: lighthouse, q_fishstall: fishStall, q_canstall: canStall,
  q_boats(k) { houseboat(k, -34.5, 25.6, "#3D6FB5", "#9C4327"); houseboat(k, 29, 25.8, "#7B3F6B", "#1F8A80"); houseboat(k, -14.6, 25, "#1F8A80", "#B23A48"); },
  q_dressing: dressing,
};
