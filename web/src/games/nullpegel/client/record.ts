// The long memory of the own player: ratings, sums, guns, maps, the last 50 matches, awards. Everything is measured in
// played matches, nothing is made up; it stays in this browser and travels with the account of the app.
import { WEAPONS } from "../sim/data";
import type { BotLevel, WeaponId } from "../sim/data";
import { HOW } from "../sim/game";
import type { Ev, Game, Mode, Player } from "../sim/game";
import type { MapId } from "../sim/map";
import { RATED } from "../sim/rules";
import { botRating, change, worth } from "../sim/rank";
import type { Ladder } from "../sim/rank";
import { RATING } from "../sim/data";

export const RECORD_KEY = "nullpegel.record.v1";
export const SUMS = ["n", "won", "rounds", "roundsWon", "kills", "deaths", "assists", "heads", "dmg", "mvp", "plants", "defuses", "use", "firstWon", "firstLost", "soloTry", "solo", "solo3", "ace", "quad", "knife", "nade", "nadeDmg", "flashed", "wall", "smoke", "blind", "air", "noscope", "far", "payback", "pistol", "home", "tower", "human", "humanWon", "flawless", "comeback"] as const;
export type Sum = (typeof SUMS)[number];
export interface GunSum { shots: number; hits: number; heads: number; kills: number; dmg: number }
export interface Rate { r: number; n: number; best: number }
export interface Entry { t: number; mode: Mode; map: MapId; people: boolean; got: 0 | 0.5 | 1; own: number; foe: number; k: number; d: number; a: number; hs: number; dmg: number; rounds: number; w: number; /** change of the rating */ by?: number; /** rating afterwards */ r?: number; left?: boolean }
export type Pool = "bots" | "people";
export interface Rec { sum: Record<Sum, number>; guns: Partial<Record<WeaponId, GunSum>>; maps: Partial<Record<MapId, [number, number]>>; modes: Partial<Record<Mode, [number, number]>>; prem: Record<Pool, Rate>; comp: Record<Pool, Partial<Record<MapId, Rate>>>; log: Entry[]; got: Record<string, number>; years: Record<string, number> }

const n0 = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : 0);
const o = (v: unknown) => (v && typeof v === "object" && !Array.isArray(v) ? v : {}) as Record<string, unknown>;
export const freshRate = (l: Ladder): Rate => ({ r: RATING[l].start, n: 0, best: 0 });
const readRate = (v: unknown, l: Ladder): Rate => { const x = o(v); return "r" in x ? { r: n0(x.r), n: n0(x.n), best: n0(x.best) } : freshRate(l); };
const pairs = (v: unknown) => Object.fromEntries(Object.entries(o(v)).filter(([, p]) => Array.isArray(p)).map(([k, p]) => [k, [n0((p as unknown[])[0]), n0((p as unknown[])[1])]])) as Record<string, [number, number]>;
export function readRec(v: unknown): Rec {
  const x = o(v), s = o(x.sum), comp = o(x.comp), prem = o(x.prem), rates = (q: unknown) => Object.fromEntries(Object.entries(o(q)).map(([k, r]) => [k, readRate(r, "comp")]));
  return {
    sum: Object.fromEntries(SUMS.map((k) => [k, n0(s[k])])) as Rec["sum"],
    guns: Object.fromEntries(Object.entries(o(x.guns)).filter(([k]) => k in WEAPONS).map(([k, g]) => { const q = o(g); return [k, { shots: n0(q.shots), hits: n0(q.hits), heads: n0(q.heads), kills: n0(q.kills), dmg: n0(q.dmg) }]; })),
    maps: pairs(x.maps), modes: pairs(x.modes), prem: { bots: readRate(prem.bots, "prem"), people: readRate(prem.people, "prem") }, comp: { bots: rates(comp.bots), people: rates(comp.people) },
    log: Array.isArray(x.log) ? (x.log as Entry[]).filter((e) => e && typeof e === "object" && typeof e.t === "number" && typeof e.map === "string" && typeof e.mode === "string").slice(0, 50) : [],
    got: Object.fromEntries(Object.entries(o(x.got)).map(([k, t]) => [k, n0(t)])), years: Object.fromEntries(Object.entries(o(x.years)).map(([k, t]) => [k, n0(t)])),
  };
}
export function loadRec(): Rec { try { return readRec(JSON.parse(localStorage.getItem(RECORD_KEY) ?? "{}")); } catch { return readRec({}); } }
export function saveRec(r: Rec) { try { localStorage.setItem(RECORD_KEY, JSON.stringify(r)); } catch { /* storage full or blocked */ } }
export const rateOf = (r: Rec, mode: Mode, map: MapId, pool: Pool): Rate => (mode === "premier" ? r.prem[pool] : r.comp[pool][map] ?? freshRate("comp"));
export const ladderOf = (mode: Mode): Ladder => (mode === "premier" ? "prem" : "comp");
/** What the own numbers are worth for others: sent along when a room starts a match. */
export const ownRates = (r: Rec) => ({ p: r.prem.people.r, c: Object.fromEntries(Object.entries(r.comp.people).map(([k, v]) => [k, v!.r])) });

