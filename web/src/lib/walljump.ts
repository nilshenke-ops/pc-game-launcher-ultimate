// Wandsprung (3.134): ninjas cling to the walls of a shaft and jump to the other wall. Crates and bars scroll down – don't get hit. Pure logic.
type Rng = () => number;
export type WjDiff = "easy" | "normal" | "hard" | "extra";
export const WJ_DIFFS: { id: WjDiff; label: string }[] = [{ id: "easy", label: "Leicht" }, { id: "normal", label: "Mittel" }, { id: "hard", label: "Schwer" }, { id: "extra", label: "Extra schwer" }];
export const WJ = { w: 100, h: 170, py: 128, half: 4.5, flight: 0.4, wallX: 6 };
const DIFF = {
  easy: { speed: 36, gap: 1.55, bars: 0.1 },
  normal: { speed: 48, gap: 1.3, bars: 0.22 },
  hard: { speed: 62, gap: 1.1, bars: 0.32 },
  extra: { speed: 78, gap: 0.95, bars: 0.42 },
} as const;
export interface WjObstacle { side: 0 | 1; y: number; h: number; len: number }
export interface WjPlayer { side: 0 | 1; t: number; alive: boolean; score: number }
export interface Wj { diff: WjDiff; time: number; dist: number; obstacles: WjObstacle[]; spawnY: number; players: WjPlayer[]; rng: Rng }

export const wjSpeed = (diff: WjDiff, time: number) => DIFF[diff].speed * (1 + Math.min(0.45, time * 0.006));
export function wjNew(diff: WjDiff, players: 1 | 2, rng: Rng = Math.random): Wj {
  return { diff, time: 0, dist: 0, obstacles: [], spawnY: 20, players: Array.from({ length: players }, (_, i) => ({ side: (i % 2) as 0 | 1, t: -1, alive: true, score: 0 })), rng };
}
/** Horizontal centre of a player (clinging or flying). */
export function wjX(p: WjPlayer): number {
  const a = WJ.wallX, b = WJ.w - WJ.wallX;
  if (p.t < 0) return p.side === 0 ? a : b;
  const e = p.t < 0.5 ? 2 * p.t * p.t : 1 - Math.pow(-2 * p.t + 2, 2) / 2;
  return p.side === 0 ? a + (b - a) * e : b + (a - b) * e;
}
export function wjJump(s: Wj, i: number) {
  const p = s.players[i]; if (!p?.alive || p.t >= 0) return false;
  p.t = 0; return true;
}
const spawn = (s: Wj) => {
  const d = DIFF[s.diff], bar = s.rng() < d.bars, h = bar ? 7 : 17, len = bar ? 54 : 22;
  const gap = d.gap * wjSpeed(s.diff, s.time);
  s.spawnY -= gap + h;
  s.obstacles.push({ side: s.rng() < 0.5 ? 0 : 1, y: s.spawnY, h, len });
};
const hits = (p: WjPlayer, o: WjObstacle) => {
  const x = wjX(p), ox0 = o.side === 0 ? 0 : WJ.w - o.len, ox1 = o.side === 0 ? o.len : WJ.w;
  return x + WJ.half > ox0 && x - WJ.half < ox1 && WJ.py + 6 > o.y && WJ.py - 6 < o.y + o.h;
};
export function wjStep(s: Wj, dt: number): { died: number[] } {
  const died: number[] = [];
  s.time += dt; const v = wjSpeed(s.diff, s.time), dy = v * dt;
  s.dist += dy;
  for (const o of s.obstacles) o.y += dy;
  s.spawnY += dy;
  while (s.spawnY > -30) spawn(s);
  s.obstacles = s.obstacles.filter((o) => o.y < WJ.h + 20);
  s.players.forEach((p, i) => {
    if (!p.alive) return;
    if (p.t >= 0) { p.t += dt / WJ.flight; if (p.t >= 1) { p.t = -1; p.side = p.side === 0 ? 1 : 0; } }
    if (s.obstacles.some((o) => hits(p, o))) { p.alive = false; p.score = Math.floor(s.dist / 10); died.push(i); }
  });
  return { died };
}
export const wjOver = (s: Wj) => s.players.every((p) => !p.alive);
export const wjScore = (s: Wj) => Math.floor(s.dist / 10);
