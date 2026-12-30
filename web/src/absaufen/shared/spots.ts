// Everything at a table that can be pressed, pulled, turned or thrown with the hands: where it is, how big it is and
// what it does. The picture, the server and the tests read the same list, so nothing can look like a button and be none.
import { chestFactor, firstWay, HALL_STAKES, laneFactor, towerLevels, towerPays, VIP, waysOf } from "./ways";
import { BOILER, CROSSING, DEPTH, KENO, MIN_BET, MINES, minesFactor, nice, PLINKO, ROULETTE_OUTSIDE, TOWER, type GameId } from "./balance";
import { deskAt, leanBy } from "./level";
import type { ActionId, Desk, TableState } from "./protocol";

/** `desk` changes the stake, `chip` puts a stake on a field, `pick` sets a dial, `start` stakes if needed and begins at once. */
export type Do =
  | { k: "desk"; key: DeskKey; v?: number } | { k: "chip"; pick: number } | { k: "pick"; v: number } | { k: "num"; v: number } | { k: "deep" } | { k: "way" } | { k: "lucky" }
  | { k: "start" } | { k: "join" } | { k: "clear" } | { k: "act"; a: ActionId; n?: number } | { k: "climb" };
export type DeskKey = "digit" | "c" | "min" | "quarter" | "half" | "max" | "flap" | "all" | "up" | "down";
/** key = small button of the console, big = large one with a word, and then things of the device itself. "hold" things act when let go. */
export type SpotKind = "key" | "beam" | "big" | "field" | "lever" | "wheel" | "dice" | "card" | "valve" | "hatch" | "lid" | "shell" | "pump" | "crank" | "pedal" | "flag" | "food" | "tube" | "red";
export interface Spot { id: string; kind: SpotKind; x: number; y: number; z: number; /** half width and half height as seen from the front */ w: number; h: number; do: Do; /** word on it: key of T.desk */ label?: string; m?: number; tone?: 0 | 1 | 2 }
export const HOLD: SpotKind[] = ["lever", "wheel", "dice", "crank"];

// ───────────────────────── the console ─────────────────────────
/** The sloping top: u to the right, v up the slope, both from the middle of the front edge. */
export const PANEL = { front: 0.22, y: 0.94, rise: 0.46, back: 0.89, w: 0.44, len: 0.45 };
export const onPanel = (u: number, v: number): [number, number, number] => [u, PANEL.y + v * PANEL.rise, PANEL.front - v * PANEL.back];
export interface Key { id: string; u: number; v: number; w: number; h: number; do: Do }
const key = (id: string, u: number, v: number, w: number, k: DeskKey, d?: number): Key => ({ id, u, v, w, h: 0.036, do: { k: "desk", key: k, ...(d === undefined ? {} : { v: d }) } });
export const KEYS: Key[] = [
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => key(`d${n}`, -0.36 + ((n - 1) % 3) * 0.092, 0.385 - Math.floor((n - 1) / 3) * 0.095, 0.039, "digit", n)),
  key("dc", -0.36, 0.1, 0.039, "c"), key("d0", -0.268, 0.1, 0.039, "digit", 0), key("dup", -0.176, 0.1, 0.039, "up"),
  key("dmin", -0.058, 0.385, 0.052, "min"), key("dq", -0.058, 0.29, 0.052, "quarter"), key("dh", -0.058, 0.195, 0.052, "half"), key("dmax", -0.058, 0.1, 0.052, "max"),
];
/** The red button under its flap. */
export const ALL = { u: 0.085, v: 0.3, r: 0.066 };
/** Up to three big buttons whose words change with the game. */
export const BIG = { u: 0.295, v: [0.365, 0.23, 0.095], w: 0.13, h: 0.055 };

