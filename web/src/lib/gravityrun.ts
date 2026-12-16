// Gravity Run (3.141): the runner never stops – tap to reverse gravity and fall to the other surface, avoid blocks, spikes and stairs. 1–4 players in their own lanes, same course. Pure logic.
type Rng = () => number;
export type GrDiff = "easy" | "normal" | "hard" | "extra";
export const GR_DIFFS: { id: GrDiff; label: string }[] = [{ id: "easy", label: "Leicht" }, { id: "normal", label: "Mittel" }, { id: "hard", label: "Schwer" }, { id: "extra", label: "Extra schwer" }];
/** g = gravity (units/s²), kick = initial speed on flip, buf = tap buffer while falling, fall = approx fall time used by CPU. */
export const GR = { w: 160, h: 70, rx: 28, size: 10, inset: 11, g: 3400, kick: 150, buf: 0.14, fall: 0.13, vmax: 460, cool: 0.05 };
const D = { easy: { speed: 52, gap: 1.0, opp: 0.5 }, normal: { speed: 64, gap: 0.85, opp: 0.45 }, hard: { speed: 78, gap: 0.72, opp: 0.42 }, extra: { speed: 94, gap: 0.62, opp: 0.4 } } as const;
export type GrKind = "block" | "spike";
export interface GrBlock { x: number; side: 0 | 1; w: number; h: number; kind: GrKind }
export interface GrP { y: number; vy: number; g: 1 | -1; grounded: boolean; buf: number; cool: number; alive: boolean; score: number; land: number }
export interface Gr { diff: GrDiff; time: number; dist: number; blocks: GrBlock[]; nextX: number; players: GrP[]; rng: Rng }
export const grSpeed = (d: GrDiff, time: number) => D[d].speed * (1 + Math.min(1.4, time * 0.022));
const TOP = GR.inset, BOT = GR.h - GR.inset;
export function grNew(diff: GrDiff, players: 1 | 2 | 3 | 4, rng: Rng = Math.random): Gr {
  return { diff, time: 0, dist: 0, blocks: [], nextX: GR.w + 40, players: Array.from({ length: players }, () => ({ y: BOT, vy: 0, g: 1 as 1 | -1, grounded: true, buf: 0, cool: 0, alive: true, score: 0, land: 0 })), rng };
}
function doFlip(p: GrP) { p.g = p.g === 1 ? -1 : 1; p.grounded = false; p.vy = p.g * GR.kick; }
/** Tap: reverses gravity at once – standing or in mid-air (then the fall is damped), so the runner always reacts immediately. */
export function grFlip(s: Gr, i: number) {
  const p = s.players[i]; if (!p?.alive) return false;
  if (p.grounded) { doFlip(p); p.cool = GR.cool; return true; }
  if (p.cool > 0) { p.buf = GR.buf; return false; }
  p.g = p.g === 1 ? -1 : 1; p.vy *= 0.25; p.cool = GR.cool; return true;
}
/** How hard the course is right now (0 = start, 1 = after about a minute). */
export const grHeat = (s: Gr) => Math.min(1, s.time / 60);
/** Vertical centre of a runner in its lane (0 = top). */
export const grY = (p: GrP) => p.y;
/** 0 = standing on the floor, 1 = on the ceiling – drives the sprite rotation. */
export const grFrac = (p: GrP) => Math.min(1, Math.max(0, (BOT - p.y) / (BOT - TOP)));
/** Vertical extent of an obstacle in lane coordinates. */
export function grRect(b: GrBlock): { y0: number; y1: number } {
  const hh = b.kind === "spike" ? b.h * 0.72 : b.h;
  return b.side === 0 ? { y0: GR.h - hh, y1: GR.h } : { y0: 0, y1: hh };
}
export function grStep(s: Gr, dt: number): { died: number[]; landed: number[] } {
  const died: number[] = [], landed: number[] = [], v = grSpeed(s.diff, s.time), o = D[s.diff];
  s.time += dt; s.dist += v * dt;
  for (const b of s.blocks) b.x -= v * dt;
  s.nextX -= v * dt;
  while (s.nextX < GR.w + 60) s.nextX = spawn(s, v, o.opp);
  s.blocks = s.blocks.filter((b) => b.x + b.w > -10);
  s.players.forEach((p, i) => {
    if (!p.alive) return;
    p.land = Math.max(0, p.land - dt); p.cool = Math.max(0, p.cool - dt);
    if (!p.grounded) {
      p.vy = Math.max(-GR.vmax, Math.min(GR.vmax, p.vy + p.g * GR.g * dt)); p.y += p.vy * dt;
      if ((p.g === 1 && p.y >= BOT) || (p.g === -1 && p.y <= TOP)) {
        p.y = p.g === 1 ? BOT : TOP; p.vy = 0; p.grounded = true; p.land = 0.12; landed.push(i);
        if (p.buf > 0) { p.buf = 0; doFlip(p); p.cool = GR.cool; }
      }
      p.buf = Math.max(0, p.buf - dt);
    }
    const r = GR.size / 2 - 1.2;
    const hit = s.blocks.some((b) => {
      const x0 = b.kind === "spike" ? b.x + 1.5 : b.x, x1 = b.kind === "spike" ? b.x + b.w - 1.5 : b.x + b.w;
      if (x0 > GR.rx + r || x1 < GR.rx - r) return false;
      const q = grRect(b); return p.y + r > q.y0 && p.y - r < q.y1;
    });
    if (hit) { p.alive = false; p.score = Math.floor(s.dist / 10); died.push(i); }
  });
  return { died, landed };
}
/** Adds one obstacle pattern at s.nextX and returns where the next one may start. `opp` = seconds needed to swap sides between patterns. */
function spawn(s: Gr, v: number, opp: number): number {
  const heat = grHeat(s); opp *= 1 - 0.14 * heat;
  const rng = s.rng, x = s.nextX, side: 0 | 1 = rng() < 0.5 ? 0 : 1, r = rng(), ri = (a: number, b: number) => a + Math.floor(rng() * (b - a + 1));
  let end = x;
  const add = (dx: number, w: number, h: number, kind: GrKind, sd: 0 | 1 = side) => { s.blocks.push({ x: x + dx, side: sd, w, h, kind }); end = Math.max(end, x + dx + w); };
  if (r < 0.3 - 0.12 * heat) add(0, ri(14, 24), ri(15, 30), "block");
  else if (r < 0.46 - 0.14 * heat) add(0, ri(30, 46), ri(12, 22), "block");
  else if (r < 0.62 - 0.14 * heat) { const w = ri(14, 34); add(0, w, 14, "spike"); }
  else if (r < 0.78 - 0.1 * heat) { const w = 10; add(0, w, 12, "block"); add(w, w, 20, "block"); add(2 * w, w, 29, "block"); }
  else if (heat > 0.25 && rng() < 0.5) { // gauntlet: three blocks that alternate floor / ceiling, each one only just fair
    let cx = x; for (let k = 0; k < 3; k++) { const sd = ((side + k) % 2) as 0 | 1, w = ri(12, 18); s.blocks.push({ x: cx, side: sd, w, h: ri(20, 30), kind: "block" }); end = cx + w; cx += w + 20 + opp * v; }
  } else { // stagger: block on one side, then the other side after the swap gap
    add(0, ri(14, 22), ri(18, 28), "block"); end = Math.max(end, x + 14 + opp * v + 6);
    s.blocks.push({ x: end, side: side === 0 ? 1 : 0, w: ri(14, 22), h: ri(18, 28), kind: "block" }); end = end + s.blocks[s.blocks.length - 1].w;
  }
  return end + Math.max(opp * v + 10, D[s.diff].gap * v * 0.6);
}
export const grOver = (s: Gr) => s.players.every((p) => !p.alive);
export const grScore = (s: Gr) => Math.floor(s.dist / 10);
/** CPU runner: reverses gravity when an obstacle on its side is about to arrive, unless the other side is blocked on the way. Slips on easy now and then. */
export function grBot(s: Gr, i: number, rng: Rng = Math.random) {
  const p = s.players[i]; if (!p?.alive || !p.grounded) return;
  const v = grSpeed(s.diff, s.time), r = GR.size / 2;
  const lead = (GR.fall * 0.5 + 0.1 + (s.diff === "easy" ? rng() * 0.05 : 0)) * v + r;
  const here = p.g === 1 ? 0 : 1, there = here === 0 ? 1 : 0;
  const near = (side: number, from: number, to: number) => s.blocks.some((b) => b.side === side && b.x < GR.rx + to && b.x + b.w > GR.rx + from);
  if (near(here, -r, lead + 3) && !near(there, -r, lead + GR.fall * v + 10)) grFlip(s, i);
}
