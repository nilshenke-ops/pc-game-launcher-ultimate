// Gravity Run (3.136): the runner never stops – tap to flip gravity between floor and ceiling and avoid the blocks. 1–4 players in their own lanes, same course. Pure logic.
type Rng = () => number;
export type GrDiff = "easy" | "normal" | "hard" | "extra";
export const GR_DIFFS: { id: GrDiff; label: string }[] = [{ id: "easy", label: "Leicht" }, { id: "normal", label: "Mittel" }, { id: "hard", label: "Schwer" }, { id: "extra", label: "Extra schwer" }];
export const GR = { w: 160, h: 70, rx: 28, size: 10, inset: 11, flip: 0.2, block: 26 };
const D = { easy: { speed: 52, gap: 1.0 }, normal: { speed: 66, gap: 0.85 }, hard: { speed: 82, gap: 0.72 }, extra: { speed: 100, gap: 0.62 } } as const;
export interface GrBlock { x: number; side: 0 | 1; w: number }
export interface GrP { side: 0 | 1; t: number; alive: boolean; score: number }
export interface Gr { diff: GrDiff; time: number; dist: number; blocks: GrBlock[]; nextX: number; players: GrP[]; rng: Rng }
export const grSpeed = (d: GrDiff, time: number) => D[d].speed * (1 + Math.min(0.5, time * 0.008));
export function grNew(diff: GrDiff, players: 1 | 2 | 3 | 4, rng: Rng = Math.random): Gr {
  return { diff, time: 0, dist: 0, blocks: [], nextX: GR.w + 40, players: Array.from({ length: players }, () => ({ side: 0 as 0 | 1, t: -1, alive: true, score: 0 })), rng };
}
export function grFlip(s: Gr, i: number) { const p = s.players[i]; if (!p?.alive || p.t >= 0) return false; p.t = 0; return true; }
/** Vertical centre of a runner in its lane (0 = top). */
export function grY(p: GrP): number {
  const top = GR.inset, bot = GR.h - GR.inset;
  if (p.t < 0) return p.side === 0 ? bot : top;
  const e = p.t * p.t * (3 - 2 * p.t); // smoothstep
  return p.side === 0 ? bot + (top - bot) * e : top + (bot - top) * e;
}
export function grStep(s: Gr, dt: number): { died: number[] } {
  const died: number[] = [], v = grSpeed(s.diff, s.time);
  s.time += dt; s.dist += v * dt;
  for (const b of s.blocks) b.x -= v * dt;
  s.nextX -= v * dt;
  while (s.nextX < GR.w + 60) {
    const w = 14 + Math.floor(s.rng() * 14); s.blocks.push({ x: s.nextX, side: s.rng() < 0.5 ? 0 : 1, w });
    s.nextX += w + D[s.diff].gap * v + 24;
  }
  s.blocks = s.blocks.filter((b) => b.x + b.w > -10);
  s.players.forEach((p, i) => {
    if (!p.alive) return;
    if (p.t >= 0) { p.t += dt / GR.flip; if (p.t >= 1) { p.t = -1; p.side = p.side === 0 ? 1 : 0; } }
    const y = grY(p), r = GR.size / 2;
    const hit = s.blocks.some((b) => {
      if (b.x > GR.rx + r - 1 || b.x + b.w < GR.rx - r + 1) return false;
      return b.side === 0 ? y + r - 1 > GR.h - GR.block : y - r + 1 < GR.block;
    });
    if (hit) { p.alive = false; p.score = Math.floor(s.dist / 10); died.push(i); }
  });
  return { died };
}
export const grOver = (s: Gr) => s.players.every((p) => !p.alive);
export const grScore = (s: Gr) => Math.floor(s.dist / 10);

/** CPU runner: flips when a block ahead on its side is about to arrive, unless the far side is blocked too. Misses more on easy. */
export function grBot(s: Gr, i: number, rng: Rng = Math.random) {
  const p = s.players[i]; if (!p?.alive || p.t >= 0) return;
  const v = grSpeed(s.diff, s.time), r = GR.size / 2;
  const lead = (GR.flip + 0.06 + (s.diff === "easy" ? rng() * 0.05 : 0)) * v + r;
  const here = p.side, there = here === 0 ? 1 : 0;
  const near = (side: number, from: number, to: number) => s.blocks.some((b) => b.side === side && b.x < GR.rx + to && b.x + b.w > GR.rx + from - r);
  if (near(here, -r, lead + 2) && !near(there, -r, lead + GR.flip * v + 8)) grFlip(s, i);
}
