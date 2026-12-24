// Every key and every controller button of the game in one table. The player may change them; input, hints and the
// reference book all read from here.
import { T } from "./i18n";
import { settings, useSettings } from "./settings";
import { ui } from "./store";

export const ACTS = [
  "fwd", "back", "left", "right", "lookLeft", "lookRight", "lookUp", "lookDown", "run", "jump", "crouch",
  "use", "hand", "throw", "push", "stow", "item1", "item2", "repeat", "emotes", "ping", "talk", "chat", "map", "book", "help", "tools",
] as const;
export type Act = (typeof ACTS)[number];
export const KEYS: Record<Act, string> = {
  fwd: "KeyW", back: "KeyS", left: "KeyA", right: "KeyD", lookLeft: "ArrowLeft", lookRight: "ArrowRight", lookUp: "ArrowUp", lookDown: "ArrowDown", run: "ShiftLeft", jump: "Space", crouch: "KeyC",
  use: "KeyE", hand: "KeyB", throw: "KeyT", push: "KeyF", stow: "KeyX", item1: "Digit1", item2: "Digit2", repeat: "KeyR", emotes: "KeyQ", ping: "KeyG", talk: "KeyV", chat: "Enter", map: "KeyM", book: "Tab", help: "KeyH", tools: "KeyO",
};
/** Second keys that work as long as nothing else was put on them. */
const ALSO: Partial<Record<Act, string>> = { run: "ShiftRight", crouch: "ControlLeft" };
/** Buttons of a standard controller; the sticks and the menu button (9) are fixed. */
export const PADS: Partial<Record<Act, number>> = { jump: 0, push: 1, use: 2, stow: 3, talk: 4, repeat: 5, throw: 6, hand: 7, book: 8, run: 10, crouch: 11, emotes: 12, ping: 13, item1: 14, item2: 15 };
/** The browser or the game itself needs these. */
const TAKEN = /^(Escape|F\d+|Meta.*|OS.*|ContextMenu|PrintScreen|Pause)$/;

export const keyOf = (a: Act): string => settings().keys[a] ?? KEYS[a];
export const padOf = (a: Act): number | undefined => settings().pads[a] ?? PADS[a];
/** What a key does right now. */
export function actOf(code: string): Act | undefined {
  return ACTS.find((a) => keyOf(a) === code) ?? (ACTS.find((a) => ALSO[a] === code) || undefined);
}
export const padAct = (button: number): Act | undefined => ACTS.find((a) => padOf(a) === button);
/** Puts an action on a key. Whatever was there gets the old key, so nothing is ever without one. */
export function setKey(a: Act, code: string): boolean {
  if (TAKEN.test(code)) return false;
  const keys = { ...settings().keys }, other = ACTS.find((x) => x !== a && keyOf(x) === code), old = keyOf(a);
  keys[a] = code; if (other) keys[other] = old;
  for (const x of ACTS) if (keys[x] === KEYS[x]) delete keys[x];
  settings().set({ keys }); return true;
}
export function setPad(a: Act, button: number): boolean {
  if (button === 9 || button > 15 || PADS[a] === undefined) return false;
  const pads = { ...settings().pads }, other = ACTS.find((x) => x !== a && padOf(x) === button), old = padOf(a)!;
  pads[a] = button; if (other) pads[other] = old;
  for (const x of ACTS) if (pads[x] === PADS[x]) delete pads[x];
  settings().set({ pads }); return true;
}

// The letter that is printed on the key: with a French keyboard KeyW carries a Z.
let printed: ReadonlyMap<string, string> | null = null;
export async function readKeyboard() {
  try { printed = await (navigator as unknown as { keyboard?: { getLayoutMap(): Promise<ReadonlyMap<string, string>> } }).keyboard?.getLayoutMap() ?? null; } catch { printed = null; }
}
const ARROWS: Record<string, string> = { ArrowLeft: "←", ArrowRight: "→", ArrowUp: "↑", ArrowDown: "↓", Enter: "Enter", Tab: "Tab" };
export function keyName(code: string): string {
  if (ARROWS[code]) return ARROWS[code];
  if (/^Shift/.test(code)) return T.keyNames.shift;
  if (/^Control/.test(code)) return T.keyNames.ctrl;
  if (/^Alt/.test(code)) return "Alt";
  if (code === "Space") return T.keyNames.space;
  if (code === "Backspace") return "⌫";
  const p = printed?.get(code);
  if (p?.trim()) return p.toUpperCase();
  return code.replace(/^(Key|Digit)/, "").replace(/^Numpad/, "Num ");
}
const XBOX = ["A", "B", "X", "Y", "LB", "RB", "LT", "RT", "View", "Menu", "LS", "RS", "↑", "↓", "←", "→"], PS = ["✕", "○", "□", "△", "L1", "R1", "L2", "R2", "Create", "Options", "L3", "R3", "↑", "↓", "←", "→"];
export const buttonName = (i: number | undefined, ps = ui().pad === "ps"): string => (i === undefined ? "" : (ps ? PS : XBOX)[i] ?? `${i}`);
/** The label for a hint: the controller button while one is in use, otherwise the key. */
export const cap = (a: Act): string => (ui().pad && padOf(a) !== undefined ? buttonName(padOf(a)) : keyName(keyOf(a)));
export const walkKeys = () => (["fwd", "left", "back", "right"] as const).map((a) => keyName(keyOf(a))).join("");
/** For components: draws again when a key was changed. */
export const useCaps = () => { useSettings((s) => s.keys); useSettings((s) => s.pads); return cap; };
