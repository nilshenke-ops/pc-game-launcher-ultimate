// UI state only. Movement and animation never go through here, so walking causes no React renders.
import type { SportId } from "../shared/sport";
import { create } from "zustand";
import { crewOf, type ChoreId } from "../shared/balance";
import type { Mine } from "../shared/spice";
import type { GameState, JobStep } from "../shared/protocol";
import type { Clip } from "./engine/moments";
import type { VoiceLink } from "./engine/voice";

export type Screen = "menu" | "connecting" | "game";
/** The last five are the windows of the harbour: the same things as in the 3D place, for touch, controller and accessibility. */
export type Overlay = "none" | "menu" | "emotes" | "chat" | "look" | "book" | "medals" | "office" | "shop" | "wardrobe" | "press" | "popcorn" | "board" | "plan" | "tools" | "sport" | "cards" | "bets" | "duel";
export type FocusKind = "spice" | "ex" | "sport" | "wheels" | "cart" | "ride" | "errand" | "buy" | "bed" | "touch" | "sit" | "popcorn" | "press" | "table" | "chore" | "prop" | "horn" | "player" | "give" | "drop" | "bell" | "shelf" | "till" | "window" | "boat" | "eel" | "lift" | "secret" | "guest" | "talk" | "fish";
export interface Focus { kind: FocusKind; id: string; label: string; hint?: string; /** hold the key */ hold?: boolean; blocked?: boolean }
export interface NoteItem { id: number; text: string; kind: "good" | "bad" | "info" | "chat"; at: number }

export interface Ui {
  screen: Screen; code: string; you: string; state: GameState | null;
  notes: NoteItem[]; overlay: Overlay; /** id of the open table */ table: string | null; /** standing at a table: digits type the stake there */ near: boolean; focus: Focus | null; locked: boolean; explore: boolean; /** the ending: the card is put away and one may walk about */ tucked: boolean;
  net: "ok" | "lost" | "gone"; tries: number; error: string; loaded: number; ready3d: boolean; talking: boolean;
  muted: string[]; voice: "off" | "on" | "denied"; links: Record<string, VoiceLink>;
  /** What lies in your gloves: "" | "ball" | "i_<item>" | … and whether the hands are full at all (also with a person). */
  hand: string; carrying: boolean; choreHold: boolean; /** the handiwork you are doing right now */ job: { id: string; kind: ChoreId; step: JobStep } | null; underwater: boolean; fps: number; touch: boolean; /** server time of the last photo flash */ flash: number;
  /** Which controller is in use ("" = none) and whether the player is alone without a server. */
  pad: "" | "xbox" | "ps"; solo: boolean; /** the practice trip is running */ tour: boolean; tourSkip: boolean;
  /** looks through a telescope */ scope: boolean; /** when water came over the boat (own clock) */ wetAt: number; /** the balloon one stands at, while choosing where to fly; -1 = none */ flyFrom: number;
  /** the sport whose window is open */ sport: SportId | "";
  /** secrets only this person knows */ mine: Mine;
  /** open page of the ship's folder */ folder: "map" | "book" | "stats" | "help" | "report"; /** the settings wait for a new key */ catching: boolean;
  /** Written words for sounds */ captions: { id: number; text: string; side: number; at: number }[];
  /** Feats that still have to be shown */ feats: string[];
  /** lying on the floor after a fall */ down: boolean;
  /** Whom you are watching ("" = your own eyes) */ watch: string;
  /** voice: own loudness, the microphones of this device, loudness per person */ micLevel: number; mics: { id: string; name: string }[]; volumes: Record<string, number>;
  /** Picture of the round, only in the memory of this page: the own best photo, otherwise the biggest win */ picture: { src: string; round: number; amount: number; own: boolean } | null;
  /** you sit in the pawn press */ seated: boolean;
  /** money that flies through the picture */ cash: { id: number; pid: string; name: string; n: number; at: number }[];
  /** when the trip was last stored for certain: by hand or in the harbour */ savedAt: number;
  /** "code:round" whose figures and ship's paper were put away: they never come back, whatever is redrawn */ figuresRead: string; paperRead: string;
  /** the film that explains the story: open, and what happens after it */ film: { then?: () => void } | null;
  /** the small films of the round, only in the memory of this page */ clips: Clip[];
}
const initial: Ui = {
  film: null, figuresRead: "", paperRead: "", savedAt: 0, screen: "menu", code: "", you: "", state: null, notes: [], overlay: "none", table: null, near: false, focus: null, locked: false, explore: false, tucked: true,
  net: "ok", tries: 0, error: "", loaded: 0, ready3d: false, talking: false, muted: [], voice: "off", links: {}, hand: "", carrying: false, choreHold: false, job: null, underwater: false, fps: 0, flash: 0,
  touch: false, pad: "", solo: false, tour: false, tourSkip: false, scope: false, wetAt: 0, flyFrom: -1, sport: "", mine: {}, folder: "map", catching: false, captions: [], feats: [], down: false, watch: "", micLevel: 0, mics: [], volumes: {}, seated: false, picture: null, cash: [], clips: [],
};
export const useUi = create<Ui>()(() => ({ ...initial }));
export const ui = () => useUi.getState();
export const setUi = (p: Partial<Ui>) => useUi.setState(p);
export const resetUi = () => useUi.setState({ ...initial, touch: ui().touch, pad: ui().pad, loaded: ui().loaded, ready3d: false });

let serial = 0;
export function pushNote(text: string, kind: NoteItem["kind"]) {
  const at = Date.now();
  const list = ui().notes.filter((n) => at - n.at < 9000).slice(-5);
  if (list.at(-1)?.text === text) return;
  setUi({ notes: [...list, { id: ++serial, text, kind, at }] });
}
export function pushCash(pid: string, name: string, n: number) {
  const at = Date.now(), list = ui().cash.filter((c) => at - c.at < 2600);
  setUi({ cash: [...list, { id: ++serial, pid, name, n, at }].slice(-3) });
}
export const HARBOUR_WINDOWS: Overlay[] = ["office", "shop", "wardrobe", "press", "board", "plan"];
/** Watching somebody else is for people who are waiting: in the boat, at the bell or after falling asleep. */
export const canWatch = (u: Ui = ui()) => { const s = u.state; return !!s && crewOf(s.players).length > 1 && ["round", "harbour", "briefing"].includes(s.phase); };
export const waiting = (u: Ui = ui()) => { const s = u.state, p = s?.players.find((x) => x.id === u.you); return !!s && !!p && canWatch(u) && (p.asleep || s.levers.includes(p.id)); };
/** Phases in which the figure walks. */
export const walks = (u: Ui = ui()) => { const p = u.state?.phase; return p === "payday" || p === "finale" || (p === "result" && u.tucked && !u.pad) || p === "round" || p === "briefing" || p === "harbour" || (p === "lobby" && u.explore); };
/** Menus and panels take the controller; otherwise it moves the figure. */
export function inPanel(u: Ui = ui()): boolean {
  return u.screen !== "game" || u.net !== "ok" || u.overlay !== "none" || !!u.table || !walks(u) || u.state?.ask?.to === u.you;
}
export const me = (s: Ui) => s.state?.players.find((p) => p.id === s.you);
