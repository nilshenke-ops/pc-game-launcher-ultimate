// Waking devices of the home network directly: no cloud, no account, no router login. A web page cannot send the signal itself (browsers have
// no UDP), so somebody in the same network does it: the Nexus app on the phone (android/…/Lan.java) or the connected PC (for other devices).
// The list lives only on this device – and separately for every account signed in here, so nobody else sees it.
import { useSyncExternalStore } from "react";
import { client, readJson, writeJson } from "./rpc";
import { t } from "./i18n";
import { askApp, inApp } from "./nexus-app";

export interface LanDevice { id: string; name: string; mac: string; /** wake address, empty = the whole network */ addr: string; /** for "is it on?", empty = unknown */ ip: string; port: number; group: string; fav: boolean; /** kind of device, otherwise guessed from the name */ icon?: string; /** the gaming PC of this app */ main?: boolean; /** seconds from the signal until it answers (learned) */ boot?: number }
export interface LanSettings { count: number; confirm: boolean; refresh: number; ports: number[] }
interface Box { devices: LanDevice[]; settings: LanSettings; /** MAC addresses removed by hand: not offered again */ gone: string[] }
export const DEFAULTS: LanSettings = { count: 5, confirm: false, refresh: 30, ports: [445, 135, 3389, 22, 80] };
const KEY = "pgl.lan", MAC = /^([0-9A-F]{2}:){5}[0-9A-F]{2}$/;

/** "a483e75d104c", "A4-83-…", "a4 83 …" -> "A4:83:E7:5D:10:4C"; null when it is no MAC address. */
export function cleanMac(text: string): string | null { const h = text.replace(/[^0-9a-fA-F]/g, "").toUpperCase(), m = h.length === 12 && !/[g-zG-Z]/.test(text) ? h.match(/../g)!.join(":") : ""; return MAC.test(m) ? m : null; }
/** An address of a home network (the app and the PC refuse others anyway). */
export function homeIp(text: string): boolean { const p = text.trim().split("."); if (p.length !== 4 || p.some((x) => !/^\d{1,3}$/.test(x) || +x > 255)) return false; const [a, b] = p.map(Number); return a === 10 || (a === 172 && b >= 16 && b < 32) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b < 128) || text.trim() === "255.255.255.255"; }

const who = () => readJson<{ user?: string }>("pgl.designAccount")?.user ?? "", all = () => readJson<Record<string, Box>>(KEY) ?? {};
const EMPTY: Box = { devices: [], settings: DEFAULTS, gone: [] };
let user: string | null = null, box: Box = EMPTY, ver = 0;
const listeners = new Set<() => void>(), tell = () => { ver++; listeners.forEach((l) => l()); };
function load(): Box {
  const u = who(); if (u === user) return box; user = u;
  const m = all(); let b = m[u];
  // Added before signing in for the first time: it was this person's list, so it goes along.
  if (!b && u && m[""]?.devices.length) { b = m[""]; delete m[""]; m[u] = b; writeJson(KEY, m); }
  box = b ? { devices: b.devices ?? [], settings: { ...DEFAULTS, ...b.settings }, gone: b.gone ?? [] } : EMPTY; live.clear(); return box;
}
function save(b: Partial<Box>) { box = { ...load(), ...b }; writeJson(KEY, { ...all(), [who()]: box }); tell(); syncWidgets(); }
/** The widgets on the phone's home screen show the same list (of the account signed in right now). */
export function syncWidgets() { if (inApp()) void askApp({ do: "devices", count: load().settings.count, ports: load().settings.ports, list: [...load().devices].sort((a, b) => Number(!!b.main) - Number(!!a.main) || Number(b.fav) - Number(a.fav)).map((d) => ({ id: d.id, name: d.name, mac: d.mac, addr: d.addr, ip: d.ip, port: d.port, kind: kindOf(d) })) }); }
export type DeviceKind = "pc" | "laptop" | "console" | "tv" | "nas";
/** "Wohnzimmer-TV" gets the television without choosing anything. */
export const kindOf = (d: { name: string; icon?: string }): DeviceKind => (["pc", "laptop", "console", "tv", "nas"].includes(d.icon ?? "") ? d.icon as DeviceKind : /laptop|notebook|macbook|victus|surface/i.test(d.name) ? "laptop" : /konsole|console|xbox|playstation|ps[45]|switch|steam ?deck/i.test(d.name) ? "console" : /\btv\b|fernseh|beamer|shield/i.test(d.name) ? "tv" : /nas|server|synology|qnap|plex/i.test(d.name) ? "nas" : "pc");
/** on: ms = answered, -1 = no answer; wake: when the signal was sent. Never saved. */
const live = new Map<string, { ms?: number; wake?: number; /** did not come after the signal */ failed?: number }>();
if (typeof window !== "undefined") { window.addEventListener("pgl-account", () => { load(); tell(); syncWidgets(); }); setTimeout(syncWidgets, 1500); }
export function useLan() { useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f); }, () => ver); return { ...load(), live, via: transport() }; }

