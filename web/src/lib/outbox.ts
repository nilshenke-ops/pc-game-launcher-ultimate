// Changes made while no PC is connected (e.g. on the phone before the first pairing, or while the PC is off).
// Only configuration changes are queued – never anything that does something on the PC right away (start a game,
// play a sound, shut down, install an update). The change is shown immediately (cached lists are updated on this
// device) and sent to the PC in the original order as soon as this device is logged in. The PC checks every change
// exactly as if it had been made live (permissions, validation); refused changes stay visible with the reason.
// This file is the small part every page needs (the list, labels, defaults). Queuing and the local application of a change
// live in outbox-apply.ts, which is loaded only when a change is actually queued or sent.

import { useSyncExternalStore } from "react";
import { t } from "./i18n";
import { PERMISSION_LABELS } from "./plugins";
import { WEB_VERSION } from "./release";
import { offlineCaptureStatus } from "./capture";

type Params = Record<string, unknown>;
export interface OutboxEntry {
  id: string;
  method: string;
  params: Params;
  label: string;
  at: number;
  /** Device id of the PC this change belongs to; null = the first PC this device connects to. */
  pc: string | null;
  /** Local plugin file waiting for upload (bytes kept in IndexedDB). */
  fileKey?: string;
  error?: string;
  /** Sending attempts that ended without an answer (connection lost / timeout). */
  attempts?: number;
  /** Confirmed by the user for sending (needed for changes with consequences and for old ones, see needsConfirm). */
  confirmed?: boolean;
}

export { CONFIRM_METHODS, needsConfirm, STALE_MS } from "./outbox-rules";

const KEY = "pgl.outbox";
const name = (p: Params, k = "name") => (typeof p[k] === "string" && p[k] ? `„${p[k]}“` : "");

/** Methods that may be queued, with a readable label. Everything else needs a connected PC. */
export const QUEUEABLE: Record<string, (p: Params) => string> = {
  "library.update": (p) => t("Spiel/Programm bearbeiten {n}", { n: name(p) }),
  "library.addSteam": (p) => t("Steam-Spiel zur Bibliothek hinzufügen {n}", { n: name(p) }),
  "quick.save": (p) => t("Quick Action speichern {n}", { n: name(p) }),
  "quick.remove": () => t("Quick Action löschen"),
  "quick.reorder": () => t("Quick Actions sortieren"),
  "profiles.save": (p) => (p.profile ? t("Profil speichern {n}", { n: name(p.profile as Params) }) : t("Automatischen Profilwechsel ändern")),
  "profiles.remove": () => t("Profil löschen"),
  "automations.save": (p) => t("Automatisierung speichern {n}", { n: name(p) }),
  "automations.remove": () => t("Automatisierung löschen"),
  "hotkeys.save": (p) => t("Hotkey speichern {n}", { n: typeof p.keys === "string" ? p.keys : "" }),
  "hotkeys.remove": () => t("Hotkey löschen"),
  "sounds.update": (p) => t("Sound bearbeiten {n}", { n: name(p) }),
  "sounds.remove": () => t("Sound löschen"),
  "sounds.saveCollection": (p) => t("Sammlung speichern {n}", { n: name(p) }),
  "sounds.removeCollection": () => t("Sammlung löschen"),
  "sounds.setActiveCollection": () => t("Aktive Sammlung wählen"),
  "audio.save": () => t("Audio-Einstellungen speichern"),
  "settings.save": () => t("Einstellungen speichern"),
  "settings.reach": () => t("Erreichbarkeit des PCs ändern"),
  // The OBS password waits on this device until the PC takes it (then it is only kept protected on the PC).
  "obs.configure": () => t("OBS-Verbindung speichern"),
  "capture.configure": () => t("Aufnahme-Programm und Tasten speichern"),
  "overlay.saveLayout": () => t("Overlay-Widgets speichern"),
  "vault.configure": () => t("Regel des Savegame-Tresors ändern"),
  "privacy.configure": () => t("Schritte der Datenschutztaste ändern"),
  "moves.plan": () => t("Umzug eines Spiels vorbereiten"),
  "overlay.savePreset": (p) => t("HUD-Layout speichern {n}", { n: name(p) }),
  "overlay.removePreset": () => t("HUD-Layout löschen"),
  "overlay.applyPreset": () => t("HUD-Layout anwenden"),
  "network.setTargets": () => t("Eigene Ping-Ziele speichern"),
  "widgets.save": (p) => t("Eigenes Widget speichern {n}", { n: name(p) }),
  "widgets.remove": () => t("Eigenes Widget löschen"),
  "deck.save": (p) => t("Deck speichern {n}", { n: name(p) }),
  "deck.remove": () => t("Deck löschen"),
  "calendar.save": (p) => t("Termin speichern {n}", { n: name(p, "title") }),
  "calendar.remove": () => t("Termin löschen"),
  "activity.set": () => t("Status ändern"),
  "layouts.save": (p) => t("Fenster-Layout speichern {n}", { n: name(p, "name") }),
  "layouts.remove": () => t("Fenster-Layout löschen"),
  "input.save": (p) => t("Tastenbelegung speichern {n}", { n: name(p, "name") }),
  "input.remove": () => t("Tastenbelegung löschen"),
  "input.setEnabled": (p) => (p.enabled ? t("Tastenbelegung einschalten") : t("Tastenbelegung ausschalten")),
  "captures.update": (p) => p.favorite === true ? t("Aufnahme als Favorit markieren") : p.favorite === false ? t("Favorit entfernen") : p.category !== undefined ? t("Kategorie ändern") : t("Schlagwörter ändern"),
  "quests.saveGoal": (p) => t("Ziel speichern {n}", { n: name(p, "title") }),
  "quests.removeGoal": () => t("Ziel löschen"),
  "quests.addMatch": (p) => t("Match eintragen {n}", { n: name(p, "game") }),
  "quests.removeMatch": () => t("Match löschen"),
  "deals.save": (p) => t("Wunschliste: {n} speichern", { n: name(p, "title") }),
  "deals.remove": () => t("Von der Wunschliste entfernen"),
  "deals.configure": (p) => (p.enabled === true ? t("Preisabfrage einschalten") : p.enabled === false ? t("Preisabfrage ausschalten") : p.country ? t("Shop-Land ändern") : t("Deal-Radar-Einstellungen ändern")),
  "history.setNote": () => t("Notiz zur Spielsitzung"),
  "plugins.installCatalog": (p) => t("Plugin installieren {n}", { n: name(p, "label") }),
  "plugins.importFile": (p) => t("Plugin-Datei installieren {n}", { n: name(p, "label") }),
  "plugins.enable": () => t("Plugin aktivieren"),
  "plugins.disable": () => t("Plugin deaktivieren"),
  "plugins.revoke": () => t("Plugin-Berechtigung entziehen"),
  "plugins.uninstall": () => t("Plugin entfernen"),
  "plugins.setFlags": () => t("Plugin-Optionen ändern"),
  "plugins.setConfig": () => t("Plugin-Einstellungen speichern"),
};

