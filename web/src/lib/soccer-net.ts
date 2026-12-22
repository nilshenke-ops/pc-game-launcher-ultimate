// Kopfball-Fußball between two devices (3.213): blue's device runs the match, red's device shows it without waiting. Every
// packet from blue tells how far red's own key presses had already been counted; red repeats the rest on its own screen.
import { soStep, type So, type SoIn } from "./soccer";

export interface KeyLog { t: number; k: SoIn }
export const NO_KEYS: SoIn = { left: false, right: false, jump: false };
export const addKeys = (log: KeyLog[], t: number, k: SoIn): KeyLog[] => [...log.filter((x, i) => x.t > t - 1500 || i === log.length - 1), { t, k: { ...k } }];
export const keysAt = (log: KeyLog[], t: number): SoIn => { let k = NO_KEYS; for (const x of log) { if (x.t > t) break; k = x.k; } return k; };
/** The match `ms` milliseconds after the packet: blue keeps its keys, red's keys come from the log. Goals only count from blue. */
export function soCatchUp(s: So, blue: SoIn, log: KeyLog[], now: number, ms: number): So {
  const n = structuredClone(s), dt = 1 / 120, sc: [number, number] = [s.score[0], s.score[1]];
  for (let t = now - Math.min(300, Math.max(0, ms)); t < now; t += 1000 * dt) { const r = soStep(n, [blue, keysAt(log, t)], dt); n.score = [...sc]; if (r.goal !== null) { n.pause = 0.05; break; } }
  return n;
}