export const lanDevices = () => load().devices;
export const mainDevice = () => load().devices.find((d) => d.main);
export function saveDevice(d: Omit<LanDevice, "id"> & { id?: string }): LanDevice {
  const mac = cleanMac(d.mac); if (!mac) throw new Error(t("Das ist keine gültige MAC-Adresse. Sie hat 12 Zeichen, z. B. A4:83:E7:5D:10:4C.")); if (d.addr && !homeIp(d.addr)) throw new Error(t("Die Weck-Adresse muss aus deinem Heimnetz sein, z. B. 192.168.178.255.")); if (d.ip && !homeIp(d.ip)) throw new Error(t("Die IP-Adresse muss aus deinem Heimnetz sein, z. B. 192.168.178.20."));
  const list = load().devices; if (list.some((x) => x.mac === mac && x.id !== d.id)) throw new Error(t("Ein Gerät mit dieser MAC-Adresse gibt es schon."));
  const v: LanDevice = { ...d, id: d.id ?? Math.random().toString(36).slice(2, 10), mac, name: d.name.trim().slice(0, 40) || "PC", group: d.group.trim().slice(0, 30), addr: d.addr.trim(), ip: d.ip.trim() };
  if (d.id) live.delete(d.id); save({ devices: d.id ? list.map((x) => (x.id === d.id ? v : x)) : [...list, v], gone: load().gone.filter((m) => m !== mac) }); return v;
}
export function removeDevice(id: string) { const d = load().devices.find((x) => x.id === id); save({ devices: load().devices.filter((x) => x.id !== id), gone: d ? [...load().gone, d.mac].slice(-30) : load().gone }); }
export const saveSettings = (s: Partial<LanSettings>) => save({ settings: { ...load().settings, ...s } });
/** The PC told us its address (now or the last time it was on): it is in the list without typing anything. */
export function adoptPc(name: string, a: { mac: string; ip?: string | null } | undefined) {
  const mac = a && cleanMac(a.mac); if (!mac) return; const b = load(), old = b.devices.find((d) => d.mac === mac), ip = a!.ip && homeIp(a!.ip) ? a!.ip : "";
  if (old) { if (!old.main || (ip && old.ip !== ip)) save({ devices: b.devices.map((d) => (d === old ? { ...d, main: true, ip: ip || d.ip } : d.main ? { ...d, main: false } : d)) }); return; }
  if (b.gone.includes(mac)) return;
  save({ devices: [{ id: Math.random().toString(36).slice(2, 10), name: name || "PC", mac, addr: "", ip, port: 9, group: "", fav: true, main: true }, ...b.devices.map((d) => ({ ...d, main: false }))] });
}

// ------------------------------------------------------------------ who sends it

/** app = this phone sends it itself; pc = the connected PC does; old = our app, but without this function yet; null = a browser. */
export function transport(): "app" | "pc" | "old" | null { return inApp() ? "app" : client.status.phase === "online" && client.status.auth === "ok" ? "pc" : (window as { JarvisApp?: unknown }).JarvisApp ? "old" : null; }
const app = askApp;
const why = (e?: string | null) => (e === "no-wifi" ? t("Dafür muss das Handy im selben WLAN sein wie der PC.") : t("Das Startsignal konnte nicht gesendet werden."));