/** XP of this year count for the award of the year. */
export function addYear(xp: number, now = new Date()) { if (xp <= 0) return; const r = loadRec(), y = String(now.getFullYear()); r.years[y] = (r.years[y] ?? 0) + xp; saveRec(r); }
export const YEAR = [10000, 30000, 60000];
export const yearStage = (xp: number) => YEAR.filter((v) => xp >= v).length;

export interface Result { entry: Entry; rate?: { ladder: Ladder; pool: Pool; before: Rate; after: Rate; map: MapId }; news: string[] }
/** Counts one match of the own player and books it at the end. */
export class Recorder {
  readonly s = Object.fromEntries(SUMS.map((k) => [k, 0])) as Record<Sum, number>; guns: Rec["guns"] = {}; result: Result | null = null;
  private used = false; private fell = false; private first = true; private foes = 0; private kills = 0; private low = 0;
  private gun(w: WeaponId) { return (this.guns[w] ??= { shots: 0, hits: 0, heads: 0, kills: 0, dmg: 0 }); }
  /** Only matches with the rules everybody has: no training, no custom game, no warm-up. */
  static counts = (g: Game) => g.cfg.mode !== "train" && g.cfg.mode !== "custom";
  on(e: Ev, g: Game, me: Player) {
    if (this.result || g.warm || !Recorder.counts(g)) return; const s = this.s;
    switch (e.t) {
      case "spawn": if (e.id === me.id && !g.arena) { this.used = this.fell = false; this.first = true; this.foes = 0; this.kills = 0; } break;
      case "shot": if (e.id === me.id && WEAPONS[e.w]?.kind !== "knife") this.gun(e.w).shots += WEAPONS[e.w].pellets; // every pellet can hit
        break;
      case "hit": {
        const v = g.byId(e.victim); if (e.attacker !== me.id || !v || !g.enemies(me, v)) break; s.dmg += e.dmg;
        if (e.w in WEAPONS) { const q = this.gun(e.w as WeaponId); q.hits++; q.dmg += e.dmg; if (e.zone === "head") q.heads++; } else s.nadeDmg += e.dmg; break;
      }
      case "flash": { const v = g.byId(e.id); if (e.by === me.id && v && g.enemies(me, v) && e.power > 0.4) s.flashed++; break; }
      case "plant": if (e.id === me.id) s.plants++; break;
      case "defused": if (e.id === me.id) s.defuses++; break;
      case "home": if (e.id === me.id) s.home++; break;
      case "tower": if (me.alive && g.onTower(me) && e.squad === me.squad) s.tower++; break;
      case "kill": {
        const v = g.byId(e.victim); if (!v) break; const k = g.byId(e.killer), foe = !!k && k !== v && g.enemies(k, v);
        if (foe && this.first && !g.arena) { this.first = false; if (k === me) s.firstWon++; if (v === me) s.firstLost++; }
        if (v === me) { s.deaths++; this.fell = true; } else if (k === me && foe && !v.dummy) {
          s.kills++; this.used = true; this.kills++; const kind = e.w in WEAPONS ? WEAPONS[e.w as WeaponId].kind : null; if (kind) this.gun(e.w as WeaponId).kills++; if (e.head) s.heads++;
          if (!kind) s.nade++; else if (kind === "knife") s.knife++; else if (kind === "pistol") s.pistol++; if (e.wall) s.wall++; if (e.how & HOW.smoke) s.smoke++; if (e.how & HOW.blind) s.blind++; if (e.how & HOW.air) s.air++; if (e.how & HOW.noscope) s.noscope++; if (e.how & HOW.payback) s.payback++;
          if (Math.hypot(v.x - me.x, v.z - me.z) > 30) s.far++; if (!g.arena) { if (this.kills === 4) s.quad++; if (this.kills === 5) s.ace++; }
        } else if (e.assist === me.id) { s.assists++; this.used = true; }
        if (!g.arena && !this.foes && me.alive && (g.phase === "live" || g.phase === "planted") && !g.players.some((p) => p !== me && p.alive && p.squad === me.squad)) { this.foes = g.players.filter((p) => p.alive && p.squad !== me.squad).length; if (this.foes) s.soloTry++; }
        break;
      }
      case "round": {
        s.rounds++; if (this.used || !this.fell) s.use++; if (e.mvp === me.id) s.mvp++; const won = e.winner === me.squad; if (won) { s.roundsWon++; if (this.foes) { s.solo++; if (this.foes >= 3) s.solo3++; } if (g.players.every((p) => p.squad !== me.squad || p.alive)) s.flawless++; }
        this.low = Math.max(this.low, g.score[1 - me.squad] - g.score[me.squad]); break;
      }
      case "matchEnd": this.book(g, me, g.won(me) ? 1 : !g.ffa && g.gaveUp < 0 && g.score[0] === g.score[1] ? 0.5 : 0); break;
      default: break;
    }
  }
  /** The own player walks out: a counted match is lost then. */
  leave(g: Game, me: Player) { if (this.result || g.warm || g.phase === "over" || !RATED.includes(g.cfg.mode) || this.s.rounds < 1) return; this.book(g, me, 0, true); }
  book(g: Game, me: Player, got: 0 | 0.5 | 1, left = false, now = Date.now()) {
    if (this.result || !Recorder.counts(g)) return; const s = this.s, r = loadRec(), mode = g.cfg.mode, map = g.cfg.map, rate = g.cfg.rate, foeSquad = (1 - me.squad) as 0 | 1;
    const people = rate ? rate[2 + foeSquad] > 0 : g.players.some((p) => p !== me && p.seat >= 0 && g.enemies(me, p)), pool: Pool = people ? "people" : "bots";
    s.n = 1; s.won = got === 1 ? 1 : 0; if (people) { s.human = 1; s.humanWon = s.won; } if (got === 1 && this.low >= 5) s.comeback = 1;
    const w = worth({ rounds: s.rounds, kills: s.kills, deaths: s.deaths, dmg: s.dmg, use: s.use });
    const entry: Entry = { t: now, mode, map, people, got, own: g.ffa ? g.place(me) : g.score[me.squad], foe: g.ffa ? g.players.length : g.score[foeSquad], k: s.kills, d: s.deaths, a: s.assists, hs: s.heads, dmg: Math.round(s.dmg), rounds: s.rounds, w, ...(left ? { left: true } : {}) };
    this.result = { entry, news: [] };
    if (RATED.includes(mode)) {
      const ladder = ladderOf(mode), before = rateOf(r, mode, map, pool), by = change(before.r, rate ? rate[foeSquad] : botRating(g.cfg.level as BotLevel, ladder), got, before.n, ladder), next = before.r + by, after: Rate = { r: next, n: before.n + 1, best: Math.max(before.best, next) };
      if (mode === "premier") r.prem[pool] = after; else r.comp[pool][map] = after; entry.by = by; entry.r = next; this.result.rate = { ladder, pool, before, after, map };
    }
    for (const k of SUMS) r.sum[k] += s[k]; const add = (t: Record<string, [number, number] | undefined>, k: string) => { const p = t[k] ?? [0, 0]; t[k] = [p[0] + 1, p[1] + s.won]; }; add(r.maps, map); add(r.modes, mode);
    for (const [k, q] of Object.entries(this.guns) as [WeaponId, GunSum][]) { const t = (r.guns[k] ??= { shots: 0, hits: 0, heads: 0, kills: 0, dmg: 0 }); for (const f of ["shots", "hits", "heads", "kills", "dmg"] as const) t[f] += q[f]; }
    r.log.unshift(entry); r.log.length = Math.min(50, r.log.length);
    for (const a of AWARDS) if (!r.got[a.id] && a.now(r) >= a.need) { r.got[a.id] = now; this.result.news.push(a.id); }
    saveRec(r);
  }
}

