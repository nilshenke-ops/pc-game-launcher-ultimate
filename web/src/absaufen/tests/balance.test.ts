// Whole trips on the real rules: bills, advance, marks, prices, the shelf, the real table modules and the real
// order of all bonuses. Only walking and talking is left out. 3 people, ordinary difficulty.
import { describe, expect, it, vi } from "vitest";
import {
  ADVANCE_RATIO, ITEMS, ITEM_IDS, MARKS, PARTS, PRICES, ROUNDS, UPGRADE_IDS, UPGRADES, advanceFor, chorePay, firstBill, nextBill, sectionOf, surplusMarks, tableLimit,
  type GameId, type ItemId, type OfferId,
} from "../shared/balance";
import { payout, type Boost } from "../server/payout";
import { play } from "./play";
import { seededRng } from "./helpers";
import type { Rng } from "../server/rng";

vi.setConfig({ testTimeout: 90_000 });
interface Style { items: boolean; share: number; bets: number; jobs: [number, number]; /** plays on with what is left over the bill until this share of it */ cushion: number; quests: number; pawn: boolean }
/** first evening: small stakes, few jobs, buys nothing · practised: talks it through, buys and uses things · daring: always at the limit */
const STYLES: Record<string, Style> = {
  beginners: { items: false, share: 0.25, bets: 20, jobs: [4, 8], cushion: 0, quests: 0.2, pawn: false },
  practised: { items: true, share: 0.45, bets: 18, jobs: [6, 11], cushion: 1, quests: 0.6, pawn: true },
  daring: { items: true, share: 1, bets: 26, jobs: [3, 7], cushion: 1, quests: 0.5, pawn: true },
};
const TABLES: [GameId, { pick?: number }][] = [["roulette", { pick: 37 }], ["craps", {}], ["baccarat", { pick: 0 }]];
/** things that pay off at the table, best first */
const WANT: OfferId[] = ["oyster", "hook", "grate", "police", "hubris", "insure", "camera", "mic", "fizz", "figure", "harpoon"];

function trip(rng: Rng, s: Style, players: number, difficulty: number): number {
  let money = 0, marks = 4, buoy = true, bill = firstBill(players), carried: ItemId[] = [];
  for (let round = 1; round <= ROUNDS; round++) {
    const sec = sectionOf(round), bag: ItemId[] = carried, up = { hubris: 0, insure: 0 };
    if (s.items) {
      for (let roll = 0; roll < 4; roll++) {
        if (roll) { const cost = MARKS.reroll + roll - 1; if (marks < cost + PRICES.hook[sec]) break; marks -= cost; }
        const pool = ([...ITEM_IDS, ...UPGRADE_IDS] as OfferId[]).filter((id) => PRICES[id][sec] > 0), shelf: OfferId[] = [];
        while (shelf.length < ITEMS.shopOffers) shelf.push(pool.splice(rng.int(pool.length), 1)[0]);
        for (const id of WANT) if (shelf.includes(id) && marks >= PRICES[id][sec] && bag.length < players * ITEMS.slots) { marks -= PRICES[id][sec]; if (id === "hubris" || id === "insure") up[id]++; else bag.push(id as ItemId); }
      }
    }
    money += advanceFor(bill, money, difficulty);
    money += (s.jobs[0] + rng.int(s.jobs[1] - s.jobs[0] + 1)) * chorePay(bill, round, difficulty);
    const goal = bill * (1 + s.cushion), use = (id: ItemId) => { const i = bag.indexOf(id); if (i < 0) return false; bag.splice(i, 1); return true; };
    let area: Boost = {}, areaLeft = 0;
    for (let i = 0; i < s.bets && money < goal && (money >= 10 || bag.includes("oyster")); i++) {
      const [game, wish] = TABLES[rng.int(TABLES.length)], limit = tableLimit(bill, game, difficulty);
      const b: Boost = { ...up, free: use("oyster") };
      const over = money - bill;
      if (!b.free && over >= 0 && over < 10) break;
      const stake = b.free ? limit : over >= 0 ? Math.min(limit, Math.floor(over)) : Math.min(money, limit, Math.max(10, Math.min(Math.ceil(bill * 1.02 - money), Math.floor(s.share === 1 ? limit : Math.max(money, bill * 0.2) * s.share))));
      if (!b.free) { b.hook = use("hook"); if (stake > bill * 0.12) b.police = use("police"); }
      if (areaLeft-- <= 0) { area = {}; if (use("fizz")) { area = { fizz: true }; areaLeft = 1; } else if (use("mic")) { area = { mic: 1 }; areaLeft = 0; } else if (use("camera")) area = { camera: true }; else if (use("figure")) area = { figure: true }; }
      const [st, back] = play(game, rng, wish), r = payout(stake, back / st, { ...b, ...area });
      if (b.hook && !r.usedHook) bag.push("hook"); if (b.police && !r.usedPolice) bag.push("police");
      money += r.net;
      if (r.net < 0 && -r.net > bill * 0.1 && use("grate")) money += Math.min(-r.net, Math.floor(bill * ITEMS.grateMaxRatio));
    }
    if (money < bill && use("harpoon")) money = Math.min(bill, money + Math.round(bill * ITEMS.harpoonShare));
    if (s.pawn && money < bill) { const parts = (PARTS.eye.bill + PARTS.mouth.bill + PARTS.legs.bill) * bill; if (bill - money <= parts) { money = bill; marks = Math.max(0, marks - 6); } }
    carried = bag;
    if (money >= bill) { marks += MARKS.base[sec] + surplusMarks(money, bill, sec) + rng.int(3); if (rng.float() < s.quests) marks += MARKS.quest[sec][0]; money -= bill; }
    else if (buoy) { buoy = false; money = 0; } else return round;
    bill = nextBill(bill, money, round + 1, difficulty);
  }
  return 99;
}
const N = 4000;
function measure(name: string, difficulty = 1, players = 3) {
  const rng = seededRng(name.length * 31 + players), ends = Array.from({ length: N }, () => trip(rng, STYLES[name], players, difficulty)).sort((a, b) => a - b);
  const wins = ends.filter((e) => e === 99).length / N, median = ends[N / 2], first = ends.filter((e) => e <= 3).length / N;
  console.log(`${name} ×${difficulty}: ${(wins * 100).toFixed(1)} % saved, median ${median === 99 ? "saved" : "round " + median}, over in section 1: ${(first * 100).toFixed(0)} %`);
  return { wins, median, first };
}

describe("balance of a whole trip", () => {
  it("beginners see at least the second section but rarely the end", () => { const r = measure("beginners"); expect(r.median).toBeGreaterThanOrEqual(4); expect(r.wins).toBeLessThan(0.15); expect(r.first).toBeLessThan(0.45); });
  it("a practised crew is saved about every third time", () => { const r = measure("practised"); expect(r.wins).toBeGreaterThan(0.22); expect(r.wins).toBeLessThan(0.5); });
  it("daring crews have a real but smaller chance", () => { const r = measure("daring"); expect(r.wins).toBeGreaterThan(0.06); expect(r.wins).toBeLessThan(0.45); });
  it("difficulty matters", () => { const easy = measure("practised", 1), hard = measure("practised", 1.15), most = measure("practised", 1.3); expect(easy.wins).toBeGreaterThan(hard.wins * 1.2); expect(hard.wins).toBeGreaterThan(most.wins * 1.2); });
  it("no single thing wins a trip", () => { expect(ADVANCE_RATIO + ITEMS.harpoonShare).toBeLessThan(1); expect(UPGRADES.hubris).toBeLessThan(0.5); });
});
