// The body: one posture for the figure on the screen and for the hit zones. The client turns the joints of the model by `angles`, the match
// builds its capsules from the very same numbers – so what is visible is what can be hit, in every posture and also online.
import { BODY, HITBOX, WEAPONS } from "./data";
import type { Kind, Zone } from "./data";
import type { Player } from "./game";

export type V3 = [number, number, number];
/** Everything the posture depends on. Small enough to be remembered for half a second (online). */
export interface Stance {
  x: number; y: number; z: number; yaw: number; pitch: number; crouch: number; vx: number; vz: number; gait: number;
  ground: boolean; ladder: boolean; hold: Kind | "nade" | "res"; /** top speed with this weapon */ max: number;
  /** hands busy: reload (0 … 1, -1 = no), planting/defusing, grenade pulled back, knife swing 0 … 1, kick of the last shot 0 … 1, clock */
  load: number; work: boolean; wind: boolean; swing: number; kick: number; t: number;
}
export function stanceOf(p: Player, time: number): Stance {
  const g = p.gun(), k = (time - p.knifeSwing) / 0.3;
  return { x: p.x, y: p.y, z: p.z, yaw: p.yaw, pitch: p.pitch, crouch: p.crouch, vx: p.vx, vz: p.vz, gait: p.gait, ground: p.onGround, ladder: p.ladder, hold: g ? WEAPONS[g.id].kind === "shock" ? "pistol" : WEAPONS[g.id].kind : p.slot === 4 ? "nade" : p.slot === 5 ? "res" : "knife", max: Math.max(1, p.maxSpeed()),
    load: p.reloading ? p.rel : -1, work: p.planting > 0 || p.defusing > 0, wind: p.slot === 4 && (p.input.fire || p.input.alt), swing: k >= 0 && k < 1 ? k : 0, kick: Math.max(0, 1 - (time - p.lastFire) / 0.1), t: time };
}
const TAU = Math.PI * 2, mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const turn = (a: number, b: number, k: number) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; else if (d < -Math.PI) d += TAU; return a + d * k; };
/** Posture between two remembered ones. */
export const between = (a: Stance, b: Stance, k: number): Stance => ({ ...b, x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), z: mix(a.z, b.z, k), yaw: turn(a.yaw, b.yaw, k), pitch: mix(a.pitch, b.pitch, k), crouch: mix(a.crouch, b.crouch, k), gait: turn(a.gait, b.gait, k) });

