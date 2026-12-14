// Game logic of 3.88 for the two arcade games Sternenwächter (space shooter) and Flatterflug (flapping bird). Pure functions, testable.
import type { Rng } from "./minigames";

// ================================================================== Sternenwächter
export const SI = { w: 100, h: 120, cols: 9, rows: 4, py: 108, pw: 9 };
export interface SiFoe { c: number; r: number; alive: boolean }
export interface Si {
  x: number; shots: { x: number; y: number }[]; bombs: { x: number; y: number }[]; foes: SiFoe[]; fx: number; fy: number; dir: 1 | -1;
  lives: number; score: number; wave: number; over: boolean; cool: number; bombT: number; ufo: { x: number; dir: 1 | -1 } | null; ufoT: number; hurt: number;
}
export const siFoeX = (s: Si, f: SiFoe) => 14 + f.c * 9.5 + s.fx;
export const siFoeY = (s: Si, f: SiFoe) => 16 + f.r * 9 + s.fy;
export function siNew(wave = 1, keep?: Pick<Si, "lives" | "score">): Si {
  const rows = Math.min(6, SI.rows + Math.floor((wave - 1) / 2));
  const foes: SiFoe[] = []; for (let r = 0; r < rows; r++) for (let c = 0; c < SI.cols; c++) foes.push({ c, r, alive: true });
  return { x: SI.w / 2, shots: [], bombs: [], foes, fx: 0, fy: 0, dir: 1, lives: keep?.lives ?? 3, score: keep?.score ?? 0, wave, over: false, cool: 0, bombT: 1.2, ufo: null, ufoT: 12, hurt: 0 };
}
export interface SiInput { move: -1 | 0 | 1; fire: boolean }
export interface SiEvents { kills: number; hit: boolean; ufo: boolean; cleared: boolean; shot: boolean }
const ROW_POINTS = [30, 20, 20, 10, 10, 10];
export function siStep(s: Si, dt: number, inp: SiInput, rng: Rng = Math.random): { s: Si; ev: SiEvents } {
  const ev: SiEvents = { kills: 0, hit: false, ufo: false, cleared: false, shot: false };
  if (s.over) return { s, ev };
  const n: Si = { ...s, shots: s.shots.map((p) => ({ ...p })), bombs: s.bombs.map((p) => ({ ...p })), foes: s.foes.map((f) => ({ ...f })), cool: Math.max(0, s.cool - dt), hurt: Math.max(0, s.hurt - dt) };
  n.x = Math.min(SI.w - SI.pw / 2, Math.max(SI.pw / 2, n.x + inp.move * 62 * dt));
  if (inp.fire && n.cool <= 0 && n.shots.length < 3) { n.shots.push({ x: n.x, y: SI.py - 4 }); n.cool = 0.32; ev.shot = true; }
  for (const p of n.shots) p.y -= 95 * dt;
  for (const b of n.bombs) b.y += (34 + n.wave * 3) * dt;
  n.shots = n.shots.filter((p) => p.y > -4); n.bombs = n.bombs.filter((b) => b.y < SI.h + 4);
  // the swarm: faster the fewer are left
  const alive = n.foes.filter((f) => f.alive), total = n.foes.length;
  const speed = (5 + (1 - alive.length / total) * 30 + n.wave * 1.5) * n.dir;
  n.fx += speed * dt;
  const xs = alive.map((f) => siFoeX(n, f));
  if (alive.length && ((n.dir === 1 && Math.max(...xs) > SI.w - 8) || (n.dir === -1 && Math.min(...xs) < 8))) { n.dir = (n.dir === 1 ? -1 : 1); n.fy += 3.5; }
  // shots against foes
  for (const p of n.shots) {
    const f = alive.find((a) => a.alive && Math.abs(siFoeX(n, a) - p.x) < 4.2 && Math.abs(siFoeY(n, a) - p.y) < 3.6);
    if (f) { const real = n.foes.find((q) => q.c === f.c && q.r === f.r)!; real.alive = false; f.alive = false; p.y = -99; n.score += ROW_POINTS[f.r] ?? 10; ev.kills++; }
    if (n.ufo && Math.abs(n.ufo.x - p.x) < 5 && Math.abs(p.y - 8) < 4) { n.score += 100 + Math.floor(rng() * 4) * 50; n.ufo = null; p.y = -99; ev.ufo = true; }
  }
  n.shots = n.shots.filter((p) => p.y > -4);
  // bombs from the lowest foe of a random column
  n.bombT -= dt;
  if (n.bombT <= 0 && alive.some((f) => f.alive)) {
    const cols = [...new Set(n.foes.filter((f) => f.alive).map((f) => f.c))], c = cols[Math.floor(rng() * cols.length)];
    const low = n.foes.filter((f) => f.alive && f.c === c).sort((a, b) => b.r - a.r)[0];
    n.bombs.push({ x: siFoeX(n, low), y: siFoeY(n, low) + 3 });
    n.bombT = Math.max(0.35, 1.25 - n.wave * 0.1) * (0.6 + rng() * 0.8);
  }
  // UFO
  n.ufoT -= dt;
  if (!n.ufo && n.ufoT <= 0) { n.ufo = { x: rng() < 0.5 ? -6 : SI.w + 6, dir: 1 }; n.ufo.dir = n.ufo.x < 0 ? 1 : -1; n.ufoT = 14 + rng() * 10; }
  if (n.ufo) { n.ufo = { ...n.ufo, x: n.ufo.x + n.ufo.dir * 24 * dt }; if (n.ufo.x < -8 || n.ufo.x > SI.w + 8) n.ufo = null; }
  // bombs against the ship
  if (n.hurt <= 0) {
    const b = n.bombs.find((q) => Math.abs(q.x - n.x) < SI.pw / 2 && q.y > SI.py - 3 && q.y < SI.py + 5);
    if (b) { n.bombs = n.bombs.filter((q) => q !== b); n.lives--; n.hurt = 1.4; ev.hit = true; if (n.lives <= 0) n.over = true; }
  }
  // the swarm reaches the ship
  if (n.foes.some((f) => f.alive && siFoeY(n, f) > SI.py - 6)) { n.over = true; n.lives = 0; ev.hit = true; }
  if (!n.foes.some((f) => f.alive)) ev.cleared = true;
  return { s: n, ev };
}

