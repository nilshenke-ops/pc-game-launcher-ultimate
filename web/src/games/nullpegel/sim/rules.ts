// What a mode plays by. Everything the custom game can change lies here, too.
import type { GrenadeId, WeaponId } from "./data";
import type { Mode, Side } from "./game";

export interface Rules {
  /** people per side at the start */ def: number; att: number;
  /** rounds to win, rounds until the sides change (0 = never), what happens at an even score */ target: number; half: number; even: "overtime" | "draw" | "last";
  /** money */ start: number; max: number; win: number; winGoal: number; loss: number; lossStep: number; lossMax: number; /** share of the reward per kill */ reward: number;
  /** seconds */ buy: number; round: number; fuse: number;
  /** vest, helmet and tool for free */ armour: boolean; /** only hits on the head count */ headOnly: boolean; ammo: boolean; friendly: boolean; flood: boolean; /** who is out may go on as a bot of the own side */ takeover: boolean;
  /** stations in play */ sites: "AB" | "A" | "B";
}
const BASE: Rules = { def: 5, att: 5, target: 13, half: 12, even: "overtime", start: 800, max: 16000, win: 3250, winGoal: 3500, loss: 1400, lossStep: 500, lossMax: 3400, reward: 1, buy: 15, round: 115, fuse: 40, takeover: true, armour: false, headOnly: false, ammo: false, friendly: false, flood: true, sites: "AB" };
const FREE: Rules = { ...BASE, start: 16000, round: 600, target: 0, half: 0 };
export const RULES: Record<Mode, Rules> = {
  match: BASE, premier: BASE, short: { ...BASE, target: 7, half: 6 },
  casual: { ...BASE, target: 8, half: 7, even: "last", start: 1000, max: 10000, win: 2700, winGoal: 2700, loss: 2400, lossStep: 0, lossMax: 2400, reward: 0.5, armour: true },
  duo: { ...BASE, def: 2, att: 2, target: 9, half: 8, max: 8000, buy: 10, round: 90, sites: "A" },
  retake: { ...BASE, def: 4, att: 3, target: 8, half: 0, even: "last", buy: 7, flood: false },
  rescue: { ...BASE, target: 8, half: 7, even: "last", flood: false },
  storm: { ...BASE, def: 3, att: 3, target: 8, half: 0, even: "last", buy: 6, round: 40, flood: false, takeover: false },
  dm: FREE, heads: { ...FREE, headOnly: true }, team: FREE, ladder: FREE, train: { ...FREE, ammo: true }, custom: { ...BASE, target: 7, half: 6 },
};
/** Matches that change a rating. */
export const RATED: Mode[] = ["match", "premier"];
/** Limits of the custom game: smallest, largest, step. */
export const RANGE = { def: [1, 5, 1], att: [1, 5, 1], target: [1, 16, 1], start: [0, 16000, 200], max: [800, 16000, 800], buy: [3, 45, 1], round: [30, 300, 5], fuse: [15, 90, 5] } as const;
/** Rules from another device or from the memory of the browser: only what makes sense. */
export function cleanRules(x: unknown): Partial<Rules> {
  const o = (x && typeof x === "object" ? x : {}) as Record<string, unknown>, out: Record<string, unknown> = {};
  for (const [k, [lo, hi]] of Object.entries(RANGE)) { const v = o[k]; if (typeof v === "number" && Number.isFinite(v)) out[k] = Math.min(hi, Math.max(lo, Math.round(v))); }
  for (const k of ["armour", "headOnly", "ammo", "friendly", "flood", "takeover"]) if (typeof o[k] === "boolean") out[k] = o[k];
  if (o.sites === "A" || o.sites === "B" || o.sites === "AB") out.sites = o.sites; if (o.even === "overtime" || o.even === "draw" || o.even === "last") out.even = o.even;
  if (typeof out.target === "number") out.half = Math.max(1, out.target - 1); return out as Partial<Rules>;
}

/** Retake: three of these to choose from before every round. */
export interface Card { de: string; en: string; w?: WeaponId; s?: WeaponId; n: GrenadeId[]; kit?: boolean; bare?: boolean }
export const CARDS: Record<Side, Card[]> = {
  0: [{ de: "Gewehr", en: "Rifle", w: "lotse", n: ["blitz"] }, { de: "Leise", en: "Quiet", w: "lotse_s", n: ["nebel"] }, { de: "Werkzeug", en: "Tool", w: "seeschwalbe", n: ["nebel", "blitz"], kit: true }, { de: "Weitschuss", en: "Long range", w: "leuchtturm", n: [] }, { de: "Nahkampf", en: "Close quarters", w: "schott", n: ["blitz", "blitz"] }, { de: "Bojen", en: "Buoys", w: "barkasse", n: ["nebel", "blitz", "spreng", "brand"] }, { de: "Pistole", en: "Pistol", s: "anker", n: ["nebel", "blitz", "blitz"], kit: true }],
  1: [{ de: "Gewehr", en: "Rifle", w: "brecher", n: ["brand"] }, { de: "Zielrohr", en: "Telescope", w: "harpune", n: ["blitz"] }, { de: "Weitschuss", en: "Long range", w: "leuchtturm", n: [] }, { de: "Bojen", en: "Buoys", w: "stint", n: ["brand", "spreng", "nebel", "blitz"] }, { de: "Nahkampf", en: "Close quarters", w: "kescher", n: ["blitz", "brand"] }, { de: "Dauerfeuer", en: "Machine gun", w: "nebelhorn", n: [] }, { de: "Hinterhalt", en: "Ambush", w: "schwarm", n: ["brand", "spreng"] }],
};
/** Storm run: the same sets for both sides, so nobody has an advantage. */
export const STORM_CARDS: Card[] = [{ de: "Brecher", en: "Brecher", w: "brecher", n: ["blitz"] }, { de: "Lotse", en: "Lotse", w: "lotse", n: ["nebel"] }, { de: "Zielrohr", en: "Telescope", w: "harpune", n: ["blitz"] }, { de: "Weitschuss", en: "Long range", w: "leuchtturm", n: ["nebel"] }, { de: "Schrot", en: "Shotgun", w: "schott", n: ["blitz", "blitz"] }, { de: "Schnellfeuer", en: "Rapid fire", w: "barkasse", n: ["nebel", "blitz", "spreng"] }, { de: "Feuer", en: "Fire", w: "kescher", n: ["brand", "spreng"] }];
