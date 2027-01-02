// Whole trips against the clock: every person has the real seconds of a round, walks, works at the board jobs and plays at the
// tables that really stand on this deck. Results come from the real table modules, money from the real payout order, orders
// from the real order rules, prices, marks and bills from balance.ts. Only talking, falling over and events are left out.
import { riskOf, plainBill, nice,
  CHORE_COOLDOWN, CREW_ITEMS, ITEM_IDS, ITEMS, MARKS, PARTS, PART_IDS, partBill, PRICES, REDEEM_EXTRA, ROUNDS, WAGES, UPGRADE_IDS, HALL_LIMIT, advanceFor, chorePay, firstBill, isUpgrade, nextBill, paidMarks,
  sectionOf, surplusMarks, tableLimit, type GameId, type ItemId, type OfferId, type PartId, type UpgradeId,
} from "../shared/balance";
import { drawTables } from "../shared/level";
import { HALL_TABLES } from "../shared/halls";
import { QUESTS, questBet, questResult, type Quest, type QuestState } from "../shared/quests";
import { lastChance, type Crazy } from "../shared/spice";
import { payout, type Boost } from "../server/payout";
import type { Rng } from "../server/rng";
import { playFull, type Played, type Wish } from "./play";
import { seededRng } from "./helpers";

export interface Style {
  /** usual stake in parts of the bill, and in parts of the till */ stake: number; ofTill: number;
  /** works until the till holds this share of the bill */ work: number; /** … but stops when a job brings less than this share of the bill */ wage: number;
  items: boolean; pawn: boolean; /** goes on playing with what is left over until this share of the bill */ more: number;
  /** how many of a big crew play at the same time; the others watch, cheer and talk */ hands: number; /** a deck with nothing but the tables of `taste`, to compare them */ only?: boolean;
  taste: [GameId, Wish][];
}
const RED = 37;
export const SAFE: [GameId, Wish][] = [["roulette", { pick: RED }], ["craps", {}], ["blackjack", {}], ["baccarat", { pick: 0 }], ["dice", { pick: 0 }], ["cannon", { pick: 0 }], ["depth", { pick: 60 }], ["crossing", { stop: 2 }], ["boiler", { stop: 1.4 }], ["poker", {}], ["mines", { pick: 3, stop: 3 }], ["tower", { stop: 1 }], ["chests", { stop: 1 }], ["helm", {}]];
export const WILD: [GameId, Wish][] = [["crabs", { pick: 1 }], ["roulette", { pick: 43 }], ["slots", {}], ["boiler", { stop: 3 }], ["plinko", { pick: 1 }], ["keno", { nums: [1, 2, 3, 4, 5] }], ["depth", { pick: 33 }], ["crossing", { stop: 6 }], ["mines", { pick: 5, stop: 4 }], ["tower", { stop: 3 }], ["cannon", { pick: 1 }], ["craps", {}], ["chests", { stop: 3 }], ["baccarat", { pick: 1 }], ["dice", { pick: 1 }], ["blackjack", {}]];
export const EVEN: [GameId, Wish][] = [["blackjack", {}], ["craps", {}], ["roulette", { pick: RED }], ["baccarat", { pick: 0 }], ["depth", { pick: 48 }], ["cannon", { pick: 0 }], ["crossing", { stop: 4 }], ["dice", { pick: 0 }], ["boiler", { stop: 2 }], ["tower", { stop: 2 }], ["mines", { pick: 5, stop: 3 }]];
/** careful: small stakes at quiet tables, buys nothing · daring: big stakes, little work · planned: works, buys, uses everything */
export const STYLES: Record<"careful" | "daring" | "planned", Style> = {
  careful: { stake: 0.21, ofTill: 0.4, work: 0.95, wage: 0.015, hands: 1, items: false, pawn: true, more: 0, taste: SAFE },
  daring: { stake: 0.6, ofTill: 1, work: 0.9, wage: 0.025, hands: 1, items: false, pawn: true, more: 0.3, taste: WILD },
  planned: { stake: 0.35, ofTill: 0.7, work: 0.86, wage: 0.024, hands: 2, items: true, pawn: true, more: 0.2, taste: EVEN },
};

