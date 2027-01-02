// Character movement shared by server (authoritative) and client (prediction). Fixed time step,
// circle-versus-box collision, platforms and ramps as ground. No allocations per step.
import { carry, CAROUSEL, fend, locked, mustSit, rideAt, rideGround, ridePose, RIDES, seatCount, seated, seatNear } from "./rides";
import { moverAt, WALKS } from "./traffic";
import { WHEELS, type WheelKind } from "./vehicles";
import { EVENTS, FLOOD, PLAYER, TIMING } from "./balance";
import { partAt, poseAt, wreckGround, WRECK_PARTS, type Pose } from "./wreck";
import { HARBOUR, hallY, type Box, type Level, type Platform, type Ramp } from "./level";

export interface Body {
  x: number; y: number; z: number; vx: number; vy: number; vz: number;
  grounded: boolean; coyote: number; jumpBuffer: number; swimming: boolean; crouching: boolean;
  /** the part of the wreck course under the feet, and the time up to which it has carried them */ ride?: number; at?: number;
}
export interface Input {
  seq: number; mx: number; mz: number; // strafe / forward in [-1, 1]
  yaw: number; run: boolean; jump: boolean; crouch: boolean;
}
export interface MoveMods {
  /** hangs under a glider */ glide?: boolean;
  /** may not leave this field */ keep?: { x: number; z: number; hx: number; hz: number };
  /** time of the server at this step, for everything that moves by the clock */ t?: number;
  water: number; boots: boolean; frozen: boolean; float: boolean;
  /** no legs: rolling on the diving weights */ roll?: 0 | 1 | 2; /** fizz: walks in curves */ fizz?: boolean; /** carrying somebody alone */ slow?: boolean; /** the boat is under way: nobody leaves it */ boat?: boolean; /** the band plays faster */ fast?: boolean; /** the crazy rule: high and slow jumps */ moon?: boolean; /** at the wheel of this */ wheels?: WheelKind; /** parked vehicles: [x, z, radius] */ parked?: readonly (readonly [number, number, number])[];
}

export const newBody = (x: number, y: number, z: number): Body =>
  ({ x, y, z, vx: 0, vy: 0, vz: 0, grounded: true, coyote: 0, jumpBuffer: 0, swimming: false, crouching: false });

