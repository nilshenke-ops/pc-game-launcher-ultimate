// UI state only. Movement and animation never go through here, so walking causes no React renders.
import { create } from "zustand";
import type { GameId } from "../shared/balance";
import type { GameState } from "../shared/protocol";

export type Screen = "menu" | "connecting" | "game";
export type Overlay = "none" | "menu" | "emotes" | "chat" | "look";
export type Focus =
  | { kind: "table"; id: GameId; label: string }
  | { kind: "chore"; id: string; label: string; hint: string; blocked: boolean }
  | { kind: "prop"; id: string; label: string }
  | { kind: "horn"; label: string };
export interface NoteItem { id: number; text: string; kind: "good" | "bad" | "info" | "chat"; at: number }

export interface Ui {
  screen: Screen; code: string; you: string; state: GameState | null;
  notes: NoteItem[]; overlay: Overlay; table: GameId | null; focus: Focus | null; locked: boolean; explore: boolean;
  net: "ok" | "lost" | "gone"; tries: number; error: string; loaded: number; ready3d: boolean; talking: boolean;
  muted: string[]; voice: "off" | "on" | "denied"; carrying: boolean; choreProgress: number; choreHold: boolean; underwater: boolean; fps: number; touch: boolean; hint: string;
}
const initial: Ui = {
  screen: "menu", code: "", you: "", state: null, notes: [], overlay: "none", table: null, focus: null, locked: false, explore: false,
  net: "ok", tries: 0, error: "", loaded: 0, ready3d: false, talking: false, muted: [], voice: "off", carrying: false, choreProgress: 0, choreHold: false, underwater: false, fps: 0,
  touch: false, hint: "",
};
export const useUi = create<Ui>()(() => ({ ...initial }));
export const ui = () => useUi.getState();
export const setUi = (p: Partial<Ui>) => useUi.setState(p);
export const resetUi = () => useUi.setState({ ...initial, touch: ui().touch, loaded: ui().loaded, ready3d: false });

let serial = 0;
export function pushNote(text: string, kind: NoteItem["kind"]) {
  const at = Date.now();
  const list = ui().notes.filter((n) => at - n.at < 9000).slice(-5);
  if (list.at(-1)?.text === text) return;
  setUi({ notes: [...list, { id: ++serial, text, kind, at }] });
}
export const me = (s: Ui) => s.state?.players.find((p) => p.id === s.you);