// ───────────────────────── the stake ─────────────────────────
export interface Purse { /** the most that can be staked right now */ cap: number; low: number }
/** The smallest stake: it grows from hall to hall, and the golden table wants a tenth of its limit. */
export const leastOf = (limit: number, vip?: boolean, hall = 0) => (limit ? Math.max(MIN_BET, nice(limit * (vip ? VIP.least : HALL_STAKES[hall]?.least ?? 0))) : MIN_BET);
export const purse = (money: number, limit: number, lock = false, ratio = 1, vip = false, hall = 0): Purse => { const m = lock ? Math.max(1, Math.floor(money * ratio)) : money; return { cap: Math.max(0, limit ? Math.min(limit, m) : m), low: Math.min(leastOf(limit, vip, hall), Math.max(0, m)) }; };
/** Down to a round amount: 64 → 60, 1.250 → 1.200. */
const round2 = (x: number) => { const t = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, x))) - 1); return Math.floor(x / t) * t; };
/** A console nobody has touched yet suggests a tenth of the bill, but never more than a quarter of the money. */
export const newDesk = (game: GameId, bill: number, money = Infinity, hall = 0): Desk => ({ ...(firstWay(game, hall) ? { way: firstWay(game, hall) } : {}), n: Math.max(MIN_BET, round2(Math.min(nice(bill * 0.1), money / 4))), pick: game === "plinko" ? 1 : game === "mines" ? 3 : game === "depth" ? 50 : 0, ...(game === "depth" ? { deep: true } : {}), ...(game === "keno" ? { nums: [] } : {}) });
/** What the console really stakes: never more than there is, never less than the smallest stake. */
export const stakeOf = (d: Desk, p: Purse) => (d.all ? p.cap : Math.max(p.low, Math.min(p.cap, d.n)));
/** One turn of the mouse wheel: 10, 20, 30 … 100, 150, 200, 300 … */
export function stepped(n: number, up: boolean, p: Purse): number {
  const size = (x: number) => { const t = 10 ** Math.floor(Math.log10(Math.max(10, x))); return x < 2 * t ? Math.max(5, t / 5) : x < 5 * t ? t / 2 : t; };
  const v = up ? Math.floor((n + size(n)) / size(n)) * size(n) : Math.ceil(n / size(n - 1)) * size(n - 1) - size(n - 1);
  return Math.max(p.low, Math.min(p.cap, Math.round(v)));
}
/** Changes the console. The page does the same at once and the server afterwards, in the order in which the presses arrive. */
export function deskKey(d: Desk, k: DeskKey, v: number, p: Purse): Desk {
  const o = { ...d };
  if (k !== "flap" && k !== "all") delete o.all;
  if (k !== "digit") delete o.typed;
  const now = d.all ? p.cap : d.n;
  if (k !== "flap" && d.last) o.last = d.last.map(({ pid, pick }) => ({ pid, pick })); // from now on the console decides, not the last game
  switch (k) {
    case "digit": o.n = Math.min(Math.max(p.cap, 1), (d.typed ? d.n : 0) * 10 + v); o.typed = true; break;
    case "c": o.n = 0; o.typed = true; break;
    case "min": o.n = p.low; break;
    case "quarter": o.n = Math.max(p.low, Math.floor(p.cap / 4)); break;
    case "half": o.n = Math.max(p.low, Math.floor(p.cap / 2)); break;
    case "max": o.n = p.cap; break;
    case "up": case "down": o.n = stepped(now, k === "up", p); break;
    case "flap": if (d.flap) { delete o.flap; delete o.all; } else o.flap = true; break;
    case "all": if (d.flap) o.all = true; break;
  }
  return o;
}

// ───────────────────────── the devices ─────────────────────────
/** Stakes lie on fields: pressing a field again piles up, on games with one stake it moves. */
export const FIELD_GAMES: GameId[] = ["roulette", "crabs", "baccarat", "cannon", "dice"];
/** Games of one person: they begin with the stake, nobody can join. */
export const ALONE: GameId[] = ["slots", "chests", "poker", "crossing", "tower", "plinko", "depth", "mines"];

