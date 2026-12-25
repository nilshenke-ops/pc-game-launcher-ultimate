// What a person owns and wears. Everything comes from playing: levels of experience open a few things, stars from finished matches buy
// exactly the thing one picks. No money, no luck, no trading. Stored on this device and in the account of the app.
import { noWear, packLook, readLook } from "../sim/look";
import type { Wear } from "../sim/look";
import { WEAPONS } from "../sim/data";
import type { WeaponId } from "../sim/data";
import { EMBLEMS } from "./emblems";
import { FINISHES, TIERS } from "./finishes";
import type { Tier } from "./finishes";

export type Kind = "finish" | "motif" | "charm" | "knife" | "glove" | "figure" | "music";
export interface Thing { key: string; kind: Kind; id: number; name: string; en: string; tier: Tier; /** from this experience on it is open anyway */ xp?: number; /** figures: side */ side?: 0 | 1 }
type Row = [string, string, number, number?];
const list = (kind: Kind, pre: string, rows: Row[], first = 0): Thing[] => rows.map(([name, en, t, xp], i) => ({ key: `${pre}${i + first}`, kind, id: i + first, name, en, tier: TIERS[t], xp }));
export const CHARMS = list("charm", "c", [["Anker", "Anchor", 0, 0], ["Boje", "Buoy", 0], ["Leuchtturm", "Lighthouse", 2], ["Badeente", "Rubber duck", 2], ["Hering", "Herring", 1], ["Laterne", "Lantern", 3], ["Würfel", "Dice", 1], ["Steuerrad", "Ship's wheel", 1], ["Flaschenpost", "Message in a bottle", 2], ["Schiffsglocke", "Ship's bell", 1], ["Blockrolle", "Pulley block", 0], ["Taucherhelm", "Diving helmet", 4]], 1);
/** Shapes of the knife; the number is the `form` of its look. The first is the knife everybody has. */
export const KNIVES = list("knife", "k", [["Austernmesser", "Oyster knife", 0, 0], ["Filetiermesser", "Filleting knife", 1], ["Klaue", "Claw", 4], ["Klappmesser", "Folding knife", 1, 1500], ["Fächermesser", "Fan knife", 4], ["Jagdmesser", "Hunting knife", 2], ["Stiefeldolch", "Boot dagger", 3], ["Entermesser", "Boarding cutlass", 3], ["Tauchermesser", "Diver's knife", 2, 5000], ["Kappmesser", "Rope knife", 1]]);
export const KNIFE_FILES = ["messer", "filet", "klaue", "klapp", "faecher", "jagd", "dolch", "enter", "taucher", "kapp"] as const;
export const GLOVES = list("glove", "g", [["Arbeitshandschuh", "Work glove", 0, 0], ["Lederhandschuh", "Leather glove", 1, 1000], ["Taucherhandschuh", "Diver glove", 2, 3000], ["Schweißer", "Welder", 0], ["Grobstrick", "Chunky knit", 1], ["Winterdienst", "Winter service", 0], ["Rennfahrer", "Racing driver", 2], ["Karpfen", "Koi", 3], ["Sturmwarnung", "Storm warning", 1], ["Delfter Hand", "Delft hand", 3], ["Glutgriff", "Ember grip", 4], ["Nordlicht", "Northern lights", 4]]);
export const FIGURES = ([["Deichwache", "Dike guard", 0, 0], ["Räumdienst", "Clearance crew", 0, 0], ["Lotsin", "Pilot", 1], ["Taucherstaffel", "Diving squad", 2], ["Schleusenmeister", "Lock keeper", 3], ["Strandräuber", "Beachcomber", 0, 0], ["Schmuggler", "Smuggler", 0, 0], ["Heizer", "Stoker", 1], ["Netzflicker", "Net mender", 2], ["Sturmreiter", "Storm rider", 3]] as Row[]).map(([name, en, t, xp], i): Thing => ({ key: `p${i}`, kind: "figure", id: i, name, en, tier: TIERS[t], xp, side: i < 5 ? 0 : 1 }));
export const MUSIC = list("music", "m", [["Hafenklänge", "Harbour sounds", 0, 0], ["Seenebel", "Sea fog", 1], ["Dampfhammer", "Steam hammer", 2], ["Shantychor", "Shanty choir", 2], ["Neonkai", "Neon quay", 3], ["Orkan", "Hurricane", 3], ["Spieluhr", "Music box", 1]]);
export const MOTIFS: Thing[] = EMBLEMS.map((e) => ({ key: `s${e.id}`, kind: "motif", id: e.id, name: e.name, en: e.en, tier: e.tier, xp: e.tier === "Einfach" ? 0 : undefined }));
export const PAINTS: Thing[] = FINISHES.map((f) => ({ key: `f${f.id}`, kind: "finish", id: f.id, name: f.name, en: f.en, tier: f.tier, xp: f.xp }));
export const THINGS: Thing[] = [...PAINTS, ...MOTIFS, ...CHARMS, ...KNIVES, ...GLOVES, ...FIGURES, ...MUSIC];
const byKey = new Map(THINGS.map((t) => [t.key, t]));
export const thing = (key: string) => byKey.get(key);
export const PRICE: Record<Tier, number> = { Einfach: 3, Solide: 5, Selten: 8, Edel: 14, Legendär: 24 };

