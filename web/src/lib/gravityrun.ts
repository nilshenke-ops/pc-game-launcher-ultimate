// Gravity Run (3.144): 1–4 runners share ONE course. Tap = reverse gravity (also mid-air). Blocks are solid (you can land on them or get stuck behind them),
// spikes and holes in the floor/ceiling kill, and so does being pushed out of the picture: the camera follows the front-most runner. Pure logic.
type Rng = () => number;
export type GrDiff = "easy" | "normal" | "hard" | "extra";
export const GR_DIFFS: { id: GrDiff; label: string }[] = [{ id: "easy", label: "Leicht" }, { id: "normal", label: "Mittel" }, { id: "hard", label: "Schwer" }, { id: "extra", label: "Extra schwer" }];
/** w,h = visible world; rx = where the front runner sits on screen; floor/ceil = surface lines; r = runner half-size; g/kick/vmax = gravity physics. */
export const GR = { w: 160, h: 90, rx: 52, floor: 84, ceil: 6, r: 5.5, g: 4200, kick: 120, vmax: 520, cool: 0.05, buf: 0.14, fall: 0.15 };
const D = { easy: { speed: 58, opp: 0.42 }, normal: { speed: 72, opp: 0.37 }, hard: { speed: 88, opp: 0.34 }, extra: { speed: 106, opp: 0.31 } } as const;
export type GrKind = "block" | "spike" | "hole" | "saw" | "mace";
/** side 0 = floor, 1 = ceiling. x is a world coordinate. h = height of blocks/spikes. */
export interface GrObs { x: number; w: number; h: number; side: 0 | 1; kind: GrKind }
export type GrSkill = "rookie" | "normal" | "pro" | "master";
export const GR_SKILLS: { id: GrSkill; label: string }[] = [{ id: "rookie", label: "Anfänger" }, { id: "normal", label: "Normal" }, { id: "pro", label: "Profi" }, { id: "master", label: "Meister" }];
/** skill: only for CPU runners – without it the runner is flawless (tests, demos). */
export interface GrP { skill?: GrSkill; x: number; y: number; vy: number; g: 1 | -1; grounded: boolean; stuck: boolean; buf: number; cool: number; alive: boolean; score: number; land: number; why: "" | "spike" | "hole" | "edge"; /** runs on another device (online): `nx`/`ny` = last confirmed place */ net?: boolean; nx?: number; ny?: number }
export interface Gr { bonus: number; diff: GrDiff; time: number; cam: number; obs: GrObs[]; nextX: number; players: GrP[]; rng: Rng; /** online: way of a runner nothing ever stops – the course grows along it, so it is the same on every device */ pace?: number }
export const grSpeed = (d: GrDiff, time: number) => D[d].speed * (1 + Math.min(3.4, time * 0.026));
export const grHeat = (s: Gr) => Math.min(1, s.time / 40);
const FLOOR_Y = GR.floor - GR.r, CEIL_Y = GR.ceil + GR.r;
export function grNew(diff: GrDiff, players: 1 | 2 | 3 | 4, rng: Rng = Math.random): Gr {
  return {
    bonus: 0, diff, time: 0, cam: 0, obs: [], nextX: GR.w + 50, rng,
    players: Array.from({ length: players }, (_, i) => ({ x: GR.rx - i * 13, y: FLOOR_Y, vy: 0, g: 1 as 1 | -1, grounded: true, stuck: false, buf: 0, cool: 0, alive: true, score: 0, land: 0, why: "" as const })),
  };
}
const doFlip = (p: GrP) => { p.g = p.g === 1 ? -1 : 1; p.grounded = false; p.vy = p.g * GR.kick; p.cool = GR.cool; };
/** Tap: reverses gravity – only while standing on a surface (3.166: no mid-air flips). Returns true when it flipped. */
export function grFlip(s: Gr, i: number) {
  const p = s.players[i]; if (!p?.alive) return false;
  if (p.grounded) { doFlip(p); return true; }
  return false; // in the air: no new direction until a surface was touched
}
/** What the others need to draw the own runner. */
export const grSay = (p: GrP) => ({ x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10, v: Math.round(p.vy), g: p.g, s: p.stuck ? 1 : 0, l: p.grounded ? 1 : 0 });
export function grHear(s: Gr, i: number, v: ReturnType<typeof grSay>, at: number) {
  const p = s.players[i]; if (!p?.net || !p.alive) return;
  const late = Math.max(0, Math.min(0.3, s.time - at)), x = v.x + (v.s ? 0 : grSpeed(s.diff, s.time) * late);
  p.nx = v.x; p.g = v.g; p.stuck = !!v.s; p.grounded = !!v.l; p.ny = Math.max(CEIL_Y - 20, Math.min(FLOOR_Y + 20, v.y + (v.l ? 0 : v.v * Math.min(late, 0.06))));
  p.x = Math.abs(p.x - x) > 25 ? x : p.x + (x - p.x) * 0.3;
}
export const grY = (p: GrP) => p.y;
/** 0 = on the floor, 1 = on the ceiling – drives the sprite rotation. */
export const grFrac = (p: GrP) => Math.min(1, Math.max(0, (FLOOR_Y - p.y) / (FLOOR_Y - CEIL_Y)));
/** Vertical extent of a block/spike in world coordinates (spikes only count 72 % of their height). */
export function grRect(b: GrObs): { y0: number; y1: number } {
  const hh = b.kind === "block" ? b.h : b.h * 0.72;
  return b.side === 0 ? { y0: GR.floor - hh, y1: GR.floor } : { y0: GR.ceil, y1: GR.ceil + hh };
}
const overHole = (s: Gr, side: 0 | 1, x: number) => s.obs.some((o) => o.kind === "hole" && o.side === side && x > o.x + 1 && x < o.x + o.w - 1);
export const grLeader = (s: Gr) => s.players.reduce((m, p) => (p.alive ? Math.max(m, p.net ? p.nx ?? p.x : p.x) : m), -Infinity);
export function grStep(s: Gr, dt: number): { died: number[]; landed: number[] } {
  const died: number[] = [], landed: number[] = [], v = grSpeed(s.diff, s.time), r = GR.r, opp = D[s.diff].opp;
  s.time += dt;
  const lead = grLeader(s);
  s.cam = Math.max(s.cam + v * 0.6 * dt, (Number.isFinite(lead) ? lead : s.cam + GR.rx) - GR.rx);
  if (s.pace !== undefined) s.pace += v * dt;
  while (s.nextX < (s.pace ?? s.cam) + GR.w + 60) s.nextX = spawn(s, v, opp);
  s.obs = s.obs.filter((o) => o.x + o.w > s.cam - 30);
  const blocks = s.obs.filter((o) => o.kind === "block");
  s.players.forEach((p, i) => {
    if (!p.alive) return;
    if (p.net) { if (!p.stuck) p.x += v * dt; p.y += ((p.ny ?? p.y) - p.y) * Math.min(1, dt * 26); return; }
    p.land = Math.max(0, p.land - dt); p.cool = Math.max(0, p.cool - dt); p.buf = Math.max(0, p.buf - dt);
    // run: solid blocks stop you at their left face
    let nx = p.x + v * dt; p.stuck = false;
    for (const b of blocks) { const q = grRect(b); if (p.y + r > q.y0 + 0.6 && p.y - r < q.y1 - 0.6 && p.x + r <= b.x + 0.01 && nx + r > b.x) { nx = b.x - r; p.stuck = true; } }
    p.x = nx;
    // gravity, then land on surfaces / block tops
    const was = p.grounded; p.grounded = false;
    p.vy = Math.max(-GR.vmax, Math.min(GR.vmax, p.vy + p.g * GR.g * dt));
    let ny = p.y + p.vy * dt;
    for (const b of blocks) {
      if (p.x + r * 0.8 <= b.x || p.x - r * 0.8 >= b.x + b.w) continue;
      const q = grRect(b);
      if (p.vy > 0 && p.y + r <= q.y0 + 1 && ny + r >= q.y0) { ny = q.y0 - r; if (p.g === 1) p.grounded = true; p.vy = 0; }
      else if (p.vy < 0 && p.y - r >= q.y1 - 1 && ny - r <= q.y1) { ny = q.y1 + r; if (p.g === -1) p.grounded = true; p.vy = 0; }
    }
    if (p.vy > 0 && ny >= FLOOR_Y && p.y <= FLOOR_Y + 0.5 && !overHole(s, 0, p.x)) { ny = FLOOR_Y; if (p.g === 1) p.grounded = true; p.vy = 0; }
    if (p.vy < 0 && ny <= CEIL_Y && p.y >= CEIL_Y - 0.5 && !overHole(s, 1, p.x)) { ny = CEIL_Y; if (p.g === -1) p.grounded = true; p.vy = 0; }
    p.y = ny;
    if (p.grounded && !was) { p.land = 0.12; landed.push(i); if (p.buf > 0) { p.buf = 0; doFlip(p); } }
    // hazards: spikes, falling through a hole, being left behind
    const kill = (why: GrP["why"]) => { p.alive = false; p.why = why; p.score = Math.floor(p.x / 10) + s.bonus; died.push(i); };
    const rr = r - 1.3;
    if (s.obs.some((o) => { if (o.kind === "block" || o.kind === "hole") return false; const q = grRect(o); return p.x + rr > o.x + 1.5 && p.x - rr < o.x + o.w - 1.5 && p.y + rr > q.y0 && p.y - rr < q.y1; })) kill("spike");
    else if (p.y > GR.h + r || p.y < -r) kill("hole");
    else if (p.x < s.cam - 2) kill("edge");
  });
  // points for every hazard the front runner has left behind (saws and balls count triple)
  const front = grLeader(s);
  if (Number.isFinite(front)) { const done = counted.get(s) ?? (counted.set(s, new WeakSet()), counted.get(s)!); for (const o of s.obs) if (o.x + o.w < front - GR.r && !done.has(o)) { done.add(o); s.bonus += o.kind === "saw" || o.kind === "mace" ? 3 : 1; } }
  return { died, landed };
}
const counted = new WeakMap<Gr, WeakSet<GrObs>>();
function spawn(s: Gr, v: number, opp: number): number {
  const heat = grHeat(s); opp *= 1 - 0.36 * heat;
  const rng = s.rng, x = s.nextX, side: 0 | 1 = rng() < 0.5 ? 0 : 1, r = rng(), ri = (a: number, b: number) => a + Math.floor(rng() * (b - a + 1));
  let end = x;
  const add = (dx: number, w: number, h: number, kind: GrKind, sd: 0 | 1 = side) => { s.obs.push({ x: x + dx, side: sd, w, h, kind }); end = Math.max(end, x + dx + w); };
  const holeW = () => Math.round(v * 0.32) + ri(4, 14), pick = (): GrKind => { const q = rng(); return q < 0.4 ? "block" : q < 0.7 ? "spike" : "hole"; };
  // Blender hazards: circular saw and spiked ball (half sunk into the floor/ceiling) – more of them the longer a run lasts
  const hz = (): GrKind => { if (heat > 0.05 && rng() < 0.4 + 0.3 * heat) return rng() < 0.5 ? "saw" : "mace"; return pick(); };
  const one = (dx: number, sd: 0 | 1, kind: GrKind) => kind === "block" ? add(dx, ri(14, 24), ri(18, 38), "block", sd) : kind === "spike" ? add(dx, ri(14, 32), 12, "spike", sd) : kind === "saw" ? add(dx, 20, 10, "saw", sd) : kind === "mace" ? add(dx, 18, 9, "mace", sd) : add(dx, holeW(), 0, "hole", sd);
  const gap = 16 + opp * v * 0.8;
  const longSpike = () => add(0, ri(34, 58), 12, "spike");
  if (r < 0.14 - 0.04 * heat) add(0, ri(14, 24), ri(18, 38), "block");
  else if (r < 0.24 - 0.05 * heat) add(0, ri(32, 52), ri(14, 26), "block"); // long platform you can run along
  else if (r < 0.34 - 0.06 * heat) add(0, ri(14, 32), 12, "spike");
  else if (r < 0.43 - 0.06 * heat) add(0, holeW(), 0, "hole");
  else if (r < 0.5 - 0.05 * heat) longSpike(); // spike carpet: flip over it
  else if (r < 0.58 - 0.05 * heat) { const hw = holeW(); add(0, hw, 0, "hole"); add(hw, ri(10, 16), 0, "block"); add(hw + 12, hw, 0, "hole"); } // two pits with a narrow stone between
  else if (r < 0.66 - 0.04 * heat) { add(0, 10, 14, "block"); add(10, 10, 24, "block"); add(20, 10, 34, "block"); } // stairs up
  else if (r < 0.72 - 0.03 * heat) { add(0, 10, 34, "block"); add(10, 10, 24, "block"); add(20, 10, 14, "block"); } // stairs down
  else if (r < 0.79) { add(0, ri(46, 64), 22, "block", side === 0 ? 1 : 0); add(ri(46, 64) + Math.max(34, Math.round(v * 0.3)), ri(18, 28), 12, "spike", side); } // tunnel on the other side, then spikes
  else if (r < 0.86) { let cx = 0; for (let k = 0; k < 3; k++) { add(cx, 12, ri(20, 34), "block", ((side + k) % 2) as 0 | 1); cx += 12 + Math.max(34, v * 0.3); } } // zig-zag pillars
  else if (heat > 0.1 && r < 0.92) { // saw gate: saws and balls alternating floor / ceiling
    let cx = 0; const n = 3 + (heat > 0.5 ? 1 : 0); for (let k = 0; k < n; k++) { one(cx, ((side + k) % 2) as 0 | 1, k % 2 ? "mace" : "saw"); cx += 20 + Math.max(34, Math.round(v * 0.3)); }
  } else if (heat > 0.5 && r < 0.99) { // storm: a long chain of hazards, pits between – only late in a run
    let cx = 0; for (let k = 0; k < 5 + (heat > 0.9 ? 1 : 0); k++) { one(cx, ((side + k) % 2) as 0 | 1, k % 3 === 2 ? "spike" : k % 2 ? "mace" : "saw"); cx += 20 + Math.max(36, Math.round(v * 0.33)); }
  } else if (heat > 0.4 && r < 0.97) { // needles: short spikes alternating floor / ceiling, then a pit – only late in a run
    let cx = 0; for (let k = 0; k < 4; k++) { add(cx, 14, 12, "spike", ((side + k) % 2) as 0 | 1); cx += 14 + Math.max(38, Math.round(v * 0.36)); } add(cx, holeW(), 0, "hole", side);
  } else if (heat > 0.25 && rng() < 0.5) { // gauntlet: different obstacles alternating floor / ceiling, longer the later it gets
    const cnt = 3 + (heat > 0.55 ? 1 : 0) + (heat > 0.85 ? 1 : 0); let cx = x; for (let k = 0; k < cnt; k++) { const sd = ((side + k) % 2) as 0 | 1, k2 = hz(); const b = s.obs.length; one(cx - x, sd, k2); end = Math.max(...s.obs.slice(b).map((o) => o.x + o.w)); cx = end + gap; }
  } else { // stagger: one obstacle, then the other side after the swap gap
    one(0, side, hz()); const e = end; one(e - x + gap, side === 0 ? 1 : 0, hz());
  }
  return end + Math.max(opp * v * 0.72 + 6, 20);
}
export const grOver = (s: Gr) => s.players.every((p) => !p.alive);
/** Points of a run: metres run plus the hazards left behind. */
export const grScore = (s: Gr) => Math.max(0, Number.isFinite(grLeader(s)) ? Math.floor(grLeader(s) / 10) + s.bonus : 0, ...s.players.map((p) => p.score));
// How a CPU runner of a given skill fails: every hazard it meets is rolled once – "did it miss this one?". The chance grows with the hazard's
// difficulty (single spike < tall block < saw, hazards in a row, speed), steeply for strong runners: rookies die at silly things early,
// masters hold out very long and only ever fall at the hard ones – but nobody lasts forever, because speed keeps climbing.
const SK: Record<GrSkill, { k: number; pow: number }> = { rookie: { k: 0.34, pow: 1 }, normal: { k: 0.16, pow: 1.5 }, pro: { k: 0.06, pow: 2.4 }, master: { k: 0.012, pow: 3.2 } };
export function grHazardWeight(s: Gr, o: GrObs): number {
  const f = grSpeed(s.diff, s.time) / D[s.diff].speed;
  let w = o.kind === "block" ? 0.12 + (o.h / 60) * 0.25 : o.kind === "spike" ? 0.18 : o.kind === "hole" ? 0.22 + Math.min(0.15, o.w / 200) : 0.5;
  const near = s.obs.filter((q) => q !== o && q.x > o.x && q.x < o.x + o.w + 90).length;
  w += Math.min(0.45, near * 0.15);
  return Math.min(1.8, w * (0.55 + 0.45 * f));
}
export const grMissChance = (s: Gr, o: GrObs, skill: GrSkill) => Math.min(0.9, SK[skill].k * Math.pow(grHazardWeight(s, o), SK[skill].pow));
const seen = new WeakMap<GrP, WeakSet<GrObs>>(), doomed = new WeakMap<GrP, WeakSet<GrObs>>();
const setOf = (m: WeakMap<GrP, WeakSet<GrObs>>, p: GrP) => m.get(p) ?? (m.set(p, new WeakSet()), m.get(p)!);
/** CPU runner (tests, demos): flips when something on its side comes near and the other side is free. */
export function grBot(s: Gr, i: number, rng: Rng = Math.random) {
  const p = s.players[i]; if (!p?.alive) return;
  const v = grSpeed(s.diff, s.time), r = GR.r, lead = (GR.fall * 0.5 + 0.12 + (s.diff === "easy" ? rng() * 0.04 : 0)) * v + r;
  const here: 0 | 1 = p.g === 1 ? 0 : 1, there: 0 | 1 = here === 0 ? 1 : 0;
  const hit = (side: number, from: number, to: number) => s.obs.some((o) => o.side === side && o.x < p.x + to && o.x + o.w > p.x + from);
  const threat = hit(here, -r, lead + 3) && s.obs.some((o) => o.side === here && o.x < p.x + lead + 3 && o.x + o.w > p.x - r * 0.5);
  if (p.skill && (threat || p.stuck)) {
    // the nearest hazard on this side decides: noticed in time, or missed (then the runner just keeps running into it)
    let o: GrObs | undefined; for (const q of s.obs) if (q.side === here && q.x < p.x + lead + 3 && q.x + q.w > p.x - r * 0.5 && (!o || q.x < o.x)) o = q;
    if (o) { const sn = setOf(seen, p); if (!sn.has(o)) { sn.add(o); if (rng() < grMissChance(s, o, p.skill)) setOf(doomed, p).add(o); } if (setOf(doomed, p).has(o)) return; }
  }
  if ((threat || p.stuck) && !hit(there, -r, lead + GR.fall * v + 14) && (p.grounded || p.cool <= 0)) grFlip(s, i);
}
