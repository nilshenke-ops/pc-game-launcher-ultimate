// The wreck course in front of the quay: rafts, rotten planks, crane hooks, steam hatches and a bridge that needs a foot on its plate.
// Where everything is depends only on the time of the server and on a few numbers in the state, so that server and browsers work out the same.
export type WreckKind = "still" | "raft" | "rotten" | "lift" | "hook" | "hatch" | "drum" | "bridge";
export interface WreckPart { kind: WreckKind; x: number; y: number; z: number; /** half width and half depth */ hx: number; hz: number; /** how far it moves to both sides, or up */ go?: number; period?: number; phase?: number; /** seconds a hatch is closed */ on?: number; /** rescue point */ cp?: number }
export const WRECK_PARTS: readonly WreckPart[] = [
  { kind: "still", x: 3, y: 0, z: 21.95, hx: 3.6, hz: 1.95, cp: 0 },
  // learning: things that drift
  { kind: "raft", x: 1, y: 0.05, z: 26.6, hx: 1.05, hz: 0.95, go: 1.4, period: 5.4 }, { kind: "still", x: 0.6, y: 0.35, z: 30, hx: 0.75, hz: 0.75 }, { kind: "raft", x: -4, y: 0.35, z: 31.2, hx: 1.05, hz: 0.95, go: 2, period: 6.4 },
  { kind: "still", x: -10.4, y: 0.9, z: 31, hx: 1.9, hz: 1.6, cp: 1 },
  // keep going: planks that give way under your feet
  { kind: "rotten", x: -14.4, y: 0.9, z: 31.7, hx: 0.75, hz: 0.75 }, { kind: "rotten", x: -17.4, y: 0.9, z: 30.4, hx: 0.75, hz: 0.75 }, { kind: "rotten", x: -20.4, y: 0.9, z: 31.7, hx: 0.75, hz: 0.75 }, { kind: "rotten", x: -23.4, y: 1.1, z: 31, hx: 0.75, hz: 0.75 },
  { kind: "still", x: -27.4, y: 1.1, z: 31, hx: 1.7, hz: 1.6, cp: 2 },
  // timing: up with the hoist and from hook to hook
  { kind: "lift", x: -27.4, y: 1.1, z: 34.7, hx: 1.05, hz: 1.05, go: 3.2, period: 8 }, { kind: "hook", x: -23.6, y: 4.3, z: 35.5, hx: 0.95, hz: 0.85, go: 1.4, period: 4.6 }, { kind: "hook", x: -19, y: 4.3, z: 36, hx: 0.95, hz: 0.85, go: 1.4, period: 4.6, phase: 2.3 },
  { kind: "still", x: -14.6, y: 4.3, z: 36, hx: 1.2, hz: 1.2, cp: 3 },
  // rhythm: hatches that open in turn
  { kind: "hatch", x: -11.4, y: 4.3, z: 36, hx: 0.75, hz: 0.85, period: 3.8, on: 2.5 }, { kind: "hatch", x: -8.8, y: 4.3, z: 36, hx: 0.75, hz: 0.85, period: 3.8, on: 2.5, phase: 3.1 }, { kind: "hatch", x: -6.2, y: 4.3, z: 36, hx: 0.75, hz: 0.85, period: 3.8, on: 2.5, phase: 2.4 },
  // everything together: a sweeping beam, a plate for one foot and the bridge it moves
  { kind: "drum", x: -2.6, y: 4.3, z: 36, hx: 2, hz: 2, cp: 4 },
  { kind: "bridge", x: 0.6, y: 4.3, z: 36, hx: 0.8, hz: 0.8 }, { kind: "bridge", x: 2.75, y: 4.3, z: 36, hx: 0.8, hz: 0.8 }, { kind: "still", x: 5.6, y: 4.3, z: 36, hx: 1.5, hz: 1.5 },
];
export const WRECK_START = 0, WRECK_END = WRECK_PARTS.length - 1, DRUM = WRECK_PARTS.findIndex((p) => p.kind === "drum");
export const WRECK = {
  /** a rotten plank: holds so long, is gone until */ holds: 0.85, back: 4.5,
  /** the bridge stays out so long after somebody left the plate */ bridge: 6, plate: { x: -3.7, z: 37.2, r: 0.62 }, bell: { x: 6.3, z: 36.6, r: 1.25 },
  /** the beam on the drum: turns a second, half length, height one jumps over */ beam: 0.75, arm: 1.9, over: 0.36,
  /** everything moves a little faster in later sections */ tempo: [1, 1.07, 1.14, 1.22],
  /** the slide home */ slide: { x0: 4.9, x1: 6.3, z0: 23.6, z1: 34.6, y0: 0.02, y1: 4.3 },
  /** where the quay is open */ gate: [-0.6, 4], sea: -0.75,
  /** marks for the first one of a day, for everybody else, and for every fourth coin */ first: 2, more: 1, most: 4, coins: 4,
} as const;
export const WRECK_COINS: readonly { x: number; y: number; z: number }[] = [[1, 1.2, 26.6], [-4, 1.6, 31.2], [-14.4, 2.1, 31.7], [-20.4, 2.1, 31.7], [-29, 2.1, 29.6], [-21.3, 5.6, 35.8], [-8.8, 5.5, 36], [-1, 5.4, 34.4]].map(([x, y, z]) => ({ x, y, z }));
export interface WreckState { /** which planks gave way, and when */ fell: Record<string, number>; /** the bridge is out until */ bridge: number; coins: number[]; run: Record<string, { at: number; cp: number }>; done: { pid: string; s: number }[]; best?: { name: string; s: number } }
export const newWreck = (best?: WreckState["best"]): WreckState => ({ fell: {}, bridge: 0, coins: [], run: {}, done: [], ...(best ? { best } : {}) });

