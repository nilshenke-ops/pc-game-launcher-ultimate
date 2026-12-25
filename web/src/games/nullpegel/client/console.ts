// The console: commands with completion, own key bindings and short names, and a start file that runs when the game opens.
// What changes the course of a match only works in training and in custom games against bots.
import { DEFAULT_KEYS, keyName, type Action, type Settings } from "./settings";
import { WEAPONS, GRENADES, type WeaponId } from "../sim/data";
import type { BuyItem } from "../sim/game";
import type { Engine } from "./engine";

export interface Book { binds: Record<string, string>; alias: Record<string, string>; start: string }
const KEY = "nullpegel.console.v1", NAME = /^[a-z][a-z0-9_]{0,23}$/i;
const table = (v: unknown, ok: (k: string) => boolean) => Object.fromEntries(Object.entries(v && typeof v === "object" ? v : {}).filter(([k, x]) => ok(k) && typeof x === "string" && x.length <= 400).slice(0, 80)) as Record<string, string>;
export function readBook(v: unknown): Book { const o = (v && typeof v === "object" ? v : {}) as Partial<Book>; return { binds: table(o.binds, (k) => /^[A-Z][A-Za-z0-9]{1,19}$/.test(k)), alias: table(o.alias, (k) => NAME.test(k) && !Object.hasOwn(COMMANDS, k)), start: typeof o.start === "string" ? o.start.slice(0, 8000) : "" }; }
export function loadBook(): Book { try { return readBook(JSON.parse(localStorage.getItem(KEY) ?? "{}")); } catch { return readBook({}); } }
export function saveBook(b: Book) { try { localStorage.setItem(KEY, JSON.stringify(b)); } catch { /* storage full or blocked */ } }

/** "k", "f5", "maus4" … as the code of the key. */
export function keyCode(s: string): string | null {
  const q = s.toLowerCase(), more: Record<string, string> = { leertaste: "Space", space: "Space", umschalt: "ShiftLeft", shift: "ShiftLeft", strg: "ControlLeft", ctrl: "ControlLeft", alt: "AltLeft", tab: "Tab", enter: "Enter", hoch: "ArrowUp", up: "ArrowUp", runter: "ArrowDown", down: "ArrowDown", links: "ArrowLeft", left: "ArrowLeft", rechts: "ArrowRight", right: "ArrowRight", caps: "CapsLock" };
  if (/^[a-z]$/.test(q)) return `Key${q.toUpperCase()}`; if (/^\d$/.test(q)) return `Digit${q}`; if (/^num\d$/.test(q)) return `Numpad${q[3]}`; if (/^f([1-79]|1[0-2])$/.test(q)) return q.toUpperCase(); return more[q] ?? null;
}
type Say = (de: string, en: string) => string;
interface Ctx { e: Engine; L: Say; set: (p: Partial<Settings>) => void; book: Book; depth: number }
interface Command { args?: string; de: string; en: string; /** changes the match */ cheat?: boolean; /** needs a running match */ game?: boolean; words?: () => string[]; run: (a: string[], c: Ctx, rest: string) => string }
const num = (s: string | undefined, lo: number, hi: number) => { const n = Number((s ?? "").replace(",", ".")); return s !== undefined && s !== "" && Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : null; };
const ONOFF = () => ["0", "1"];
/** A number setting: without a value it says how it stands. */
const val = (de: string, en: string, lo: number, hi: number, get: (s: Settings) => number, put: (v: number, s: Settings) => Partial<Settings>): Command => ({ args: `<${lo}–${hi}>`, de, en, run: (a, c) => { const v = num(a[0], lo, hi); if (v !== null) c.set(put(v, c.e.settings)); return String(Math.round(get(c.e.settings) * 1000) / 1000); } });
const flag = (de: string, en: string, get: (s: Settings) => boolean, put: (v: boolean) => Partial<Settings>): Command => ({ args: "[0|1]", de, en, words: ONOFF, run: (a, c) => { c.set(put(a[0] === undefined ? !get(c.e.settings) : a[0] !== "0")); return get(c.e.settings) ? c.L("an", "on") : c.L("aus", "off"); } });
const on = (v: boolean, L: Say) => (v ? L("an", "on") : L("aus", "off"));