/** Sends the signal to one or more devices. Throws with a plain sentence when it did not go out. */
export async function wakeDevices(list: LanDevice[], again = false): Promise<void> {
  const via = transport(), { count } = load().settings; if (via !== "app" && via !== "pc") throw new Error(via === "old" ? t("Bitte zuerst die Nexus-App aktualisieren.") : t("Ein Browser darf kein Wecksignal senden. Mit der Nexus-App geht es."));
  for (const d of list) {
    if (via === "app") { const a = await app({ do: "wake", mac: d.mac, addr: d.addr, port: d.port, count }); if (!a.ok) throw new Error(why(a.error)); }
    else { const r = await client.call<{ sent: number }>("wol.send", { mac: d.mac, addr: d.addr || undefined, port: d.port, count }); if (!r.sent) throw new Error(why()); }
    if (!again) { live.set(d.id, { wake: Date.now() }); follow(d); } tell();
  }
}
/** How long the whole start may take, and when the signal is sent once more (a signal can get lost, and some network cards sleep for a moment first). */
export const WAKE_MS = 180_000, AGAIN = [12_000, 30_000, 60_000];
const watching = new Map<string, number>();
/** After the signal: looks every 4 seconds, sends again a few times, remembers how long this device takes – and says so when it does not come. */
function follow(d: LanDevice) {
  window.clearInterval(watching.get(d.id)); if (!d.ip) return; const from = Date.now(); let sent = 0; const u = user;
  const stop = () => { window.clearInterval(watching.get(d.id)); watching.delete(d.id); };
  watching.set(d.id, window.setInterval(async () => {
    if (u !== user || !live.get(d.id)?.wake) return stop();
    const past = Date.now() - from, ms = await reach(d); if (!live.get(d.id)?.wake) return stop();
    if (ms >= 0) { stop(); live.set(d.id, { ms }); const s = Math.round((Date.now() - from) / 1000), old = load().devices.find((x) => x.id === d.id); if (old && s > 3) save({ devices: load().devices.map((x) => (x.id === d.id ? { ...x, boot: old.boot ? Math.round(old.boot * 0.6 + s * 0.4) : s } : x)) }); else tell(); return; }
    if (past > WAKE_MS) { stop(); live.set(d.id, { ms: -1, failed: Date.now() }); tell(); return; }
    live.set(d.id, { ...live.get(d.id), ms: -1 }); tell();
    if (sent < AGAIN.length && past > AGAIN[sent]) { sent++; await wakeDevices([d], true).catch(() => undefined); }
  }, 4000));
}
async function reach(d: LanDevice): Promise<number> {
  const { ports } = load().settings; if (transport() === "app") return (await app({ do: "ping", ip: d.ip, ports })).ms ?? -1;
  return (await client.call<{ ms: number }>("wol.ping", { ip: d.ip, ports }).catch(() => ({ ms: -1 }))).ms;
}
/** Share of the usual start time that is over (0–1), and the seconds that are left; null without experience with this device. */
export const progress = (d: LanDevice, wake: number, now = Date.now()) => (d.boot ? { part: Math.min(0.97, (now - wake) / (d.boot * 1000)), left: Math.max(0, Math.round(d.boot - (now - wake) / 1000)) } : null);
let looking = false;
/** Asks every device with a known address whether it is on. */
export async function lookAround(): Promise<void> {
  const via = transport(); if (looking || (via !== "app" && via !== "pc")) return; looking = true; const u = user;
  try {
    await Promise.all(load().devices.filter((d) => d.ip).map(async (d) => {
      const ms = await reach(d);
      if (u === user) live.set(d.id, { ms, wake: ms >= 0 ? undefined : live.get(d.id)?.wake, failed: ms >= 0 ? undefined : live.get(d.id)?.failed });
    })); tell();
  } finally { looking = false; }
}
/** Puts an icon on the home screen of the phone (only in the app). */
export async function pinIcon(name: string, list: LanDevice[]): Promise<boolean> { return (await app({ do: "pin", name, color: "#2b3050", key: list.map((d) => d.id).join("-").slice(0, 60), macs: list.map((d) => d.mac).join(","), addrs: list.map((d) => d.addr).join(","), port: list[0].port, count: load().settings.count })).ok; }
/** Puts a widget on the home screen of the phone: one device, or the list. */
export const pinWidget = async (id?: string) => (await app({ do: "widget", device: id ?? "" })).ok;
/** Did the gaming PC answer the last time it was asked? */
export const mainIsOn = () => (live.get(mainDevice()?.id ?? "")?.ms ?? -1) >= 0;
/** The gaming PC can be woken from here right now, without the cloud. */
export const canWakePc = () => transport() === "app" && !!mainDevice();
