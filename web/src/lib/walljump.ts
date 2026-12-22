// Wandsprung (3.136): 1–4 ninjas cling to the walls of a shaft whose walls bulge in and out. Tap to jump to the other wall; crates on the walls and pillars in the middle scroll down. Pure logic.
type Rng = () => number;
import type { GrSkill } from "./gravityrun";
export type WjDiff = "easy" | "normal" | "hard" | "extra";
export const WJ_DIFFS: { id: WjDiff; label: string }[] = [{ id: "easy", label: "Leicht" }, { id: "normal", label: "Mittel" }, { id: "hard", label: "Schwer" }, { id: "extra", label: "Extra schwer" }];
export const WJ = { w: 100, h: 170, py: 128, half: 4.5, flight: 0.4, arc: 13, buf: 0.14 };
const DIFF = { easy: { speed: 44, gap: 1.2, pillars: 0.16 }, normal: { speed: 58, gap: 0.98, pillars: 0.3 }, hard: { speed: 74, gap: 0.84, pillars: 0.4 }, extra: { speed: 94, gap: 0.72, pillars: 0.5 } } as const;
export interface WjSeg { y: number; h: number; l: number; r: number }
export interface WjObstacle { kind: "crate" | "pillar"; side: 0 | 1; x: number; y: number; w: number; h: number }
export interface WjPlayer { side: 0 | 1; t: number; fx: number; alive: boolean; score: number; buf: number; bot?: boolean; skill?: GrSkill; think?: number; slip?: 0 | 1; /** runs on another device (online): only drawn here, hits are decided there */ net?: boolean }
export interface Wj { diff: WjDiff; time: number; dist: number; segs: WjSeg[]; obstacles: WjObstacle[]; spawnY: number; segY: number; players: WjPlayer[]; rng: Rng }

