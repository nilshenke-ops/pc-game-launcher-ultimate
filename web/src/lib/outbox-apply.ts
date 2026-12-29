// Queues a change made without the PC and applies it to the copies of the PC's lists on this device (see outbox.ts).
// Kept apart from outbox.ts so the app starts without it: it is loaded only when a change is queued or sent.

import { offlineCaptureStatus } from "./capture";
import { t } from "./i18n";
import { readCache, saveCache } from "./offline-cache";
import { currentPcId, OFFLINE_DEFAULTS, QUEUEABLE, queuedHook, updateEntries, type OutboxEntry } from "./outbox";

type Params = Record<string, unknown>;

const tmpId = (prefix: string) => `tmp_${prefix}_${Math.random().toString(36).slice(2, 10)}`;
export const isTemp = (id: unknown) => typeof id === "string" && id.startsWith("tmp_");

/**
 * Queues a change and applies it to the copies of the PC's lists on this device, so the page shows it at once.
 * Returns what the PC would return (e.g. the saved object with its – temporary – id).
 */
export function enqueue(method: string, params: Params, extra: Partial<OutboxEntry> = {}): unknown {
  let p = structuredClone(params ?? {});
  // The audio form always sends all values. Only what was changed here is kept, so devices chosen at the PC
  // (e.g. the virtual cable) are not overwritten later by "Windows-Standard".
  if (method === "audio.save") {
    const before = (readCache<{ settings: Params }>("audio.state")?.data ?? OFFLINE_DEFAULTS["audio.state"] as { settings: Params }).settings;
    p = Object.fromEntries(Object.entries(p).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(before[k])));
    if (Object.keys(p).length === 0) return params;
  }
  // What the fields were before this change – the cloud hands it to the PC, which only overwrites a field that still has this value.
  const base = baseOf(method, p);
  const result = applyLocally(method, p);
  if (method === "library.update" || method === "settings.save") queuedHook()?.(method, p, base);
  updateEntries((entries) => {
    if (method === "deck.save" || method === "calendar.save") entries = entries.filter((e) => !(e.method === method && e.params.id === p.id && !e.confirmed));
    if (method === "activity.set") entries = entries.filter((e) => !(e.method === method && !e.confirmed)); // only the latest status counts
    return [...entries, { id: Math.random().toString(36).slice(2), method, params: p, label: QUEUEABLE[method]?.(p) ?? method, at: Date.now(), pc: currentPcId(), ...extra }];
  });
  return result;
}

function baseOf(method: string, p: Params): Params | undefined {
  try {
    if (method === "library.update") {
      const item = readCache<{ items: (WithId & Params)[] }>("library.list")?.data.items.find((i) => i.id === p.id);
      return item ? Object.fromEntries(Object.keys(p).filter((k) => k !== "id").map((k) => [k, item[k]])) : undefined;
    }
    if (method === "settings.save") {
      const cur = readCache<{ settings: Params }>("settings.get")?.data.settings;
      return cur ? Object.fromEntries(Object.keys(p).map((k) => [k, cur[k]])) : undefined;
    }
  } catch { /* no base: the PC then takes the change as it is */ }
  return undefined;
}

function patch<T>(method: string, fn: (d: T) => T, params = "{}") {
  const cur = readCache<T>(method, params)?.data ?? (OFFLINE_DEFAULTS[method] as T | undefined);
  if (cur === undefined) return;
  saveCache(method, fn(structuredClone(cur)), params);
}

type WithId = { id: string };
const upsert = <X extends WithId>(list: X[], item: X) => (list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? { ...x, ...item } : x)) : [...list, item]);

