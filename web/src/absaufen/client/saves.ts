// Up to three trips that can be continued. The list only holds what the menu shows; a crew trip itself waits
// on the server, a trip played alone waits in this browser.
import type { RoomSave } from "../server/room";
import { create } from "zustand";
import type { GameState } from "../shared/protocol";

export const SLOTS = 3;
export interface Trip { code: string; token: string; solo: boolean; round: number; money: number; endless: boolean; names: string[]; at: number }
const LIST = "pgl.absaufen.runs", RUN = "pgl.absaufen.solo.";
const read = <X,>(key: string): X | null => { try { return JSON.parse(localStorage.getItem(key) ?? "null") as X | null; } catch { return null; } };
const write = (key: string, v: unknown) => { try { if (v === null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(v)); } catch { /* private mode: the trip ends with the page */ } };

export const useTrips = create<{ list: Trip[] }>()(() => ({ list: (read<Trip[]>(LIST) ?? []).filter((t) => t?.code && t.token).slice(0, SLOTS) }));
const trips = () => useTrips.getState().list;
const store = (list: Trip[]) => { useTrips.setState({ list }); write(LIST, list); };

export const isFull = () => trips().length >= SLOTS;
export function forgetTrip(code: string) { store(trips().filter((t) => t.code !== code)); write(RUN + code, null); }
/** Called with every state: only writes when the menu would show something else. */
export function noteTrip(code: string, token: string, solo: boolean, you: string, s: GameState) {
  const old = trips().find((t) => t.code === code);
  if (s.phase === "result" || s.phase === "sinking" || s.phase === "lobby") { if (old) forgetTrip(code); return; }
  const names = s.players.filter((p) => p.id !== you).map((p) => p.name);
  if (old && old.round === s.round && old.token === token && (old.money === s.money || Date.now() - old.at < 5000) && old.names.join() === names.join()) return;
  if (!old && isFull()) return;
  const now: Trip = { code, token, solo, round: s.round, money: s.money, endless: s.rules.endless, names, at: Date.now() };
  store(old ? trips().map((t) => (t === old ? now : t)) : [...trips(), now]);
}

export const readRun = (code: string) => read<RoomSave>(RUN + code);
export const writeRun = (code: string, run: RoomSave | null) => write(RUN + code, run);
