// Orders of the creditor (one per round) and feats (kept on the device). Percentages refer to the bill.
import { GAME_IDS, type GameId } from "./balance";

export interface Result { game: GameId; amount: number; factor: number; profit: number; pick: number; share: number; tags: string[] }
export interface Quest {
  id: string; section: number; level: 0 | 1 | 2; games?: GameId[]; goal: number;
  /** win: count matching wins · streak: … in a row · lose: losses in a row · profit: percent of the bill won, added up ·
   *  wager: percent of the bill staked, added up · single: count stakes of at least `share` */
  kind: "win" | "streak" | "lose" | "profit" | "wager" | "single";
  share?: number; factor?: number; picks?: number[]; tag?: string;
}
const q = (section: number, id: string, level: 0 | 1 | 2, kind: Quest["kind"], goal: number, o: Partial<Quest> = {}): Quest => ({ id, section, level, kind, goal, ...o });
/** Red at the roulette table, asked for as one pick. */
export const RED = 37;

/** The level sets the reward. It follows the measured chance to manage the order in one round, see tests/quests.test.ts. */
export const QUESTS: Quest[] = [
  q(0, "natural", 0, "win", 1, { games: ["craps"], tag: "natural" }),
  q(0, "tailwind", 0, "streak", 3),
  q(0, "fullturn", 1, "win", 3, { games: ["helm"], share: 0.1 }),
  q(0, "redtide", 0, "win", 2, { games: ["roulette"], picks: [RED], share: 0.12 }),
  q(0, "treasure", 2, "win", 1, { games: ["slots"], factor: 8 }),
  q(0, "grandpa", 1, "win", 1, { games: ["crabs"], picks: [4] }),
  q(0, "generous", 0, "wager", 150),
  q(0, "steadyhand", 1, "streak", 3, { games: ["blackjack"] }),
  q(0, "bigfish", 0, "single", 2, { share: 0.55 }),
  q(0, "bluff", 1, "win", 1, { games: ["blackjack"], tag: "low" }),

  q(1, "sounding", 2, "profit", 50, { games: ["depth"] }),
  q(1, "tailwind2", 1, "streak", 4),
  q(1, "generous2", 0, "wager", 170),
  q(1, "bigfish2", 0, "single", 3, { share: 0.3 }),
  q(1, "safeclaws", 1, "streak", 2, { games: ["crossing"], factor: 2.5 }),
  q(1, "outside", 2, "win", 1, { games: ["plinko"], factor: 3.5 }),
  q(1, "boilerpressure", 1, "win", 1, { games: ["boiler"], factor: 8 }),
  q(1, "cannonfodder", 2, "streak", 3, { games: ["cannon"], share: 0.05 }),
  q(1, "pearldiver", 1, "wager", 50, { games: ["keno"] }),

  q(2, "tailwind3", 2, "streak", 5),
  q(2, "newcards", 1, "win", 1, { games: ["poker"], tag: "nohold", factor: 2 }),
  q(2, "minesweeper", 1, "win", 1, { games: ["mines"], factor: 10 }),
  q(2, "generous3", 0, "wager", 180),
  q(2, "rushhour", 0, "win", 1, { games: ["crossing"], factor: 4 }),
  q(2, "onpoint", 1, "win", 2, { games: ["craps"], tag: "point" }),
  q(2, "spinner", 0, "wager", 60, { games: ["helm"] }),
  q(2, "bigfish3", 0, "single", 3, { share: 0.35 }),
  q(2, "armwrestling", 2, "lose", 4, { games: ["tower"], share: 0.05 }),
  q(2, "deeplook", 1, "win", 1, { games: ["depth"], factor: 8 }),

  q(3, "krakenbroke", 2, "profit", 50, { games: ["blackjack"] }),
  q(3, "generous4", 0, "wager", 185),
  q(3, "pearlchain", 1, "profit", 30, { games: ["keno"] }),
  q(3, "deflated", 2, "lose", 4, { games: ["plinko"] }),
  q(3, "bigfish4", 1, "single", 3, { share: 0.45 }),
  q(3, "vortex", 0, "wager", 50, { games: ["roulette"] }),
  q(3, "nohesitation", 1, "wager", 60, { games: ["crossing"] }),
  q(3, "tailwind4", 2, "streak", 5, { share: 0.05 }),
  q(3, "goodtiming", 1, "streak", 4, { games: ["boiler"], share: 0.05 }),
  q(3, "towerlord", 2, "streak", 3, { games: ["tower"], factor: 2 }),
  q(3, "defused", 2, "streak", 3, { games: ["mines"], factor: 2 }),
  q(3, "badluck", 2, "lose", 4, { games: ["cannon"], share: 0.05 }),
  q(3, "crabwhisperer", 1, "streak", 2, { games: ["crabs"], share: 0.05 }),
];
export const questById = (id: string) => QUESTS.find((x) => x.id === id);
/** These count in percent of the bill. */
export const questInPercent = (d: Quest) => d.kind === "wager" || d.kind === "profit";

