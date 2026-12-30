// More kinds of houses: half-timbered ones, warehouses, bays, corner towers and shingles for the rows around the town, and seven houses that exist only once.
import * as THREE from "three";
import { LANDMARKS, type Landmark } from "../../shared/city";
import type { Kit } from "./kit";
import { BLOOM, boards, CORAL, DARK, GOLD, INK, LEAF, LIGHT, SEA, STONE, tone, townhouse, W, windowAt, WOOD } from "./quarter";

/** A triangle of width `w` and height `h` standing on `y`, `d` deep, its face towards +z. */
export function gable(k: Kit, w: number, h: number, d: number, x: number, y: number, z: number, color: string) { k.add(new THREE.CylinderGeometry(1, 1, d, 3), color, x, y + h / 3, z, "matte", -Math.PI / 2, 0, 0, w / Math.sqrt(3), 1, h / 1.5); }
/** Two slopes with rows of tiles; the ridge runs along z, so the gable looks at the street. */
export function slopes(k: Kit, w: number, h: number, d: number, x: number, y: number, z: number, color: string, rows = 6) {
  const a = Math.atan2(h, w / 2), len = Math.hypot(h, w / 2) + 0.16;
  for (const s of [-1, 1]) for (let i = 0; i < rows; i++) { const t = (i + 0.5) / rows; k.box(len / rows + 0.05, 0.11, d, x + s * (w / 2 + 0.08) * (1 - t), y + h * t + 0.05, z, tone(color, i % 2 ? 1.14 : 0.94), "matte", 0, 0, -s * (a - 0.07)); }
  k.box(0.2, 0.12, d + 0.06, x, y + h + 0.1, z, tone(color, 0.7));
}
/** Beams with braces between `y0` and `y1`, in front of a pale wall. */
export function beams(k: Kit, w: number, y0: number, y1: number, cells: number, z = 0.03, wood = DARK) {
  const c = w / cells, h = y1 - y0; for (const y of [y0, y1]) k.box(w, 0.13, 0.07, 0, y, z, wood);
  for (let i = 0; i <= cells; i++) k.box(0.12, h, 0.07, -w / 2 + i * c, (y0 + y1) / 2, z, wood);
  for (let i = 0; i < cells; i += Math.max(1, cells - 1)) { const s = i ? 1 : -1, a = Math.atan2(h * 0.5, c * 0.8); k.box(Math.hypot(h * 0.5, c * 0.8), 0.09, 0.05, -w / 2 + (i + 0.5) * c, y0 + h * 0.26, z - 0.01, wood, "matte", 0, 0, s * a); }
}
const PASTEL = ["#F0D9A8", "#E8B9A0", "#BFD3B0", "#C9C3E0", "#F1E3C6"], TILE = ["#8A3F35", "#39506E", "#5A3A5E", "#7A4A2F", "#2F5A5E"], BRICK = ["#9A4A3E", "#7E4038", "#A8604A", "#6E4550"];
const pane = (k: Kit, w: number, h: number, x: number, y: number, lit: boolean, frame: string, z = 0.03) => k.box(w + 0.12, h + 0.12, 0.05, x, y, z, frame).box(w, h, 0.05, x, y, z + 0.02, lit ? LIGHT : "#2B3350", lit ? "glow" : "matte").box(0.03, h, 0.03, x, y, z + 0.05, frame).box(w, 0.03, 0.03, x, y + h * 0.15, z + 0.05, frame);
const door = (k: Kit, x: number, color: string, frame = W) => k.box(0.66, 1.2, 0.05, x, 0.6, 0.03, frame).box(0.52, 1.08, 0.05, x, 0.54, 0.05, color).box(0.4, 0.14, 0.04, x, 0.92, 0.07, LIGHT, "glow").box(0.8, 0.1, 0.34, x, 0.05, 0.16, STONE);

