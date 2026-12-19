// Minigolf (3.171): 18 holes from easy to hard on a 100 × 200 course. Walls are polygons, plus bumpers, sand, water and windmills. Pure logic.
export type Pt = [number, number];
export interface Mill { c: Pt; len: number; speed: number }
export interface Hole { name: string; par: number; color: string; outer: Pt[]; blocks: Pt[][]; sand: Pt[][]; water: Pt[][]; mills: Mill[]; start: Pt; cup: Pt }
export const MG = { w: 100, h: 200, r: 4.6, cup: 6.2, maxV: 270, drag: 0.75, roll: 12, sandDrag: 95, stop: 2.2, sinkV: 85, maxStrokes: 10 };

const rect = (x0: number, y0: number, x1: number, y1: number): Pt[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const dia = (x: number, y: number, s: number): Pt[] => [[x, y - s], [x + s, y], [x, y + s], [x - s, y]];
const oct = (x: number, y: number, s: number): Pt[] => Array.from({ length: 8 }, (_, i) => [x + s * Math.cos((i * Math.PI) / 4 + Math.PI / 8), y + s * Math.sin((i * Math.PI) / 4 + Math.PI / 8)] as Pt);
const BLUE = "#62aed2", SALMON = "#f49a78", MINT = "#6fd1a4", LILAC = "#a99be8", SUN = "#f3c85a";
const H = (name: string, par: number, color: string, outer: Pt[], start: Pt, cup: Pt, o: Partial<Pick<Hole, "blocks" | "sand" | "water" | "mills">> = {}): Hole =>
  ({ name, par, color, outer, start, cup, blocks: o.blocks ?? [], sand: o.sand ?? [], water: o.water ?? [], mills: o.mills ?? [] });
const BOX = rect(15, 10, 85, 190);
const CH: Pt[] = [[15, 10], [58, 10], [85, 37], [85, 190], [42, 190], [15, 163]];
const CH2: Pt[] = [[15, 37], [42, 10], [85, 10], [85, 163], [58, 190], [15, 190]];


export const HOLES: Hole[] = [
  H("Gerade", 2, BLUE, BOX, [50, 165], [50, 38]),
  H("Rückwärts", 2, SALMON, BOX, [50, 40], [50, 165]),
  H("Rauten", 2, BLUE, BOX, [50, 165], [50, 38], { blocks: [dia(50, 78, 9), dia(50, 122, 9)] }),
  H("Tor", 2, MINT, BOX, [40, 168], [52, 36], { blocks: [rect(15, 97, 42, 105), rect(60, 97, 85, 105)] }),
  H("Zickzack", 3, BLUE, [[15, 10], [85, 10], [85, 95], [60, 120], [85, 145], [85, 190], [15, 190], [15, 120], [45, 90], [15, 60]], [50, 168], [50, 30]),
  H("Insel", 2, LILAC, BOX, [50, 168], [50, 32], { blocks: [rect(36, 82, 64, 118)] }),
  H("L-Kurve", 2, SALMON, [[15, 10], [85, 10], [85, 70], [50, 70], [50, 190], [15, 190]], [32, 172], [68, 32]),
  H("Bumper", 2, SUN, BOX, [50, 170], [50, 32], { blocks: [oct(33, 92, 6), oct(67, 92, 6), oct(50, 122, 6)] }),
  H("Sandkasten", 3, MINT, BOX, [50, 172], [50, 30], { sand: [rect(15, 82, 85, 118)] }),
  H("Kehrtwende", 2, BLUE, rect(10, 10, 90, 190), [27, 172], [73, 72], { blocks: [rect(46, 130, 54, 190), dia(66, 110, 5)] }),
  // more easy holes with obstacles
  H("Kegel", 2, MINT, BOX, [50, 170], [50, 32], { blocks: [oct(50, 100, 7), oct(30, 60, 4), oct(70, 60, 4)] }),
  H("Engstelle", 2, SUN, BOX, [50, 170], [50, 32], { blocks: [rect(15, 96, 40, 104), rect(60, 96, 85, 104), dia(50, 140, 4)] }),
  H("Seitenwand", 2, LILAC, BOX, [30, 170], [70, 32], { blocks: [rect(15, 80, 45, 88)] }),
  H("Dreieck", 2, BLUE, BOX, [50, 172], [50, 30], { blocks: [dia(35, 75, 6), dia(65, 75, 6), dia(50, 125, 6)] }),
  H("Sandinsel", 2, SALMON, BOX, [50, 172], [50, 30], { sand: [rect(15, 90, 35, 120), rect(65, 90, 85, 120)], blocks: [dia(50, 60, 5)] }),
  H("Ausrufezeichen", 3, SALMON, CH, [50, 172], [50, 30], { blocks: [rect(42, 58, 58, 150)] }),
  H("Spiegel", 3, BLUE, CH2, [50, 30], [50, 172], { blocks: [rect(42, 52, 58, 145)] }),
  H("Schräge", 2, MINT, CH, [28, 172], [65, 34], { blocks: [dia(50, 100, 7)] }),
  H("Pfeiler", 3, LILAC, BOX, [50, 176], [50, 28], { blocks: [oct(30, 70, 5), oct(70, 70, 5), oct(50, 100, 5), oct(30, 130, 5), oct(70, 130, 5)] }),
  H("Kanal", 3, SUN, CH2, [32, 176], [68, 28], { blocks: [rect(40, 60, 60, 66), rect(40, 130, 60, 136)], water: [rect(42, 92, 58, 104)] }),
  H("Brücke", 3, LILAC, BOX, [50, 172], [50, 30], { water: [rect(15, 90, 43, 112), rect(57, 90, 85, 112)] }),
  H("Windmühle", 3, SALMON, BOX, [50, 172], [50, 30], { mills: [{ c: [50, 100], len: 24, speed: 1.6 }] }),
  H("Slalom", 3, MINT, BOX, [50, 176], [50, 28], { blocks: [rect(15, 58, 38, 64), rect(62, 98, 85, 104), rect(15, 138, 38, 144)] }),
  H("Trichter", 3, SUN, [[10, 10], [90, 10], [90, 120], [58, 150], [58, 190], [42, 190], [42, 150], [10, 120]], [50, 178], [26, 30], { blocks: [dia(50, 70, 8)] }),
  H("Doppelmühle", 4, BLUE, BOX, [50, 174], [50, 28], { mills: [{ c: [50, 72], len: 18, speed: 1.3 }, { c: [50, 130], len: 18, speed: -1.1 }] }),
  H("Labyrinth", 3, LILAC, BOX, [68, 172], [32, 30], { blocks: [rect(15, 70, 40, 76), rect(60, 120, 85, 126), dia(50, 98, 5)], sand: [rect(62, 30, 85, 60)] }),
  H("Wasserweg", 4, MINT, BOX, [50, 176], [50, 28], { water: [rect(15, 58, 40, 150), rect(60, 58, 85, 150)] }),
  H("Z-Gang", 3, SALMON, [[15, 10], [85, 10], [85, 100], [62, 125], [85, 150], [85, 190], [15, 190], [15, 110], [38, 85], [15, 60]], [50, 174], [60, 30]),
  H("Finale", 3, BLUE, BOX, [50, 176], [50, 30], { water: [rect(15, 120, 38, 136), rect(62, 120, 85, 136)], mills: [{ c: [50, 80], len: 20, speed: 1.4 }], blocks: [dia(28, 48, 6), dia(72, 48, 6)] }),
  // more hard holes with obstacles
  H("Pinball", 3, SUN, BOX, [50, 176], [50, 28], { blocks: [oct(30, 60, 5), oct(70, 60, 5), oct(40, 88, 4), oct(30, 115, 5), oct(70, 115, 5), oct(60, 142, 4)] }),
  H("Mühlen-Tor", 3, LILAC, BOX, [50, 176], [50, 28], { blocks: [rect(15, 96, 38, 104), rect(62, 96, 85, 104)], mills: [{ c: [50, 60], len: 16, speed: 1.5 }] }),
  H("Wassergraben", 3, BLUE, BOX, [50, 176], [50, 28], { water: [rect(15, 95, 42, 108), rect(58, 95, 85, 108)], blocks: [dia(50, 140, 5), dia(50, 60, 5)] }),
  H("Bunker", 3, MINT, BOX, [30, 176], [70, 28], { sand: [rect(50, 40, 85, 80), rect(15, 120, 50, 150)], blocks: [oct(50, 100, 6)] }),
  H("Schikane", 3, SALMON, BOX, [50, 176], [50, 28], { blocks: [rect(15, 60, 42, 66), rect(58, 100, 85, 106), rect(15, 140, 42, 146)] }),
  H("Sternfeld", 4, SUN, BOX, [50, 178], [50, 26], { blocks: [dia(30, 55, 5), dia(70, 55, 5), dia(40, 80, 4), dia(30, 105, 5), dia(70, 105, 5), dia(60, 130, 4), dia(30, 155, 5), dia(70, 155, 5)] }),
  H("Mühlenteich", 4, LILAC, BOX, [50, 178], [50, 26], { water: [rect(15, 130, 36, 150), rect(64, 130, 85, 150)], mills: [{ c: [50, 70], len: 14, speed: -1.2 }], blocks: [oct(50, 105, 5)] }),
];
export type MgCourse = "easy" | "hard" | "all";
export const MG_COURSES: { id: MgCourse; label: string }[] = [{ id: "easy", label: "Leicht" }, { id: "hard", label: "Schwer" }, { id: "all", label: "Alle Bahnen" }];
export const mgHoles = (c: MgCourse) => (c === "easy" ? HOLES.slice(0, 17) : c === "hard" ? HOLES.slice(15) : HOLES);

export function inPoly(p: Pt, poly: Pt[]): boolean {
  let ins = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) ins = !ins;
  }
  return ins;
}
export const millEnds = (m: Mill, time: number): [Pt, Pt] => { const a = m.speed * time, dx = Math.cos(a) * m.len, dy = Math.sin(a) * m.len; return [[m.c[0] - dx, m.c[1] - dy], [m.c[0] + dx, m.c[1] + dy]]; };

