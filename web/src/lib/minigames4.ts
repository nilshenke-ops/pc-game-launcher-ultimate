// Games of 3.84: Käsekästchen, Solitär, Würfelblock and Wortraten. Pure logic without React, so the rules and the
// computer players are tested in minigames4.test.ts.
import { shuffle, type Rng } from "./minigames";
import type { Lvl } from "./minigames2";

const pick = <T,>(a: T[], rng: Rng): T => a[Math.floor(rng() * a.length)];

// ================================================================== Käsekästchen (dots and boxes)
// n×n boxes. Lines: first the n·(n+1) horizontal ones row by row, then the (n+1)·n vertical ones row by row.
export interface Kk { n: number; lines: (0 | 1 | 2)[]; boxes: (0 | 1 | 2)[]; turn: 1 | 2; last: number | null; over: null | { winner: 1 | 2 | 3 } }
export const kkH = (n: number) => n * (n + 1);
export function kkNew(n = 4): Kk {
  return { n, lines: Array(2 * n * (n + 1)).fill(0), boxes: Array(n * n).fill(0), turn: 1, last: null, over: null };
}
export function kkBoxLines(n: number, b: number): number[] {
  const r = Math.floor(b / n), c = b % n, left = kkH(n) + r * (n + 1) + c;
  return [r * n + c, (r + 1) * n + c, left, left + 1];
}
export function kkLineBoxes(n: number, l: number): number[] {
  const out: number[] = [];
  if (l < kkH(n)) { const r = Math.floor(l / n), c = l % n; if (r > 0) out.push((r - 1) * n + c); if (r < n) out.push(r * n + c); }
  else { const k = l - kkH(n), r = Math.floor(k / (n + 1)), c = k % (n + 1); if (c > 0) out.push(r * n + c - 1); if (c < n) out.push(r * n + c); }
  return out;
}
const kkSides = (s: Kk, b: number) => kkBoxLines(s.n, b).filter((l) => s.lines[l]).length;
export const kkCount = (s: Kk) => ({ 1: s.boxes.filter((b) => b === 1).length, 2: s.boxes.filter((b) => b === 2).length });
export const kkFree = (s: Kk) => s.lines.flatMap((v, i) => (v ? [] : [i]));
export function kkPlay(s: Kk, l: number): Kk {
  if (s.over || s.lines[l]) return s;
  const lines = s.lines.slice(), boxes = s.boxes.slice();
  lines[l] = s.turn;
  let scored = false;
  for (const b of kkLineBoxes(s.n, l)) if (kkBoxLines(s.n, b).every((x) => lines[x])) { boxes[b] = s.turn; scored = true; }
  const n: Kk = { ...s, lines, boxes, turn: scored ? s.turn : s.turn === 1 ? 2 : 1, last: l, over: null };
  if (lines.every(Boolean)) { const c = kkCount(n); n.over = { winner: c[1] > c[2] ? 1 : c[2] > c[1] ? 2 : 3 }; }
  return n;
}
export const kkValid = (s: unknown): s is Kk => {
  const k = s as Kk;
  return !!k && [3, 4, 5, 6].includes(k.n) && Array.isArray(k.lines) && k.lines.length === 2 * k.n * (k.n + 1) && Array.isArray(k.boxes) && k.boxes.length === k.n * k.n && (k.turn === 1 || k.turn === 2);
};
const kkCaptures = (s: Kk) => kkFree(s).filter((l) => kkLineBoxes(s.n, l).some((b) => kkSides(s, b) === 3));
const kkSafe = (s: Kk) => kkFree(s).filter((l) => kkLineBoxes(s.n, l).every((b) => kkSides(s, b) < 2));
/** Boxes the player to move collects by greedily taking everything that can be taken. */
function kkGreedy(s: Kk): number {
  let x = s, got = 0;
  const me = s.turn;
  for (;;) {
    if (x.over || x.turn !== me) return got;
    const c = kkCaptures(x); if (!c.length) return got;
    const before = kkCount(x)[me]; x = kkPlay(x, c[0]); got += kkCount(x)[me] - before;
  }
}
export function kkAi(s: Kk, level: Lvl, rng: Rng = Math.random): number | null {
  const free = kkFree(s); if (!free.length || s.over) return null;
  const caps = kkCaptures(s);
  if (level === "easy") return caps.length && rng() < 0.6 ? pick(caps, rng) : pick(free, rng);
  const safe = kkSafe(s);
  if (level === "normal") return caps.length ? pick(caps, rng) : safe.length ? pick(safe, rng) : pick(free, rng);
  // hard: take boxes, play safe while possible, then open the chain that gives away the fewest boxes
  if (caps.length) return caps[0];
  if (safe.length) return pick(safe, rng);
  // every move opens something: give away the fewest boxes
  let best = Infinity, out: number[] = [];
  for (const l of free) { const g = kkGreedy(kkPlay(s, l)); if (g < best) { best = g; out = [l]; } else if (g === best) out.push(l); }
  return pick(out, rng);
}

