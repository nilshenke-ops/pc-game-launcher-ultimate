// Player settings, persisted in localStorage.
export type Action = "fwd" | "back" | "left" | "right" | "jump" | "crouch" | "walk" | "reload" | "use" | "drop" | "inspect" | "buy" | "score" | "s1" | "s2" | "s3" | "s4" | "s5" | "last" | "ping" | "ready" | "yes" | "no" | "hand" | "orders" | "spray";
export const ACTION_LABEL: Record<Action, [string, string]> = {
  fwd: ["Vorwärts", "Forward"], back: ["Rückwärts", "Back"], left: ["Links", "Left"], right: ["Rechts", "Right"], jump: ["Springen", "Jump"], crouch: ["Ducken", "Crouch"], walk: ["Leise gehen", "Walk"],
  reload: ["Nachladen", "Reload"], use: ["Benutzen / Anbringen / Tür", "Use / plant / door"], drop: ["Waffe fallen lassen", "Drop weapon"], inspect: ["Betrachten", "Inspect"], buy: ["Kaufmenü", "Buy menu"], score: ["Punktetabelle", "Scoreboard"],
  s1: ["Hauptwaffe", "Primary"], s2: ["Pistole", "Pistol"], s3: ["Messer", "Knife"], s4: ["Bojen", "Grenades"], s5: ["Resonator", "Resonator"], last: ["Letzte Waffe", "Last weapon"], hand: ["Waffenhand wechseln", "Switch weapon hand"], ping: ["Zeigen (auch Mausrad-Klick)", "Point (also wheel click)"], ready: ["Bereit / Bonuswaffe nehmen", "Ready / take bonus weapon"], yes: ["Abstimmung: Ja", "Vote yes"], no: ["Abstimmung: Nein", "Vote no"], orders: ["Funk und Befehle", "Radio and orders"], spray: ["Bild sprühen", "Spray picture"],
};
export interface Crosshair { size: number; thick: number; gap: number; dot: boolean; color: string; outline: boolean; dynamic: boolean; alpha: number; /** see SHAPES */ shape: number; /** follow the climb of the weapon */ recoil: boolean }
/** Radar: angular, north up, magnification, strength of the background. */
export interface RadarSet { square: boolean; fixed: boolean; zoom: number; back: number }
export type Spots = Record<string, [number, number, number]>;
/** Team colours: usual, for red-green weakness, for blue-yellow weakness, strong contrast. */
export const TEAMS: [string, string][] = [["#3fd0dc", "#ff8a5c"], ["#5aa9ff", "#ffd23f"], ["#35d0c0", "#ff5470"], ["#ffffff", "#ffb000"]];
export interface Settings {
  sens: number; /** turning speed through the telescope */ scopeSens: number; /** cross at the crosshair when hitting (always in training) */ hitMarker: boolean; /** quiet reload: tap again instead of holding the key */ quietToggle: boolean; fov: number; invertY: boolean; keys: Record<Action, string>; /** own key per thing in the buy menu */ buyKeys: Record<string, string>;
  /** write every match down */ record: boolean; quality: 0 | 1 | 2 | 3; scale: number; autoRes: boolean; fpsCap: number; vsync: boolean; shadows: boolean;
  vol: { master: number; sfx: number; music: number; amb: number; voice: number };
  /** headphones or loudspeakers, strength of the direction, quiet things louder and loud ones quieter, volume of the music by occasion */ sound: { phones: boolean; dir: number; even: boolean; music: { menu: number; buy: number; tense: number; fuse: number; end: number; mvp: number } };
  colorblind: boolean; lang: "de" | "en"; crosshair: Crosshair; showSpread: boolean; radar: RadarSet; /** dots per inch of the mouse, only for showing centimetres */ dpi: number; /** dark instead of white when blinded, blood as pale dust, shaking picture 0 … 1 */ darkFlash: boolean; noBlood: boolean; shake: number; bob: number; showFps: boolean; /** round trip, packets and buffer of an online match */ showNet: boolean; /** throwing spots: never, training and first matches, every buy phase */ helps: 0 | 1 | 2; /** small picture of the own grenade: never, in training, always */ nadeCam: 0 | 1 | 2; /** controller speed, aim help for thumbs, buzzing */ padSens: number; /** 0 off … 1 full */ aimHelp: number; rumble: number; /** controller: exponent of the right stick, part of the way that does nothing */ padCurve: number; padDead: number;
  /** colours of the two teams, see TEAMS */ teamCol: number; /** captions for sounds and radio; marks around the crosshair */ captions: boolean; soundRing: boolean; /** size of the whole display */ hud: number;
  /** press once instead of holding */ tog: { crouch: boolean; walk: boolean; alt: boolean; use: boolean };
  /** aim by tilting: never, only while aiming, always */ tilt: 0 | 1 | 2; tiltSens: number; touchAlpha: number; /** moved buttons, upright and sideways: centre as a part of the picture, size */ touchPos: Record<"p" | "l", Spots | null>;
  /** Own weapon in the picture: opening angle, nearer/farther, up/down, left/right (cm), left hand. */ view: { fov: number; dist: number; height: number; side: number; left: boolean };
}
export const DEFAULT_KEYS: Record<Action, string> = { fwd: "KeyW", back: "KeyS", left: "KeyA", right: "KeyD", jump: "Space", crouch: "KeyC", walk: "ShiftLeft", reload: "KeyR", use: "KeyE", drop: "KeyG", inspect: "KeyF", buy: "KeyB", score: "Tab", s1: "Digit1", s2: "Digit2", s3: "Digit3", s4: "Digit4", s5: "Digit5", last: "KeyQ", ping: "KeyT", ready: "KeyN", yes: "F1", no: "F2", hand: "KeyH", orders: "KeyX", spray: "KeyV" };
export const DEFAULTS: Settings = {
  sens: 1.0, scopeSens: 1, hitMarker: false, quietToggle: false, fov: 90, invertY: false, keys: DEFAULT_KEYS, buyKeys: {}, record: true, quality: 3, scale: 1, autoRes: true, fpsCap: 0, vsync: true, shadows: true,
  vol: { master: 0.8, sfx: 0.9, music: 0.5, amb: 0.6, voice: 0.7 }, sound: { phones: true, dir: 1, even: false, music: { menu: 1, buy: 0.6, tense: 1, fuse: 0.7, end: 1, mvp: 1 } }, colorblind: false, lang: "de",
  crosshair: { size: 7, thick: 2, gap: 4, dot: false, color: "#5cf2a8", outline: true, dynamic: true, alpha: 1, shape: 0, recoil: false }, radar: { square: false, fixed: false, zoom: 1, back: 0.78 }, dpi: 800, darkFlash: false, noBlood: false, shake: 1, showSpread: false, bob: 1, showFps: false, showNet: false, helps: 1, nadeCam: 1, padSens: 1, aimHelp: 1, rumble: 1, padCurve: 0.75, padDead: 0.14, teamCol: 0, captions: false, soundRing: false, hud: 1, tog: { crouch: false, walk: false, alt: false, use: false }, tilt: 0, tiltSens: 1, touchAlpha: 1, touchPos: { p: null, l: null }, view: { fov: 54, dist: 0, height: 0, side: 0, left: false },
};
const KEY = "nullpegel.settings.v1";
export function loadSettings(): Settings {
  try { const s = JSON.parse(localStorage.getItem(KEY) ?? "{}"); return { ...DEFAULTS, ...s, aimHelp: Number(s.aimHelp ?? 1), rumble: Number(s.rumble ?? 1), tog: { ...DEFAULTS.tog, ...(s.tog ?? {}) }, touchPos: { ...DEFAULTS.touchPos, ...(s.touchPos ?? {}) }, keys: { ...DEFAULT_KEYS, ...(s.keys ?? {}) }, buyKeys: { ...(s.buyKeys ?? {}) }, radar: { ...DEFAULTS.radar, ...(s.radar ?? {}) }, vol: { ...DEFAULTS.vol, ...(s.vol ?? {}) }, sound: { ...DEFAULTS.sound, ...(s.sound ?? {}), music: { ...DEFAULTS.sound.music, ...(s.sound?.music ?? {}) } }, crosshair: { ...DEFAULTS.crosshair, ...(s.crosshair ?? {}) }, view: { ...DEFAULTS.view, ...(s.view ?? {}) } }; } catch { return { ...DEFAULTS }; }
}
/** Size of the display that still fits: small screens have less room to grow. */
export const hudSize = (s: Settings) => { const W = window.innerWidth, H = window.innerHeight; return Math.min(s.hud, W < 600 ? 1.2 : H < 520 ? Math.max(1, W / 770) : 1.4); };
export function saveSettings(s: Settings) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* blocked */ } }
export const keyName = (code: string) => code.replace(/^Key/, "").replace(/^Digit/, "").replace("ShiftLeft", "Umschalt").replace("ControlLeft", "Strg").replace("Space", "Leertaste").replace("AltLeft", "Alt").replace(/^Numpad/, "Num ");