function timberHouse(k: Kit, w: number, h: number, n: number) {
  const wall = PASTEL[n % 5], roof = TILE[(n * 2 + 1) % 5], wood = n % 2 ? DARK : "#6B3A2A", rows = Math.max(1, Math.round((h - 1.5) / 1.3)), each = (h - 1.5) / rows;
  k.box(w, 1.5, 0.5, 0, 0.75, -0.25, tone(wall, 0.72)).box(w, 0.3, 0.07, 0, 0.15, 0.02, STONE); door(k, n % 2 ? 0.55 : -0.55, tone(roof, 0.9), wood); pane(k, 0.72, 0.55, n % 2 ? -0.5 : 0.5, 0.82, true, wood);
  for (let r = 0; r < rows; r++) { // every storey reaches a little further into the street
    const y = 1.5 + r * each, out = 0.08 * (r + 1); k.box(w, each, 0.5 + out, 0, y + each / 2, -0.25 + out / 2, wall); k.box(w + 0.04, 0.1, 0.14, 0, y + 0.02, out, tone(wood, 0.8)); beams(k, w - 0.1, y + 0.1, y + each - 0.06, 3, out + 0.02, wood);
    for (const s of [-0.38, 0.38]) pane(k, 0.44, 0.58, s * 1.02, y + each * 0.58, (n + r + (s > 0 ? 1 : 0)) % 3 > 0, wood, out + 0.05); if ((n + r) % 2) for (let i = 0; i < 6; i++) k.ball(0.075, -0.6 + i * 0.24, y + each * 0.28, out + 0.12, i % 2 ? LEAF[1] : BLOOM[(n + i) % 4], "matte", 1, 1, 1, 6);
  }
  const rise = w * 0.62, out = 0.08 * rows; gable(k, w, rise, 0.5 + out, 0, h, -0.25 + out / 2, wall); slopes(k, w + 0.2, rise, 0.9 + out, 0, h, -0.1 + out / 2, roof, 5);
  k.box(0.1, rise * 0.8, 0.05, 0, h + rise * 0.4, out + 0.02, wood).box(w * 0.55, 0.1, 0.05, 0, h + rise * 0.42, out + 0.02, wood).cyl(0.2, 0.2, 0.06, 0, h + rise * 0.3, out + 0.05, LIGHT, "glow", 12, Math.PI / 2);
}
function warehouse(k: Kit, w: number, h: number, n: number) {
  const wall = BRICK[n % 4], pale = tone(wall, 1.5), rows = Math.max(2, Math.round((h - 1.2) / 1.25)), each = (h - 0.4) / rows;
  k.box(w, h, 0.5, 0, h / 2, -0.25, wall); for (let i = 1; i < h / 0.34; i++) k.box(w - 0.02, 0.025, 0.02, 0, i * 0.34, 0.005, tone(wall, 0.8));
  for (const s of [-1, 1]) k.box(0.22, h, 0.12, s * (w / 2 - 0.11), h / 2, 0.02, tone(wall, 0.86));
  for (let r = 0; r < rows; r++) { const y = 0.2 + r * each; k.box(0.86, each - 0.24, 0.05, 0, y + each / 2 - 0.05, 0.03, pale).box(0.7, each - 0.36, 0.05, 0, y + each / 2 - 0.08, 0.05, r % 2 ? "#3F6B5E" : "#8A4A35").box(0.03, each - 0.36, 0.03, 0, y + each / 2 - 0.08, 0.085, pale); for (const s of [-1, 1]) pane(k, 0.28, 0.5, s * 0.72, y + each / 2, (n + r) % 3 > 0, pale); }
  for (let i = 0; i < 5; i++) k.box(w - i * 0.46, 0.3, 0.4, 0, h + 0.15 + i * 0.3, -0.18, i % 2 ? tone(wall, 1.1) : wall).box(w - i * 0.46 + 0.08, 0.06, 0.46, 0, h + 0.31 + i * 0.3, -0.18, pale);
  k.box(0.14, 0.14, 1.0, 0, h + 0.75, 0.35, DARK).cyl(0.09, 0.09, 0.1, 0, h + 0.64, 0.72, INK, "matte", 10, 0, 0, Math.PI / 2).box(0.02, 1.5, 0.02, 0, h - 0.1, 0.72, "#D9B16A").soft(0.36, 0.34, 0.36, 0, h - 0.95, 0.72, "#B67B45", 0.03); // the hoist with a crate
}
function bayHouse(k: Kit, w: number, h: number, n: number) {
  const wall = PASTEL[(n + 2) % 5], roof = TILE[(n + 3) % 5], trim = tone(wall, 1.12), rows = Math.max(1, Math.round((h - 1.6) / 1.3)), each = (h - 1.7) / rows;
  k.box(w, h, 0.5, 0, h / 2, -0.25, wall).box(w, 0.34, 0.08, 0, 0.17, 0.02, tone(wall, 0.55)); door(k, -0.7, SEA, trim); door(k, 0.7, CORAL, trim); k.box(0.5, 0.62, 0.05, 0, 0.85, 0.03, trim).box(0.38, 0.5, 0.05, 0, 0.85, 0.05, LIGHT, "glow");
  k.cyl(0.72, 0.5, 0.3, 0, 1.55, 0, trim, "matte", 16).cyl(0.68, 0.68, h - 1.7, 0, 1.7 + (h - 1.7) / 2, 0, trim, "matte", 16);
  for (let r = 0; r < rows; r++) { const y = 1.7 + (r + 0.5) * each; k.cyl(0.74, 0.74, 0.09, 0, y - each / 2 + 0.05, 0, W, "matte", 16); for (const a of [-0.8, 0, 0.8]) { const x = Math.sin(a) * 0.68, z = Math.cos(a) * 0.68; k.box(0.42, 0.7, 0.05, x, y, z, W, "matte", 0, a).box(0.32, 0.6, 0.06, x * 1.01, y, z * 1.01, LIGHT, "glow", 0, a); } for (const s of [-0.95, 0.95]) pane(k, 0.3, 0.7, s, y, (n + r) % 2 > 0, W); }
  k.cyl(0, 0.86, 1.25, 0, h + 0.62, 0, roof, "matte", 16).ball(0.09, 0, h + 1.3, 0, GOLD, "brass", 1, 1, 1, 8).box(w + 0.1, 0.12, 0.62, 0, h, -0.2, W).box(w, 0.34, 0.12, 0, h + 0.2, -0.05, wall);
  for (const s of [-1, 1]) k.box(0.3, 0.5, 0.3, s * (w / 2 - 0.2), h + 0.25, -0.12, trim).ball(0.16, s * (w / 2 - 0.2), h + 0.62, -0.12, roof, "matte", 1, 1, 1, 10);
}
function towerHouse(k: Kit, w: number, h: number, n: number) {
  const wall = ["#4F7F8E", "#A65A6B", "#6B6FA8", "#C08A4A"][n % 4], roof = TILE[(n * 3) % 5], pale = tone(wall, 1.5), side = n % 2 ? 1 : -1, low = h * 0.74, x = -side * 0.52;
  k.box(w, low, 0.5, 0, low / 2, -0.25, wall); for (let i = 0; i < low / 0.3 - 1; i++) k.box(w - 0.02, 0.26, 0.03, 0, 0.42 + i * 0.3, 0.005, tone(wall, [1, 1.08, 0.94][i % 3]), "matte", 0.07);
  door(k, x, tone(roof, 1.1), pale); for (let y = 1.95; y < low - 0.4; y += 1.2) { pane(k, 0.72, 0.62, x, y, (n + Math.round(y)) % 3 > 0, pale); }
  k.box(w + 0.1, 0.12, 0.66, 0, low, -0.2, pale); for (let i = 0; i < 4; i++) k.box(w - i * 0.1, 0.2, 0.6 - i * 0.12, 0, low + 0.15 + i * 0.19, -0.22, tone(roof, i % 2 ? 1.15 : 0.95));
  k.cyl(0.52, 0.56, h + 0.5, side * 0.66, (h + 0.5) / 2, -0.02, tone(wall, 1.14), "matte", 14).cyl(0.64, 0.64, 0.14, side * 0.66, h + 0.5, -0.02, pale, "matte", 14).cyl(0, 0.74, 1.5, side * 0.66, h + 1.3, -0.02, roof, "matte", 14).ball(0.08, side * 0.66, h + 2.1, -0.02, GOLD, "brass", 1, 1, 1, 8);
  for (let y = 0.95, i = 0; y < h + 0.2; y += 1.05, i++) k.box(0.34, 0.6, 0.05, side * 0.66, y, 0.52, pale).box(0.24, 0.5, 0.06, side * 0.66, y, 0.535, LIGHT, (n + i) % 4 ? "glow" : "matte");
}
function shingleHouse(k: Kit, w: number, h: number, n: number) {
  const wall = [SEA, "#D97A5A", "#5C86B8", "#D9A441"][n % 4], roof = TILE[(n + 1) % 5], low = h * 0.62, rise = h * 0.42 + 0.4;
  k.box(w, low, 0.5, 0, low / 2, -0.25, wall); for (let r = 0; r < low / 0.32 - 1; r++) for (let i = 0; i < 6; i++) k.box(w / 6 - 0.03, 0.3, 0.03, -w / 2 + (i + 0.5) * (w / 6), 0.46 + r * 0.32, 0.01, tone(wall, [1, 0.92, 1.1, 1.04][(i * 3 + r * 5) % 4]), "matte", 0.1);
  door(k, n % 2 ? -0.6 : 0.6, W, tone(wall, 0.6)); k.cyl(0.36, 0.36, 0.08, n % 2 ? 0.55 : -0.55, 1.0, 0.04, W, "matte", 18, Math.PI / 2).cyl(0.29, 0.29, 0.08, n % 2 ? 0.55 : -0.55, 1.0, 0.06, LIGHT, "glow", 18, Math.PI / 2); // a round window
  for (let y = 2.1; y < low - 0.3; y += 1.15) for (const s of [-0.5, 0.5]) pane(k, 0.5, 0.62, s, y, (n + (s > 0 ? 1 : 0)) % 2 > 0, W);
  gable(k, w + 0.1, rise, 0.5, 0, low, -0.25, W); slopes(k, w + 0.3, rise, 1.0, 0, low, -0.1, roof, 8); k.box(0.62, 0.72, 0.05, 0, low + rise * 0.28, 0.03, tone(wall, 0.7)).box(0.5, 0.6, 0.05, 0, low + rise * 0.28, 0.05, LIGHT, "glow").box(0.03, 0.6, 0.03, 0, low + rise * 0.28, 0.085, W).box(0.9, 0.07, 0.4, 0, low + rise * 0.28 - 0.4, 0.2, W);
  for (let i = 0; i < 5; i++) k.ball(0.09, -0.36 + i * 0.18, low + rise * 0.28 - 0.3, 0.3, i % 2 ? LEAF[0] : BLOOM[(i + n) % 4], "matte", 1, 1, 1, 6);
}
const KINDS = [townhouse, timberHouse, warehouse, bayHouse, towerHouse, shingleHouse];
/** House number `n` of a row: neighbours are never of the same kind. */
export function rowHouse(k: Kit, w: number, h: number, n: number) {
  const kind = (n + Math.floor(n / 6) * 2) % 6, turn = k.turn, back = [0.2, 0.3, 0.2, 0.75, 0.6, 0.2][kind]; // bays and towers must not reach into the street
  const x = k.at.x - Math.sin(turn) * back, z = k.at.z - Math.cos(turn) * back;
  k.to(x, 0, z, turn, 0, 0, TALL); KINDS[kind](k, w / TALL, h / TALL, n); k.to(x, 0, z, turn);
  dress(k, w, h, n, kind);
}
/** The kinds are drawn in the size of a doll's house; so many times larger a grown-up fits through the door. */
export const TALL = 1.75;
/** What people leave on and around their house: a rain pipe, a lamp, ivy, pots beside the wall and smoke stacks. */
function dress(k: Kit, w: number, h: number, n: number, kind: number) {
  const side = n % 2 ? 1 : -1, edge = side * (w / 2 - 0.12), low = kind === 4 ? h * 0.74 : kind === 5 ? h * 0.62 : h;
  k.cyl(0.05, 0.05, low - 0.3, -edge, low / 2, 0.14, "#C58A50", "brass", 8); for (const y of [1.1, low - 0.8]) k.cyl(0.07, 0.07, 0.06, -edge, y, 0.14, DARK, "matte", 8);
  k.box(0.05, 0.05, 0.34, 0, 2.55, 0.2, INK).cyl(0.09, 0.12, 0.26, 0, 2.36, 0.34, LIGHT, "glow", 6).cyl(0.02, 0.16, 0.11, 0, 2.54, 0.34, INK, "matte", 6);
  if (kind !== 4 && n % 3 === 0) for (let i = 0; i < 22; i++) { const t = i / 21; k.ball(0.17 - t * 0.05, edge + Math.sin(i * 2.4) * 0.16 * (1 - t * 0.4), 0.25 + t * low * 0.62, 0.1 + (i % 3) * 0.03, LEAF[(i * 2 + n) % 3], "matte", 1.15, 0.9, 0.6, 7); }
  if (n % 3 === 1) for (const [dx, r] of [[0, 0.2], [0.42, 0.15]] as const) { const px = edge * 0.86 - side * dx; k.cyl(r, r * 0.74, r * 1.7, px, r * 0.85, 0.24, dx ? SEA : "#C9704E", "matte", 12).ball(r * 1.15, px, r * 2.2, 0.24, LEAF[n % 3], "matte", 1, 1.1, 1, 9); for (let i = 0; i < 3; i++) k.ball(0.055, px + (i - 1) * r * 0.7, r * 2.7, 0.24 + r * 0.7, BLOOM[(n + i) % 4], "matte", 1, 1, 1, 6); }
  if (kind === 1 || kind === 2 || kind === 5) { const cx = -side * w * 0.3, cy = kind === 5 ? low + h * 0.36 : h + 0.7; k.box(0.5, 1.9, 0.46, cx, cy, -0.62, "#8E5864").box(0.62, 0.12, 0.58, cx, cy + 0.96, -0.62, "#6E4550"); for (const s of [-0.12, 0.12]) k.cyl(0.08, 0.1, 0.3, cx + s, cy + 1.16, -0.62, "#C9704E", "matte", 9); }
}