export const wjSpeed = (diff: WjDiff, time: number) => DIFF[diff].speed * (1 + Math.min(1.3, time * 0.016));
/** Wall thickness (left, right) at screen height y. */
export function wjWalls(s: Wj, y: number): { l: number; r: number } {
  const g = s.segs.find((q) => y >= q.y && y < q.y + q.h) ?? s.segs[s.segs.length - 1];
  return g ? { l: g.l, r: g.r } : { l: 6, r: 6 };
}
const THICK = [6, 6, 6, 14, 24];
function addSeg(s: Wj) {
  const h = 55 + s.rng() * 55, pick = () => THICK[Math.floor(s.rng() * THICK.length)];
  const l = pick(), r = pick();
  s.segY -= h; s.segs.push({ y: s.segY, h, l, r });
}
/** `players` runners in total; the last `bots` of them are computer-controlled (no button). */
export function wjNew(diff: WjDiff, players: 1 | 2 | 3 | 4, rng: Rng = Math.random, bots = 0): Wj {
  const s: Wj = { diff, time: 0, dist: 0, segs: [{ y: 0, h: WJ.h + 40, l: 6, r: 6 }], obstacles: [], spawnY: 20, segY: 0, players: Array.from({ length: players }, (_, i) => ({ side: (i % 2) as 0 | 1, t: -1, fx: 0, alive: true, score: 0, buf: 0, bot: i >= players - bots, think: 0 })), rng };
  s.segs[0].y = -40; s.segY = -40;
  while (s.segY > -260) addSeg(s);
  return s;
}
const surface = (s: Wj, side: 0 | 1, y: number) => { const w = wjWalls(s, y); return side === 0 ? w.l + WJ.half : WJ.w - w.r - WJ.half; };
/** Horizontal centre of a player (clinging or flying). */
export function wjX(s: Wj, p: WjPlayer): number {
  if (p.t < 0) return surface(s, p.side, WJ.py);
  const e = p.t < 0.5 ? 2 * p.t * p.t : 1 - Math.pow(-2 * p.t + 2, 2) / 2, to = surface(s, p.side === 0 ? 1 : 0, WJ.py);
  return p.fx + (to - p.fx) * e;
}
/** Vertical position: the ninja leaps in an arc (up, slowest at the top, down) instead of sliding straight across. */
export function wjY(p: WjPlayer): number { return p.t < 0 ? WJ.py : WJ.py - WJ.arc * Math.sin(Math.PI * p.t); }
export function wjJump(s: Wj, i: number) {
  const p = s.players[i]; if (!p?.alive) return false;
  if (p.t >= 0) { if (p.t > 0.45) p.buf = WJ.buf; return false; } // tap just before landing is remembered
  p.fx = surface(s, p.side, WJ.py); p.t = 0; return true;
}
function spawn(s: Wj) {
  const d = DIFF[s.diff], pillar = s.rng() < d.pillars + 0.15 * Math.min(1, s.time / 80), heat = Math.min(1, s.time / 80), gap = d.gap * wjSpeed(s.diff, s.time) * (1 - 0.3 * heat);
  if (pillar) { const h = 34; s.spawnY -= gap + h; s.obstacles.push({ kind: "pillar", side: 0, x: WJ.w / 2 - 3, y: s.spawnY, w: 6, h }); return; }
  const h = 15; s.spawnY -= gap + h; const side = s.rng() < 0.5 ? 0 : 1, w = wjWalls(s, s.spawnY);
  const crate = (sd: 0 | 1, y: number) => { const q = wjWalls(s, y); s.obstacles.push({ kind: "crate", side: sd, x: sd === 0 ? q.l : WJ.w - q.r - 15, y, w: 15, h }); };
  crate(side, s.spawnY);
  const r = s.rng();
  // 3.166: more hazards – a stack of two crates, or a zig-zag of crates on alternating walls
  if (r < 0.42 + 0.2 * heat) { crate(side, s.spawnY - h - 1); s.spawnY -= h + 1; }
  else if (r < 0.62 + 0.2 * heat) { const sp = 26 + 0.9 * wjSpeed(s.diff, s.time) * WJ.flight; crate(side === 0 ? 1 : 0, s.spawnY - sp); s.spawnY -= sp; if (r < 0.7) { crate(side, s.spawnY - sp); s.spawnY -= sp; } }
  void w;
}
const hits = (s: Wj, p: WjPlayer, o: WjObstacle) => {
  const x = wjX(s, p);
  return x + WJ.half > o.x && x - WJ.half < o.x + o.w && wjY(p) + 6 > o.y && wjY(p) - 6 < o.y + o.h;
};
export function wjStep(s: Wj, dt: number): { died: number[] } {
  const died: number[] = [];
  s.time += dt; const dy = wjSpeed(s.diff, s.time) * dt;
  s.dist += dy;
  for (const o of s.obstacles) o.y += dy;
  for (const g of s.segs) g.y += dy;
  s.spawnY += dy; s.segY += dy;
  while (s.segY > -260) addSeg(s);
  s.segs = s.segs.filter((g) => g.y < WJ.h + 40);
  while (s.spawnY > -30) spawn(s);
  s.obstacles = s.obstacles.filter((o) => o.y < WJ.h + 20);
  s.players.forEach((p, i) => {
    if (!p.alive) return;
    if (p.t >= 0) { p.t += dt / WJ.flight; if (p.t >= 1) { p.t = -1; p.side = p.side === 0 ? 1 : 0; if (p.buf > 0) { p.buf = 0; wjJump(s, i); } } }
    p.buf = Math.max(0, p.buf - dt);
    if (!p.net && s.obstacles.some((o) => hits(s, p, o))) { p.alive = false; p.score = Math.floor(s.dist / 10); died.push(i); }
  });
  return { died };
}
/** Newest state of a runner on another device, taken at course time `at`: where it is now, without a jump when it was right already. */
export function wjHear(s: Wj, i: number, v: { s: 0 | 1; t: number }, at: number) {
  const p = s.players[i]; if (!p?.net || !p.alive) return;
  let side = v.s, k = v.t; if (k >= 0) { k += Math.max(0, Math.min(0.3, s.time - at)) / WJ.flight; if (k >= 1) { side = side === 0 ? 1 : 0; k = -1; } }
  if (p.side === side && p.t >= 0 && k >= 0 && Math.abs(p.t - k) < 0.2) return;
  if (k >= 0 && !(p.t >= 0 && p.side === side)) { p.side = side; p.fx = surface(s, side, WJ.py); }
  p.side = side; p.t = k;
}
/** Advance a copy of the world for the player alone by `dur` seconds. Returns false if it was hit. */
function adv(c: Wj, p: WjPlayer, dur: number): boolean {
  const dt = 1 / 60;
  for (let k = 0; k < Math.round(dur / dt); k++) {
    c.time += dt; const dy = wjSpeed(c.diff, c.time) * dt;
    for (const o of c.obstacles) o.y += dy;
    for (const g of c.segs) g.y += dy;
    if (p.t >= 0) { p.t += dt / WJ.flight; if (p.t >= 1) { p.t = -1; p.side = p.side === 0 ? 1 : 0; } }
    if (c.obstacles.some((o) => hits(c, p, o))) return false;
  }
  return true;
}
const fork = (c: Wj, p: WjPlayer): [Wj, WjPlayer] => { const q = { ...p, buf: 0 }; return [{ ...c, obstacles: c.obstacles.map((o) => ({ ...o })), segs: c.segs.map((g) => ({ ...g })), players: [q] } as Wj, q]; };
/** Can the player survive `depth` more decision steps (stay or jump every 0.14 s)? Depth-first, "stay" tried first. */
function survives(c: Wj, p: WjPlayer, depth: number): boolean {
  if (depth <= 0) return true;
  for (const jump of p.t < 0 ? [false, true] : [false]) {
    const [d, q] = fork(c, p);
    if (jump) { q.fx = surface(d, q.side, WJ.py); q.t = 0; }
    if (adv(d, q, 0.14) && survives(d, q, depth - 1)) return true;
  }
  return false;
}
/** Would player i survive ~1.3 s if it jumps now / stays now? */
export function wjSafe(s: Wj, i: number, jump: boolean, depth = 9): boolean {
  const [d, q] = fork(s, s.players[i]);
  if (jump) { if (q.t >= 0) return false; q.fx = surface(d, q.side, WJ.py); q.t = 0; }
  return adv(d, q, 0.14) && survives(d, q, depth - 1);
}
/** Computer opponent: looks ahead, reacts with a small delay and now and then makes a mistake (more often on easy). */
const MISS = { easy: 0.07, normal: 0.035, hard: 0.015, extra: 0.005 } as const;
/** Skill scales the chance to miss a threat (rookies fail at simple things early, masters rarely); it grows a little with time as the shaft speeds up. */
const SKM: Record<GrSkill, number> = { rookie: 7, normal: 3, pro: 1.2, master: 0.35 };
export const wjMissChance = (s: Wj, skill?: GrSkill) => Math.min(0.9, MISS[s.diff] * (skill ? SKM[skill] : 1) * (1 + s.time / 18));
export function wjBotStep(s: Wj, dt: number) {
  s.players.forEach((p, i) => {
    if (!p.bot || !p.alive || p.t >= 0) return;
    p.think = (p.think ?? 0) - dt; if (p.think > 0) return;
    p.think = 0.03 + s.rng() * 0.04;
    if (wjSafe(s, i, false)) { p.slip = undefined; return; }
    if (p.slip === undefined) p.slip = s.rng() < wjMissChance(s, p.skill) ? 1 : 0; // one roll per threat: did it notice in time?
    if (p.slip) return;
    if (wjSafe(s, i, true)) wjJump(s, i);
  });
}
export const wjOver = (s: Wj) => s.players.every((p) => !p.alive);
export const wjScore = (s: Wj) => Math.floor(s.dist / 10);