/** Middle of a field on the roulette cloth, 0 … 1 in both directions. */
export function rouletteSpot(pick: number): [number, number] {
  if (pick === 0) return [0.035, 0.3];
  if (pick <= 36) return [0.07 + (Math.ceil(pick / 3) - 0.5) * 0.0725, 0.1 + (2 - ((pick - 1) % 3)) * 0.2];
  const o = pick - 37;
  if (o >= 9) return [0.972, 0.1 + (2 - (o - 9)) * 0.2];
  if (o >= 6) return [0.07 + (o - 6 + 0.5) * 0.29, 0.69];
  return [0.07 + ([2, 3, 1, 4, 0, 5][o] + 0.5) * 0.145, 0.87];
}
export const FELT = { x: 0.72, y: 0.962, w: 1.72, d: 1.32 };
export const rouletteField = (pick: number): [number, number] => { const [x, y] = rouletteSpot(pick); return [FELT.x + (x - 0.5) * FELT.w, (y - 0.5) * FELT.d]; };
const rouletteHalf = (p: number): [number, number] => (p === 0 ? [0.035, 0.3] : p <= 36 ? [0.036, 0.1] : p >= 46 ? [0.028, 0.1] : p >= 43 ? [0.145, 0.09] : [0.0725, 0.1]);

/** Places of the three felts of the octopus, the lanes of the crabs, the pedals of the cannon and the areas of baccarat. */
export const FIELDS: Partial<Record<GameId, { x: number; y: number; z: number; w: number; h: number; kind: SpotKind }[]>> = {
  dice: [-1, 1, 0].map((i) => ({ x: i * 0.66, y: 0.94, z: 1.27, w: 0.31, h: 0.13, kind: "field" as const })),
  baccarat: [-0.83, 0.83, 0].map((x) => ({ x, y: 1.005, z: 0.47, w: 0.38, h: 0.24, kind: "field" as const })),
  crabs: [0, 1, 2, 3, 4].map((i) => ({ x: -1.5, y: 1.0, z: 0.6 - i * 0.29, w: 0.13, h: 0.12, kind: "food" as const })),
  cannon: [0, 1, 2].map((i) => ({ x: -0.62 + i * 0.62, y: 0.14, z: 1.42, w: 0.26, h: 0.16, kind: "pedal" as const })),
};
export const VALVE = { x: 0.62, y: 1.18, z: 0.62 }, HELM = { x: 0, y: 1.78, z: 0.1, r: 0.95 }, SLOT_LEVER = { x: 1.08, y: 1.5, z: 0.02 }, FLAG = { x: -1.62, y: 1.42, z: 0.86 }, FUSE = { x: 0.5, y: 1.02, z: 0.62 }, TUBE = { x: 0, y: 1.28, z: 0.5 },
  PUMP = { x: -0.86, y: 1.05, z: 0.52 }, CRANK = { x: 0.78, y: 1.2, z: 0.45 }, POKER_LEVER = { x: 0.86, y: 1.2, z: 0.36 }, ALLIN = { x: 0, y: 1.5, z: 0.52 };
export const kenoCell = (n: number): [number, number] => [-1.25 + (((n - 1) % 8) + 0.5) * (2.5 / 8), 1.72 + 0.73 - (Math.floor((n - 1) / 8) + 0.5) * (1.46 / 5)];

