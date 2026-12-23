// Orders of the creditor (one per round) and feats (kept on the device). Percentages refer to the bill.
import type { GameId } from "./balance";

export interface Result { game: GameId; amount: number; factor: number; profit: number; pick: number; share: number; tags: string[] }
export interface Quest {
  id: string; section: number; level: 0 | 1 | 2; games?: GameId[]; goal: number;
  /** win: count matching wins · streak: … in a row · lose: losses in a row · wager: percent of the bill staked in total · single: one stake */
  kind: "win" | "streak" | "lose" | "wager" | "single";
  share?: number; factor?: number; picks?: number[]; tag?: string; /** a returned stake counts too */ even?: boolean;
}
const q = (section: number, id: string, level: 0 | 1 | 2, kind: Quest["kind"], goal: number, o: Partial<Quest> = {}): Quest => ({ id, section, level, kind, goal, ...o });

export const QUESTS: Quest[] = [
  q(0, "natural", 1, "win", 1, { games: ["craps"], tag: "natural" }),
  q(0, "tailwind", 0, "streak", 3),
  q(0, "fullturn", 1, "win", 3, { games: ["helm"], share: 0.1 }),
  q(0, "redtide", 0, "win", 1, { games: ["roulette"], picks: [37], share: 0.1 }),
  q(0, "treasure", 2, "win", 1, { games: ["slots"], factor: 8 }),
  q(0, "grandpa", 2, "win", 1, { games: ["crabs"], picks: [4] }),
  q(0, "coldfish", 1, "win", 1, { games: ["blackjack"], tag: "low" }),
  q(0, "bigfin", 0, "single", 1, { share: 0.4 }),
  q(0, "regular", 0, "wager", 250),
  q(0, "fisherman", 1, "streak", 2, { games: ["blackjack"] }),

  q(1, "pressure", 1, "win", 1, { games: ["boiler"], factor: 3 }),
  q(1, "coolhead", 0, "streak", 2, { games: ["boiler"], factor: 1.5 }),
  q(1, "pearl", 2, "win", 1, { games: ["cannon"], picks: [2] }),
  q(1, "bottom", 1, "win", 1, { games: ["depth"], factor: 5 }),
  q(1, "crossing3", 1, "win", 2, { games: ["crossing"], factor: 1.5 }),
  q(1, "farshore", 2, "win", 1, { games: ["crossing"], factor: 3 }),
  q(1, "threepearls", 1, "win", 1, { games: ["keno"], factor: 4 }),
  q(1, "edge", 2, "win", 1, { games: ["plinko"], factor: 3.5 }),
  q(1, "tailwind4", 2, "streak", 4),
  q(1, "steamer", 0, "wager", 300),

  q(2, "stoneface", 2, "win", 1, { games: ["poker"], tag: "nohold", even: true }),
  q(2, "goodhand", 1, "win", 1, { games: ["poker"], factor: 2 }),
  q(2, "defuser", 1, "win", 1, { games: ["mines"], factor: 5 }),
  q(2, "krakenfood", 0, "lose", 3, { games: ["tower"], share: 0.03 }),
  q(2, "upstairs", 1, "win", 1, { games: ["tower"], factor: 3 }),
  q(2, "patience", 1, "win", 2, { games: ["craps"], tag: "point" }),
  q(2, "abyss", 2, "win", 1, { games: ["depth"], factor: 10 }),
  q(2, "marathon", 2, "win", 1, { games: ["crossing"], factor: 4 }),
  q(2, "lastlid", 2, "win", 1, { games: ["chests"], factor: 2.9 }),
  q(2, "bigwheel", 0, "wager", 150, { games: ["helm"] }),

  q(3, "crewlove", 0, "streak", 2, { games: ["baccarat"], picks: [0] }),
  q(3, "onnumber", 2, "win", 1, { games: ["roulette"], factor: 36 }),
  q(3, "doubled", 1, "win", 1, { games: ["blackjack"], tag: "double" }),
  q(3, "rooftop", 2, "win", 1, { games: ["tower"], factor: 7 }),
  q(3, "minefield", 1, "win", 1, { games: ["mines"], tag: "tenmines" }),
  q(3, "nerves", 2, "win", 1, { games: ["mines"], factor: 15 }),
  q(3, "pearlluck", 1, "win", 1, { games: ["keno"], factor: 4, share: 0.03 }),
  q(3, "boilerten", 2, "win", 1, { games: ["boiler"], factor: 8 }),
  q(3, "bullseye", 1, "win", 1, { games: ["cannon"], picks: [2] }),
  q(3, "tailwind5", 2, "streak", 5),
  q(3, "whale", 0, "single", 1, { share: 0.55 }),
];
export const questById = (id: string) => QUESTS.find((x) => x.id === id);

export interface QuestState { id: string; progress: number; done: boolean }
/** Stakes count when they are placed. */
export function questBet(s: QuestState, game: GameId, share: number): number {
  const d = questById(s.id);
  if (!d || s.done || (d.games && !d.games.includes(game))) return s.progress;
  if (d.kind === "wager") return Math.min(d.goal, s.progress + share * 100);
  if (d.kind === "single" && share >= d.share! - 1e-9) return d.goal;
  return s.progress;
}
export function questResult(s: QuestState, r: Result): number {
  const d = questById(s.id);
  if (!d || s.done || (d.games && !d.games.includes(r.game))) return s.progress;
  const won = r.factor > 1 || (!!d.even && r.factor === 1), share = r.share + 1e-9 >= (d.share ?? 0);
  const fits = won && share && r.factor + 1e-9 >= (d.factor ?? 0) && (!d.picks || d.picks.includes(r.pick)) && (!d.tag || r.tags.includes(d.tag));
  if (d.kind === "win") return s.progress + (fits ? 1 : 0);
  if (d.kind === "streak") return fits ? s.progress + 1 : r.factor === 1 ? s.progress : 0;
  if (d.kind === "lose") return r.factor < 1 && share ? s.progress + 1 : won ? 0 : s.progress;
  return s.progress;
}

/** Feats: small lasting medals, kept on the device. */
export const FEATS = [
  "firstWin", "allGames", "jackpot40", "royal", "exact28", "number36", "pearl12", "boiler20", "tower8", "crossing10", "mines50", "chests5",
  "streak5", "quest1", "quest10", "questAllSections", "nochorelife", "chores20", "carry", "pawnAll", "redeem", "hoops10", "peak",
  "section2", "section3", "section4", "saved", "rich", "sunk", "secret", "endless15", "million", "billion", "photo5", "emptybox", "rewind",
] as const;
export type FeatId = (typeof FEATS)[number];
