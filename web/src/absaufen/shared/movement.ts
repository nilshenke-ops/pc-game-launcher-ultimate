// Character movement shared by server (authoritative) and client (prediction). Fixed time step,
// circle-versus-box collision, platforms and ramps as ground. No allocations per step.
import { EVENTS, FLOOD, PLAYER, TIMING } from "./balance";
import type { Level } from "./level";

export interface Body {
  x: number; y: number; z: number; vx: number; vy: number; vz: number;
  grounded: boolean; coyote: number; jumpBuffer: number; swimming: boolean; crouching: boolean;
}
export interface Input {
  seq: number; mx: number; mz: number; // strafe / forward in [-1, 1]
  yaw: number; run: boolean; jump: boolean; crouch: boolean;
}
export interface MoveMods {
  water: number; boots: boolean; frozen: boolean; float: boolean;
  /** no legs: rolling on the diving weights */ roll?: 0 | 1 | 2; /** fizz: walks in curves */ fizz?: boolean; /** carrying somebody alone */ slow?: boolean; /** the band plays faster */ fast?: boolean;
}

export const newBody = (x: number, y: number, z: number): Body =>
  ({ x, y, z, vx: 0, vy: 0, vz: 0, grounded: true, coyote: 0, jumpBuffer: 0, swimming: false, crouching: false });

export function groundAt(level: Level, x: number, z: number, y: number): number {
  let best = -100;
  for (const p of level.platforms)
    if (x >= p.x0 && x <= p.x1 && z >= p.z0 && z <= p.z1 && p.y <= y + PLAYER.step && p.y > best) best = p.y;
  for (const r of level.ramps)
    if (x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1) {
      const h = r.y0 + ((x - r.x0) / (r.x1 - r.x0)) * (r.y1 - r.y0);
      if (h <= y + PLAYER.step && h > best) best = h;
    }
  return best;
}

function collide(level: Level, b: Body, height: number) {
  const r = PLAYER.radius;
  for (const w of level.walls) {
    if (w.off) continue;
    if (b.y + height <= w.y0 || b.y + PLAYER.step >= w.y1) continue;
    const cx = b.x < w.x0 ? w.x0 : b.x > w.x1 ? w.x1 : b.x;
    const cz = b.z < w.z0 ? w.z0 : b.z > w.z1 ? w.z1 : b.z;
    const dx = b.x - cx, dz = b.z - cz, d2 = dx * dx + dz * dz;
    if (d2 >= r * r) continue;
    if (d2 > 1e-9) { const d = Math.sqrt(d2); b.x += (dx / d) * (r - d); b.z += (dz / d) * (r - d); }
    else { // centre inside the box: leave through the nearest face
      const l = b.x - w.x0, rr = w.x1 - b.x, n = b.z - w.z0, f = w.z1 - b.z, m = Math.min(l, rr, n, f);
      if (m === l) b.x = w.x0 - r; else if (m === rr) b.x = w.x1 + r; else if (m === n) b.z = w.z0 - r; else b.z = w.z1 + r;
    }
  }
}