// ================================================================== Solitär (Klondike)
// Suits: 0 ♠, 1 ♥, 2 ♦, 3 ♣ (♥ and ♦ are red). Ranks 1 (Ass) … 13 (König).
export interface Card { s: 0 | 1 | 2 | 3; r: number; up: boolean }
export interface Sol { stock: Card[]; waste: Card[]; found: Card[][]; tab: Card[][]; draw: 1 | 3; moves: number; passes: number }
export type SolFrom = { k: "waste" } | { k: "tab"; i: number; at: number } | { k: "found"; i: number };
export type SolTo = { k: "tab"; i: number } | { k: "found"; i: number };
export const solRed = (c: Card) => c.s === 1 || c.s === 2;
const clone = (s: Sol): Sol => ({ ...s, stock: s.stock.map((c) => ({ ...c })), waste: s.waste.map((c) => ({ ...c })), found: s.found.map((p) => p.map((c) => ({ ...c }))), tab: s.tab.map((p) => p.map((c) => ({ ...c }))) });
export function solNew(draw: 1 | 3 = 1, rng: Rng = Math.random): Sol {
  const deck: Card[] = shuffle(Array.from({ length: 52 }, (_, i) => ({ s: (i % 4) as Card["s"], r: Math.floor(i / 4) + 1, up: false })), rng);
  const tab: Card[][] = [];
  for (let i = 0; i < 7; i++) { const pile = deck.splice(0, i + 1); pile[i].up = true; tab.push(pile); }
  return { stock: deck, waste: [], found: [[], [], [], []], tab, draw, moves: 0, passes: 0 };
}
export function solDraw(s: Sol): Sol {
  const n = clone(s);
  if (!n.stock.length) { if (!n.waste.length) return s; n.stock = n.waste.reverse().map((c) => ({ ...c, up: false })); n.waste = []; n.passes++; }
  else { const take = n.stock.splice(-n.draw).reverse(); for (const c of take) n.waste.push({ ...c, up: true }); }
  n.moves++;
  return n;
}
export const solFits = (c: Card, pile: Card[]) => { const top = pile[pile.length - 1]; return top ? top.up && solRed(top) !== solRed(c) && top.r === c.r + 1 : c.r === 13; };
export const solFitsFound = (c: Card, pile: Card[]) => pile.length === c.r - 1 && (!pile.length || pile[0].s === c.s);
/** The cards a move would pick up (null if that is not a movable group). */
export function solPick(s: Sol, f: SolFrom): Card[] | null {
  if (f.k === "waste") return s.waste.length ? [s.waste[s.waste.length - 1]] : null;
  if (f.k === "found") { const p = s.found[f.i]; return p.length ? [p[p.length - 1]] : null; }
  const p = s.tab[f.i]; if (f.at < 0 || f.at >= p.length) return null;
  const g = p.slice(f.at); if (!g.every((c) => c.up)) return null;
  for (let k = 1; k < g.length; k++) if (solRed(g[k]) === solRed(g[k - 1]) || g[k].r !== g[k - 1].r - 1) return null;
  return g;
}
export function solMove(s: Sol, f: SolFrom, to: SolTo): Sol | null {
  const g = solPick(s, f); if (!g) return null;
  if (to.k === "found") { if (g.length !== 1 || !solFitsFound(g[0], s.found[to.i]) || f.k === "found") return null; }
  else { if ((f.k === "tab" && f.i === to.i) || !solFits(g[0], s.tab[to.i])) return null; }
  const n = clone(s);
  if (f.k === "waste") n.waste.pop(); else if (f.k === "found") n.found[f.i].pop();
  else { n.tab[f.i].splice(f.at); const top = n.tab[f.i][n.tab[f.i].length - 1]; if (top) top.up = true; }
  const dest = to.k === "found" ? n.found[to.i] : n.tab[to.i];
  for (const c of g) dest.push({ ...c, up: true });
  n.moves++;
  return n;
}
/** Tap-to-move: foundation first (single cards), then a tableau pile that takes the group. */
export function solAuto(s: Sol, f: SolFrom): Sol | null {
  const g = solPick(s, f); if (!g) return null;
  if (g.length === 1 && f.k !== "found") { const i = s.found.findIndex((p) => solFitsFound(g[0], p)); if (i >= 0) return solMove(s, f, { k: "found", i }); }
  const order = [...s.tab.keys()].sort((a, b) => Number(!s.tab[a].length) - Number(!s.tab[b].length));
  for (const i of order) { if (f.k === "tab" && f.i === i) continue; if (f.k === "tab" && f.at === 0 && !s.tab[i].length) continue; const n = solMove(s, f, { k: "tab", i }); if (n) return n; }
  return null;
}
export const solWon = (s: Sol) => s.found.every((p) => p.length === 13);
export const solCanFinish = (s: Sol) => !s.stock.length && !s.waste.length && s.tab.every((p) => p.every((c) => c.up)) && !solWon(s);
/** One step of the automatic finish: the lowest card that can go to a foundation. */
export function solFinishStep(s: Sol): Sol | null {
  let best: { i: number; r: number } | null = null;
  s.tab.forEach((p, i) => { const c = p[p.length - 1]; if (c && s.found.some((f) => solFitsFound(c, f)) && (!best || c.r < best.r)) best = { i, r: c.r }; });
  if (!best) return null;
  const b = best as { i: number; r: number };
  return solAuto(s, { k: "tab", i: b.i, at: s.tab[b.i].length - 1 });
}
/** Any move left at all (including drawing)? Used for the "Keine Züge mehr" hint. */
export function solHasMove(s: Sol): boolean {
  if (s.stock.length || s.waste.length) { // drawing through the stock can still reveal a playable card
    const all = [...s.stock, ...s.waste];
    if (all.some((c) => s.found.some((f) => solFitsFound(c, f)) || s.tab.some((p) => solFits(c, p)))) return true;
  }
  for (let i = 0; i < 7; i++) {
    const p = s.tab[i];
    for (let at = 0; at < p.length; at++) {
      if (!p[at].up) continue;
      const g = solPick(s, { k: "tab", i, at }); if (!g) continue;
      if (g.length === 1 && s.found.some((f) => solFitsFound(g[0], f))) return true;
      for (let j = 0; j < 7; j++) if (j !== i && solFits(g[0], s.tab[j]) && !(at === 0 && !s.tab[j].length)) return true;
    }
  }
  return false;
}
export const solValid = (s: unknown): s is Sol => { const x = s as Sol; return !!x && Array.isArray(x.tab) && x.tab.length === 7 && Array.isArray(x.found) && x.found.length === 4; };

