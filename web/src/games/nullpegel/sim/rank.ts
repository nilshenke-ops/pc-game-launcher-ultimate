// Ratings: one number for Premier, a rank with 18 steps per map for the competitive mode, and the number per round.
import { RATING } from "./data";
import type { BotLevel } from "./data";

export type Ladder = "prem" | "comp";
/** Share of the wins one can expect against this opponent. */
export const chance = (mine: number, foe: number, l: Ladder) => 1 / (1 + 10 ** ((foe - mine) / RATING[l].spread));
/** Change after a match: `got` = 1 win, 0.5 draw, 0 defeat; `n` = matches so far (the first ones count double). Never below zero. */
export function change(mine: number, foe: number, got: number, n: number, l: Ladder): number {
  const R = RATING[l], d = Math.round(R.step * (n < R.quick ? 2 : 1) * (got - chance(mine, foe, l))); return Math.max(-mine, d);
}
export const botRating = (lvl: BotLevel, l: Ladder) => RATING[l].bots[lvl];
/** Step 1 to 18. */
export const stepOf = (points: number) => Math.min(18, Math.max(1, Math.floor(points / 100) + 1));
export const STEP_NAMES: [string, string][] = [["Schlick", "Silt"], ["Priel", "Creek"], ["Deich", "Dyke"], ["Flut", "Tide"], ["Sturm", "Storm"], ["Nullpegel", "Zero mark"]];
export const stepName = (s: number, en = false) => `${STEP_NAMES[Math.floor((s - 1) / 3)][en ? 1 : 0]} ${["I", "II", "III"][(s - 1) % 3]}`;
/** Colour band of the Premier number, 0 to 6. */
export const bandOf = (r: number) => Math.min(6, Math.floor(r / RATING.prem.band));

export interface RoundSum { rounds: number; kills: number; deaths: number; dmg: number; /** rounds with a kill, an assist or survival */ use: number }
/** One number per round: 1.00 is an average player of this game. Four parts, each compared with the average. */
export function parts(s: RoundSum) { const n = Math.max(1, s.rounds), A = RATING.mean; return { kills: s.kills / n / A.kills, dmg: s.dmg / n / A.dmg, alive: Math.max(0, 1 - s.deaths / n) / A.alive, use: s.use / n / A.use }; }
export function worth(s: RoundSum): number { if (!s.rounds) return 0; const p = parts(s), W = RATING.weight; return Math.round((p.kills * W.kills + p.dmg * W.dmg + p.alive * W.alive + p.use * W.use) * 100) / 100; }