interface Near { walls: Box[]; platforms: Platform[]; ramps: Ramp[] }
const CELL = 4, MARGIN = PLAYER.radius + 0.7, NOTHING: Near = { walls: [], platforms: [], ramps: [] };
const maps = new WeakMap<Level, { n: number; cells: Map<number, Near>; rough: Map<number, Near> }>();
const cellKey = (x: number, y: number, z: number) => (Math.floor(y / 7) + 8) * 65536 + (Math.floor(x / CELL) + 100) * 256 + Math.floor(z / CELL) + 100;
/** What stands around a point. A hall has hundreds of boxes; a step only ever touches a handful. */
/** Side of the coarse squares that say what lies roughly where; the fine cells are made out of them when somebody gets there for the first time. */
const COARSE = CELL * 4;
export function around(level: Level, x: number, y: number, z: number): Near {
  let m = maps.get(level); const n = level.walls.length * 1e6 + level.platforms.length * 1e3 + level.ramps.length;
  if (!m || m.n !== n) {
    const rough = new Map<number, Near>(); maps.set(level, m = { n, cells: new Map(), rough });
    const put = (k: keyof Near, b: { x0: number; x1: number; z0: number; z1: number }) => {
      for (let i = Math.floor((b.x0 - MARGIN) / COARSE); i <= Math.floor((b.x1 + MARGIN) / COARSE); i++) for (let j = Math.floor((b.z0 - MARGIN) / COARSE); j <= Math.floor((b.z1 + MARGIN) / COARSE); j++) { const key = (i + 2000) * 4000 + j + 2000; let c = rough.get(key); if (!c) rough.set(key, c = { walls: [], platforms: [], ramps: [] }); (c[k] as unknown[]).push(b); }
    };
    for (const w of level.walls) put("walls", w); for (const p of level.platforms) put("platforms", p); for (const r of level.ramps) put("ramps", r);
  }
  const key = cellKey(x, y, z), have = m.cells.get(key); if (have) return have;
  // a new cell: everything from the rough square that reaches into it
  const i = Math.floor(x / CELL), j = Math.floor(z / CELL), h = Math.floor(y / 7), q = m.rough.get((Math.floor((i * CELL) / COARSE) + 2000) * 4000 + Math.floor((j * CELL) / COARSE) + 2000); let out = NOTHING;
  if (q) {
    const flat = (b: { x0: number; x1: number; z0: number; z1: number }) => Math.floor((b.x0 - MARGIN) / CELL) <= i && Math.floor((b.x1 + MARGIN) / CELL) >= i && Math.floor((b.z0 - MARGIN) / CELL) <= j && Math.floor((b.z1 + MARGIN) / CELL) >= j, high = (y0: number, y1: number) => Math.floor(Math.max(-40, y0) / 7) <= h && Math.floor(Math.min(140, y1) / 7) >= h;
    out = { walls: q.walls.filter((w) => flat(w) && high(w.y0 - PLAYER.height - 0.5, w.y1 + 0.5)), platforms: q.platforms.filter((p) => flat(p) && high(p.y - 1, 140)) /* the floor far below is still the floor */, ramps: q.ramps.filter((r) => flat(r) && high(Math.min(r.y0, r.y1) - 1, 140)) };
  }
  m.cells.set(key, out); return out;
}
const rampHeight = (r: Ramp, x: number, z: number) => r.y0 + (r.axis === "z" ? (z - r.z0) / (r.z1 - r.z0) : (x - r.x0) / (r.x1 - r.x0)) * (r.y1 - r.y0);
/** The slide somebody stands on. */
export function slideAt(level: Level, b: { x: number; y: number; z: number }): Ramp | undefined {
  return around(level, b.x, b.y, b.z).ramps.find((r) => r.slide && b.x >= r.x0 && b.x <= r.x1 && b.z >= r.z0 && b.z <= r.z1 && Math.abs(rampHeight(r, b.x, b.z) - b.y) < 0.12);
}
export function groundAt(level: Level, x: number, z: number, y: number): number {
  let best = -100; const at = around(level, x, y, z);
  for (const p of at.platforms)
    if (!p.off && x >= p.x0 && x <= p.x1 && z >= p.z0 && z <= p.z1 && p.y <= y + PLAYER.step && p.y > best) best = p.y;
  for (const r of at.ramps)
    if (x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1) {
      const h = rampHeight(r, x, z);
      if (h <= y + PLAYER.step && h > best) best = h;
    }
  return best;
}