/** Blackjack: the stakes lie in a row in front of the cards, one pile for every hand. A second chip on the pile doubles or splits. */
export const BLACK_Z = 0.98, blackHand = (j: number, n: number) => (j - (n - 1) / 2) * Math.min(0.8, 2.7 / Math.max(1, n));
const start = (kind: SpotKind, x: number, y: number, z: number, w: number, h: number): Spot => ({ id: "go", kind, x, y, z, w, h, do: { k: "start" }, label: "start" });
function device(t: TableState, d: Desk): Spot[] {
  const g = t.game, open = t.state === "idle" || (t.state === "betting" && g !== "allin"), run = t.state === "running", list: Spot[] = [];
  if (open && g === "roulette") {
    for (let p = 0; p < 49; p++) { const [x, z] = rouletteField(p), [w, h] = rouletteHalf(p); list.push({ id: `f${p}`, kind: "field", x, y: FELT.y, z, w: w * FELT.w * 0.94, h: h * FELT.d * 0.92, do: { k: "chip", pick: p } }); }
    list.push(start("wheel", -1, 1.06, 0, 0.3, 0.26));
  }
  if (open && FIELDS[g]) FIELDS[g]!.forEach((f, i) => list.push({ id: `f${i}`, ...f, do: { k: "chip", pick: i + 10 * wayOf(t, d) } }));
  if (g === "boiler") { if (run) list.push({ id: "valve", kind: "valve", ...VALVE, w: 0.24, h: 0.24, do: { k: "act", a: "cashout" }, label: "out" }); }
  if (g === "blackjack" && run && t.turn && t.hands?.length && (t.may === "double" || t.may === "split")) list.push({ id: "chip", kind: "field", x: blackHand(t.active ?? 0, t.hands.length), y: 0.96, z: BLACK_Z, w: 0.17, h: 0.12, do: { k: "act", a: t.may }, label: t.may });
  if (g === "helm" && open) list.push(start("wheel", HELM.x, HELM.y, HELM.z, HELM.r * 0.8, HELM.r * 0.8));
  if (g === "slots" && open) list.push(start("lever", SLOT_LEVER.x, SLOT_LEVER.y, SLOT_LEVER.z, 0.16, 0.34));
  if (g === "crabs") { if (open) list.push(start("flag", FLAG.x, FLAG.y, FLAG.z, 0.2, 0.24)); else if (run) FIELDS.crabs!.forEach((f, i) => list.push({ id: `f${i}`, ...f, do: { k: "act", a: "press", n: i }, label: "feed" })); }
  if (g === "cannon" && open) list.push(start("lever", FUSE.x, FUSE.y, FUSE.z, 0.15, 0.2), { id: "tube", kind: "tube", ...TUBE, w: 0.26, h: 0.24, do: { k: "climb" }, label: "climb" });
  if (g === "dice" && open) list.push(start("dice", 0, 1.13, 0.16, 0.42, 0.2));
  if (g === "craps") { if (open) list.push(start("dice", 0, 1.04, 0.42, 0.28, 0.16)); else if (run) list.push({ id: "roll", kind: "dice", x: 0, y: 1.04, z: 0.42, w: 0.34, h: 0.18, do: { k: "act", a: "roll" }, label: "roll" }); }
  if (g === "poker") {
    if (run) for (let i = 0; i < 5; i++) list.push({ id: `c${i}`, kind: "card", x: (i - 2) * 0.3, y: 1.18, z: -0.12, w: 0.135, h: 0.18, do: { k: "act", a: "hold", n: i }, label: t.held?.includes(i) ? "held" : "hold" });
    list.push(open ? start("lever", POKER_LEVER.x, POKER_LEVER.y, POKER_LEVER.z, 0.13, 0.3) : { id: "draw", kind: "lever", ...POKER_LEVER, w: 0.13, h: 0.3, do: { k: "act", a: "draw" }, label: "draw" });
    if (!open && !run) list.pop();
  }
  if (g === "plinko" && open) list.push({ id: "pump", kind: "pump", ...PUMP, w: 0.17, h: 0.26, do: { k: "pick", v: (d.pick % PLINKO.maxBalls) + 1 }, label: "bubble", m: d.pick });
  if (g === "depth" && open) {
    list.push({ id: "up", kind: "crank", x: CRANK.x, y: CRANK.y + 0.17, z: CRANK.z, w: 0.17, h: 0.15, do: { k: "pick", v: Math.min(DEPTH.max, d.pick + (d.pick < 10 ? 1 : 5)) }, label: "easier" });
    list.push({ id: "down", kind: "crank", x: CRANK.x, y: CRANK.y - 0.17, z: CRANK.z, w: 0.17, h: 0.15, do: { k: "pick", v: Math.max(DEPTH.min, d.pick - (d.pick <= 10 ? 1 : 5)) }, label: "harder" });
  }
  if (g === "keno" && open) for (let n = 1; n <= KENO.fields; n++) { const [x, y] = kenoCell(n); list.push({ id: `n${n}`, kind: "shell", x, y, z: -0.32, w: 0.14, h: 0.125, do: { k: "num", v: n } }); }
  if (g === "tower" && run) for (let i = 0; i < TOWER.doors; i++) if ((t.open?.length ?? 0) < towerLevels(t.way)) list.push({ id: `o${i}`, kind: "hatch", x: (i - 1) * 0.46, y: 0.335 + (t.open?.length ?? 0) * 0.285 + 0.12, z: 0.2, w: 0.2, h: 0.13, do: { k: "act", a: "open", n: i }, label: "open", m: towerPays(t.way ?? 0, (t.open?.length ?? 0) + 1) });
  if (g === "mines" && run) for (let i = 0; i < MINES.fields; i++) if (!t.open?.includes(i)) list.push({ id: `o${i}`, kind: "lid", x: -0.52 + (i % 5) * 0.26, y: 0.94, z: -0.52 + Math.floor(i / 5) * 0.26, w: 0.11, h: 0.1, do: { k: "act", a: "open", n: i }, label: "open", m: minesFactor(t.mineCount ?? 1, (t.open?.length ?? 0) + 1) });
  if (g === "chests" && run) { const n = t.opened ?? 0; if (n < 6) list.push({ id: "lid", kind: "lid", x: (n - 2.5) * 0.52, y: 1.05, z: 0.14, w: 0.24, h: 0.2, do: { k: "act", a: "open" }, label: "open", ...(chestFactor(t.way ?? 0, n + 1) ? { m: chestFactor(t.way ?? 0, n + 1) } : {}) }); }
  if (g === "allin" && !t.used) list.push(open ? { ...start("beam", ALLIN.x, ALLIN.y, ALLIN.z, 0.72, 0.13), label: "allin" } : { id: "press", kind: "beam", ...ALLIN, w: 0.72, h: 0.13, do: { k: "act", a: "press" }, label: "press" });
  return list;
}