/** Results of the real modules, played once and drawn from again and again: the same chances, but fast enough for 10,000 trips. */
const pools = new Map<string, Played[]>();
export const POOL = 30_000;
/** What a win usually brings on top of the stake: people size their stake by it. */
const gains = new Map<string, number>();
function gain(game: GameId, w: Wish): number {
  const key = game + JSON.stringify(w);
  if (!gains.has(key)) { draw({ int: () => 0, float: () => 0 } as unknown as Rng, game, w); const won = pools.get(key)!.filter((r) => r.paid > r.staked); gains.set(key, won.reduce((n, r) => n + r.paid / r.staked - 1, 0) / won.length); }
  return gains.get(key)!;
}
function draw(rng: Rng, game: GameId, w: Wish): Played {
  const key = game + JSON.stringify(w);
  let pool = pools.get(key);
  if (!pool) { const own = seededRng([...key].reduce((n, c) => (n * 33 + c.charCodeAt(0)) >>> 0, 7)); pools.set(key, pool = Array.from({ length: POOL }, () => playFull(game, own, w))); }
  return pool[rng.int(POOL)];
}
/** best first: what a planning crew takes from the shelf */
const WANT: OfferId[] = ["oyster", "hubris", "insure", "hook", "grate", "police", "harpoon", "fizz", "camera", "mic", "figure"];
const WALK: [number, number] = [4, 7], WORK: [number, number] = [9, 7];