// ================================================================== Würfelblock (five dice, 13 boxes)
export const WB_CATS = ["Einser", "Zweier", "Dreier", "Vierer", "Fünfer", "Sechser", "Dreierpasch", "Viererpasch", "Full House", "Kleine Straße", "Große Straße", "Fünf gleiche", "Chance"] as const;
export interface Wb { players: number; sheets: (number | null)[][]; dice: number[]; held: boolean[]; rolls: number; turn: number; over: boolean }
const sum = (d: number[]) => d.reduce((a, b) => a + b, 0);
const counts = (d: number[]) => { const c = [0, 0, 0, 0, 0, 0, 0]; for (const x of d) c[x]++; return c; };
const run = (d: number[]) => { const set = new Set(d); let best = 0, cur = 0; for (let v = 1; v <= 6; v++) { cur = set.has(v) ? cur + 1 : 0; best = Math.max(best, cur); } return best; };
export function wbScore(d: number[], cat: number): number {
  const c = counts(d), mx = Math.max(...c);
  if (cat < 6) return c[cat + 1] * (cat + 1);
  switch (cat) {
    case 6: return mx >= 3 ? sum(d) : 0;
    case 7: return mx >= 4 ? sum(d) : 0;
    case 8: return (c.includes(3) && c.includes(2)) || mx === 5 ? 25 : 0;
    case 9: return run(d) >= 4 ? 30 : 0;
    case 10: return run(d) === 5 ? 40 : 0;
    case 11: return mx === 5 ? 50 : 0;
    default: return sum(d);
  }
}
export const wbUpper = (sh: (number | null)[]) => sh.slice(0, 6).reduce<number>((a, b) => a + (b ?? 0), 0);
export const wbBonus = (sh: (number | null)[]) => (wbUpper(sh) >= 63 ? 35 : 0);
export const wbTotal = (sh: (number | null)[]) => sh.reduce<number>((a, b) => a + (b ?? 0), 0) + wbBonus(sh);
export function wbNew(players = 1): Wb {
  return { players, sheets: Array.from({ length: players }, () => Array(13).fill(null)), dice: [1, 2, 3, 4, 5], held: Array(5).fill(false), rolls: 0, turn: 0, over: false };
}
export function wbRoll(s: Wb, rng: Rng = Math.random): Wb {
  if (s.over || s.rolls >= 3) return s;
  const held = s.rolls === 0 ? Array(5).fill(false) : s.held;
  return { ...s, held, dice: s.dice.map((v, i) => (held[i] ? v : 1 + Math.floor(rng() * 6))), rolls: s.rolls + 1 };
}
export const wbHold = (s: Wb, i: number): Wb => (s.rolls === 0 || s.rolls >= 3 || s.over ? s : { ...s, held: s.held.map((h, k) => (k === i ? !h : h)) });
export function wbPick(s: Wb, cat: number): Wb {
  if (s.over || s.rolls === 0 || s.sheets[s.turn][cat] !== null) return s;
  const sheets = s.sheets.map((sh, p) => (p === s.turn ? sh.map((v, k) => (k === cat ? wbScore(s.dice, cat) : v)) : sh));
  const over = sheets.every((sh) => sh.every((v) => v !== null));
  return { ...s, sheets, held: Array(5).fill(false), rolls: 0, turn: over ? s.turn : (s.turn + 1) % s.players, over };
}
export const wbValid = (s: unknown): s is Wb => { const w = s as Wb; return !!w && Array.isArray(w.sheets) && Array.isArray(w.dice) && w.dice.length === 5 && Array.isArray(w.held) && typeof w.turn === "number"; };
// What a box is "worth" on average when used well – lets the computer decide whether a score is good for that box.
const PAR = [2.1, 5.3, 8.5, 12.2, 15.5, 18.8, 21.7, 13.1, 22.6, 29.2, 32.7, 16.9, 22.0];
function catValue(sh: (number | null)[], d: number[], cat: number): number {
  const sc = wbScore(d, cat);
  let v = sc - PAR[cat];
  if (cat < 6) { // the upper bonus: three of a face keeps it on track
    const need = 63 - wbUpper(sh), aim = (cat + 1) * 3;
    v += need > 0 ? (sc - aim) * 0.9 : 0;
    if (need > 0 && wbUpper(sh) + sc >= 63) v += 30;
  }
  if (cat === 12) v -= 4; // keep the chance for later
  return v;
}
function bestCat(sh: (number | null)[], d: number[], smart: boolean): { cat: number; v: number } {
  let cat = -1, v = -Infinity;
  for (let k = 0; k < 13; k++) { if (sh[k] !== null) continue; const x = smart ? catValue(sh, d, k) : wbScore(d, k); if (x > v) { v = x; cat = k; } }
  return { cat, v };
}
// All outcomes of rerolling k dice, with their counts (6^k combinations as multisets).
const OUTS: { dice: number[]; w: number }[][] = [];
for (let k = 0; k <= 5; k++) {
  const map = new Map<string, { dice: number[]; w: number }>();
  const rec = (pre: number[]) => { if (pre.length === k) { const key = [...pre].sort().join(""); const e = map.get(key); if (e) e.w++; else map.set(key, { dice: [...pre].sort(), w: 1 }); return; } for (let v = 1; v <= 6; v++) rec([...pre, v]); };
  rec([]); OUTS.push([...map.values()]);
}
function holdValue(sh: (number | null)[], d: number[], mask: number, depth: number): number {
  const kept = d.filter((_, i) => mask & (1 << i)), k = 5 - kept.length;
  let total = 0, w = 0;
  for (const o of OUTS[k]) {
    const nd = [...kept, ...o.dice];
    const v = depth > 1 ? bestHold(sh, nd, depth - 1).v : bestCat(sh, nd, true).v;
    total += v * o.w; w += o.w;
  }
  return total / w;
}
const holdCache = new Map<string, { mask: number; v: number }>();
function bestHold(sh: (number | null)[], d: number[], depth: number): { mask: number; v: number } {
  const key = `${sh.map((x) => (x === null ? "-" : "x")).join("")}${wbUpper(sh)}|${[...d].sort().join("")}|${depth}`;
  const sorted = [...d].sort();
  const hit = holdCache.get(key);
  let res: { mask: number; v: number };
  if (hit) res = hit;
  else {
    res = { mask: 31, v: bestCat(sh, sorted, true).v };
    const seen = new Set<string>();
    for (let m = 0; m < 31; m++) {
      const id = sorted.filter((_, i) => m & (1 << i)).join(""); if (seen.has(id)) continue; seen.add(id);
      const v = depth === 2 ? holdValueFast(sh, sorted, m) : holdValue(sh, sorted, m, depth);
      if (v > res.v) res = { mask: m, v };
    }
    if (holdCache.size > 20000) holdCache.clear();
    holdCache.set(key, res);
  }
  // map the mask on the sorted dice back to the real dice positions
  const want = sorted.filter((_, i) => res.mask & (1 << i)), used = Array(5).fill(false);
  let mask = 0;
  for (const v of want) { const i = d.findIndex((x, k) => x === v && !used[k]); used[i] = true; mask |= 1 << i; }
  return { mask, v: res.v };
}
// Two rolls left: approximate the second reroll by the best single-step hold of each outcome (cached per multiset).
function holdValueFast(sh: (number | null)[], d: number[], mask: number): number {
  const kept = d.filter((_, i) => mask & (1 << i)), k = 5 - kept.length;
  let total = 0, w = 0;
  for (const o of OUTS[k]) { const nd = [...kept, ...o.dice]; total += bestHold(sh, nd, 1).v * o.w; w += o.w; }
  return total / w;
}
/** The computer's decision for the current dice: which dice to keep, or which box to fill. */
export function wbAi(s: Wb, level: Lvl, rng: Rng = Math.random): { hold: boolean[] } | { cat: number } {
  const sh = s.sheets[s.turn], d = s.dice;
  if (level === "easy") {
    if (s.rolls < 3 && rng() < 0.75) { const c = counts(d), v = c.indexOf(Math.max(...c)); return { hold: d.map((x) => x === v && rng() < 0.85) }; }
    return { cat: bestCat(sh, d, false).cat };
  }
  if (level === "normal") {
    if (s.rolls < 3) {
      const best = bestCat(sh, d, true);
      if (best.v > 8) return { cat: best.cat };
      const c = counts(d), mx = Math.max(...c);
      if (run(d) >= 3 && mx < 3 && (sh[9] === null || sh[10] === null)) { const keep = new Set<number>(); return { hold: d.map((x) => !keep.has(x) && (keep.add(x), true)) }; }
      const v = c.lastIndexOf(mx);
      return { hold: d.map((x) => x === v) };
    }
    return { cat: bestCat(sh, d, true).cat };
  }
  if (s.rolls < 3) {
    const now = bestCat(sh, d, true), h = bestHold(sh, d, 3 - s.rolls);
    if (h.mask === 31 || now.v >= h.v) return { cat: now.cat };
    return { hold: d.map((_, i) => !!(h.mask & (1 << i))) };
  }
  return { cat: bestCat(sh, d, true).cat };
}

