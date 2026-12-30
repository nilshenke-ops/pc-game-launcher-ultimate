import { create } from "zustand";
import { getLanguage } from "../../lib/i18n";
import { CLOTH_KINDS, CLOTHES, LOOKS, type ClothKind, type GameId } from "../shared/balance";
import { lookOf, type DayEntry, type DayRow, type Look } from "../shared/protocol";
import type { FeatId } from "../shared/quests";
import { REWARDS } from "../shared/rewards";
import type { Language } from "./i18n";
import type { Act } from "./keys";

export type Quality = "low" | "medium" | "high";
export type Auto<T extends string> = "auto" | T;
export type Shadows = "off" | "simple" | "fine";
export type Particles = "few" | "normal" | "many";
export type Sharp = 0 | 0.5 | 0.75 | 1 | 1.5;
/** These follow the quality; choosing a quality sets them back to it. */
export const FOLLOW = { sharp: 0, shadows: "auto", particles: "auto", smooth: "auto" } as const;
export interface Settings {
  music: number; effects: number; voices: number; mouse: number; fov: number; /** sharpness of slanted surfaces */ slant: 1 | 4 | 8 | 16; /** film grain */ grain: boolean; invert: boolean; /** how fast the wheel changes a stake */ wheel: number;
  quality: Quality | "auto"; /** share of the screen's own resolution, 0 = what the quality asks for */ sharp: Sharp;
  shadows: Auto<Shadows>; particles: Auto<Particles>; smooth: Auto<"off" | "on">; bright: number; /** pictures per second, 0 = as many as the screen shows */ limit: 0 | 30 | 60;
  lessShake: boolean; colorAid: boolean; fps: boolean;
  look: Look | null; /** saved looks, null = empty place */ looks: (Look | null)[]; hintsSeen: string[];
  /** Tables with the small window at the edge instead of the buttons in the room; "auto" = only on phones */ simple: "auto" | "on" | "off";
  /** how many computer players come along when playing alone */ bots: number;
  /** Clock in the picture; the water always shows roughly how late it is. */
  showTime: boolean;
  /** Softer drawbacks for pawned parts of the suit */
  mild: boolean;
  /** Jobs: hold one button instead of the handiwork */ easyJobs: boolean;
  /** voice: chosen microphone ("" = the usual one), open instead of a talk key, talk key switches instead of holding */ mic: string; openMic: boolean; talkToggle: boolean;
  /** Size of all texts and buttons */ textSize: 1 | 1.2 | 1.4;
  /** Written words for sounds that matter */ captions: boolean;
  /** the practice trip was done or skipped */ tourDone: boolean;
  /** the film with the story was seen or skipped */ filmSeen: boolean; /** it is read aloud */ filmVoice: boolean;
  /** One press starts, another one ends: running, ducking, holding a job */ toggles: boolean;
  /** Only what differs from the usual keys and buttons */ keys: Partial<Record<Act, string>>; pads: Partial<Record<Act, number>>;
  /** "" = the language of the browser if only the game has it, or else the language of the website */
  lang: "" | Language;
  /** Bought clothes stay on this device, e.g. "top:5" */
  clothes: string[]; /** feat → when it was earned */ feats: Record<FeatId, number>;
  /** Chips won over all trips, and how much of the running trip is already in it */
  life: number; lifeTrip: { token: string; won: number };
  career: Career;
  endless: { round: number; money: number; at: number }[]; bestHoops: number;
}
/** What you did yourself over all trips, one round after the other. Stays on the device and in your own account. */
export interface Career { /** the last round that is in it */ key: string; rounds: number; bets: number; net: number; win: number; winGame: GameId | ""; loss: number; lossGame: GameId | ""; chores: number; games: Partial<Record<GameId, [n: number, net: number]>>; /** the last rounds, newest at the end */ last: number[] }
export const NO_CAREER: Career = { key: "", rounds: 0, bets: 0, net: 0, win: 0, winGame: "", loss: 0, lossGame: "", chores: 0, games: {}, last: [] };
export const CAREER_LAST = 30;
const sane = (n: number) => Math.max(-9e15, Math.min(9e15, n));
/** Adds a finished round once; `key` tells the rounds apart. */
export function addRound(c: Career, key: string, row: DayRow | undefined, log: DayEntry[], you: string): Career {
  if (!row || c.key === key) return c;
  const games = { ...c.games }; for (const [, pid, net, g] of log) if (pid === you && g !== "job") { const o = games[g] ?? [0, 0]; games[g] = [o[0] + 1, sane(o[1] + net)]; }
  return { key, rounds: c.rounds + 1, bets: c.bets + row.bets, net: sane(c.net + row.net), chores: c.chores + row.chores, games, last: [...c.last, row.net].slice(-CAREER_LAST),
    ...(row.win > c.win ? { win: row.win, winGame: row.winGame } : { win: c.win, winGame: c.winGame }), ...(row.loss > c.loss ? { loss: row.loss, lossGame: row.lossGame } : { loss: c.loss, lossGame: c.lossGame }) };
}
/** The browser asks for a language the website does not have, but the game does. */
export function browserLanguage(tag = typeof navigator === "undefined" ? "" : navigator.language ?? ""): Language | "" {
  const [first, ...rest] = tag.toLowerCase().split("-"), where = rest.at(-1);
  if (first === "es") return !where || where === "es" ? "es" : "es-419";
  if (first === "pt") return "pt-BR";
  if (first === "zh") return rest.some((r) => ["hant", "tw", "hk", "mo"].includes(r)) ? "" : "zh-Hans";
  return (["fr", "it", "pl", "tr", "uk", "ru", "ja", "ko"] as const).find((l) => l === first) ?? "";
}
export const language = (s: Pick<Settings, "lang"> = settings()): Language => s.lang || browserLanguage() || getLanguage();
export const owns = (s: Pick<Settings, "clothes">, kind: ClothKind, i: number) => CLOTHES[kind][i]?.[1] === 0 || s.clothes.includes(`${kind}:${i}`);
/** Everything of a look that is not owned (any more) falls back to the free standard. */
export const wearable = (l: Partial<Look>, s: Pick<Settings, "clothes"> = settings()): Look => { const f = lookOf(l); for (const k of CLOTH_KINDS) if (!owns(s, k, f[k])) f[k] = 0; return f; };
/** The piece a feat gives, added to the chest. */
export const withReward = (id: FeatId, s: Pick<Settings, "clothes"> = settings()): Partial<Settings> => { const r = REWARDS[id], k = r && `${r[0]}:${r[1]}`; return k && !s.clothes.includes(k) ? { clothes: [...s.clothes, k] } : {}; };
export function randomLook(s: Pick<Settings, "clothes"> = settings()): Look {
  const pick = (k: ClothKind) => { const mine = CLOTHES[k].map((_, i) => i).filter((i) => owns(s, k, i)), bare = CLOTHES[k][0][0] === "none" && Math.random() < 0.3; return bare ? 0 : mine[Math.floor(Math.random() * mine.length)]; };
  return Object.fromEntries(CLOTH_KINDS.map((k) => [k, pick(k)])) as Look;
}
const KEY = "pgl.absaufen.settings";
/** Clothes, feats and records belong to the person and travel with the account of the website; the rest belongs to the device. */
export const PROFILE = "pgl.absaufen.profile";
const PERSONAL = ["look", "looks", "clothes", "feats", "life", "lifeTrip", "career", "endless", "bestHoops"] as const satisfies readonly (keyof Settings)[];
const defaults: Settings = {
  music: 0.6, effects: 0.8, voices: 1, mouse: 1, fov: 80, slant: 8, grain: false, invert: false, wheel: 1, quality: "auto", ...FOLLOW, bright: 1, limit: 0,
  lessShake: typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches, colorAid: false, fps: false, look: null, looks: Array.from({ length: LOOKS }, () => null), hintsSeen: [],
  simple: "auto", bots: 2, showTime: true, mild: false, easyJobs: false, textSize: 1, captions: false, tourDone: false, filmSeen: false, filmVoice: true, toggles: false, keys: {}, pads: {}, mic: "", openMic: false, talkToggle: false, lang: "", career: NO_CAREER, clothes: [], feats: {}, life: 0, lifeTrip: { token: "", won: 0 }, endless: [], bestHoops: 0,
};
const localStorageHas = (k: string) => { try { return localStorage.getItem(k) !== null; } catch { return false; } };
function load(): Settings {
  const read = (k: string) => { try { const v: unknown = JSON.parse(localStorage.getItem(k) ?? "{}"); return v && typeof v === "object" ? v as Partial<Settings> : {}; } catch { return {}; } };
  const device = read(KEY), own = localStorageHas(PROFILE) ? read(PROFILE) : device, s = { ...defaults, ...device }; if ((device as { mates?: boolean }).mates === false && device.bots === undefined) s.bots = 0;
  for (const k of PERSONAL) Object.assign(s, { [k]: own[k] ?? defaults[k] });
  // feats from before there were rewards give theirs now
  if (Array.isArray(s.clothes) && s.feats) s.clothes = [...new Set([...s.clothes, ...Object.keys(s.feats).flatMap((id) => (REWARDS[id] ? [`${REWARDS[id][0]}:${REWARDS[id][1]}`] : []))])];
  return s;
}
export const useSettings = create<Settings & { set: (p: Partial<Settings>) => void }>()((set, get) => ({
  ...load(),
  set: (p) => {
    set(p);
    const { set: _omit, ...data } = get();
    const own = Object.fromEntries(PERSONAL.map((k) => [k, data[k]])), device = Object.fromEntries(Object.entries(data).filter(([k]) => !(k in own)));
    try {
      if (PERSONAL.some((k) => k in p) || !localStorageHas(PROFILE)) localStorage.setItem(PROFILE, JSON.stringify(own));
      localStorage.setItem(KEY, JSON.stringify(device));
    } catch { /* private mode */ }
    // the running count of chips changes all the time and is saved along with the rest
    if (typeof window !== "undefined" && PERSONAL.some((k) => k in p && k !== "life" && k !== "lifeTrip")) window.dispatchEvent(new Event("pgl-keys"));
  },
}));
/** After signing in, the profile of the account lies here. */
export const reloadProfile = () => useSettings.setState(load());
export const settings = () => useSettings.getState();
const phone = () => typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 600;
/** Whether the tables are played in the window at the edge. */
export const isSimple = (s: Pick<Settings, "simple"> = settings()) => s.simple === "on" || (s.simple === "auto" && phone());