export interface Ball { x: number; y: number; vx: number; vy: number; rest: Pt; sunk: boolean; moving: boolean }
export const mgBall = (h: Hole): Ball => ({ x: h.start[0], y: h.start[1], vx: 0, vy: 0, rest: [...h.start] as Pt, sunk: false, moving: false });
/** Hit the ball: dx, dy is the drag vector (pull back = shoot the other way); power 0..1 is clamped. */
export function mgShoot(b: Ball, dx: number, dy: number, power: number) {
  const l = Math.hypot(dx, dy); if (l < 1e-6 || b.moving || b.sunk) return false;
  const v = MG.maxV * Math.max(0.04, Math.min(1, power));
  b.vx = (dx / l) * v; b.vy = (dy / l) * v; b.rest = [b.x, b.y]; b.moving = true; return true;
}
function bounce(b: Ball, a: Pt, c: Pt, r: number, e: number): boolean {
  const ex = c[0] - a[0], ey = c[1] - a[1], l2 = ex * ex + ey * ey || 1;
  const t = Math.max(0, Math.min(1, ((b.x - a[0]) * ex + (b.y - a[1]) * ey) / l2));
  const qx = a[0] + ex * t, qy = a[1] + ey * t, dx = b.x - qx, dy = b.y - qy, d = Math.hypot(dx, dy);
  if (d >= r || d < 1e-9) return false;
  const nx = dx / d, ny = dy / d; b.x = qx + nx * r; b.y = qy + ny * r;
  const vn = b.vx * nx + b.vy * ny; if (vn < 0) { b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny; }
  return true;
}
const edges = (poly: Pt[]) => poly.map((p, i) => [p, poly[(i + 1) % poly.length]] as [Pt, Pt]);
export type MgEvent = "" | "wall" | "sink" | "water" | "stop";
/** Advance the ball by dt seconds at course time `time` (windmills turn with it). */
export function mgStep(b: Ball, h: Hole, dt: number, time: number): MgEvent {
  if (!b.moving || b.sunk) return "";
  let ev: MgEvent = "";
  const n = Math.max(1, Math.ceil(dt / (1 / 240))), d = dt / n;
  for (let k = 0; k < n; k++) {
    const p: Pt = [b.x, b.y], sp = Math.hypot(b.vx, b.vy);
    const sand = h.sand.some((s) => inPoly(p, s));
    const dec = (MG.roll + (sand ? MG.sandDrag : 0)) * d + sp * MG.drag * d;
    if (sp <= dec || sp < MG.stop) { b.vx = 0; b.vy = 0; b.moving = false; return "stop"; }
    b.vx -= (b.vx / sp) * dec; b.vy -= (b.vy / sp) * dec;
    b.x += b.vx * d; b.y += b.vy * d;
    // cup: slow enough = in; too fast = it lips over with a small pull
    const cx = h.cup[0] - b.x, cy = h.cup[1] - b.y, cd = Math.hypot(cx, cy);
    if (cd < MG.cup) {
      if (Math.hypot(b.vx, b.vy) < MG.sinkV) { b.x = h.cup[0]; b.y = h.cup[1]; b.vx = b.vy = 0; b.moving = false; b.sunk = true; return "sink"; }
      b.vx += (cx / (cd || 1)) * 60 * d; b.vy += (cy / (cd || 1)) * 60 * d;
    }
    for (const [a, c] of edges(h.outer)) if (bounce(b, a, c, MG.r, 0.78)) ev = "wall";
    for (const bl of h.blocks) for (const [a, c] of edges(bl)) if (bounce(b, a, c, MG.r, 0.82)) ev = "wall";
    for (const m of h.mills) { const [a, c] = millEnds(m, time + k * d); if (bounce(b, a, c, MG.r + 1.5, 0.9)) ev = "wall"; }
    if (h.water.some((w) => inPoly([b.x, b.y], w))) { b.x = b.rest[0]; b.y = b.rest[1]; b.vx = b.vy = 0; b.moving = false; return "water"; }
    if (!inPoly([b.x, b.y], h.outer) || h.blocks.some((bl) => inPoly([b.x, b.y], bl))) { b.x = b.rest[0]; b.y = b.rest[1]; b.vx = b.vy = 0; b.moving = false; return "stop"; }
  }
  return ev;
}
