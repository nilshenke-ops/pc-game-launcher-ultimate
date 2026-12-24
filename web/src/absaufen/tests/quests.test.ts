// How often a crew manages each order in one round. The dice, cards and wheels are the real modules; walking and thinking
// are lost time. Three people who have a bill to pay: one of them goes for the order with every second game, the rest plays
// what it likes and does jobs.
import { writeFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { chorePay, MARKS, WAGES, tableLimit, type GameId } from "../shared/balance";
import { questBet, QUESTS, questResult, type Quest, type QuestState } from "../shared/quests";
import type { Rng } from "../server/rng";
import { playFull, type Wish } from "./play";
import { seededRng } from "./helpers";

vi.setConfig({ testTimeout: 90_000 });
const LIKED: [GameId, Wish & { note?: number }][] = [["roulette", { pick: 37 }], ["craps", {}], ["baccarat", { pick: 0 }], ["cannon", { pick: 0 }], ["blackjack", {}], ["helm", {}], ["dice", { pick: 0 }], ["boiler", { stop: 1.6 }]];
/** How somebody plays who has read the order. */
function plan(d: Quest): Wish {
  switch (d.games?.[0]) {
    case "roulette": return { pick: 37 };
    case "crabs": return { pick: d.picks?.[0] ?? 0 };
    case "cannon": return { pick: 0 };
    case "depth": return { pick: d.factor ? Math.floor(97 / d.factor) : 45 };
    case "crossing": return { stop: d.factor ? (d.factor >= 4 ? 9 : 6) : 3 };
    case "plinko": return { pick: 1 };
    case "boiler": return { stop: d.factor ?? 1.4 };
    case "keno": return { nums: [1, 2, 3, 4, 5] };
    case "tower": return { stop: 2 };
    case "mines": return d.factor && d.factor >= 10 ? { pick: 5, stop: 9 } : { pick: 5, stop: 4 };
    case "poker": return { hold: [] };
    case "blackjack": return d.tag === "low" ? { calm: 12 } : {};
    default: return {};
  }
}
export function round(rng: Rng, d: Quest): boolean {
  const bill = 1000, s: QuestState = { id: d.id, progress: 0, done: false }, free = [20 + rng.int(25), 20 + rng.int(25), 20 + rng.int(25)];
  let money = 300, jobs = 0;
  while (s.progress < d.goal - 1e-9) {
    const who = free.indexOf(Math.min(...free)), hunter = who === 0 && rng.float() < 0.5;
    if (free[who] >= 300) return false;
    const wants = hunter && d.share ? d.share : 0.05 + rng.float() * 0.1, chore = money < bill * wants || rng.float() < (hunter ? 0.12 : 0.35);
    if (chore) { free[who] += 24; money += chorePay(bill, d.section * 3 + 1, 1, 3, jobs++, money < bill * WAGES.broke); continue; }
    // the bill is covered: only the order is still worth a risk, and only with what is left over
    if (money > bill * 1.05 && !hunter) { free[who] += 15; continue; }
    const [game, wish] = d.games && hunter ? [d.games[0], plan(d)] as const : LIKED[rng.int(LIKED.length)];
    const stake = Math.min(money, tableLimit(bill, game), Math.ceil(bill * wants)), r = playFull(game, rng, wish), k = stake / 1000;
    s.progress = questBet(s, game, stake / bill);
    for (const x of r.results) { const amount = x.amount * k; s.progress = questResult(s, { game, amount, factor: x.factor, profit: amount * (x.factor - 1), pick: wish.pick ?? 0, share: amount / bill, tags: x.tags }); }
    money += Math.round((r.paid - r.staked) * k);
    free[who] += r.seconds + 5 + rng.int(8);
  }
  return true;
}

const level = (p: number) => (p >= 0.55 ? 0 : p >= 0.3 ? 1 : 2);

describe("orders in a real round", () => {
  it("every order can be done, none is a gift, and the harder ones pay more", () => {
    const rng = seededRng(77), N = 1500, rows = QUESTS.map((d) => ({ d, p: Array.from({ length: N }, () => round(rng, d)).filter(Boolean).length / N }));
    if (process.env.QOUT) writeFileSync(process.env.QOUT, JSON.stringify(rows.map(({ d, p }) => [d.id, p])));
    console.log(rows.map(({ d, p }) => `${d.section + 1} ${d.id.padEnd(15)} ${(p * 100).toFixed(0).padStart(3)} %  ${MARKS.quest[d.section][d.level]} marks`).join("\n"));
    for (const { d, p } of rows) { expect(p, d.id).toBeGreaterThanOrEqual(0.1); expect(p, d.id).toBeLessThanOrEqual(0.8); expect([level(p - 0.04), level(p + 0.04)], `${d.id} ${p}`).toContain(d.level); }
  });
});