export interface Trip { /** round in which it ended, 99 = saved */ end: number; rounds: { paid: boolean; money: number; bill: number; bets: number; jobs: number }[] }
export function trip(rng: Rng, s: Style, players: number, difficulty = 1, risk = 0, /** a crew that plays every round with this crazy rule */ c: Crazy = {}, /** with the wheel before the ship goes down */ last = false): Trip {
  const R = riskOf({ risk }), plain = (b: number) => plainBill(b, { risk });
  let money = 0, marks = 4, buoy = true, bill = nice(firstBill(players) * R.bill), carried: ItemId[] = [], given: PartId[] = [];
  const out: Trip = { end: 99, rounds: [] };
  for (let round = 1; round <= ROUNDS; round++) {
    const sec = sectionOf(round), below = new Map<GameId, number>(), bag = carried, up: Partial<Record<UpgradeId, number>> = {}, deck = s.only ? Array.from({ length: 14 }, (_, i) => s.taste[i % s.taste.length][0]) : Array.from({ length: sec + 1 }, (_, h) => drawTables(() => rng.float(), h, HALL_TABLES[sec][0], h === sec)).flatMap((list, h) => { for (const g of list) below.set(g, sec - h); return list; });
    /** which part of the full limit a game takes, at its highest table */ const part = (g: GameId) => HALL_LIMIT[below.get(g) ?? 0];
    let quest: { d: Quest; s: QuestState } | null = null;
    if (round > 1 || s.items) {
      const fits = QUESTS.filter((q) => q.section === sec && (!q.games || q.games.some((g) => deck.includes(g)))), d = fits[rng.int(fits.length)];
      quest = { d, s: { id: d.id, progress: 0, done: false } };
    }
    if (s.items && round > 1) {
      while (given.length && marks >= PARTS[given[0]].marks + REDEEM_EXTRA + 6) marks -= PARTS[given.shift()!].marks + REDEEM_EXTRA;
      for (let roll = 0; roll < 3; roll++) {
        if (roll) { const cost = MARKS.reroll + roll - 1; if (marks < cost + PRICES.hook[sec]) break; marks -= cost; }
        const pool = ([...ITEM_IDS, ...UPGRADE_IDS] as OfferId[]).filter((id) => PRICES[id][sec] > 0 && !(players === 1 && !isUpgrade(id) && CREW_ITEMS.includes(id))), shelf: OfferId[] = [];
        while (shelf.length < ITEMS.shopOffers) { const id = pool.splice(rng.int(pool.length), 1)[0]; if (!isUpgrade(id) || shelf.filter(isUpgrade).length < 2) shelf.push(id); }
        for (const id of WANT) if (shelf.includes(id) && marks >= PRICES[id][sec] && (isUpgrade(id) || bag.length < players * ITEMS.slots)) { marks -= PRICES[id][sec]; if (isUpgrade(id)) up[id] = (up[id] ?? 0) + 1; else bag.push(id); }
      }
    }
    money += advanceFor(plain(bill), money, difficulty, players);
    const end = 300 * (c.time ?? 1), closeAt = 215 * (c.time ?? 1), free = Array.from({ length: players }, () => 8 + rng.int(10)), ready = Array.from({ length: 8 }, () => 0), due: { at: number; money: number; run?: () => void }[] = [];
    const share = (id: ItemId) => { const i = bag.indexOf(id); if (i < 0) return false; bag.splice(i, 1); return true; };
    const goal = bill * (1 + s.more), aura: { until: number; b: Boost } = { until: 0, b: {} };
    let jobs = 0, bets = 0, open = 0, playing = 0;
    for (;;) {
      const who = free.indexOf(Math.min(...free)), now = free[who];
      due.sort((a, b) => a.at - b.at);
      while (due.length && due[0].at <= now) { const d = due.shift()!; money += d.money; d.run?.(); }
      if (now >= end) break;
      const spot = ready.findIndex((t) => t <= now), walk = WALK[0] + rng.int(WALK[1]), low = money < bill * WAGES.broke;
      const work = (money + open < bill * s.work && (c.wage ?? 1) * chorePay(plain(bill), round, difficulty, players, jobs) >= plain(bill) * s.wage / difficulty) || low;
      if (work && spot >= 0 && money < bill && now + walk + WORK[0] < end) {
        const done = now + walk + WORK[0] + rng.int(WORK[1]), n = jobs++;
        ready[spot] = done + CHORE_COOLDOWN; free[who] = done;
        due.push({ at: done, money: Math.round((c.wage ?? 1) * chorePay(plain(bill), round, difficulty, players, n, low)) });
        continue;
      }
      const over = money - bill, hunting = quest && !quest.s.done && s.items && rng.float() < 0.35;
      if (playing >= s.hands || (money >= goal && !hunting) || (over >= 0 && over + open < bill * 0.02) || money < 10) { free[who] = now + 6; continue; }
      const here = now > closeAt ? deck.slice(5) : deck, list = s.taste.filter(([g]) => here.includes(g));
      if (!list.length) { free[who] = now + 6; continue; }
      const top = R.limit * (c.limit ?? 1) * tableLimit(plain(bill), "roulette", difficulty, players), roomy = list.filter(([g]) => part(g) >= Math.min(1, Math.min(bill * s.stake, money * s.ofTill) / top)), wide = roomy.length ? roomy : list, wished = hunting && quest!.d.games && list.find(([g]) => quest!.d.games!.includes(g)), [game, wish] = wished || wide[rng.int(wide.length)], limit = R.limit * (c.limit ?? 1) * tableLimit(plain(bill), game, difficulty, players, below.get(game) ?? 0);
      const b: Boost = { hubris: up.hubris, insure: up.insure, amp: up.amp, crazy: c.near && players < 2 ? 0 : c.one ? (game === (["roulette", "blackjack", "craps"] as GameId[])[round % 3] ? c.win : 0) : c.win, back: c.back, free: s.items && share("oyster") };
      const need = Math.max(10, Math.ceil(((over >= 0 ? goal : bill * 1.01) - money - open) / gain(game, wish))), usual = Math.min(limit, Math.max(10, Math.min(Math.round(bill * s.stake), Math.round(money * s.ofTill))));
      const stake = b.free ? limit : Math.min(money, over >= 0 ? Math.min(usual, over, need) : s.stake > 0.2 ? Math.min(usual, Math.max(need, Math.round(bill * 0.05))) : usual);
      const r = draw(rng, game, wish), at = now + walk + r.seconds;
      if (at > end + 12 || stake < Math.min(10, money)) { free[who] = now + 6; continue; }
      if (s.items && !b.free) {
        b.hook = stake > bill * 0.1 && share("hook"); b.police = stake > bill * 0.12 && share("police");
        if (now >= aura.until) for (const [id, sec2, add] of [["fizz", ITEMS.fizzSeconds, { fizz: true }], ["mic", ITEMS.micSeconds, { mic: 0.8 }], ["camera", 0, { camera: true }], ["figure", ITEMS.figureSeconds, { figure: true }]] as [ItemId, number, Boost][]) if (stake > bill * 0.1 && share(id)) { aura.until = now + sec2; aura.b = add; Object.assign(b, add); break; }
        if (now < aura.until) Object.assign(b, aura.b);
      }
      if (!b.free) { money -= stake; open += stake; }
      bets++; playing++; free[who] = at;
      if (quest && !b.free) quest.s.progress = questBet(quest.s, game, stake / bill);
      const q = quest, back = r.paid / r.staked, whole = stake * (r.staked / 1000), pay = payout(stake, 1 + (back - 1) * (whole / stake), b);
      due.push({ at, money: (b.free ? 0 : stake) + pay.net, run: () => {
        playing--;
        if (!b.free) open -= stake;
        if (b.hook && !pay.usedHook) bag.push("hook"); if (b.police && !pay.usedPolice) bag.push("police");
        if (pay.net < 0 && -pay.net > bill * 0.1 && s.items && share("grate")) money += Math.min(-pay.net, Math.floor(bill * ITEMS.grateMaxRatio));
        if (q && !q.s.done) for (const x of r.results) { const amount = (x.amount * stake) / 1000; q.s.progress = questResult(q.s, { game, amount, factor: x.factor, profit: amount * (x.factor - 1), pick: wish.pick ?? 0, share: amount / bill, tags: x.tags }); }
        if (q && !q.s.done && q.s.progress >= q.d.goal - 1e-9) { q.s.done = true; marks += MARKS.quest[q.d.section][q.d.level]; }
      } });
    }
    for (const d of due) { money += d.money; d.run?.(); }
    money = Math.max(0, Math.floor(money));
    if (s.items && money < bill && share("harpoon")) money = Math.min(bill, money + Math.round(bill * ITEMS.harpoonShare));
    if (s.pawn && money < bill) {
      const left = Array.from({ length: players }).flatMap(() => PART_IDS); for (const g of given) left.splice(left.indexOf(g), 1);
      const best = left.sort((a, b) => partBill(b, players) - partBill(a, players)), able = best.reduce((n, x) => n + partBill(x, players), 0) / R.bill;
      if ((bill - money) / bill <= able) for (const x of best) { if (money >= bill) break; money = Math.min(bill, money + Math.round(partBill(x, players) * plain(bill))); given.push(x); }
    }
    if (money < bill && !buoy && last) { last = false; money = rng.float() < lastChance(money, bill) ? bill : 0; }
    const paid = money >= bill;
    out.rounds.push({ paid, money, bill, bets, jobs });
    carried = bag;
    if (paid) { marks += (c.marks ?? 0) + paidMarks(MARKS.base[sec] + surplusMarks(money, bill, sec) + rng.int(3), difficulty, players); money -= bill; } else if (buoy) { buoy = false; money = 0; } else { out.end = round; return out; }
    if (round < ROUNDS) bill = nextBill(bill, money, round + 1, difficulty);
  }
  return out;
}
export interface Measured { wins: number; median: number; first: number; perRound: number[]; jobs: number; bets: number }
export function measure(s: Style, players: number, difficulty: number, n: number, seed = 1, risk = 0, c: Crazy = {}, last = false): Measured {
  const rng = seededRng(seed * 7919 + players * 31 + Math.round(difficulty * 100)), all = Array.from({ length: n }, () => trip(rng, s, players, difficulty, risk, c, last)), ends = all.map((t) => t.end).sort((a, b) => a - b), rounds = all.flatMap((t) => t.rounds);
  return {
    wins: ends.filter((e) => e === 99).length / n, median: ends[n >> 1], first: ends.filter((e) => e <= 3).length / n,
    perRound: Array.from({ length: ROUNDS }, (_, i) => { const r = all.map((t) => t.rounds[i]).filter(Boolean); return r.length ? r.filter((x) => x.paid).length / r.length : 0; }),
    jobs: rounds.reduce((k, r) => k + r.jobs, 0) / rounds.length, bets: rounds.reduce((k, r) => k + r.bets, 0) / rounds.length,
  };
}