export interface Profile {
  xp: number; stars: number; /** keys of things from the workshop */ own: string[];
  /** look per weapon ("lotse" on both sides, "0:lotse" only as a warden), things on it */ equipped: Partial<Record<string, number>>; deco: Partial<Record<string, string>>;
  glove: number; figure: [number, number]; patch: number; spray: number; music: number; /** favourites (keys of finishes), a new one for every match */ fav: string[]; shuffle: boolean;
  /** what was bought today, chosen this week, matches this week */ day: { id: number; got: string[] }; week: { id: number; got: string[]; n: number };
}
const KEY = "nullpegel.profile.v1";
const whole = (v: unknown, lo = 0, hi = 1e9, d = lo) => { const n = Number(v); return typeof v === "number" && Number.isFinite(n) ? Math.max(lo, Math.min(hi, Math.round(n))) : d; };
const strings = (v: unknown) => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === "string" && byKey.has(x)))] : []);
const table = <T extends string | number>(v: unknown, t: "string" | "number"): Partial<Record<string, T>> => Object.fromEntries(Object.entries(v && typeof v === "object" ? v : {}).filter(([k, q]) => (k === "res" || Object.hasOwn(WEAPONS, k.replace(/^[01]:/, ""))) && typeof q === t)) as Partial<Record<string, T>>;
/** Reads every older version too: the three knives of the first one become finishes, played matches count as stars once. */
export function readProfile(v: unknown): Profile {
  const p = (v && typeof v === "object" ? v : {}) as Partial<Profile> & { knife?: number; seeds?: Record<string, number> }, xp = whole(p.xp), old = p.own === undefined, equipped = table<number>(p.equipped, "number");
  if (old && (p.knife === 1 || p.knife === 2)) equipped.messer = packLook({ id: p.knife === 1 ? 10 : 12 }); const fig = Array.isArray(p.figure) ? p.figure : [];
  return { xp, stars: old ? Math.min(60, Math.floor(xp / 300)) : whole(p.stars), own: strings(p.own), equipped, deco: table<string>(p.deco, "string"), glove: whole(p.glove, 0, GLOVES.length - 1), figure: [whole(fig[0], -1, 4, -1), whole(fig[1], -1, 4, -1)], patch: whole(p.patch, 0, 99), spray: whole(p.spray, 0, EMBLEMS.length - 1), music: whole(p.music, 0, MUSIC.length - 1), fav: strings(p.fav), shuffle: p.shuffle === true, day: { id: whole(p.day?.id), got: strings(p.day?.got) }, week: { id: whole(p.week?.id), got: strings(p.week?.got), n: whole(p.week?.n) } };
}
export function loadProfile(): Profile { try { return readProfile(JSON.parse(localStorage.getItem(KEY) ?? "{}")); } catch { return readProfile({}); } }
export function saveProfile(p: Profile) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* storage full or blocked */ } }
export const owns = (p: Profile, t: Thing) => p.own.includes(t.key) || (t.xp !== undefined && p.xp >= t.xp);