export interface Award { id: string; de: string; en: string; need: number; now: (r: Rec) => number }
const by = (k: Sum, list: [number, string, string][]): Award[] => list.map(([need, de, en]) => ({ id: `${k}${need}`, de, en, need, now: (r) => r.sum[k] }));
const steps = (r: Rec) => Math.max(0, ...[...Object.values(r.comp.bots), ...Object.values(r.comp.people)].map((x) => x!.best));
export const AWARDS: Award[] = [
  ...by("kills", [[10, "Schalte 10 Gegner aus", "Take out 10 enemies"], [100, "Schalte 100 Gegner aus", "Take out 100 enemies"], [500, "Schalte 500 Gegner aus", "Take out 500 enemies"], [2000, "Schalte 2.000 Gegner aus", "Take out 2,000 enemies"], [5000, "Schalte 5.000 Gegner aus", "Take out 5,000 enemies"]]),
  ...by("heads", [[10, "Lande 10 entscheidende Kopftreffer", "Land 10 deciding headshots"], [100, "Lande 100 entscheidende Kopftreffer", "Land 100 deciding headshots"], [1000, "Lande 1.000 entscheidende Kopftreffer", "Land 1,000 deciding headshots"]]),
  ...by("won", [[1, "Gewinne ein Match", "Win a match"], [10, "Gewinne 10 Matches", "Win 10 matches"], [50, "Gewinne 50 Matches", "Win 50 matches"], [200, "Gewinne 200 Matches", "Win 200 matches"]]),
  ...by("roundsWon", [[50, "Gewinne 50 Runden", "Win 50 rounds"], [500, "Gewinne 500 Runden", "Win 500 rounds"]]),
  ...by("mvp", [[5, "Sei 5-mal die wichtigste Person der Runde", "Be the most valuable player of 5 rounds"], [100, "Sei 100-mal die wichtigste Person der Runde", "Be the most valuable player of 100 rounds"]]),
  ...by("assists", [[25, "Hilf bei 25 Treffern", "Get 25 assists"], [250, "Hilf bei 250 Treffern", "Get 250 assists"]]),
  ...by("plants", [[5, "Bring 5 Resonatoren an", "Plant 5 resonators"], [50, "Bring 50 Resonatoren an", "Plant 50 resonators"]]),
  ...by("defuses", [[1, "Schalte einen Resonator ab", "Shut down a resonator"], [25, "Schalte 25 Resonatoren ab", "Shut down 25 resonators"]]),
  ...by("solo", [[1, "Gewinne eine Runde allein als letzte Person deines Teams", "Win a round as the last one standing"], [10, "Gewinne 10 Runden als letzte Person", "Win 10 rounds as the last one standing"]]),
  ...by("solo3", [[1, "Gewinne allein gegen drei oder mehr", "Win alone against three or more"]]),
  ...by("quad", [[1, "Schalte vier Gegner in einer Runde aus", "Take out four enemies in one round"]]), ...by("ace", [[1, "Schalte alle fünf in einer Runde aus", "Take out all five in one round"], [10, "Schalte 10-mal alle fünf aus", "Take out all five 10 times"]]),
  ...by("firstWon", [[25, "Eröffne 25 Runden mit einem Treffer", "Open 25 rounds with a kill"]]), ...by("pistol", [[50, "Schalte 50 Gegner mit Pistolen aus", "Take out 50 enemies with pistols"]]),
  ...by("knife", [[1, "Triff einen Gegner entscheidend mit dem Messer", "Finish an enemy with the knife"], [25, "Schalte 25 Gegner mit dem Messer aus", "Take out 25 enemies with the knife"]]),
  ...by("nade", [[5, "Schalte 5 Gegner mit Bojen aus", "Take out 5 enemies with grenades"], [50, "Schalte 50 Gegner mit Bojen aus", "Take out 50 enemies with grenades"]]), ...by("nadeDmg", [[5000, "Richte 5.000 Schaden mit Bojen an", "Deal 5,000 damage with grenades"]]),
  ...by("flashed", [[20, "Blende 20 Gegner", "Blind 20 enemies"], [200, "Blende 200 Gegner", "Blind 200 enemies"]]),
  ...by("wall", [[5, "Triff 5 Gegner entscheidend durch Wände", "Finish 5 enemies through walls"]]), ...by("smoke", [[5, "Triff 5 Gegner entscheidend durch Rauch", "Finish 5 enemies through smoke"]]), ...by("blind", [[1, "Schalte jemanden aus, während du geblendet bist", "Take someone out while blinded"]]), ...by("air", [[1, "Schalte jemanden im Sprung aus", "Take someone out while in the air"]]), ...by("noscope", [[3, "Triff 3 Gegner ohne Zielfernrohr", "Finish 3 enemies without the scope"]]),
  ...by("far", [[25, "Triff 25 Gegner aus über 30 Metern", "Finish 25 enemies from over 30 metres"]]), ...by("payback", [[10, "Revanchiere dich 10-mal", "Get payback 10 times"]]), ...by("home", [[3, "Bring 3 Geiseln in Sicherheit", "Bring 3 hostages to safety"]]), ...by("tower", [[10, "Nimm 10 Türme ein", "Take 10 towers"]]),
  ...by("flawless", [[5, "Gewinne 5 Runden, ohne dass jemand aus deinem Team fällt", "Win 5 rounds without losing anybody"]]), ...by("comeback", [[1, "Gewinne ein Match nach 5 Runden Rückstand", "Win a match after being 5 rounds behind"]]), ...by("human", [[1, "Spiele ein Match gegen Menschen", "Play a match against people"], [25, "Spiele 25 Matches gegen Menschen", "Play 25 matches against people"]]), ...by("humanWon", [[10, "Gewinne 10 Matches gegen Menschen", "Win 10 matches against people"]]),
  { id: "maps", de: "Gewinne auf allen 7 gewerteten Karten", en: "Win on all 7 ranked maps", need: 7, now: (r) => (["siel", "werft", "speicher", "plattform", "leuchtfeuer", "zeche", "winterhafen"] as MapId[]).filter((m) => (r.maps[m]?.[1] ?? 0) > 0).length },
  { id: "modes", de: "Spiele 8 verschiedene Modi", en: "Play 8 different modes", need: 8, now: (r) => Object.keys(r.modes).length },
  { id: "guns", de: "Schalte mit 20 verschiedenen Waffen Gegner aus", en: "Take out enemies with 20 different weapons", need: 20, now: (r) => Object.values(r.guns).filter((g) => g!.kills > 0).length },
  { id: "gun100", de: "Schalte mit einer Waffe 100 Gegner aus", en: "Take out 100 enemies with one weapon", need: 100, now: (r) => Math.max(0, ...Object.values(r.guns).map((g) => g!.kills)) },
  { id: "good", de: "Erreiche in einem Match die Wertung 1,50", en: "Reach a rating of 1.50 in a match", need: 1.5, now: (r) => Math.max(0, ...r.log.filter((e) => e.rounds >= 7).map((e) => e.w)) },
  ...([["storm", "Gewinne einen Sturmlauf", "Win a storm run"], ["ladder", "Gewinne ein Wettrüsten", "Win an arms race"], ["rescue", "Gewinne eine Geiselrettung", "Win a hostage rescue"], ["retake", "Gewinne eine Rückeroberung", "Win a retake"], ["duo", "Gewinne ein Spiel zu zweit", "Win a two on two"]] as [Mode, string, string][]).map(([m, de, en]) => ({ id: `m-${m}`, de, en, need: 1, now: (r: Rec) => r.modes[m]?.[1] ?? 0 })),
  ...([[600, "Erreiche auf einer Karte den Rang Deich I", "Reach the rank Dyke I on a map"], [1200, "Erreiche auf einer Karte den Rang Sturm I", "Reach the rank Storm I on a map"], [1700, "Erreiche auf einer Karte den Rang Nullpegel III", "Reach the rank Zero mark III on a map"]] as [number, string, string][]).map(([v, de, en]) => ({ id: `rank${v}`, de, en, need: v, now: steps })),
  ...([[8000, "Erreiche 8.000 Punkte in Premier", "Reach 8,000 points in Premier"], [16000, "Erreiche 16.000 Punkte in Premier", "Reach 16,000 points in Premier"]] as [number, string, string][]).map(([v, de, en]) => ({ id: `prem${v}`, de, en, need: v, now: (r: Rec) => Math.max(r.prem.bots.best, r.prem.people.best) })),
];