export interface Angles { hipsY: number; hipsYaw: number; legL: [number, number]; legR: [number, number]; kneeL: number; kneeR: number; torso: [number, number]; head: number; lean: number; /** hand targets in torso space, before the weapon is turned up or down */ hr: V3; hl: V3; free: number }
export function angles(s: Stance): Angles {
  const sp = Math.hypot(s.vx, s.vz), sn = Math.sin(s.yaw), cs = Math.cos(s.yaw), fwd = (-s.vx * sn - s.vz * cs) / s.max, side = (s.vx * cs - s.vz * sn) / s.max, cr = s.crouch;
  const amp = Math.min(1, sp / 4.5) * (s.ground ? 1 : 0.3), a = Math.sin(s.gait), c = Math.cos(s.gait), swing = 0.62 * amp, dir = Math.sign(fwd || 1), str = swing * dir * Math.min(1, Math.abs(fwd) + 0.3), air = !s.ground && !s.ladder;
  const lean = -cr * 0.28 - 0.05 - amp * 0.06;
  let hr: V3 = [0.1, 0.37, -0.25], hl: V3 = [0.07, 0.41, -0.5];
  if (s.hold === "pistol") { hr = [0.03, 0.43, -0.5]; hl = [-0.02, 0.4, -0.49]; }
  else if (s.hold === "knife") { const e = Math.sin(s.swing * Math.PI); hr = [0.16 - e * 0.22, 0.34 + e * 0.08, -0.36 - e * 0.2]; hl = [-0.17, 0.3, -0.33]; }
  else if (s.hold === "nade") { hr = s.wind ? [0.3, 0.62, 0.08] : [0.13, 0.38, -0.4]; hl = [-0.12, 0.4, -0.42]; }
  else if (s.hold === "res") { hr = [0.12, 0.16, -0.34]; hl = [-0.12, 0.16, -0.34]; }
  if (s.load >= 0) { const e = Math.sin(((s.load * 4) % 1) * Math.PI); hl = [-0.06 + e * 0.08, 0.12 + e * 0.2, -0.24 - e * 0.1]; }
  if (s.work) { const e = Math.sin(s.t * 9) * 0.02; hr = [0.1, 0.08 + e, -0.42]; hl = [-0.1, 0.08 - e, -0.42]; }
  if (s.ladder) { const e = Math.sin(s.t * 8) * 0.12; hr = [0.17, 0.78 + e, -0.3]; hl = [-0.17, 0.78 - e, -0.3]; }
  return {
    hipsY: BODY.hips - cr * 0.4 + Math.abs(c) * 0.03 * amp, hipsYaw: side * 0.35,
    legL: [air ? 0.75 : cr * 1.25 + a * str + 0.04, a * swing * side * 0.6 - 0.03], legR: [air ? 0.25 : cr * 1.05 - a * str + 0.04, -a * swing * side * 0.6 + 0.03],
    kneeL: air ? -1.1 : -cr * 1.95 - 0.06 - Math.max(0, c * dir) * 0.95 * amp, kneeR: air ? -0.7 : -cr * 1.75 - 0.06 - Math.max(0, -c * dir) * 0.95 * amp,
    torso: [s.pitch * 0.35 + lean, -side * 0.35], head: s.pitch * 0.5 - lean, lean, hr, hl, free: s.ladder ? 0 : s.pitch * 0.65 - lean,
  };
}
/** Hand target after the weapon was turned to where the player looks; `kick` pushes it back. */
export function aimed(v: V3, free: number, kick: number, ladder: boolean): V3 { if (ladder) return v; const y = v[1] - 0.4, z = v[2] + kick * 0.03, s = Math.sin(free), c = Math.cos(free); return [v[0], 0.4 + y * c - z * s, y * s + z * c]; }