export interface Pose { x: number; y: number; z: number; on: boolean }
const wave = (t: number) => Math.sin(t * Math.PI * 2), smooth = (k: number) => k * k * (3 - 2 * k);
/** Where part `i` is at the time `t` of the server. */
export function poseAt(i: number, t: number, w: Pick<WreckState, "fell" | "bridge">, tempo: number, out: Pose): Pose {
  const p = WRECK_PARTS[i]; out.x = p.x; out.y = p.y; out.z = p.z; out.on = true;
  const u = p.period ? (t * tempo + (p.phase ?? 0)) / p.period : 0;
  if (p.kind === "raft") out.x += p.go! * wave(u);
  else if (p.kind === "hook") { const s = wave(u); out.x += p.go! * s; out.y += 0.22 * s * s; }
  else if (p.kind === "lift") { const k = u - Math.floor(u); out.y += p.go! * (k < 0.2 ? 0 : k < 0.5 ? smooth((k - 0.2) / 0.3) : k < 0.7 ? 1 : 1 - smooth((k - 0.7) / 0.3)); }
  else if (p.kind === "hatch") out.on = (u - Math.floor(u)) * p.period! < p.on!;
  else if (p.kind === "bridge") out.on = t < w.bridge;
  else if (p.kind === "rotten") { const f = w.fell[i]; if (f !== undefined && t > f) { const d = t - f - WRECK.holds; if (d > 0 && t - f < WRECK.back) { out.y -= 7 * d * d; out.on = d < 0.3; } } }
  return out;
}
const P: Pose = { x: 0, y: 0, z: 0, on: true };
/** The part under somebody's feet, or -1. */
export function partAt(t: number, w: Pick<WreckState, "fell" | "bridge">, tempo: number, x: number, y: number, z: number, near = 0.12): number {
  for (let i = 0; i < WRECK_PARTS.length; i++) { const p = WRECK_PARTS[i]; if (Math.abs(z - p.z) > p.hz) continue; poseAt(i, t, w, tempo, P); if (P.on && Math.abs(x - P.x) <= p.hx && Math.abs(y - P.y) < near) return i; }
  return -1;
}
/** Height of the course below a point, or -100. */
export function wreckGround(t: number, w: Pick<WreckState, "fell" | "bridge">, tempo: number, x: number, z: number, y: number): number {
  let best = -100; for (let i = 0; i < WRECK_PARTS.length; i++) { const p = WRECK_PARTS[i]; if (Math.abs(z - p.z) > p.hz) continue; poseAt(i, t, w, tempo, P); if (P.on && Math.abs(x - P.x) <= p.hx && P.y <= y && P.y > best) best = P.y; } return best;
}
/** Angle of the beam. */
export const beamAt = (t: number, tempo: number) => (t * WRECK.beam * tempo) % (Math.PI * 2);
/** Does the beam sweep over somebody? Then the way it pushes. */
export function beamHits(t: number, tempo: number, b: { x: number; y: number; z: number }): { x: number; z: number } | null {
  const d = WRECK_PARTS[DRUM], dx = b.x - d.x, dz = b.z - d.z, a = beamAt(t, tempo), c = Math.cos(a), s = Math.sin(a), along = dx * c + dz * s, side = -dx * s + dz * c;
  if (b.y > d.y + WRECK.over || b.y < d.y - 0.3 || Math.abs(along) > WRECK.arm + 0.2 || Math.abs(along) < 0.3 || Math.abs(side) > 0.33) return null;
  const k = Math.sign(along); return { x: -s * k, z: c * k };
}