export interface QuestState { id: string; progress: number; done: boolean }
const EPS = 1e-9;
const here = (d: Quest | undefined, s: QuestState, game: GameId): d is Quest => !!d && !s.done && (!d.games || d.games.includes(game));
/** Stakes count when they are placed. */
export function questBet(s: QuestState, game: GameId, share: number): number {
  const d = questById(s.id);
  if (!here(d, s, game)) return s.progress;
  if (d.kind === "wager") return Math.min(d.goal, s.progress + share * 100);
  if (d.kind === "single" && share >= d.share! - EPS) return s.progress + 1;
  return s.progress;
}
/** Results count for the whole crew. In a row means: a result the other way breaks it, a returned stake or one that is too small does not. */
export function questResult(s: QuestState, r: Result): number {
  const d = questById(s.id);
  if (!here(d, s, r.game)) return s.progress;
  const won = r.factor > 1, lost = r.factor < 1, share = r.share + EPS >= (d.share ?? 0);
  const fits = won && r.factor + EPS >= (d.factor ?? 0) && (!d.picks || d.picks.includes(r.pick)) && (!d.tag || r.tags.includes(d.tag));
  if (!share) return s.progress;
  switch (d.kind) {
    case "win": return s.progress + (fits ? 1 : 0);
    case "streak": return lost || (won && !fits) ? 0 : fits ? s.progress + 1 : s.progress;
    case "lose": return won ? 0 : lost ? s.progress + 1 : s.progress;
    case "profit": return r.profit > 0 ? Math.min(d.goal, s.progress + (r.share * 100 * r.profit) / Math.max(1, r.amount)) : s.progress;
    default: return s.progress;
  }
}

/** Feats: one per order, five for chips won over all trips, four endings and five secrets. The server grants them, the device keeps them. */
export const CHIP_FEATS = [["chips1", 1e6], ["chips2", 1e7], ["chips3", 1e8], ["chips4", 1e9], ["chips5", 1e10]] as const;
export const SECRET_FEATS = ["dry", "pawnCrew", "dance6", "gull2", "zero"] as const;
export const OTHER_FEATS = [...CHIP_FEATS.map(([id]) => id), "saved", "rich", "sunk", "secret", ...SECRET_FEATS] as const;
export type OtherFeat = (typeof CHIP_FEATS)[number][0] | "saved" | "rich" | "sunk" | "secret" | (typeof SECRET_FEATS)[number];
export type FeatId = string;
export const questFeat = (id: string): FeatId => `quest:${id}`;
/** One for every table: win so many times there on one trip. */
export const GAME_WINS = 5;
export const gameFeat = (g: GameId): FeatId => `game:${g}`;
export const FEATS: FeatId[] = [...GAME_IDS.map(gameFeat), ...QUESTS.map((x) => questFeat(x.id)), ...OTHER_FEATS];
export const isSecret = (id: FeatId) => (SECRET_FEATS as readonly string[]).includes(id);