export const COMMANDS: Record<string, Command> = {
  help: { args: "[befehl]", de: "Alle Befehle oder einer genau", en: "All commands or one in detail", words: () => Object.keys(COMMANDS), run: (a, c) => { const q = COMMANDS[a[0]]; if (a[0]) return q ? line(a[0], q, c.L) : c.L("Unbekannter Befehl", "Unknown command"); return Object.entries(COMMANDS).map(([k, v]) => line(k, v, c.L)).join("\n"); } },
  sens: val("Mausempfindlichkeit", "Mouse sensitivity", 0.05, 10, (s) => s.sens, (sens) => ({ sens })),
  fov: val("Blickfeld", "Field of view", 60, 110, (s) => s.fov, (fov) => ({ fov })),
  volume: val("Gesamtlautstärke", "Master volume", 0, 1, (s) => s.vol.master, (master, s) => ({ vol: { ...s.vol, master } })),
  volume_music: val("Lautstärke der Musik", "Music volume", 0, 1, (s) => s.vol.music, (music, s) => ({ vol: { ...s.vol, music } })),
  fps_max: val("Bildrate begrenzen, 0 = Bildschirm", "Limit the frame rate, 0 = display", 0, 240, (s) => s.fpsCap, (fpsCap) => ({ fpsCap: Math.round(fpsCap) })),
  shake: val("Wackeln des Bildes", "Shaking of the picture", 0, 1, (s) => s.shake, (shake) => ({ shake })),
  radar_zoom: val("Vergrößerung der Karte oben links", "Magnification of the radar", 0.5, 2, (s) => s.radar.zoom, (zoom, s) => ({ radar: { ...s.radar, zoom } })),
  show_fps: flag("Bildrate anzeigen", "Show the frame rate", (s) => s.showFps, (showFps) => ({ showFps })),
  show_net: flag("Verbindung anzeigen: Laufzeit, Pakete, Puffer", "Show the connection: round trip, packets, buffer", (s) => s.showNet, (showNet) => ({ showNet })),
  show_spread: flag("Streuung am Fadenkreuz", "Spread around the crosshair", (s) => s.showSpread, (showSpread) => ({ showSpread })),
  dark_flash: flag("Dunkel statt weiß geblendet", "Dark instead of white when blinded", (s) => s.darkFlash, (darkFlash) => ({ darkFlash })),
  map_helps: { args: "<0|1|2>", de: "Wurfstellen zeigen: 0 nie, 1 Training und erste Matches, 2 jede Kaufphase", en: "Show throwing spots: 0 never, 1 training and first matches, 2 every buy phase", words: () => ["0", "1", "2"], run: (a, c) => { const v = num(a[0], 0, 2); if (v !== null) c.set({ helps: Math.round(v) as 0 | 1 | 2 }); return String(c.e.settings.helps); } },
  bind: { args: "<taste> <befehl>", de: "Taste belegen, auch mit einer Aktion wie jump", en: "Bind a key, also to an action like jump", words: () => [...Object.keys(DEFAULT_KEYS), ...Object.keys(COMMANDS)], run: (a, c, rest) => {
    const code = a[0] ? keyCode(a[0]) : null; if (!code) return c.L("Taste nicht erkannt. Beispiel: bind k \"money 16000\"", "Key not recognised. Example: bind k \"money 16000\""); const what = rest.slice(a[0].length).trim().replace(/^"(.*)"$/, "$1").slice(0, 400);
    if (!what) return `${keyName(code)} = ${c.book.binds[code] ?? Object.entries(c.e.settings.keys).find(([, k]) => k === code)?.[0] ?? c.L("frei", "free")}`;
    if (Object.hasOwn(DEFAULT_KEYS, what)) { delete c.book.binds[code]; saveBook(c.book); c.set({ keys: { ...c.e.settings.keys, [what as Action]: code } }); } else { c.book.binds[code] = what; saveBook(c.book); } return `${keyName(code)} = ${what}`; } },
  unbind: { args: "<taste>", de: "Eigene Belegung löschen", en: "Remove an own binding", run: (a, c) => { const code = keyCode(a[0] ?? ""); if (!code || !c.book.binds[code]) return c.L("Nichts belegt", "Nothing bound"); delete c.book.binds[code]; saveBook(c.book); return `${keyName(code)} ${c.L("frei", "free")}`; } },
  binds: { de: "Eigene Belegungen zeigen", en: "List own bindings", run: (_a, c) => Object.entries(c.book.binds).map(([k, v]) => `${keyName(k)} = ${v}`).join("\n") || c.L("Keine", "None") },
  alias: { args: "<name> <befehle; …>", de: "Eigener Kurzbefehl, ohne Text löschen", en: "Own short command, without text it is removed", run: (a, c, rest) => { if (!a[0]) return Object.entries(c.book.alias).map(([k, v]) => `${k} = ${v}`).join("\n") || c.L("Keine", "None"); if (!NAME.test(a[0]) || Object.hasOwn(COMMANDS, a[0])) return c.L("Dieser Name geht nicht", "This name does not work"); const what = rest.slice(a[0].length).trim().replace(/^"(.*)"$/, "$1").slice(0, 400); if (what) c.book.alias[a[0]] = what; else delete c.book.alias[a[0]]; saveBook(c.book); return what ? `${a[0]} = ${what}` : c.L("Gelöscht", "Removed"); } },
  exec: { de: "Eigene Startdatei noch einmal ausführen", en: "Run the own start file again", run: (_a, c) => runStart(c.e, c.L) || c.L("Die Startdatei ist leer", "The start file is empty") },
  echo: { args: "<text>", de: "Text ausgeben", en: "Print text", run: (_a, _c, rest) => rest },
  clear: { de: "Ausgabe leeren", en: "Clear the output", run: () => "" },
  buy: { args: "<ware>", de: "Kaufen, z. B. buy nebel", en: "Buy, e.g. buy nebel", game: true, words: () => [...Object.keys(WEAPONS), ...Object.keys(GRENADES), "vest", "vestHelmet", "kit"], run: (a, c) => { const it = a[0] as BuyItem, g = c.e.game!, me = c.e.me!; if (!(it in WEAPONS) && !(it in GRENADES) && !["vest", "vestHelmet", "kit"].includes(it)) return c.L("Unbekannte Ware", "Unknown item"); const no = g.buyable(me, it); if (no) return c.L(no, "Not possible right now"); c.e.buy(it); return c.L("Gekauft", "Bought"); } },
  show_hits: { de: "Eigene Treffer als rote Punkte", en: "Own hits as red dots", game: true, run: (_a, c) => on(c.e.toggleHits(), c.L) },
  show_nav: { de: "Wegenetz der Bots", en: "Path net of the bots", game: true, cheat: true, run: (_a, c) => on(c.e.toggleNav(), c.L) },
  money: { args: "<taler>", de: "Geld setzen", en: "Set your money", game: true, cheat: true, run: (a, c) => { c.e.me!.money = Math.round(num(a[0], 0, 16000) ?? 16000); return `${c.e.me!.money}`; } },
  noclip: { de: "Durch Wände fliegen", en: "Fly through walls", game: true, cheat: true, run: (_a, c) => { c.e.noclip = !c.e.noclip; return on(c.e.noclip, c.L); } },
  give: { args: "<waffe>", de: "Waffe geben", en: "Give a weapon", game: true, cheat: true, words: () => Object.keys(WEAPONS), run: (a, c) => { const id = a[0] as WeaponId, g = c.e.game!, me = c.e.me!; if (!id || !Object.hasOwn(WEAPONS, id) || ["knife", "shock"].includes(WEAPONS[id].slot)) return c.L("Waffen: ", "Weapons: ") + Object.keys(WEAPONS).join(", "); const gun = g.newGun(id, me); if (WEAPONS[id].slot === "primary") me.primary = gun; else me.secondary = gun; return WEAPONS[id].name; } },
  bot_add: { args: "[dw|br]", de: "Bot dazu", en: "Add a bot", game: true, cheat: true, words: () => ["dw", "br"], run: (a, c) => { const p = c.e.game!.addBot(a[0] === "dw" ? 0 : 1); if (p && c.e.bots) c.e.bots.addBrain(p); return p ? p.name : c.L("Kein Platz", "No room"); } },
  bot_kick: { de: "Bot entfernen", en: "Remove a bot", game: true, cheat: true, run: (_a, c) => { const p = c.e.game!.kickBot(); if (p) c.e.bots?.brains.delete(p.id); return p ? p.name : c.L("Kein Bot", "No bot"); } },
  round_restart: { de: "Runde neu beginnen", en: "Restart the round", game: true, cheat: true, run: (_a, c) => { c.e.game!.restartRound(); return "OK"; } },
  timescale: { args: "<0,1–20>", de: "Zeitraffer", en: "Time lapse", game: true, cheat: true, run: (a, c) => { c.e.timeScale = num(a[0], 0.1, 20) ?? 1; return `×${c.e.timeScale}`; } },
};
const line = (k: string, v: Command, L: Say) => `${k}${v.args ? ` ${v.args}` : ""} – ${L(v.de, v.en)}${v.cheat ? L(" (Training, eigenes Spiel)", " (training, custom game)") : ""}`;