// ---------- hit zones ----------
export interface Capsule { zone: Zone; a: V3; b: V3; r: number }
type M = [number, number, number, number, number, number, number, number, number]; // rows
const rx = (a: number): M => { const s = Math.sin(a), c = Math.cos(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }, ry = (a: number): M => { const s = Math.sin(a), c = Math.cos(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }, rz = (a: number): M => { const s = Math.sin(a), c = Math.cos(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
const mul = (a: M, b: M): M => [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => { const r = i - (i % 3), c = i % 3; return a[r] * b[c] + a[r + 1] * b[c + 3] + a[r + 2] * b[c + 6]; }) as M;
const at = (o: V3, m: M, v: V3): V3 => [o[0] + m[0] * v[0] + m[1] * v[1] + m[2] * v[2], o[1] + m[3] * v[0] + m[4] * v[1] + m[5] * v[2], o[2] + m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a: V3, b: V3, k: number): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], unit = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
/** Elbow and hand of an arm that reaches for `to` (same rule as the figure). */
function arm(sh: V3, to: V3, pole: V3): [V3, V3] {
  const A = BODY.upper, B = BODY.fore, w = sub(to, sh), d = Math.min(A + B - 0.004, Math.max(0.12, Math.hypot(...w))), v = unit(w), cos = (A * A + d * d - B * B) / (2 * A * d), sin = Math.sqrt(Math.max(0, 1 - cos * cos)), n = unit(add(pole, v, -dot(pole, v)));
  return [add(add(sh, v, A * cos), n, A * sin), add(sh, v, d)];
}
export function capsules(s: Stance): Capsule[] {
  const q = angles(s), out: Capsule[] = [], root: V3 = [s.x, s.y, s.z], R = ry(s.yaw), hips = at(root, R, [0, q.hipsY, 0]), H = mul(R, ry(q.hipsYaw)), T = mul(H, mul(rx(q.torso[0]), ry(q.torso[1]))), chest = at(hips, H, BODY.torso), D = mul(T, rx(q.head)), head = at(chest, T, BODY.head);
  const base = { hips: [hips, H], torso: [chest, T], head: [head, D] } as const;
  for (const [zone, bone, a, b, r] of HITBOX.trunk) { const [o, m] = base[bone]; out.push({ zone, a: at(o, m, a), b: at(o, m, b), r }); }
  for (const k of [-1, 1] as const) {
    const leg = k < 0 ? q.legL : q.legR, L = mul(H, mul(rx(leg[0]), rz(leg[1]))), hip = at(hips, H, [BODY.legX * k, 0, 0]), knee = at(hip, L, [0, -BODY.thigh, 0]), K = mul(L, rx(k < 0 ? q.kneeL : q.kneeR)), [toe, heel, foot] = HITBOX.foot;
    out.push({ zone: "legs", a: at(hip, L, [0, -0.06, 0]), b: knee, r: HITBOX.thigh }, { zone: "legs", a: knee, b: at(knee, K, [0, -BODY.shin, 0]), r: HITBOX.shin }, { zone: "legs", a: at(knee, K, heel), b: at(knee, K, toe), r: foot });
    const sh: V3 = [BODY.shoulder[0] * k, BODY.shoulder[1], BODY.shoulder[2]], [el, ha] = arm(sh, aimed(k < 0 ? q.hl : q.hr, q.free, s.kick, s.ladder), k < 0 ? [-0.5, -1, 0.1] : [0.55, -1, 0.15]), S = at(chest, T, sh), E = at(chest, T, el), F = at(chest, T, ha);
    out.push({ zone: "arm", a: S, b: E, r: HITBOX.upper }, { zone: "arm", a: E, b: F, r: HITBOX.fore });
  }
  return out;
}
/** Middle of the head, for bots that aim at it. */
export function headOf(p: Player): V3 { const c = capsules(stanceOf(p, p.lastFire + 9))[0]; return [(c.a[0] + c.b[0]) / 2, (c.a[1] + c.b[1]) / 2, (c.a[2] + c.b[2]) / 2]; }

/** Distance at which a ray (unit direction) enters a capsule, or -1. */
export function rayCapsule(o: V3, d: V3, c: Capsule): number {
  const ba = sub(c.b, c.a), oa = sub(o, c.a), baba = dot(ba, ba), bard = dot(ba, d), baoa = dot(ba, oa), rdoa = dot(d, oa), oaoa = dot(oa, oa), a = baba - bard * bard, b = baba * rdoa - baoa * bard, e = baba * oaoa - baoa * baoa - c.r * c.r * baba, h = b * b - a * e;
  if (a > 1e-9 && h >= 0) { const t = (-b - Math.sqrt(h)) / a, y = baoa + t * bard; if (y > 0 && y < baba) return t > 0 ? t : -1; }
  let best = -1; for (const p of [c.a, c.b]) { const w = sub(o, p), k = dot(w, d), q = k * k - dot(w, w) + c.r * c.r; if (q < 0) continue; const t = -k - Math.sqrt(q); if (t > 0 && (best < 0 || t < best)) best = t; }
  return best;
}
/** Ray against the whole body: the first zone it enters. */
export function hitBody(s: Stance, ox: number, oy: number, oz: number, dx: number, dy: number, dz: number): { t: number; zone: Zone } | null {
  const mx = s.x - ox, my = s.y + 0.9 - oy, mz = s.z - oz, k = mx * dx + my * dy + mz * dz; if (k < -1.4 || mx * mx + my * my + mz * mz - k * k > 1.7) return null; // far away from the body
  let best: { t: number; zone: Zone } | null = null; const o: V3 = [ox, oy, oz], d: V3 = [dx, dy, dz];
  for (const c of capsules(s)) { const t = rayCapsule(o, d, c); if (t > 0 && (!best || t < best.t)) best = { t, zone: c.zone }; }
  return best;
}