let entries: OutboxEntry[] = load();
let version = 0;
const listeners = new Set<() => void>();
let currentPc: () => string | null = () => null;

function load(): OutboxEntry[] {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "[]") as OutboxEntry[]; } catch { return []; }
}
function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(entries)); } catch { /* storage full or blocked */ }
  version++;
  listeners.forEach((l) => l());
}

export const outbox = {
  subscribe(fn: () => void) { listeners.add(fn); return () => listeners.delete(fn); },
  version: () => version,
  /** Entries for the PC this device is (or will be) connected to. */
  list: (): OutboxEntry[] => { const pc = currentPc(); return entries.filter((e) => e.pc === null || e.pc === pc); },
  all: () => entries,
  setCurrentPc(fn: () => string | null) { currentPc = fn; },
  remove(id: string) { entries = entries.filter((e) => e.id !== id); persist(); },
  setError(id: string, error: string | undefined) { entries = entries.map((e) => (e.id === id ? { ...e, error } : e)); persist(); },
  confirm(id: string) { entries = entries.map((e) => (e.id === id ? { ...e, confirmed: true } : e)); persist(); },
  countAttempt(id: string) { entries = entries.map((e) => (e.id === id ? { ...e, attempts: (e.attempts ?? 0) + 1 } : e)); persist(); },
  replaceAll(next: OutboxEntry[]) { entries = next; persist(); },
};

export function useOutbox(): OutboxEntry[] {
  useSyncExternalStore(outbox.subscribe, outbox.version);
  return outbox.list();
}