function applyLocally(method: string, p: Params): unknown {
  const ensureId = (o: Params, prefix: string) => { if (!o.id) o.id = tmpId(prefix); return o; };
  switch (method) {
    case "library.addSteam": {
      p.tempId = tmpId("item"); // later changes that refer to this game are switched to the PC's id
      const item = { id: p.tempId as string, kind: "game", name: (p.name as string) || "Steam " + p.appId, source: "steam", target: p.appId, categories: [], favorite: false, processNames: [], addedAt: new Date().toISOString(), pending: true } as WithId & Params;
      patch<{ items: (WithId & Params)[] }>("library.list", (d) => d.items.some((i) => i.source === "steam" && i.target === p.appId) ? d : ({ ...d, items: [...d.items, item] }));
      return item;
    }
    case "library.update":
      patch<{ items: WithId[] }>("library.list", (d) => ({ ...d, items: d.items.map((i) => (i.id === p.id ? { ...i, ...p, ...(typeof p.iconData === "string" ? { iconCustom: !!p.iconData } : {}) } : i)) }));
      return p;
    case "quick.save":
      ensureId(p, "qa");
      patch<{ actions: WithId[] }>("quick.list", (d) => ({ ...d, actions: upsert(d.actions, { steps: [], ...p } as unknown as WithId) }));
      return p;
    case "quick.remove": patch<{ actions: WithId[] }>("quick.list", (d) => ({ ...d, actions: d.actions.filter((a) => a.id !== p.id) })); return true;
    case "quick.reorder": {
      const ids = (p.ids as string[]) ?? [];
      patch<{ actions: WithId[] }>("quick.list", (d) => ({ ...d, actions: [...d.actions].sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id)) }));
      return true;
    }
    case "profiles.save":
      if (p.profile) {
        const prof = ensureId(p.profile as Params, "prof");
        patch<{ profiles: WithId[] }>("profiles.list", (d) => ({ ...d, profiles: upsert(d.profiles, prof as unknown as WithId) }));
        return prof;
      }
      patch<Params>("profiles.list", (d) => ({ ...d, autoSwitch: !!p.autoSwitch }));
      return true;
    case "profiles.remove": patch<{ profiles: WithId[] }>("profiles.list", (d) => ({ ...d, profiles: d.profiles.filter((x) => x.id !== p.id) })); return true;
    case "automations.save":
      ensureId(p, "rule");
      patch<{ rules: WithId[] }>("automations.list", (d) => ({ ...d, rules: upsert(d.rules, p as unknown as WithId) }));
      return p;
    case "automations.remove": patch<{ rules: WithId[] }>("automations.list", (d) => ({ ...d, rules: d.rules.filter((x) => x.id !== p.id) })); return true;
    case "hotkeys.save":
      ensureId(p, "hk");
      patch<{ hotkeys: { hotkey: WithId; status: unknown }[] }>("hotkeys.list", (d) => ({
        ...d, hotkeys: d.hotkeys.some((h) => h.hotkey.id === p.id) ? d.hotkeys.map((h) => (h.hotkey.id === p.id ? { ...h, hotkey: p as unknown as WithId } : h))
          : [...d.hotkeys, { hotkey: p as unknown as WithId, status: { id: p.id, state: "pending", message: t("Wartet auf PC") } }],
      }));
      return p;
    case "hotkeys.remove": patch<{ hotkeys: { hotkey: WithId }[] }>("hotkeys.list", (d) => ({ ...d, hotkeys: d.hotkeys.filter((h) => h.hotkey.id !== p.id) })); return true;
    case "sounds.update": patch<{ data: { sounds: WithId[] } }>("sounds.list", (d) => ({ ...d, data: { ...d.data, sounds: d.data.sounds.map((s) => (s.id === p.id ? { ...s, ...p } : s)) } })); return p;
    case "sounds.remove": patch<{ data: { sounds: WithId[] } }>("sounds.list", (d) => ({ ...d, data: { ...d.data, sounds: d.data.sounds.filter((s) => s.id !== p.id) } })); return true;
    case "sounds.saveCollection":
      ensureId(p, "col");
      patch<{ data: { collections: WithId[] } }>("sounds.list", (d) => ({ ...d, data: { ...d.data, collections: upsert(d.data.collections ?? [], p as unknown as WithId) } }));
      return p;
    case "sounds.removeCollection": patch<{ data: { collections: WithId[] } }>("sounds.list", (d) => ({ ...d, data: { ...d.data, collections: (d.data.collections ?? []).filter((c) => c.id !== p.id) } })); return true;
    case "sounds.setActiveCollection": patch<{ data: Params }>("sounds.list", (d) => ({ ...d, data: { ...d.data, activeCollectionId: p.id ?? null } })); return true;
    case "audio.save": patch<{ settings: Params }>("audio.state", (d) => ({ ...d, settings: { ...d.settings, ...p } })); return p;
    case "settings.reach":
    case "settings.save": patch<{ settings: Params }>("settings.get", (d) => ({ ...d, settings: { ...d.settings, ...p } })); return p;
    // Widget ids are made on the device (cw_…), so a new widget can be placed on the dashboard/overlay at once.
    case "network.setTargets": patch<Params>("network.targets", () => ({ targets: p.targets ?? [] })); return { targets: p.targets ?? [] };
    case "widgets.save": patch<{ widgets: WithId[] }>("widgets.list", (d) => ({ ...d, widgets: upsert(d.widgets, p as unknown as WithId) })); return p;
    case "widgets.remove": patch<{ widgets: WithId[] }>("widgets.list", (d) => ({ ...d, widgets: d.widgets.filter((w) => w.id !== p.id) })); return true;
    // Deck ids are made on the device; only the newest version of a deck waits (each edit replaces the queued one).
    case "deck.save": patch<{ decks: WithId[] }>("deck.list", (d) => ({ ...d, decks: upsert(d.decks, p as unknown as WithId) })); return p;
    case "deck.remove": patch<{ decks: WithId[] }>("deck.list", (d) => ({ ...d, decks: d.decks.filter((x) => x.id !== p.id) })); return true;
    // Event ids are made on the device too ("cal_…").
    case "calendar.save": patch<{ events: WithId[] }>("calendar.list", (d) => ({ ...d, events: upsert(d.events, p as unknown as WithId) })); return p;
    case "calendar.remove": patch<{ events: WithId[] }>("calendar.list", (d) => ({ ...d, events: d.events.filter((x) => x.id !== p.id) })); return true;
    case "layouts.save": patch<{ layouts: WithId[] }>("layouts.list", (d) => ({ ...d, layouts: upsert(d.layouts, p as unknown as WithId) })); return p;
    case "layouts.remove": patch<{ layouts: WithId[] }>("layouts.list", (d) => ({ ...d, layouts: d.layouts.filter((x) => x.id !== p.id) })); return true;
    case "input.save": patch<{ profiles: WithId[] }>("input.list", (d) => ({ ...d, profiles: upsert(d.profiles, p as unknown as WithId) })); return p;
    case "input.remove": patch<{ profiles: WithId[] }>("input.list", (d) => ({ ...d, profiles: d.profiles.filter((x) => x.id !== p.id) })); return true;
    case "input.setEnabled": patch<{ profiles: (WithId & Params)[] }>("input.list", (d) => ({ ...d, profiles: d.profiles.map((x) => (x.id === p.id ? { ...x, enabled: p.enabled } : x)) })); return true;
    case "captures.update": patch<{ items: (WithId & Params)[] }>("captures.list", (d) => ({ ...d, items: d.items.map((i) => (i.id === p.id ? { ...i, ...(p.favorite != null ? { favorite: p.favorite } : {}), ...(p.tags ? { tags: p.tags } : {}), ...(p.category !== undefined ? { category: p.category || null } : {}) } : i)) })); return p;
    case "activity.set": patch<Params>("activity.get", (d) => ({ ...d, ...p, shared: true, updatedAt: new Date().toISOString() })); return p;
    // Goal, match and wish ids are made on the device (goal_/match_/wish_…), so a repeated send changes nothing on the PC.
    case "quests.saveGoal":
      patch<{ goals: WithId[] }>("quests.get", (d) => ({ ...d, goals: upsert(d.goals.map((g) => (g.id === p.id ? { ...g, value: null, done: false } : g)), { value: null, done: false, ...p } as unknown as WithId) }));
      return p;
    case "quests.removeGoal": patch<{ goals: WithId[] }>("quests.get", (d) => ({ ...d, goals: d.goals.filter((g) => g.id !== p.id) })); return true;
    case "quests.addMatch":
      patch<{ matches: WithId[] }>("quests.get", (d) => ({ ...d, matches: d.matches.some((m) => m.id === p.id) ? d.matches : [{ ...p, game: p.game || "?" } as unknown as WithId, ...d.matches] }));
      return p;
    case "quests.removeMatch": patch<{ matches: WithId[] }>("quests.get", (d) => ({ ...d, matches: d.matches.filter((m) => m.id !== p.id) })); return true;
    case "deals.save":
      // Editing keeps the measured price history; only a new entry starts without one.
      patch<{ items: WithId[] }>("deals.list", (d) => ({ ...d, items: upsert(d.items, (d.items.some((i) => i.id === p.id) ? p : { history: [], ...p }) as unknown as WithId) }));
      return p;
    case "deals.remove": patch<{ items: WithId[] }>("deals.list", (d) => ({ ...d, items: d.items.filter((i) => i.id !== p.id) })); return true;
    case "deals.configure":
      patch<Params>("deals.list", (d) => ({ ...d, ...(typeof p.enabled === "boolean" ? { enabled: p.enabled } : {}), ...(typeof p.country === "string" ? { country: p.country } : {}),
        ...(typeof p.compareMicrosoft === "boolean" ? { compareMicrosoft: p.compareMicrosoft } : {}), ...(typeof p.syncSteamWishlist === "boolean" ? { syncSteamWishlist: p.syncSteamWishlist } : {}) }));
      return readCache("deals.list")?.data;
    case "overlay.saveLayout": patch<Params>("overlay.layout", () => (p.layout ? { layout: p.layout } : {})); return p.layout ? { layout: p.layout } : {};
    case "moves.plan": {
      // Shown as "waits for the PC"; the PC checks everything again when it creates the plan.
      const item = readCache<{ items: (WithId & { name?: string; installDir?: string })[] }>("library.list")?.data.items.find((i) => i.id === p.itemId);
      const job = { id: "pending-" + String(p.itemId), itemId: p.itemId, game: item?.name ?? "?", source: item?.installDir ?? "", targetLibrary: p.targetLibrary, target: String(p.targetLibrary), phase: "planned", totalBytes: 0, totalFiles: 0, doneBytes: 0, doneFiles: 0, by: "", createdAt: new Date().toISOString(), log: [], pending: true };
      patch<{ jobs: WithId[] }>("moves.list", (d) => ({ ...d, jobs: [job as unknown as WithId, ...d.jobs.filter((j) => j.id !== job.id)] }));
      return job;
    }
    case "privacy.configure":
      patch<Params>("privacy.status", (d) => ({ ...d, config: p }));
      return p;
    case "vault.configure":
      patch<{ locations: (WithId & Params)[] }>("vault.list", (d) => ({ ...d, locations: d.locations.map((l) => (l.id === p.id ? { ...l, ...(p.auto ? { auto: p.auto } : {}), ...(typeof p.keep === "number" ? { keep: p.keep } : {}) } : l)) }));
      return p;
    case "overlay.savePreset": patch<{ presets: WithId[] }>("overlay.presets", (d) => ({ ...d, presets: upsert(d.presets, { id: p.id, name: p.name, layout: p.layout } as unknown as WithId) })); return readCache("overlay.presets")?.data;
    case "overlay.removePreset": patch<{ presets: WithId[] }>("overlay.presets", (d) => ({ ...d, presets: d.presets.filter((x) => x.id !== p.id) })); return true;
    case "overlay.applyPreset": {
      const preset = readCache<{ presets: (WithId & { layout: unknown })[] }>("overlay.presets")?.data.presets.find((x) => x.id === p.id);
      if (preset) patch<Params>("overlay.layout", () => ({ layout: structuredClone(preset.layout) }));
      return { layout: preset?.layout };
    }
    case "capture.configure": {
      patch<Params>("capture.status", (d) => {
        const keys = { ...(d.keys as Record<string, string>) };
        for (const [k, v] of Object.entries((p.keys as Record<string, string | null>) ?? {})) { if (v === null) delete keys[k]; else keys[k] = v; }
        const perFunction = { ...((d.actionProviders as Record<string, string>) ?? {}) };
        for (const [k, v] of Object.entries((p.actionProviders as Record<string, string | null>) ?? {})) { if (v === null) delete perFunction[k]; else perFunction[k] = v; }
        return { ...d, ...offlineCaptureStatus((p.provider as string) ?? (d.provider as string), (p.overlayProvider as string) ?? (d.overlayProvider as string), keys, perFunction), obs: d.obs };
      });
      return readCache("capture.status")?.data;
    }
    case "obs.configure": {
      patch<Params>("obs.status", (d) => ({
        ...d, ...(typeof p.url === "string" ? { url: p.url } : {}), ...(typeof p.password === "string" ? { passwordSet: p.password !== "" } : {}),
        ...(typeof p.replayWhilePlaying === "boolean" ? { replayWhilePlaying: p.replayWhilePlaying } : {}),
      }));
      return readCache("obs.status")?.data;
    }
    case "history.setNote":
      patch<{ sessions: { itemId: string; startedAt: string; note?: string }[] }>("history.get", (d) => ({ ...d, sessions: d.sessions.map((s) => (s.itemId === p.itemId && s.startedAt === p.startedAt ? { ...s, note: p.note as string } : s)) }));
      return true;
    default:
      if (method.startsWith("plugins.")) return applyPluginLocally(method, p);
      return true;
  }
}