/** Splits at ; but not inside quotes. */
export const split = (s: string) => (s.match(/(?:"[^"]*"|[^;"])+/g) ?? []).map((x) => x.trim()).filter(Boolean);
export function run(e: Engine, text: string, L: Say, depth = 0, book = loadBook()): string {
  const out: string[] = []; if (depth > 6) return L("Kurzbefehl ruft sich selbst auf", "Short command calls itself");
  for (const part of split(text).slice(0, 60)) {
    const cmd = part.split(/\s+/)[0], rest = part.slice(cmd.length).trim(), a = rest ? rest.split(/\s+/) : [], q = Object.hasOwn(COMMANDS, cmd) ? COMMANDS[cmd] : null;
    if (!q) { out.push(Object.hasOwn(book.alias, cmd) ? run(e, book.alias[cmd], L, depth + 1, book) : L(`Unbekannt: ${cmd}. „help“ zeigt alles.`, `Unknown: ${cmd}. “help” lists everything.`)); continue; }
    if ((q.game || q.cheat) && (!e.game || !e.me || e.tv)) { out.push(L(`${cmd}: nur in einem laufenden Spiel`, `${cmd}: only in a running game`)); continue; }
    if (q.cheat && (e.online || !["train", "custom"].includes(e.game!.cfg.mode))) { out.push(L(`${cmd}: nur im Training und im eigenen Spiel`, `${cmd}: only in training and in custom games`)); continue; }
    out.push(q.run(a, { e, L, set: (p) => e.change(p), book, depth }, rest));
  }
  return out.filter(Boolean).join("\n");
}
/** Lines of the start file; everything after // is a remark. */
export function runStart(e: Engine, L: Say): string { const b = loadBook(); return b.start.split("\n").map((l) => l.replace(/\/\/.*$/, "").trim()).filter(Boolean).slice(0, 200).map((l) => run(e, l, L)).filter(Boolean).join("\n"); }
/** What could be meant: names of commands first, then the words that fit behind one. */
export function complete(text: string, book = loadBook()): string[] {
  const part = text.slice(text.lastIndexOf(";") + 1).replace(/^\s+/, ""), w = part.split(/\s+/); if (w.length < 2) return part ? [...Object.keys(COMMANDS), ...Object.keys(book.alias)].filter((k) => k.startsWith(part)).sort() : [];
  const q = Object.hasOwn(COMMANDS, w[0]) ? COMMANDS[w[0]] : null, last = w[w.length - 1].replace(/^"/, ""); if (w[0] === "bind" && w.length < 3) return []; return (q?.words?.() ?? []).filter((k) => k.toLowerCase().startsWith(last.toLowerCase()) && k !== last).slice(0, 12);
}
export const accept = (text: string, word: string) => text.replace(/[^\s;"]*$/, "") + word + " ";