// ───────────────────────── houses that exist only once ─────────────────────────
type Draw = (k: Kit, w: number, d: number, h: number) => void;
const around = (k: Kit, cx: number, cz: number, w: number, d: number, turn: number, draw: (len: number, front: boolean) => void) => { for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2, r = i % 2 ? w / 2 : d / 2; k.to(cx + Math.sin(a) * r, 0, cz + Math.cos(a) * r, a); draw(i % 2 ? d : w, Math.abs(a - (turn + Math.PI * 2) % (Math.PI * 2)) < 0.1); } };
const DRAW: Record<Landmark["id"], Draw> = {
  observatory(k, w, d, h) { // a round tower with a dome and a telescope
    k.box(w, 3, d, 0, 1.5, 0, "#C9C3E0").box(w + 0.3, 0.18, d + 0.3, 0, 3.05, 0, W);
    const { x, z } = k.at; around(k, x, z, w, d, 0, (len, front) => { const at = { ...k.at }, turn = k.turn; boards(k, len, 3, "#C9C3E0"); for (const s of len > 5 ? [-1, 1] : [0]) { k.to(at.x + Math.cos(turn) * s * len * 0.32, 1.6, at.z - Math.sin(turn) * s * len * 0.32, turn); windowAt(k, 0.85, 1.15, "#C9C3E0", "#39506E", s === 0 || front); } k.to(at.x, 0, at.z, turn); if (front) k.box(1.4, 2.4, 0.1, 0, 1.2, 0.03, W).box(1.16, 2.2, 0.1, 0, 1.1, 0.06, "#39506E").cyl(0.3, 0.3, 0.08, 0, 1.65, 0.1, LIGHT, "glow", 20, Math.PI / 2).ring(0.3, 0.03, 0, 1.65, 0.14, GOLD, "brass", 0).ball(0.06, 0.4, 1.05, 0.14, GOLD, "brass").box(1.8, 0.14, 0.6, 0, 0.07, 0.3, STONE); });
    k.to(x, 0, z); for (const s of [-1, 1]) k.box(0.2, 3, 0.2, s * (w / 2), 1.5, d / 2, W).box(0.2, 3, 0.2, s * (w / 2), 1.5, -d / 2, W); for (const s of [-1, 1]) k.box(w, 0.4, 0.12, 0, 3.3, s * (d / 2), "#B3ACD1").box(0.12, 0.4, d, s * (w / 2), 3.3, 0, "#B3ACD1");
    k.cyl(2, 2.1, h - 3, 0, 3 + (h - 3) / 2, 0, "#8C86B8", "matte", 24).cyl(2.2, 2.2, 0.2, 0, h, 0, GOLD, "brass", 24); k.add(new THREE.SphereGeometry(2.1, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), "#39506E", 0, h + 0.1, 0); for (let i = 0; i < 8; i++) k.add(new THREE.TorusGeometry(2.12, 0.04, 5, 16, Math.PI / 2), GOLD, 0, h + 0.1, 0, "brass", 0, (i * Math.PI) / 4, 0);
    k.box(0.9, 1.7, 1.2, 0, h + 1.2, 1.2, INK).cyl(0.3, 0.38, 2.6, 0, h + 1.7, 1.9, GOLD, "brass", 16, 0.9).cyl(0.42, 0.42, 0.24, 0, h + 2.45, 2.85, CORAL, "matte", 16, 0.9); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; k.box(0.5, 0.9, 0.08, Math.sin(a) * 2.02, 4.6, Math.cos(a) * 2.02, W, "matte", 0, a).box(0.36, 0.76, 0.1, Math.sin(a) * 2.03, 4.6, Math.cos(a) * 2.03, LIGHT, "glow", 0, a); }
  },
  windmill(k, w, _d, h) {
    k.cyl(w * 0.36, w * 0.5, h - 1, 0, (h - 1) / 2, 0, W, "matte", 12).cyl(w * 0.52, w * 0.54, 0.6, 0, 0.3, 0, STONE, "matte", 12).cyl(w * 0.62, w * 0.62, 0.12, 0, 2.7, 0, WOOD, "matte", 16); for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8; k.box(0.06, 0.8, 0.06, Math.sin(a) * w * 0.6, 3.1, Math.cos(a) * w * 0.6, DARK); } k.ring(w * 0.6, 0.04, 0, 3.5, 0, DARK);
    for (let i = 0; i < 3; i++) k.cyl(w * 0.5 - i * 0.24, w * 0.5 - i * 0.24, 0.1, 0, 1.6 + i * 2, 0, CORAL, "matte", 12); k.cyl(0, w * 0.44, 1.7, 0, h - 0.2, 0, "#8A3F35", "matte", 12).ball(0.14, 0, h + 0.75, 0, GOLD, "brass");
    for (const [y, r] of [[1.3, 0.49], [4, 0.43], [5.4, 0.4]]) for (const a of y < 2 ? [0.9, -0.9] : [0, 1.6, -1.6, 3.14]) k.box(0.6, 0.9, 0.12, Math.sin(a) * w * r, y, Math.cos(a) * w * r, WOOD, "matte", 0, a).box(0.44, 0.74, 0.14, Math.sin(a) * w * r, y, Math.cos(a) * w * r, LIGHT, "glow", 0, a); k.box(1, 1.9, 0.3, 0, 0.95, w * 0.49, DARK).box(0.8, 1.7, 0.32, 0, 0.87, w * 0.49, SEA);
  },
  boathouse(k, w, d, h) { // an old boat lies upside down on four walls
    k.box(w - 0.4, 1.9, d - 0.3, 0, 0.95, 0, "#D9B98C"); k.add(new THREE.SphereGeometry(1, 26, 10, 0, Math.PI * 2, 0, Math.PI / 2), "#27497A", 0, 1.85, 0, "matte", 0, 0, 0, w * 0.6, h - 1.85, d * 0.62).add(new THREE.TorusGeometry(1, 0.05, 6, 30), W, 0, 1.88, 0, "matte", Math.PI / 2, 0, 0, w * 0.6, d * 0.62, 2); k.box(w * 0.98, 0.12, 0.14, 0, h, 0, CORAL).box(0.7, 0.5, 0.08, -w * 0.4, h - 0.15, 0, CORAL);
    k.to(k.at.x, 0, k.at.z, k.turn); k.box(1.2, 1.7, 0.1, 0, 0.85, d / 2 - 0.12, DARK).box(1, 1.55, 0.1, 0, 0.78, d / 2 - 0.09, CORAL).cyl(0.2, 0.2, 0.12, 0, 1.15, d / 2 - 0.07, LIGHT, "glow", 16, Math.PI / 2); for (const s of [-1, 1]) k.cyl(0.34, 0.34, 0.1, s * w * 0.32, 1.1, d / 2 - 0.12, GOLD, "brass", 18, Math.PI / 2).cyl(0.26, 0.26, 0.12, s * w * 0.32, 1.1, d / 2 - 0.11, LIGHT, "glow", 18, Math.PI / 2);
  },
  smokehouse(k, w, d, h) { // tarred boards, a high chimney and fish on a line
    k.box(w, 2.2, d, 0, 1.1, 0, "#3B3350"); gable(k, w, h - 2.2, d, 0, 2.2, 0, "#3B3350"); slopes(k, w + 0.4, h - 2.2, d + 0.5, 0, 2.2, 0, "#A8604A", 7); for (let i = 0; i < 12; i++) k.box(0.04, 2.2, 0.05, -w / 2 + 0.1 + i * ((w - 0.2) / 11), 1.1, d / 2, "#5A4F70");
    k.box(1, 1.7, 0.1, -w * 0.22, 0.85, d / 2 + 0.02, W).box(0.84, 1.55, 0.1, -w * 0.22, 0.78, d / 2 + 0.04, SEA).box(1, 0.8, 0.1, w * 0.22, 1.2, d / 2 + 0.02, W).box(0.84, 0.66, 0.1, w * 0.22, 1.2, d / 2 + 0.04, LIGHT, "glow"); k.box(0.7, 2.2, 0.7, w * 0.3, h + 0.1, -d * 0.2, "#9A4A3E").box(0.86, 0.14, 0.86, w * 0.3, h + 1.2, -d * 0.2, STONE);
    k.box(w * 0.9, 0.03, 0.03, 0, 2.05, d / 2 + 0.3, "#D9B16A"); for (let i = 0; i < 7; i++) k.ball(0.13, -w * 0.4 + i * w * 0.133, 1.85, d / 2 + 0.3, ["#8FB3C9", "#D9A441", "#B9C9D2"][i % 3], "matte", 0.45, 1.3, 0.35, 8);
  },
  shell(k, w, d, h) { // a snail shell with a round door
    k.cyl(w * 0.46, w * 0.48, 1.9, 0, 0.95, 0, "#F1E3C6", "matte", 24).cyl(w * 0.5, w * 0.5, 0.14, 0, 1.92, 0, W, "matte", 24); for (let i = 0; i < 26; i++) { const t = i / 26, a = t * Math.PI * 5, r = (1 - t) * w * 0.3; k.ball(0.3 + (1 - t) * w * 0.19, Math.sin(a) * r, 2.2 + t * (h - 2.4), Math.cos(a) * r * (d / w), tone("#E79BB4", i % 3 ? 1.04 : 0.86), "matte", 1, 0.85, 1, 12); } k.ball(0.16, 0, h + 0.1, 0, GOLD, "brass");
    k.cyl(0.8, 0.8, 0.2, 0, 0.85, w * 0.45, W, "matte", 24, Math.PI / 2).cyl(0.68, 0.68, 0.24, 0, 0.85, w * 0.45, SEA, "matte", 24, Math.PI / 2).ball(0.06, 0.4, 0.85, w * 0.45 + 0.15, GOLD, "brass"); for (const a of [0.85, -0.85, 1.7, -1.7]) k.box(0.5, 0.6, 0.1, Math.sin(a) * w * 0.47, 1.15, Math.cos(a) * w * 0.47, W, "matte", 0, a).box(0.38, 0.48, 0.12, Math.sin(a) * w * 0.47, 1.15, Math.cos(a) * w * 0.47, LIGHT, "glow", 0, a);
  },
  greenhouse(k, w, d, h) { // lit panes, plants behind them
    k.box(w, 0.6, d, 0, 0.3, 0, "#9A4A3E").box(w - 0.1, 1.7, d - 0.1, 0, 1.45, 0, "#9FD8B8", "glow"); gable(k, w - 0.1, h - 2.3, d - 0.1, 0, 2.3, 0, "#8FCFA9");
    const a = Math.atan2(h - 2.3, w / 2), len = Math.hypot(h - 2.3, w / 2); for (const s of [-1, 1]) { k.box(len, 0.05, d, (s * w) / 4, (h + 2.3) / 2, 0, "#B9E8CC", "glow", 0, 0, -s * a); for (let i = 0; i <= 4; i++) k.box(len, 0.1, 0.08, (s * w) / 4, (h + 2.3) / 2 + 0.03, -d / 2 + (i * d) / 4, W, "matte", 0, 0, -s * a); }
    for (const s of [-1, 1]) for (let i = 0; i <= 6; i++) k.box(0.08, 1.8, 0.08, -w / 2 + (i * w) / 6, 1.45, s * (d / 2), W).box(0.08, 1.8, 0.08, s * (w / 2), 1.45, -d / 2 + (i * d) / 6, W); for (const y of [1.45, 2.3]) k.box(w + 0.1, 0.08, d + 0.1, 0, y, 0, W);
    for (let i = 0; i < 9; i++) k.ball(0.26 + (i % 3) * 0.06, -w * 0.42 + i * w * 0.105, 0.95 + (i % 2) * 0.2, d / 2 - 0.12, LEAF[i % 3], "matte", 1, 1.2, 0.5, 8).ball(0.09, -w * 0.42 + i * w * 0.105, 1.25 + (i % 2) * 0.2, d / 2 + 0.04, BLOOM[i % 4], "matte", 1, 1, 1, 6); k.box(0.12, 0.12, d + 0.3, 0, h + 0.04, 0, GOLD, "brass");
  },
  lookout(k, w, d, h) { // a hut on stilts with a ladder and a flag
    for (const x of [-1, 1]) for (const z of [-1, 1]) k.cyl(0.13, 0.16, h - 2.2, x * (w / 2 - 0.25), (h - 2.2) / 2, z * (d / 2 - 0.25), WOOD, "matte", 10); for (const y of [1.2, 2.6]) for (const s of [-1, 1]) k.box(w - 0.4, 0.1, 0.08, 0, y, s * (d / 2 - 0.25), DARK, "matte", 0, 0, s * 0.35).box(0.08, 0.1, d - 0.4, s * (w / 2 - 0.25), y, 0, DARK, "matte", s * 0.35);
    k.box(w + 0.5, 0.16, d + 0.5, 0, h - 2.2, 0, WOOD).box(w - 0.3, 1.7, d - 0.3, 0, h - 1.3, 0, CORAL); for (let i = 0; i < 4; i++) k.box(w - 0.26, 0.16, d - 0.26, 0, h - 1.95 + i * 0.44, 0, W); for (const s of [-1, 1]) { k.box(1.1, 0.6, 0.08, 0, h - 1.2, s * (d / 2 - 0.12), LIGHT, "glow").box(0.08, 0.6, 1, s * (w / 2 - 0.12), h - 1.2, 0, LIGHT, "glow"); k.box(w + 0.5, 0.07, 0.07, 0, h - 1.4, s * (d / 2 + 0.2), DARK).box(0.07, 0.07, d + 0.5, s * (w / 2 + 0.2), h - 1.4, 0, DARK); }
    k.cyl(0, w * 0.78, 1.1, 0, h + 0.1, 0, "#39506E", "matte", 4, 0, Math.PI / 4).cyl(0.03, 0.03, 1.5, 0, h + 1.2, 0, DARK).box(0.8, 0.45, 0.03, 0.42, h + 1.65, 0, GOLD); for (let i = 0; i < 9; i++) k.box(0.6, 0.06, 0.06, 0, 0.3 + i * ((h - 2.4) / 9), d / 2 - 0.05, DARK); for (const s of [-0.3, 0.3]) k.box(0.06, h - 2.2, 0.06, s, (h - 2.2) / 2, d / 2 - 0.05, DARK);
  },
};
export const LANDMARK_PROCS = Object.fromEntries(LANDMARKS.map((l) => [`l_${l.id}`, (k: Kit) => { k.to(l.x, 0, l.z, l.turn); DRAW[l.id](k, l.w, l.d, l.h); k.to(); }]));
/** The four sails, turning around their middle. */
export function sails(k: Kit) { k.cyl(0.24, 0.24, 0.5, 0, 0, 0, GOLD, "brass", 14, Math.PI / 2); for (let i = 0; i < 4; i++) { k.to(0, 0, 0.1, 0, 0, (i * Math.PI) / 2); k.box(0.1, 2.9, 0.08, 0, 1.45, 0, DARK).box(0.66, 2.2, 0.03, 0.36, 1.75, 0, W); for (let j = 0; j < 6; j++) k.box(0.7, 0.05, 0.05, 0.35, 0.7 + j * 0.42, 0.03, WOOD); } k.to(); }

