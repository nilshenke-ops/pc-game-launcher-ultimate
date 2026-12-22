// Air-Hockey between two devices (3.213). Each player's own half is calculated on their own device, so the own paddle always
// hits the puck exactly where you see it, however long the line is. The puck changes hands at the centre line:
//   own – whose device moves the puck right now; ep – counts every change of hands and every goal. The higher ep is right;
//   if both sides claim the puck at the same moment, player 0 gets it. Every packet carries the whole state: a lost one does no harm.
import { AH, ahNew, ahStep, type Ah, type Vec } from "./minigames2";

export interface Hn { m: number; g: number; ep: number; own: 0 | 1; puck: Vec; v: Vec; score: [number, number]; pause: number }
export const HN_PAUSE = 1.1;
const AWAY: Vec = { x: -500, y: -500 }, STILL: Vec = { x: 0, y: 0 };
export function hnNew(m: number, g: number): Hn { const a = ahNew(1); return { m, g, ep: 0, own: 0, puck: a.puck, v: a.v, score: [0, 0], pause: 0 }; }
export const hnOver = (s: Hn) => s.score[0] >= s.g || s.score[1] >= s.g;

/** One step on the device of player `me`; only the own paddle can hit. */
export function hnStep(s: Hn, me: 0 | 1, pad: Vec | null, pv: Vec, dt: number): { s: Hn; goal: 0 | 1 | 2; hit: boolean; wall: boolean } {
  const quiet = { s, goal: 0 as const, hit: false, wall: false };
  if (hnOver(s)) return quiet;
  if (s.pause > 0) return { ...quiet, s: { ...s, pause: Math.max(0, s.pause - dt) } };
  const p = pad ?? AWAY, w: Ah = { puck: s.puck, v: s.v, p1: me === 0 ? p : AWAY, v1: me === 0 ? pv : STILL, p2: me === 1 ? p : AWAY, v2: me === 1 ? pv : STILL, score: s.score, serve: 1 };
  const r = ahStep(w, dt), mine = s.own === me;
  if (r.goal) {
    if (!mine) return quiet; // only the device that holds the puck decides about goals
    return { s: { ...s, puck: r.s.puck, v: r.s.v, score: r.s.score, ep: s.ep + 1, own: r.goal === 1 ? 1 : 0, pause: HN_PAUSE }, goal: r.goal, hit: r.hit, wall: r.wall };
  }
  const n: Hn = { ...s, puck: r.s.puck, v: r.s.v };
  if (!mine) { if (r.hit) { n.own = me; n.ep++; } } // reached it across the line before the other side passed it on
  else if (me === 0 ? n.puck.y < AH.h / 2 && n.v.y <= 0 : n.puck.y > AH.h / 2 && n.v.y >= 0) { n.own = me === 0 ? 1 : 0; n.ep++; }
  return { s: n, goal: 0, hit: r.hit, wall: r.wall };
}

/** Takes over what the other device says, if it knows better. `lag` (seconds) makes up for the time the packet needed. */
export function hnMerge(s: Hn, o: Hn, me: 0 | 1, lag: number): { s: Hn; took: boolean; fresh: boolean; goal: 0 | 1 | 2 } {
  const no = { s, took: false, fresh: false, goal: 0 as const };
  if (!hnValid(o) || o.m < s.m) return no;
  const fresh = o.m > s.m;
  const better = fresh || o.ep > s.ep || (o.ep === s.ep && (o.own !== s.own ? o.own === 0 : s.own !== me));
  if (!better) return no;
  const goal = fresh ? 0 : o.score[0] > s.score[0] ? 1 : o.score[1] > s.score[1] ? 2 : 0;
  let n: Hn = { ...o, puck: { ...o.puck }, v: { ...o.v }, score: [...o.score] };
  for (let t = 0; t < lag - 1e-6; t += 1 / 120) { const r = hnStep({ ...n, own: me === 0 ? 1 : 0 }, me, null, STILL, 1 / 120).s; n = { ...n, puck: r.puck, v: r.v, pause: r.pause }; }
  return { s: n, took: true, fresh, goal };
}
const num = (x: unknown) => typeof x === "number" && Number.isFinite(x);
export const hnValid = (o: Hn) => !!o && num(o.m) && num(o.g) && num(o.ep) && (o.own === 0 || o.own === 1) && num(o.puck?.x) && num(o.puck?.y) && num(o.v?.x) && num(o.v?.y) && Array.isArray(o.score) && num(o.score[0]) && num(o.score[1]) && num(o.pause);
