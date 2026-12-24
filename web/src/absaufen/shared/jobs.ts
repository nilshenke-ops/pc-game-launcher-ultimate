// The handiwork of the jobs. The server deals every move and judges it; the page only draws it with the same needle.
import { JOBS, JOB_TIME, type ChoreId } from "./balance";
import { hallY } from "./level";
import type { JobStep } from "./protocol";

/** Where the needle stands, 0 … 1. It swings evenly slowed at both ends. */
export const needle = (kind: ChoreId, from: number, at: number) => 0.5 - 0.5 * Math.cos((Math.max(0, at - from) * 2 * Math.PI) / (JOBS[kind].period ?? 2));
/** Directions on offer: 0 left, 1 up, 2 right, 3 down */
export const KEYS_OF: Record<number, number[]> = { 2: [0, 2], 3: [0, 1, 2], 4: [0, 1, 2, 3] };
/** Pipes: shape 0 is straight and fits after half a turn too, shape 1 is a bend. */
export const pipeFits = (shape: number, turn: number) => (shape === 0 ? turn % 2 === 0 : turn % 4 === 0);

export function dealStep(kind: ChoreId, n: number, now: number, rnd: () => number, last?: number): JobStep {
  const j = JOBS[kind], s: JobStep = { n, of: j.n, from: now }, pick = (c: number) => Math.floor(rnd() * c);
  if (j.way === "dir" || j.way === "tilt") {
    const keys = KEYS_OF[j.keys!];
    s.want = keys[pick(keys.length)];
    if (keys.length > 2 && s.want === last) s.want = keys[(keys.indexOf(s.want) + 1 + pick(keys.length - 1)) % keys.length];
  } else if (j.way === "beat") s.mid = Math.round((j.zone! + 0.05 + rnd() * (0.9 - 2 * j.zone!)) * 100) / 100;
  else if (j.way === "turn") { s.want = pick(2); s.turn = s.want ? 1 + pick(3) : 1; }
  else s.want = n % 2 ? 2 : 0;
  return s;
}

/** "ok" = one move further, "slip" = wrong, "more" = turned but not there yet, "" = does not count */
export function judge(kind: ChoreId, s: JobStep, k: number, at: number): "ok" | "slip" | "more" | "" {
  const j = JOBS[kind];
  if (at < s.from) return "";
  switch (j.way) {
    case "crank": return k === s.want ? "ok" : "";
    case "beat": return k !== 4 ? "" : Math.abs(needle(kind, s.from, at) - s.mid!) <= j.zone! + 0.02 ? "ok" : "slip";
    case "turn":
      if (k === 1 || k === 3) return "";
      s.turn = (s.turn! + (k === 0 ? 3 : 1)) % 4;
      return pipeFits(s.want!, s.turn) ? "ok" : "more";
    case "tilt": return k !== 0 && k !== 2 ? "" : k === (s.want === 0 ? 2 : 0) ? "ok" : "slip";
    default: return !KEYS_OF[j.keys!].includes(k) ? "" : k === s.want ? "ok" : "slip";
  }
}
export const tooLate = (kind: ChoreId, s: JobStep, now: number) => JOBS[kind].way === "tilt" && now > s.from + JOBS[kind].limit! + JOB_TIME.grace;

/** Where the jellyfish of a swarm float: everybody works out the same places from the clock. */
export function jellies(from: number, deck: number, count: number, at: number): { x: number; y: number; z: number }[] {
  return Array.from({ length: count }, (_, i) => {
    const a = from * 1.7 + i * 2.399, t = at - from, lane = ((i + 0.5) / count) * 36 - 18;
    return { x: Math.max(-19, Math.min(19, lane + Math.sin(a + t * 0.33) * 2.1)), y: hallY(deck) + 1.15 + Math.sin(a * 2 + t * 0.9) * 0.3, z: Math.sin(a * 3 + t * 0.21) * 10 };
  });
}