// ───────────────────────── three more styles for the shops: 4 = half-timbered, 5 = brick with stepped gables, 6 = shingles with a corner tower ─────────────────────────
export interface Upper { x0: number; x1: number; z0: number; z1: number; h: number; top: number; wall: string; roof: string; style: number }
export function upperHouse(k: Kit, h: Upper) {
  const w = h.x1 - h.x0, d = h.z1 - h.z0, mx = (h.x0 + h.x1) / 2, mz = (h.z0 + h.z1) / 2, y0 = h.h, all = h.top - y0, n = Math.max(1, Math.round(all / 2.9)), each = all / n, plaster = h.style === 4 ? tone(h.wall, 1.55) : h.wall, shutter = tone(h.roof, 1.1);
  k.box(w, all, d, mx, y0 + all / 2, mz, plaster).box(w + 0.3, 0.14, d + 0.3, mx, y0 + 0.02, mz, h.style === 4 ? DARK : W);
  if (h.style === 5) for (let i = 1; i < all / 0.3; i++) k.box(w + 0.02, 0.03, d + 0.02, mx, y0 + i * 0.3, mz, tone(h.wall, 0.78));
  around(k, mx, mz, w, d, 0, (len) => {
    const cells = Math.max(2, Math.floor(len / 1.9)), step = len / cells; if (h.style === 6) { k.to(k.at.x, y0 - 0.3, k.at.z, k.turn); boards(k, len, all + 0.3, h.wall); k.to(k.at.x, 0, k.at.z, k.turn); }
    for (let f = 0; f < n; f++) { const y = y0 + f * each; if (h.style === 4) beams(k, len - 0.1, y + 0.12, y + each - 0.1, cells * 2, 0.04); const at = { ...k.at }, turn = k.turn; for (let i = 0; i < cells; i++) { const u = -len / 2 + (i + 0.5) * step; k.to(at.x + Math.cos(turn) * u, y + each * 0.54, at.z - Math.sin(turn) * u, turn); windowAt(k, 0.82, h.style === 5 ? 1.35 : 1.05, h.wall, shutter, (i + f) % 2 === 0, h.style !== 4 && step > 1.9, false); if (h.style === 5) k.ring(0.48, 0.08, 0, 0.8, 0.04, W, "matte", 0, 0, 0, Math.PI); } k.to(at.x, 0, at.z, turn); }
  });
  k.to(); k.box(w + 0.4, 0.14, d + 0.4, mx, h.top, mz, h.style === 4 ? DARK : W);
  if (h.style === 4) { const count = w > 8.6 ? 2 : 1, part = w / count; for (let i = 0; i < count; i++) { const x = h.x0 + (i + 0.5) * part, rise = part * 0.42; gable(k, part, rise, d, x, h.top + 0.05, mz, plaster); slopes(k, part + 0.4, rise, d + 0.7, x, h.top + 0.05, mz, h.roof, 9); k.to(x, 0, h.z1); k.box(0.12, rise * 0.85, 0.07, 0, h.top + rise * 0.42, 0.03, DARK).box(part * 0.56, 0.12, 0.07, 0, h.top + rise * 0.4, 0.03, DARK); for (const s of [-1, 1]) k.box(part * 0.3, 0.1, 0.06, s * part * 0.13, h.top + rise * 0.2, 0.03, DARK, "matte", 0, 0, s * 0.6); k.cyl(0.3, 0.3, 0.1, 0, h.top + rise * 0.42, 0.06, LIGHT, "glow", 16, Math.PI / 2).to(); } }
  if (h.style === 5) for (const [z, s] of [[h.z1 - 0.25, 1], [h.z0 + 0.25, -1]] as const) { for (let i = 0; i < 6; i++) k.box(w + 0.1 - i * (w * 0.16), 0.36, 0.5, mx, h.top + 0.22 + i * 0.36, z, i % 2 ? tone(h.wall, 1.1) : h.wall).box(w + 0.2 - i * (w * 0.16), 0.08, 0.6, mx, h.top + 0.42 + i * 0.36, z, W); k.cyl(0.46, 0.46, 0.1, mx, h.top + 0.9, z + s * 0.26, W, "matte", 20, Math.PI / 2).cyl(0.36, 0.36, 0.12, mx, h.top + 0.9, z + s * 0.27, LIGHT, "glow", 20, Math.PI / 2); }
  if (h.style === 5) { for (let i = 0; i < 5; i++) k.box(w - i * (w * 0.17), 0.36, d - 0.9, mx, h.top + 0.2 + i * 0.34, mz, tone(h.roof, i % 2 ? 1.15 : 0.95)); k.box(0.16, 0.16, 1.3, mx, h.top + 1.55, h.z1 + 0.5, DARK).box(0.02, 1.2, 0.02, mx, h.top + 0.95, h.z1 + 1.0, "#D9B16A").soft(0.44, 0.4, 0.44, mx, h.top + 0.25, h.z1 + 1.0, "#B67B45", 0.03); }
  if (h.style === 6) { // a hip roof and a round tower on the corner
    for (let i = 0; i < 6; i++) k.box(w + 0.3 - i * 0.8, 0.24, d + 0.3 - i * 0.8, mx, h.top + 0.18 + i * 0.22, mz, tone(h.roof, i % 2 ? 1.18 : 0.96)); const x = h.x1 - 0.5, z = h.z1 - 0.4; k.cyl(1.15, 0.7, 0.6, x, y0 + 0.2, z, W, "matte", 20).cyl(1.1, 1.1, all + 1.1, x, y0 + 0.5 + (all + 1.1) / 2, z, tone(h.wall, 1.16), "matte", 20).cyl(1.28, 1.28, 0.16, x, h.top + 1.6, z, W, "matte", 20).cyl(0, 1.4, 2.3, x, h.top + 2.8, z, h.roof, "matte", 20).ball(0.14, x, h.top + 4, z, GOLD, "brass");
    for (let y = y0 + 1.6; y < h.top + 1.2; y += 1.9) for (const a of [-0.9, 0, 0.9, 1.8]) k.box(0.6, 1.0, 0.08, x + Math.sin(a) * 1.1, y, z + Math.cos(a) * 1.1, W, "matte", 0, a).box(0.44, 0.84, 0.1, x + Math.sin(a) * 1.1, y, z + Math.cos(a) * 1.1, LIGHT, "glow", 0, a);
  }
  if (h.style !== 5) for (let i = 0; i < 6; i++) k.box(0.52, 0.24, 0.52, h.x0 + 1.1, h.top + 0.5 + i * 0.24, h.z0 + 0.9, i % 2 ? "#7A4A55" : "#8E5864");
}