// ================================================================== Wortraten (guess the word)
export const WR_WORDS: Record<string, string[]> = {
  Tiere: ["ELEFANT", "GIRAFFE", "KROKODIL", "PINGUIN", "SCHMETTERLING", "EICHHÖRNCHEN", "KÄNGURU", "NASHORN", "PAPAGEI", "SCHILDKRÖTE", "DELFIN", "WASCHBÄR", "FLEDERMAUS", "LEOPARD", "ERDMÄNNCHEN", "OKTOPUS", "KAMEL", "HAMSTER", "QUALLE", "ZEBRA"],
  Essen: ["SPAGHETTI", "PFANNKUCHEN", "BRATWURST", "ERDBEERE", "KARTOFFEL", "SCHOKOLADE", "BREZEL", "LASAGNE", "GURKENSALAT", "APFELSTRUDEL", "WASSERMELONE", "KÄSEKUCHEN", "POMMES", "MÜSLI", "BLAUBEERE", "ANANAS", "ZWIEBEL", "KNOBLAUCH", "SUSHI", "TOMATENSUPPE"],
  Gaming: ["KONTROLLER", "BILDSCHIRM", "TASTATUR", "HEADSET", "SPIELSTAND", "LEVEL", "ENDGEGNER", "BESTENLISTE", "MEHRSPIELER", "GRAFIKKARTE", "PROZESSOR", "LAUTSPRECHER", "JOYSTICK", "TURNIER", "STREAMER", "ERFOLG", "INVENTAR", "SPEICHERPUNKT", "LADEBILDSCHIRM", "MINISPIEL"],
  Sport: ["FUSSBALL", "BASKETBALL", "SCHWIMMEN", "TISCHTENNIS", "SKISPRINGEN", "HANDBALL", "VOLLEYBALL", "MARATHON", "BOGENSCHIESSEN", "KLETTERN", "RADRENNEN", "EISHOCKEY", "TURNEN", "GOLFSCHLÄGER", "TORWART", "SCHIEDSRICHTER", "STADION", "MEDAILLE", "ELFMETER", "SURFEN"],
  Natur: ["REGENBOGEN", "GEWITTER", "WASSERFALL", "VULKAN", "SONNENBLUME", "SCHNEEFLOCKE", "TANNENBAUM", "GLETSCHER", "WÜSTE", "REGENWALD", "LÖWENZAHN", "PILZ", "STERNSCHNUPPE", "MONDFINSTERNIS", "BERGGIPFEL", "SANDSTRAND", "NEBEL", "WIRBELSTURM", "KASTANIE", "EISZAPFEN"],
  Berufe: ["FEUERWEHRMANN", "ÄRZTIN", "BÄCKER", "PILOTIN", "ASTRONAUT", "TIERÄRZTIN", "GÄRTNER", "POLIZIST", "LEHRERIN", "ARCHITEKT", "KOCH", "MECHANIKER", "PROGRAMMIERERIN", "FRISEUR", "SCHREINER", "JOURNALISTIN", "ZAHNARZT", "BAUARBEITER", "MUSIKERIN", "FOTOGRAF"],
};
export const WR_LIVES = 8;
export const WR_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ".split("");
export interface Wr { word: string; cat: string; guessed: string[]; wrong: number; over: null | "won" | "lost" }
/** Upper case, letters only (spaces and hyphens are shown, never guessed). */
export const wrNorm = (w: string) => w.trim().toUpperCase().replace(/ß/g, "SS").replace(/[^A-ZÄÖÜ -]/g, "").replace(/\s+/g, " ");
export function wrNew(word: string, cat = ""): Wr { return { word: wrNorm(word), cat, guessed: [], wrong: 0, over: null }; }
export function wrRandom(cat: string | "all", rng: Rng = Math.random, avoid: string[] = []): Wr {
  const cats = cat === "all" ? Object.keys(WR_WORDS) : [cat];
  const pool = cats.flatMap((c) => WR_WORDS[c].map((w) => ({ w, c }))).filter((x) => !avoid.includes(x.w));
  const x = pick(pool.length ? pool : cats.flatMap((c) => WR_WORDS[c].map((w) => ({ w, c }))), rng);
  return wrNew(x.w, x.c);
}
export const wrMask = (s: Wr) => s.word.split("").map((ch) => (/[A-ZÄÖÜ]/.test(ch) && !s.guessed.includes(ch) && !s.over ? "" : ch));
export function wrGuess(s: Wr, letter: string): Wr {
  const L = letter.toUpperCase();
  if (s.over || s.guessed.includes(L) || !WR_LETTERS.includes(L)) return s;
  const hit = s.word.includes(L), guessed = [...s.guessed, L], wrong = s.wrong + (hit ? 0 : 1);
  const won = s.word.split("").every((ch) => !/[A-ZÄÖÜ]/.test(ch) || guessed.includes(ch));
  return { ...s, guessed, wrong, over: won ? "won" : wrong >= WR_LIVES ? "lost" : null };
}
export const wrValidWord = (w: string) => { const n = wrNorm(w).replace(/[ -]/g, ""); return n.length >= 3 && n.length <= 24; };