export function stepBody(level: Level, b: Body, inp: Input, mods: MoveMods, dt: number): void {
  const height = inp.crouch ? PLAYER.crouchHeight : PLAYER.height;
  const depth = mods.water - b.y;
  b.swimming = depth > PLAYER.height * 0.68;
  b.crouching = inp.crouch && !b.swimming;

  let mx = mods.frozen ? 0 : inp.mx, mz = mods.frozen ? 0 : inp.mz;
  const len = Math.hypot(mx, mz);
  if (len > 1) { mx /= len; mz /= len; }
  let speed: number = inp.run ? PLAYER.run : PLAYER.walk;
  if (mods.roll) speed = mods.roll === 1 ? PLAYER.roll : PLAYER.rollMild;
  if (mods.fast) speed *= EVENTS.bandSpeed;
  if (mods.slow) speed = Math.min(speed, PLAYER.carryOne);
  if (b.crouching) speed = PLAYER.crouch;
  if (!mods.boots) {
    if (b.swimming) speed = PLAYER.swim;
    else if (depth > 0.5) speed = Math.min(speed, PLAYER.wade);
  }
  const yaw = mods.fizz ? inp.yaw + Math.sin(inp.seq * 0.045) * 0.55 : inp.yaw;
  const s = Math.sin(yaw), c = Math.cos(yaw);
  // yaw 0 looks towards -z
  const tx = (c * mx - s * mz) * speed, tz = (-s * mx - c * mz) * speed;
  const accel = b.grounded || b.swimming ? 14 : 4;
  const k = Math.min(1, accel * dt);
  b.vx += (tx - b.vx) * k;
  b.vz += (tz - b.vz) * k;

  b.coyote = b.grounded ? PLAYER.coyote : Math.max(0, b.coyote - dt);
  b.jumpBuffer = inp.jump && !mods.frozen ? PLAYER.jumpBuffer : Math.max(0, b.jumpBuffer - dt);

  if (mods.float) {
    b.vy = (1.4 - b.vy) * 0.2 + b.vy; b.grounded = false;
  } else if (b.swimming && !mods.boots) {
    // float with the head above water; jump kicks up, crouch dives
    const target = mods.water - PLAYER.height * 0.78 + (inp.jump ? 0.5 : inp.crouch ? -0.9 : 0);
    const want = Math.max(-2, Math.min(2, (target - b.y) * 4));
    b.vy += (want - b.vy) * Math.min(1, 8 * dt);
    b.grounded = false;
  } else {
    if (b.jumpBuffer > 0 && b.coyote > 0) { b.vy = PLAYER.jumpSpeed * (mods.roll === 1 ? 0.6 : 1); b.coyote = 0; b.jumpBuffer = 0; b.grounded = false; }
    b.vy -= PLAYER.gravity * dt;
  }

  b.x += b.vx * dt;
  b.z += b.vz * dt;
  collide(level, b, height);
  const wasGrounded = b.grounded;
  b.y += b.vy * dt;
  const g = groundAt(level, b.x, b.z, b.y - Math.min(0, b.vy * dt));
  // stick to ramps while walking down
  if (b.y <= g || (wasGrounded && b.vy <= 0 && b.y - g < PLAYER.step)) { 
    b.y = g; b.vy = 0; b.grounded = true;
    // a trampoline throws everybody up again; crouching stops it
    if (!inp.crouch && !mods.frozen) for (const t of level.bounce ?? []) if (b.x > t.x0 && b.x < t.x1 && b.z > t.z0 && b.z < t.z1 && b.y >= t.y0 && b.y < t.y1) { b.vy = inp.jump ? 9.2 : 6.4; b.grounded = false; b.coyote = 0; b.jumpBuffer = 0; }
  } else b.grounded = false;
  if (b.y < -3) { b.x = level.spawn.x; b.y = level.spawn.y; b.z = level.spawn.z; b.vx = b.vy = b.vz = 0; }
}

/** Water surface height (world y). `total` is the length of the round; 0 = no clock, the water waits. */
export function waterLevel(timeLeft: number, total: number): number {
  if (!total) return -0.05;
  const lerp = (a: number, b: number, t: number) => a + (b - a) * Math.max(0, Math.min(1, t)), one = total * TIMING.flood1At, two = total * TIMING.flood2At;
  if (timeLeft > one) return lerp(0.12, -0.05, (timeLeft - one) / (total - one));
  if (timeLeft > two) return lerp(0.95, 0.12, (timeLeft - (one - 15)) / 15);
  return lerp(2.7, 0.95, (timeLeft - (two - 15)) / 15);
}
/** At which time left the lowest deck closes its tables. */
export function floodAt(total: number): number {
  const two = total * TIMING.flood2At;
  return two - 15 + (15 * (2.7 - FLOOD.depth)) / (2.7 - 0.95);
}
