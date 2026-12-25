// Player settings, persisted in localStorage.
export type Action = "fwd" | "back" | "left" | "right" | "jump" | "crouch" | "walk" | "reload" | "use" | "drop" | "inspect" | "buy" | "score" | "s1" | "s2" | "s3" | "s4" | "s5" | "last" | "ping" | "ready" | "yes" | "no" | "hand" | "orders" | "spray";
export const ACTION_LABEL: Record<Action, [string, string]> = {
  fwd: ["Vorwärts", "Forward"], back: ["Rückwärts", "Back"], left: ["Links", "Left"], right: ["Rechts", "Right"], jump: ["Springen", "Jump"], crouch: ["Ducken", "Crouch"], walk: ["Leise gehen", "Walk"],
  reload: ["Nachladen", "Reload"], use: ["Benutzen / Anbringen / Tür", "Use / plant / door"], drop: ["Waffe fallen lassen", "Drop weapon"], inspect: ["Betrachten", "Inspect"], buy: ["Kaufmenü", "Buy menu"], score: ["Punktetabelle", "Scoreboard"],
  s1: ["Hauptwaffe", "Primary"], s2: ["Pistole", "Pistol"], s3: ["Messer", "Knife"], s4: ["Bojen", "Grenades"], s5: ["Resonator", "Resonator"], last: ["Letzte Waffe", "Last weapon"], hand: ["Waffenhand wechseln", "Switch weapon hand"], ping: ["Zeigen (auch Mausrad-Klick)", "Point (also wheel click)"], ready: ["Bereit / Bonuswaffe nehmen", "Ready / take bonus weapon"], yes: ["Abstimmung: Ja", "Vote yes"], no: ["Abstimmung: Nein", "Vote no"], orders: ["Befehl an die Bots", "Order to the bots"], spray: ["Bild sprühen", "Spray picture"],
};
export interface Crosshair { size: number; thick: number; gap: number; dot: boolean; color: string; outline: boolean; dynamic: boolean; alpha: number; /** see SHAPES */ shape: number; /** follow the climb of the weapon */ recoil: boolean }
/** Radar: angular, north up, magnification, strength of the background. */
export interface RadarSet { square: boolean; fixed: boolean; zoom: number; back: number }
export interface Settings {
  sens: number; /** turning speed through the telescope */ scopeSens: number; /** cross at the crosshair when hitting (always in training) */ hitMarker: boolean; /** quiet reload: tap again instead of holding the key */ quietToggle: boolean; fov: number; invertY: boolean; keys: Record<Action, string>; /** own key per thing in the buy menu */ buyKeys: Record<string, string>;
  quality: 0 | 1 | 2 | 3; scale: number; autoRes: boolean; fpsCap: number; vsync: boolean; shadows: boolean;
  vol: { master: number; sfx: number; music: number; amb: number; voice: number };
  colorblind: boolean; lang: "de" | "en"; crosshair: Crosshair; showSpread: boolean; radar: RadarSet; /** dots per inch of the mouse, only for showing centimetres */ dpi: number; /** dark instead of white when blinded, blood as pale dust, shaking picture 0 … 1 */ darkFlash: boolean; noBlood: boolean; shake: number; bob: number; showFps: boolean; /** small picture of the own grenade: never, in training, always */ nadeCam: 0 | 1 | 2; /** controller speed, aim help for thumbs, buzzing */ padSens: number; aimHelp: boolean; rumble: boolean;
  /** Own weapon in the picture: opening angle, nearer/farther, up/down, left/right (cm), left hand. */ view: { fov: number; dist: number; height: number; side: number; left: boolean };
}
export const DEFAULT_KEYS: Record<Action, string> = { fwd: "KeyW", back: "KeyS", left: "KeyA", right: "KeyD", jump: "Space", crouch: "KeyC", walk: "ShiftLeft", reload: "KeyR", use: "KeyE", drop: "KeyG", inspect: "KeyF", buy: "KeyB", score: "Tab", s1: "Digit1", s2: "Digit2", s3: "Digit3", s4: "Digit4", s5: "Digit5", last: "KeyQ", ping: "KeyT", ready: "KeyN", yes: "F1", no: "F2", hand: "KeyH", orders: "KeyX", spray: "KeyV" };
export const DEFAULTS: Settings = {
  sens: 1.0, scopeSens: 1, hitMarker: false, quietToggle: false, fov: 90, invertY: false, keys: DEFAULT_KEYS, buyKeys: {}, quality: 3, scale: 1, autoRes: true, fpsCap: 0, vsync: true, shadows: true,
  vol: { master: 0.8, sfx: 0.9, music: 0.5, amb: 0.6, voice: 0.7 }, colorblind: false, lang: "de",
  crosshair: { size: 7, thick: 2, gap: 4, dot: false, color: "#5cf2a8", outline: true, dynamic: true, alpha: 1, shape: 0, recoil: false }, radar: { square: false, fixed: false, zoom: 1, back: 0.78 }, dpi: 800, darkFlash: false, noBlood: false, shake: 1, showSpread: false, bob: 1, showFps: false, nadeCam: 1, padSens: 1, aimHelp: true, rumble: true, view: { fov: 54, dist: 0, height: 0, side: 0, left: false },
};
const KEY = "nullpegel.settings.v1";
export function loadSettings(): Settings {
  try { const s = JSON.parse(localStorage.getItem(KEY) ?? "{}"); return { ...DEFAULTS, ...s, keys: { ...DEFAULT_KEYS, ...(s.keys ?? {}) }, buyKeys: { ...(s.buyKeys ?? {}) }, radar: { ...DEFAULTS.radar, ...(s.radar ?? {}) }, vol: { ...DEFAULTS.vol, ...(s.vol ?? {}) }, crosshair: { ...DEFAULTS.crosshair, ...(s.crosshair ?? {}) }, view: { ...DEFAULTS.view, ...(s.view ?? {}) } }; } catch { return { ...DEFAULTS }; }
}
export function saveSettings(s: Settings) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* blocked */ } }
export const keyName = (code: string) => code.replace(/^Key/, "").replace(/^Digit/, "").replace("ShiftLeft", "Umschalt").replace("ControlLeft", "Strg").replace("Space", "Leertaste").replace("AltLeft", "Alt").replace(/^Numpad/, "Num ");