/** Nobody walks through the people of the town or the animals of the carousel: they push whoever is in the way gently aside. */
function aside(b: Body, t: number) {
  const push = (x: number, z: number, r: number) => { const dx = b.x - x, dz = b.z - z, d = Math.hypot(dx, dz); if (d < r && d > 1e-4) { const k = Math.min(r - d, 0.09); b.x += (dx / d) * k; b.z += (dz / d) * k; } };
  if (b.y > 1.2) return;
  if (Math.hypot(b.x - CAROUSEL.x, b.z - CAROUSEL.z) < CAROUSEL.r + 0.6) { for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 - t * CAROUSEL.spin; push(CAROUSEL.x + Math.sin(a) * 3.3, CAROUSEL.z + Math.cos(a) * 3.3, 0.6); } return; }
  for (const w of WALKS) { const z = w.pts[0][1]; if (Math.abs(b.z - z) > 0.8) continue; const c = moverAt(w, t, w.offset); push(c.x, c.z, 0.62); }
}
function collide(level: Level, b: Body, height: number, r: number = PLAYER.radius) {
  for (const w of around(level, b.x, b.y, b.z).walls) {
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

const WAS: Pose = { x: 0, y: 0, z: 0, on: true }, IS: Pose = { x: 0, y: 0, z: 0, on: true };
export function stepBody(level: Level, b: Body, inp: Input, mods: MoveMods, dt: number): void {
  walk(level, b, inp, mods, dt); const k = mods.keep; if (!k) return;
  if (Math.abs(b.x - k.x) > k.hx) { b.x = k.x + Math.sign(b.x - k.x) * k.hx; b.vx = 0; } if (Math.abs(b.z - k.z) > k.hz) { b.z = k.z + Math.sign(b.z - k.z) * k.hz; b.vz = 0; }
}
function walk(level: Level, b: Body, inp: Input, mods: MoveMods, dt: number): void {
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
  const s = Math.sin(yaw), c = Math.cos(yaw), cos = c;
  // yaw 0 looks towards -z
  const tx = (c * mx - s * mz) * speed, tz = (-s * mx - c * mz) * speed;
  const slide = b.grounded ? slideAt(level, b) : undefined;
  const accel = slide ? 1.2 : mods.frozen ? (b.grounded ? 3.2 : 0.4) : b.grounded || b.swimming ? 14 : 4;
  const k = Math.min(1, accel * dt), w = mods.wheels && !b.swimming && !mods.frozen ? WHEELS[mods.wheels] : undefined;
  if (w) { // wheels roll forwards and backwards, never sideways
    const v = -b.vx * s - b.vz * cos, to = mz > 0 ? mz * (inp.run ? w.fast : w.speed) : mz * w.back, q = v + (to - v) * Math.min(1, (Math.abs(to) < Math.abs(v) || to * v < 0 ? 3.4 : w.pull) * dt); b.vx = -s * q; b.vz = -cos * q; b.crouching = false;
  } else { b.vx += (tx - b.vx) * k; b.vz += (tz - b.vz) * k; }

  // a limp body slides down stairs
  if (mods.frozen && b.grounded) for (const r of level.ramps) if (b.x > r.x0 && b.x < r.x1 && b.z > r.z0 && b.z < r.z1 && b.y > Math.min(r.y0, r.y1) + 0.15 && b.y < Math.max(r.y0, r.y1) + 0.2) { const down = Math.sign(r.y0 - r.y1) * 9 * dt; if (r.axis === "z") b.vz += down; else b.vx += down; }
  if (slide) { const down = Math.sign(slide.y0 - slide.y1) * 13 * dt; if (slide.axis === "z") b.vz += down; else b.vx += down; }

  // the bar is down: on a running ride one can move about in the cabin, but neither jump nor fall out of it
  const seat = b.ride ?? -1, now = mods.t ?? 0;
  if (level.rides && now && seat >= 0 && b.z < 20 && Math.abs(now - (b.at ?? 0)) < 2 && locked(seat, now)) {
    if (mustSit(seat)) { carry(seat, b.at!, now, b); b.vx = b.vy = b.vz = 0; b.grounded = b.crouching = true; b.coyote = b.jumpBuffer = 0; b.at = now; return; } // everybody has a seat
    const sat = !mx && !mz && seatCount(seat) > 0 && seatNear(seat, b.at!, b.x, b.z).d < 0.08; if (sat) { carry(seat, b.at!, now, b); b.vx = b.vy = b.vz = 0; b.grounded = b.crouching = true; b.at = now; return; }
    ridePose(seat, b.at!, WAS); ridePose(seat, now, IS); const r = RIDES[seat], lx = Math.max(0, r.hx - 0.32), lz = Math.max(0, r.hz - 0.32);
    b.x = IS.x + Math.max(-lx, Math.min(lx, b.x - WAS.x + b.vx * dt)); b.z = IS.z + Math.max(-lz, Math.min(lz, b.z - WAS.z + b.vz * dt)); b.y = IS.y; b.vy = 0; b.grounded = true; b.crouching = seated(seat, now); b.coyote = b.jumpBuffer = 0; b.at = now; return;
  }

  b.coyote = b.grounded ? PLAYER.coyote : Math.max(0, b.coyote - dt);
  b.jumpBuffer = inp.jump && !mods.frozen && !w ? PLAYER.jumpBuffer : Math.max(0, b.jumpBuffer - dt);

  if (mods.glide && !b.grounded) { // the nose first, and slowly down; pulling back brakes
    const v = 9 + inp.mz * 3, k2 = Math.min(1, 2.2 * dt); b.vx += (-s * v + c * inp.mx * 2.5 - b.vx) * k2; b.vz += (-c * v - s * inp.mx * 2.5 - b.vz) * k2; b.vy += (-(0.85 + Math.max(0, inp.mz) * 0.35) - b.vy) * Math.min(1, (b.vy > 0 ? 1.6 : 3) * dt);
  } else if (mods.float) {
    b.vy = (1.4 - b.vy) * 0.2 + b.vy; b.grounded = false;
  } else if (b.swimming && !mods.boots) {
    // float with the head above water; jump kicks up, crouch dives
    const target = mods.water - PLAYER.height * 0.78 + (inp.jump ? 0.5 : inp.crouch ? -0.9 : 0);
    const want = Math.max(-2, Math.min(2, (target - b.y) * 4));
    b.vy += (want - b.vy) * Math.min(1, 8 * dt);
    b.grounded = false;
  } else {
    if (b.jumpBuffer > 0 && b.coyote > 0) { b.vy = PLAYER.jumpSpeed * (mods.roll === 1 ? 0.6 : 1); b.coyote = 0; b.jumpBuffer = 0; b.grounded = false; }
    b.vy -= PLAYER.gravity * (mods.moon ? 0.42 : 1) * dt;
    // walking into a trunk or a statue takes you up; letting go or jumping ends it
    if (!mods.frozen && !mods.roll && mz > 0.3 && !inp.jump && level.climb) for (const c of level.climb) {
      if (b.x < c.x0 - 0.3 || b.x > c.x1 + 0.3 || b.z < c.z0 - 0.3 || b.z > c.z1 + 0.3 || b.y < c.y0 - 0.2 || b.y > c.y1) continue;
      const mx2 = (c.x0 + c.x1) / 2 - b.x, mz2 = (c.z0 + c.z1) / 2 - b.z, l = Math.hypot(mx2, mz2) || 1;
      if ((-s * mx2 - cos * mz2) / l > 0.5) { b.vy = b.y > c.y1 - 0.35 ? 3.4 : PLAYER.climb; b.grounded = false; }
    }
  }

  b.x += b.vx * dt;
  b.z += b.vz * dt;
  if (b.grounded && level.push) for (const p of level.push) { // the floor moves under your feet
    if (b.x <= p.x0 || b.x >= p.x1 || b.z <= p.z0 || b.z >= p.z1 || Math.abs(b.y - p.y) > 0.3) continue;
    if (!p.spin) { b.x += p.vx * dt; b.z += p.vz * dt; continue; }
    const cx = (p.x0 + p.x1) / 2, cz = (p.z0 + p.z1) / 2, dx = b.x - cx, dz = b.z - cz;
    if (Math.hypot(dx, dz) >= (p.x1 - p.x0) / 2) continue;
    b.x -= dz * p.spin * dt; b.z += dx * p.spin * dt;
  }
  const wreck = level.wreck && mods.t && b.z > 20 ? level.wreck : undefined, t = mods.t ?? 0;
  if (wreck && b.grounded) { // the raft takes you along
    // measured from the last step, however long ago that was: a slow browser leaves steps out, the raft does not wait
    const i = b.ride ?? -1; if (i >= 0 && WRECK_PARTS[i].go && Math.abs(t - (b.at ?? 0)) < 2) { poseAt(i, b.at!, wreck, wreck.tempo, WAS); poseAt(i, t, wreck, wreck.tempo, IS); b.x += IS.x - WAS.x; b.y += IS.y - WAS.y; b.z += IS.z - WAS.z; }
  }
  const rides = level.rides && mods.t && !wreck;
  if (rides && b.grounded && (b.ride ?? -1) >= 0 && Math.abs(t - (b.at ?? 0)) < 2) carry(b.ride!, b.at!, t, b);
  if (rides) { aside(b, mods.t!); fend(b, mods.t!, b.grounded ? b.ride ?? -1 : -1, height, PLAYER.radius); }
  if (mods.parked && b.y < 1 && b.z < 20) for (const [x, z, r] of mods.parked) { const dx = b.x - x, dz = b.z - z, d = Math.hypot(dx, dz), far = r + (w ? w.radius : PLAYER.radius) * 0.9; if (d < far && d > 1e-4) { b.x = x + (dx / d) * far; b.z = z + (dz / d) * far; } }
  if (w) { b.z = Math.min(b.z, HARBOUR.half.z - 1); const x = b.x, z = b.z; collide(level, b, height, w.radius); const px = b.x - x, pz = b.z - z, d = Math.hypot(px, pz); if (d > 1e-4) { const into = (b.vx * px + b.vz * pz) / d; if (into < 0) { b.vx *= 0.86; b.vz *= 0.86; } } } else collide(level, b, height);
  if (mods.boat) { const q = HARBOUR.boat; b.x = Math.max(q.x0 + 0.3, Math.min(q.x1 - 0.3, b.x)); b.z = Math.max(q.z0 + 0.3, Math.min(q.z1 - 0.3, b.z)); }
  const wasGrounded = b.grounded;
  b.y += b.vy * dt;
  const from = b.y - Math.min(0, b.vy * dt); let g = groundAt(level, b.x, b.z, from);
  if (wreck) g = Math.max(g, wreckGround(t, wreck, wreck.tempo, b.x, b.z, from + PLAYER.step)); else if (rides) g = Math.max(g, rideGround(t, b.x, b.z, from + PLAYER.step));
  // stick to ramps while walking down
  if (b.y <= g || (wasGrounded && b.vy <= 0 && b.y - g < PLAYER.step)) { 
    b.y = g; b.vy = 0; b.grounded = true;
    // a trampoline throws everybody up again; crouching stops it
    if (!inp.crouch && !mods.frozen) for (const t of level.bounce ?? []) if (b.x > t.x0 && b.x < t.x1 && b.z > t.z0 && b.z < t.z1 && b.y >= t.y0 && b.y < t.y1) { b.vy = t.v ?? (inp.jump ? 9.2 : 6.4); if (t.push) [b.vx, b.vz] = t.push; b.grounded = false; b.coyote = 0; b.jumpBuffer = 0; }
  } else b.grounded = false;
  if (wreck) { b.ride = b.grounded ? partAt(t, wreck, wreck.tempo, b.x, b.y, b.z) : -1; b.at = t; } else if (rides) { b.ride = b.grounded ? rideAt(t, b.x, b.y, b.z) : -1; b.at = t; if (b.ride >= 0 && !mx && !mz && seatCount(b.ride) && seatNear(b.ride, t, b.x, b.z).d < 0.06) b.crouching = true; } else b.ride = -1;
  if (b.y < -3) { b.x = level.spawn.x; b.y = level.spawn.y; b.z = level.spawn.z; b.vx = b.vy = b.vz = 0; }
}

/** How far below the floor the water waits before it comes. */
export const DRY = -0.3;
/**
 * Water surface in one hall (world y). It comes from below and never stands still: in the first hall it rises from the first
 * seconds to the end of the round, in the second from the middle on, the others stay dry. `total` is the length of the round;
 * 0 = no clock, the water waits.
 */
export function waterLevel(timeLeft: number, total: number, hall = 0, halls = 1): number {
  const y = hallY(hall);
  if (!total || hall > 1) return y + DRY;
  // [seconds left, depth over the floor], straight lines in between; the depth at which the lower tables close keeps its time
  const points: [number, number][] = hall === 0
    ? [[total, DRY], [total * (1 - WET), 0.03], [total * 0.75, 0.18], [total * 0.5, 0.45], [floodAt(total), FLOOD.depth], [0, 2.7]]
    : [[total * 0.5, DRY], [total * (0.5 - WET), 0.03], [total * TIMING.flood3At, 0.25], ...(halls > 2 ? [[total * TIMING.flood3At - 7.4, FLOOD.depth], [0, 2.7]] : [[0, 0.5]]) as [number, number][]];
  let [t0, d0] = points[0];
  if (timeLeft >= t0) return y + d0;
  for (const [t1, d1] of points.slice(1)) {
    if (timeLeft >= t1) return y + d0 + (d1 - d0) * ((t0 - timeLeft) / (t0 - t1));
    [t0, d0] = [t1, d1];
  }
  return y + d0;
}
/** Part of the round the first puddles need until the whole floor is under water. */
const WET = 0.06;
/** 0 = dry, 1 = the floor of this hall is under water: drops first, then puddles along the walls. */
export const dampness = (timeLeft: number, total: number, hall = 0) => {
  if (!total || hall > 1) return 0;
  const from = total * (hall ? 0.5 : 1);
  return Math.max(0, Math.min(1, (from - timeLeft) / (total * WET)));
};
/** At which time left the floor of the first hall closes its tables. */
export function floodAt(total: number): number {
  const two = total * TIMING.flood2At;
  return two - 15 + (15 * (2.7 - FLOOD.depth)) / (2.7 - 0.95);
}
/** On something that moves by the clock: the wreck course in front of the quay, a ride of the fair, the cable car. */
export const carriedAlong = (level: Level, b: Body) => (!!level.wreck && b.z > 20.2) || (!!level.rides && (b.ride ?? -1) >= 0);