/** The way that counts now: the one of the game that runs, otherwise the one set on the console. */
export const wayOf = (t: TableState, d: Desk | undefined = t.desk) => t.way ?? d?.way ?? firstWay(t.game, t.hall ?? 0);
/** The words and tasks of the three big buttons. */
export function bigs(t: TableState, d: Desk): { id: string; label: string; m?: number; tone: 0 | 1 | 2; do: Do }[] {
  const g = t.game, some = t.bets.length > 0, go = { id: "a1", label: g === "roulette" || g === "helm" ? "spin" : "start", tone: 0 as const, do: { k: "start" } as Do };
  if (t.used) return [];
  if (t.state === "idle" || (t.state === "betting" && g !== "allin")) {
    const two = g === "mines" ? { id: "a2", label: "mines", m: d.pick, tone: 1 as const, do: { k: "pick", v: d.pick >= MINES.max ? MINES.min : d.pick < 5 ? d.pick + 1 : Math.min(MINES.max, d.pick + 5) } as Do }
      : g === "depth" ? { id: "a2", label: d.deep ? "deeper" : "shallower", tone: 1 as const, do: { k: "deep" } as Do } : g === "keno" ? { id: "a2", label: "lucky", tone: 1 as const, do: { k: "lucky" } as Do }
      : !FIELD_GAMES.includes(g) && !ALONE.includes(g) && g !== "allin" ? { id: "a2", label: "join", tone: 1 as const, do: { k: "join" } as Do } : null;
    return [go, ...(two ? [two] : []), ...(!some && waysOf(g, t.hall ?? 0).length > 1 ? [{ id: "a3", label: `way:${g}:${wayOf(t, d)}`, tone: 2 as const, do: { k: "way" } as Do }] : []), ...(some ? [{ id: "a3", label: "clear", tone: 2 as const, do: { k: "clear" } as Do }] : [])];
  }
  const act = (id: string, label: string, a: ActionId, tone: 0 | 1 | 2, m?: number) => ({ id, label, tone, do: { k: "act", a } as Do, ...(m === undefined ? {} : { m }) });
  if (g === "allin") return t.result === undefined && t.state !== "show" ? [act("a1", "press", "press", 0)] : [];
  if (t.state !== "running") return [];
  const n = t.opened ?? t.open?.length ?? 0;
  switch (g) {
    case "boiler": return t.bets.some((b) => b.out === undefined) ? [act("a1", "out", "cashout", 0)] : [];
    case "blackjack": return t.turn ? [act("a1", "hit", "hit", 0), act("a2", "stand", "stand", 1), ...(t.may === "double" || t.may === "split" ? [act("a3", t.may, t.may, 2)] : [])] : [];
    case "crossing": return [act("a1", "step", "step", 0, laneFactor(t.way ?? 0, Math.min(CROSSING.lanes, n + 1))), ...(n ? [act("a2", "out", "leave", 1, laneFactor(t.way ?? 0, n))] : [])];
    case "tower": return n ? [act("a2", "out", "leave", 1, towerPays(t.way ?? 0, n))] : [];
    case "mines": return n ? [act("a2", "out", "leave", 1, minesFactor(t.mineCount ?? 1, n))] : [];
    case "chests": return [act("a1", "open", "open", 0, chestFactor(t.way ?? 0, n + 1)), ...(n ? [act("a2", "out", "leave", 1, chestFactor(t.way ?? 0, n))] : []), act("a3", "pass", "pass", 2)];
    case "poker": return [act("a1", "draw", "draw", 0)];
    case "craps": return [act("a1", "roll", "roll", 0)];
    case "crabs": return [act("a1", "feed", "press", 0)];
    default: return [];
  }
}
/** The console as the server sees it; before the first press nobody has touched it. */
export const deskOf = (t: TableState, bill: number, money?: number): Desk => t.desk ?? newDesk(t.game, bill, money, t.hall);
/** All that can be pressed at this table right now. */
export function spotsOf(t: TableState, bill: number): Spot[] {
  if (t.flooded && t.state === "idle") return [];
  const d = deskOf(t, bill), [cx, cz] = deskAt(t.game), out = device(t, d).map((s) => ({ ...s, y: s.y + leanBy(t.game, s.y, s.z) }));
  const put = (id: string, kind: SpotKind, u: number, v: number, w: number, h: number, o: { do: Do; label?: string; m?: number; tone?: 0 | 1 | 2 }) => { const [x, y, z] = onPanel(u, v); out.push({ id, kind, x: cx + x, y: y + 0.02, z: cz + z, w, h, ...o }); };
  if ((t.state === "idle" || (t.state === "betting" && t.game !== "allin")) && !t.used) {
    for (const k of KEYS) put(k.id, "key", k.u, k.v, k.w, k.h, { do: k.do });
    put("ddown", "key", 0, 0, 0, 0, { do: { k: "desk", key: "down" } }); // no key of its own: the mouse wheel turned back
    if (d.flap) put("dall", "red", ALL.u, ALL.v, ALL.r, ALL.r, { do: { k: "desk", key: "all" }, label: "all" }); else put("dflap", "key", ALL.u, ALL.v, ALL.r, ALL.r, { do: { k: "desk", key: "flap" }, label: "flap" });
    if (d.flap) put("dflap", "key", ALL.u, ALL.v - 0.13, 0.05, 0.03, { do: { k: "desk", key: "flap" }, label: "close" });
  }
  for (const b of bigs(t, d)) put(b.id, "big", BIG.u, BIG.v[Number(b.id[1]) - 1], BIG.w, BIG.h, { do: b.do, label: b.label, m: b.m, tone: b.tone });
  return out;
}
export { BOILER, ROULETTE_OUTSIDE };