/** Plugin entries in the cached "plugins.list". Installs from the store/file are added by plugins-offline.ts. */
function applyPluginLocally(method: string, p: Params): unknown {
  patch<{ plugins: (WithId & Params)[] }>("plugins.list", (d) => ({
    ...d,
    plugins: method === "plugins.uninstall" ? d.plugins.filter((x) => x.id !== p.id) : d.plugins.map((x) => {
      if (x.id !== p.id) return x;
      switch (method) {
        case "plugins.enable": return { ...x, enabled: true, granted: p.grant, disabledReason: undefined, missingPermissions: [] };
        case "plugins.disable": return { ...x, enabled: false, disabledReason: "Vom Nutzer deaktiviert" };
        case "plugins.revoke": return { ...x, granted: ((x.granted as string[]) ?? []).filter((g) => g !== p.permission), missingPermissions: [...((x.missingPermissions as string[]) ?? []), p.permission] };
        case "plugins.setFlags": return { ...x, ...(p.favorite !== undefined ? { favorite: p.favorite } : {}), ...(p.autoUpdate !== undefined ? { autoUpdate: p.autoUpdate } : {}) };
        case "plugins.setConfig": return { ...x, config: p.config };
        default: return x;
      }
    }),
  }), "{}");
  return true;
}

/** Ids handed out on this device are replaced by the PC's real ids once the creating change went through. */
export function substituteIds<T>(value: T, map: Map<string, string>): T {
  if (map.size === 0) return value;
  const walk = (v: unknown): unknown => typeof v === "string" ? map.get(v) ?? v : Array.isArray(v) ? v.map(walk)
    : v && typeof v === "object" ? Object.fromEntries(Object.entries(v as Params).map(([k, x]) => [k, walk(x)])) : v;
  return walk(value) as T;
}

/** Before sending: temporary ids of new objects are removed so the PC assigns real ones. */
export function prepareForPc(method: string, params: Params): { params: Params; tempId?: string } {
  const p = structuredClone(params);
  const strip = (o: Params) => { const id = o.id; if (isTemp(id)) { o.id = ""; return id as string; } return undefined; };
  if (method === "profiles.save" && p.profile) return { params: p, tempId: strip(p.profile as Params) };
  if (["quick.save", "automations.save", "hotkeys.save", "sounds.saveCollection"].includes(method)) return { params: p, tempId: strip(p) };
  if (method === "library.addSteam") return { params: p, tempId: p.tempId as string | undefined };
  return { params: p };
}