// ================================================================== Flatterflug
export const FF = { w: 100, h: 150, bx: 28, r: 4, pipeW: 13, ground: 138, gravity: 300, flap: -108, speed: 40, spacing: 62 };
export interface Ff { y: number; vy: number; pipes: { x: number; gap: number; passed: boolean }[]; score: number; over: boolean; t: number; seed: number }
const ffGap = (score: number) => Math.max(34, 50 - score * 0.6);
export function ffNew(rng: Rng = Math.random): Ff {
  const pipes = [0, 1, 2, 3].map((i) => ({ x: 105 + i * FF.spacing, gap: 40 + rng() * (FF.ground - 80), passed: false }));
  return { y: 70, vy: 0, pipes, score: 0, over: false, t: 0, seed: 0 };
}
export const ffFlap = (s: Ff): Ff => (s.over ? s : { ...s, vy: FF.flap });
export function ffStep(s: Ff, dt: number, rng: Rng = Math.random): { s: Ff; passed: boolean; died: boolean } {
  if (s.over) return { s, passed: false, died: false };
  const n: Ff = { ...s, pipes: s.pipes.map((p) => ({ ...p })), t: s.t + dt };
  n.vy = Math.min(150, n.vy + FF.gravity * dt); n.y += n.vy * dt;
  let passed = false;
  for (const p of n.pipes) { p.x -= FF.speed * dt; if (!p.passed && p.x + FF.pipeW < FF.bx - FF.r) { p.passed = true; n.score++; passed = true; } }
  if (n.pipes[0].x < -FF.pipeW - 2) { n.pipes.shift(); const last = n.pipes[n.pipes.length - 1]; n.pipes.push({ x: last.x + FF.spacing, gap: 24 + rng() * (FF.ground - 24 - ffGap(n.score) - 24), passed: false }); }
  let died = n.y + FF.r >= FF.ground || n.y - FF.r < -10;
  const gap = ffGap(n.score);
  for (const p of n.pipes) if (FF.bx + FF.r > p.x && FF.bx - FF.r < p.x + FF.pipeW && (n.y - FF.r < p.gap || n.y + FF.r > p.gap + gap)) died = true;
  if (died) { n.over = true; n.y = Math.min(n.y, FF.ground - FF.r); }
  return { s: n, passed, died };
}
/** The visible size of the gap at the current score (pipes get a little narrower over time). */
export const ffGapSize = ffGap;