// ---------- offers ----------
export const dayOf = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5);
export const weekOf = (day: number) => Math.floor((day + 3) / 7); // Monday to Sunday
function dice(seed: number) { let a = seed >>> 0 || 1; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const mixed = <T>(l: T[], r: () => number) => l.map((x) => [r(), x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
/** The eight things of the day: the same for everybody who still lacks them, what is bought today stays on the shelf until midnight. */
export function offers(p: Profile, day: number): Thing[] {
  const r = dice(day * 7919 + 11), got = p.day.id === day ? p.day.got : [], free = (t: Thing) => got.includes(t.key) || !owns(p, t), out: Thing[] = [];
  const from = (l: Thing[], n: number) => { for (const t of mixed(l, r)) if (n > 0 && free(t) && !out.includes(t)) { out.push(t); n--; } };
  from(PAINTS.filter((t) => t.tier === "Einfach" || t.tier === "Solide"), 2); from(PAINTS.filter((t) => t.tier === "Selten"), 1); from(PAINTS.filter((t) => t.tier === "Edel" || t.tier === "Legendär"), 1);
  from(MOTIFS, 1); from([...CHARMS, ...GLOVES], 1); from([...KNIVES, ...FIGURES], 1); from([...MUSIC, ...CHARMS, ...GLOVES], 1); if (out.length < 8) from(THINGS, 8 - out.length); return out;
}
export const price = (t: Thing) => PRICE[t.tier];
export function buy(p: Profile, key: string, day: number): Profile | null {
  const t = byKey.get(key); if (!t || owns(p, t) || p.stars < price(t) || !offers(p, day).includes(t)) return null;
  return { ...p, stars: p.stars - price(t), own: [...p.own, key], day: { id: day, got: [...(p.day.id === day ? p.day.got : []), key] } };
}
/** Four rewards every week, two may be taken once a match was finished. A key "*15" stands for stars. */
export function weekly(p: Profile, day: number): { things: (Thing | number)[]; left: number; open: boolean; got: string[]; stars: boolean } {
  const w = weekOf(day), same = p.week.id === w, got = same ? p.week.got : [], r = dice(w * 104729 + 5), free = (t: Thing) => got.includes(t.key) || !owns(p, t), one = (l: Thing[]) => mixed(l, r).find((t) => free(t));
  const things = [one(PAINTS.filter((t) => t.tier === "Selten" || t.tier === "Edel")), one(MOTIFS), one([...CHARMS, ...GLOVES, ...KNIVES].filter((t) => t.tier !== "Legendär"))].filter((t): t is Thing => !!t), stars = same && p.week.n >= 1000;
  return { things: [...things, WEEK_STARS], got, stars, left: Math.max(0, 2 - got.length - (stars ? 1 : 0)), open: same && p.week.n % 1000 > 0 };
}
export const WEEK_STARS = 8;
export function take(p: Profile, key: string | null, day: number): Profile | null {
  const w = weekly(p, day); if (!w.open || !w.left) return null;
  if (key === null) return w.stars ? null : { ...p, stars: p.stars + WEEK_STARS, week: { ...p.week, n: p.week.n + 1000 } };
  const t = w.things.find((x): x is Thing => typeof x !== "number" && x.key === key); if (!t || owns(p, t)) return null; return { ...p, own: [...p.own, key], week: { ...p.week, got: [...p.week.got, key] } };
}
/** Stars of a finished match: for the time played, for winning, for the best of the match. */
export const starsFor = (rounds: number, won: boolean, best: boolean) => Math.max(1, Math.min(4, Math.round(rounds / 6))) + (won ? 2 : 0) + (best ? 1 : 0);
export function reward(p: Profile, stars: number, day: number): Profile { const w = weekOf(day); return { ...p, stars: p.stars + stars, week: p.week.id === w ? { ...p.week, n: p.week.n + 1 } : { id: w, got: [], n: 1 } }; }

// ---------- what goes into the match ----------
/** Only things one owns; favourites are drawn anew for every match. `kills` = numbers for the counters. */
export function wear(p: Profile, kills: (w: WeaponId) => number = () => 0, r: () => number = Math.random): Wear {
  const out = noWear(), has = (pre: string, id: number) => { const t = byKey.get(pre + id); return !!t && owns(p, t); }, fav = p.shuffle ? p.fav.filter((k) => owns(p, byKey.get(k)!)) : [];
  for (const [k, v] of Object.entries(p.equipped)) { const l = readLook(v!); if (l.id && !has("f", l.id)) l.id = 0; if (l.form && !has("k", l.form)) l.form = 0; out.skins[k] = packLook(l); }
  if (fav.length) for (const w of Object.keys(WEAPONS)) if (w !== "zitterrochen") { const l = readLook(out.skins[w] ?? 0); out.skins[w] = packLook({ ...l, id: byKey.get(fav[Math.floor(r() * fav.length)])!.id }); delete out.skins[`0:${w}`]; delete out.skins[`1:${w}`]; }
  for (const [k, v] of Object.entries(p.deco)) { const n = v!.split(",").map(Number); if (n[0] && !has("c", n[0])) n[0] = 0; if (n[1] >= 0) n[1] = kills(k.replace(/^[01]:/, "") as WeaponId); const keep = [n[0], n[1]]; for (let i = 2; i + 6 < n.length; i += 7) if (has("s", n[i])) keep.push(...n.slice(i, i + 7)); if (keep[0] || keep[1] >= 0 || keep.length > 2) out.deco[k] = keep.join(","); }
  out.glove = has("g", p.glove) ? p.glove : 0; out.figure = [p.figure[0] >= 0 && has("p", p.figure[0]) ? p.figure[0] : -1, p.figure[1] >= 0 && has("p", p.figure[1] + 5) ? p.figure[1] : -1]; out.patch = p.patch && has("s", p.patch - 1) ? p.patch : 0; out.spray = has("s", p.spray) ? p.spray : 0; return out;
}
export const musicOf = (p: Profile) => { const t = MUSIC[p.music]; return t && owns(p, t) ? p.music : 0; };
