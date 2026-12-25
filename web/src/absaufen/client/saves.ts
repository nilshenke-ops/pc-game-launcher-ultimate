// Up to five own trips that can be continued. The server seals a trip and hands it to the person who founded it;
// the list travels with the account of the website. Trips of other people only leave the ticket to the own figure here.
import { create } from "zustand";
import { makeSealer, newSecret, type Sealer } from "../server/seal";
import type { RoomSave } from "../server/room";
import { fmt, T } from "./i18n";
import type { GameState, SaveInfo } from "../shared/protocol";

export const SLOTS = 5;
export interface Trip extends SaveInfo { code: string; token: string; solo: boolean; at: number; /** given by the player */ name: string; file: string }
/** Somebody else's trip */
export interface Crew { code: string; token: string; host: string; round: number; at: number }
export const LIST = "pgl.absaufen.runs", KEY = "pgl.absaufen.key";
const CREWS = "pgl.absaufen.crews", RUN = "pgl.absaufen.solo.";
const read = <X,>(key: string): X | null => { try { return JSON.parse(localStorage.getItem(key) ?? "null") as X | null; } catch { return null; } };
const write = (key: string, v: unknown) => { try { if (v === null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(v)); } catch { /* private mode: the trip ends with the page */ } };
const text = (v: unknown, d = "") => (typeof v === "string" ? v : d), count = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);

function loadTrips(): Trip[] {
  const l = read<Partial<Trip>[]>(LIST);
  // trips from before 3.230 have no file and no name; they are continued where they wait
  return (Array.isArray(l) ? l : []).filter((t) => t && typeof t.code === "string" && typeof t.token === "string").slice(0, SLOTS).map((t) => ({
    code: t.code!, token: t.token!, solo: t.solo === true, round: count(t.round), money: count(t.money), marks: count(t.marks), bill: count(t.bill), endless: t.endless === true, finale: t.finale === true,
    names: Array.isArray(t.names) ? t.names.filter((n) => typeof n === "string").slice(0, 8) : [], at: count(t.at), name: text(t.name).slice(0, 24), file: text(t.file),
  }));
}
const loadCrews = () => { const l = read<Crew[]>(CREWS); return (Array.isArray(l) ? l : []).filter((c) => c?.code && c.token).slice(0, 10); };
export const useTrips = create<{ list: Trip[]; crews: Crew[] }>()(() => ({ list: loadTrips(), crews: loadCrews() }));
const trips = () => useTrips.getState().list;
/** `tell`: something worth saving in the account has changed. */
const store = (list: Trip[], tell = true) => { useTrips.setState({ list }); write(LIST, list); if (tell) window.dispatchEvent(new Event("pgl-keys")); };
const storeCrews = (crews: Crew[]) => { useTrips.setState({ crews }); write(CREWS, crews); };
/** After signing in or out, the account may have put other trips here. */
export const reloadTrips = () => useTrips.setState({ list: loadTrips(), crews: loadCrews() });

export const tripTitle = (t: Trip) => t.name || (t.solo ? T.saves.nameSolo : t.names[0] ? fmt(T.saves.nameCrew, { name: t.names[0] }) : fmt(T.saves.crew, { code: t.code }));
export const isFull = () => trips().length >= SLOTS;
export const tripFile = (code: string) => trips().find((t) => t.code === code)?.file ?? "";
export const crewToken = (code: string) => (trips().find((t) => t.code === code) ?? useTrips.getState().crews.find((c) => c.code === code))?.token ?? "";
export const isGuest = (code: string) => useTrips.getState().crews.some((c) => c.code === code);
export function renameTrip(code: string, name: string) { store(trips().map((t) => (t.code === code ? { ...t, name: name.replace(/\s+/g, " ").trim().slice(0, 24) } : t))); }
export function forgetTrip(code: string) {
  if (trips().some((t) => t.code === code)) store(trips().filter((t) => t.code !== code));
  if (useTrips.getState().crews.some((c) => c.code === code)) storeCrews(useTrips.getState().crews.filter((c) => c.code !== code));
  write(RUN + code, null);
}
/** The server handed over the trip as it is now. */
export function keepTrip(code: string, token: string, solo: boolean, file: string, info: SaveInfo) {
  const old = trips().find((t) => t.code === code);
  if (!old && isFull()) return;
  const now: Trip = { ...info, code, token, solo, file, name: old?.name ?? "", at: Date.now() };
  store(old ? trips().map((t) => (t === old ? now : t)) : [...trips(), now]);
  const crews = useTrips.getState().crews; if (crews.some((c) => c.code === code)) storeCrews(crews.filter((c) => c.code !== code));
}
/** Called with every state: keeps the figures in the list fresh and remembers trips of other people. */
export function noteTrip(code: string, token: string, solo: boolean, you: string, s: GameState) {
  if (s.phase === "result" || s.phase === "sinking") { forgetTrip(code); return; }
  if (s.phase === "lobby") return;
  const old = trips().find((t) => t.code === code);
  if (old) {
    if (old.token === token && old.round === s.round && (old.money === s.money || Date.now() - old.at < 5000)) return;
    store(trips().map((t) => (t === old ? { ...t, token, round: s.round, money: s.money, marks: s.marks, at: Date.now() } : t)), false);
  } else if (!solo) {
    const crews = useTrips.getState().crews, c = crews.find((x) => x.code === code), host = (s.players.find((p) => p.host && p.id !== you) ?? s.players.find((p) => p.id !== you))?.name ?? "";
    if (c && c.round === s.round && c.token === token) return;
    storeCrews([{ code, token, host: host || c?.host || "", round: s.round, at: Date.now() }, ...crews.filter((x) => x.code !== code)].slice(0, 10));
  }
}

// ───────────── playing alone: the page is the server and seals with a key of its own ─────────────
let sealing: Promise<Sealer> | null = null, sealedWith = "";
export function soloSealer(): Promise<Sealer> {
  let key = read<string>(KEY);
  if (typeof key !== "string" || key.length < 20) { key = newSecret(); write(KEY, key); }
  if (key !== sealedWith) { sealedWith = key; sealing = makeSealer(key); }
  return sealing!;
}
/** The newest copy of a trip played alone. `bad`: somebody has changed it. */
export async function readRun(code: string): Promise<{ run: RoomSave | null; bad: boolean }> {
  const raw = read<string | RoomSave>(RUN + code);
  if (!raw) return { run: null, bad: false };
  if (typeof raw !== "string") return { run: raw, bad: false }; // from before the trips were sealed
  const open = await (await soloSealer()).open(raw);
  try { return { run: open ? JSON.parse(open) as RoomSave : null, bad: !open }; } catch { return { run: null, bad: true }; }
}
const turns: Record<string, number> = {};
export function writeRun(code: string, run: RoomSave | null) {
  const mine = turns[code] = (turns[code] ?? 0) + 1;
  if (!run) { write(RUN + code, null); return; }
  const plain = JSON.stringify(run);
  void soloSealer().then((s) => s.seal(plain)).then((file) => { if (mine === turns[code]) write(RUN + code, file); }, () => undefined);
}