/** Empty lists for a device that has never been connected, so things can be set up before the first pairing. */
export const OFFLINE_DEFAULTS: Record<string, unknown> = {
  "quick.list": { actions: [] },
  "profiles.list": { profiles: [], autoSwitch: true },
  "automations.list": { rules: [] },
  "hotkeys.list": { supported: true, hotkeys: [] },
  // Games come from the PC; until then only games picked here (e.g. from the Steam library) are listed.
  "library.list": { items: [], installed: {}, running: [], coversFromCdn: true },
  "history.get": { enabled: true, sessions: [], launches: [], stats: [], launchStats: [], failures: [] },
  // Same defaults as the companion (Models.cs); only the values changed here are sent later (settings.save is a patch).
  "settings.get": {
    relaySecretSet: false, restartRequired: false,
    settings: {
      language: "de", lanAccess: true, port: 8787, webAppUrl: "https://nilshenke-ops.github.io/pc-game-launcher-ultimate", relayEnabled: false,
      historyEnabled: true, startMinimized: true, keepRunningInTray: true, processScanSeconds: 5, recordSessionPerf: true,
      updateManifestUrl: "https://nilshenke-ops.github.io/pc-game-launcher-ultimate/download/update.json",
      pluginCatalogUrl: "https://nilshenke-ops.github.io/pc-game-launcher-ultimate/plugins/catalog.json",
      notifyInfo: true, quietWhileGaming: true, mutedNotificationKeys: [], steamCoversFromCdn: true, gamePassEnabled: false, gamePassMarket: "DE",
      coverSearch: true, steamEnabled: false, epicEnabled: false, eaEnabled: false,
      obsUrl: "ws://127.0.0.1:4455", obsReplayWhilePlaying: false, overlayCorner: "top-right",
    },
  },
  "capture.status": offlineCaptureStatus(),
  "overlay.layout": {},
  "overlay.presets": { presets: [] },
  "vault.list": { locations: [] },
  "moves.list": { jobs: [] },
  "privacy.status": { active: false, config: { stopSounds: true, stopMicPassthrough: true, muteMic: false, quietNotifications: true, quietCategories: [], pauseOtherDevices: false, hideSensitive: true }, can: { sounds: false, passthrough: false, micMute: false } },
  "widgets.list": { widgets: [] },
  "deck.list": { decks: [] },
  "calendar.list": { events: [] },
  "layouts.list": { layouts: [], supported: true, monitors: [] },
  "activity.get": { shared: true, status: "available", showGame: true, share: false },
  "network.targets": { targets: [] },
  // Progress, XP and achievements are calculated on the PC; offline only the own goals and matches are shown.
  "quests.get": { offline: true, xp: 0, level: 1, levelFrom: 0, levelTo: 100, goals: [], achievements: [], matchStats: [], matches: [], ledger: [],
    totals: { minutes: 0, sessions: 0, games: 0, longestStreakDays: 0, wins: 0, matches: 0 }, historySessions: 0 },
  "deals.list": { enabled: false, country: "de", lastRunAt: null, source: "Steam-Shop (store.steampowered.com)", intervalHours: 6, items: [] },
  "obs.status": { url: "ws://127.0.0.1:4455", passwordSet: false, replayWhilePlaying: false, connected: false, offline: true },
  // Whether this PC can show the overlay is only known once it is connected.
  "overlay.status": { supported: false, visible: null, unknown: true },
  // Audio devices are only known on the PC; until then "Windows-Standard" is shown and only changed values are sent.
  "audio.state": {
    supported: true, devices: [], missing: [], micPassthroughActive: false, offlineDefaults: true,
    settings: { outputDeviceId: null, soundboardVolume: 80, monitorEnabled: false, monitorDeviceId: null, monitorVolume: 60, micPassthrough: false, micFollowsSoundboard: true, micDeviceId: null, micVolume: 100, playMode: "overlap", maxConcurrent: 8 },
  },
  "plugins.list": { appVersion: WEB_VERSION, apiVersion: 1, permissions: PERMISSION_LABELS, plugins: [],
    categories: ["launcher", "audio", "discord", "performance", "design", "automation", "device", "information", "productivity", "community"] },
};

/** The cloud sync (lib/cloud-sync.ts) registers here: it also sends queued data changes through the cloud. Kept as a hook so the two files do not import each other. */
let opQueuedHook: ((method: string, params: Params, base?: Params) => void) | null = null;
export const setOpQueuedHook = (fn: typeof opQueuedHook) => { opQueuedHook = fn; };

/** For outbox-apply.ts (loaded only when a change is queued or sent): changes the list and saves it. */
export function updateEntries(fn: (e: OutboxEntry[]) => OutboxEntry[]) { entries = fn(entries); persist(); }
export const currentPcId = () => currentPc();
export const queuedHook = () => opQueuedHook;
