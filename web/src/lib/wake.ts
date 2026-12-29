// "PC einschalten": the FRITZ!Box wakes the PC (Wake-on-LAN), triggered through the cloud. Which device and which account may do that is decided
// by the cloud on every call (cloud-account-worker/src/wake.js) – this file only asks. The access to the FRITZ!Box lies sealed in the cloud; the
// key for it reaches only allowed devices, sealed with the account's own key. Nothing about it is stored on the device.
//
// Honest states: "sent" only means the FRITZ!Box sent the wake packet. Whether Windows starts is seen from the FRITZ!Box (device active in the
// home network) and from the PC itself (it reports to the cloud and reconnects).

import { useSyncExternalStore } from "react";
import { readJson, writeJson, client } from "./rpc";
import { session } from "./design-account";
import { openBlob, sealBlob } from "./cloud-seal";
import { cloudCall as plainCall, cloudSyncStatus, pullNow } from "./cloud-sync";
import { t } from "./i18n";
import { canWakePc, lookAround, mainDevice, mainIsOn, wakeDevices } from "./lan-wake";

export interface WakeConfig { host: string; port: number; fbUser: string; fbPass: string; mac: string }
export interface WakeHostInfo { known: boolean; active?: boolean; name?: string; iface?: string; ip?: string }
export type WakePhase = "idle" | "testing" | "sending" | "sent" | "booting" | "connecting" | "failed";
export interface WakeDevice { id: string; kind: "device" | "pc"; name: string; state: "ok" | "wait"; at: number; usedAt: number | null; me: boolean }
export interface WakeShare { id: string; user: string; state: "ok" | "invited"; at: number; usedAt: number | null }
export interface SharedPc { id: string; owner: string; name: string; wrap: string }
/** What the cloud lets this device see. state: none = not set up, blocked = this device is not allowed, wait = it has asked, ok = allowed. */
export interface WakeAccess { state: "none" | "blocked" | "wait" | "ok"; rekeyed: boolean; name?: string; wrap?: string; devices: WakeDevice[]; shares: WakeShare[]; log: { at: number; who: string }[]; shared: SharedPc[]; invites: { id: string; owner: string }[] }
export interface WakeState { phase: WakePhase; sentAt: number | null; error: string | null; info: WakeHostInfo | null; infoAt: number | null; configured: boolean; access: WakeAccess | null; accessError: string | null }

/** Before 3.281 every device of the account kept the (sealed) access itself. Taken over once, then removed. */
const OLD_KEY = "pgl.wake";
export const MAC_RX = /^([0-9A-F]{2}:){5}[0-9A-F]{2}$/;
export const normalizeMac = (m: string) => m.trim().toUpperCase().replace(/-/g, ":");
export const cleanHost = (h: string) => h.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/[:/].*$/, "");
export const hostLooksRight = (h: string) => /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.myfritz\.(net|link)$/.test(cleanHost(h));
/** Splits "https://xyz.myfritz.net:44321" into address and port (people paste the whole thing from the FRITZ!Box). */
export function splitAddress(text: string): { host: string; port: number | null } {
  const m = /^(?:https?:\/\/)?([^:/\s]+)(?::(\d{1,5}))?/i.exec(text.trim());
  return { host: m ? m[1].toLowerCase() : "", port: m?.[2] ? Number(m[2]) : null };
}
/** How long the whole start may take before the app says "not reachable" (boot + Windows sign-in + companion). */
export const WAKE_TIMEOUT_MS = 4 * 60_000;
const POLL_MS = 6000;

const EMPTY: WakeState = { phase: "idle", sentAt: null, error: null, info: null, infoAt: null, configured: false, access: null, accessError: null };
let state: WakeState = EMPTY, owner = "";
const listeners = new Set<() => void>();
const publish = (p: Partial<WakeState>) => { state = { ...state, ...p }; listeners.forEach((l) => l()); };
export const wakeState = () => state;
export const useWake = () => useSyncExternalStore((fn) => { listeners.add(fn); return () => listeners.delete(fn); }, () => state);
const accountNow = () => { const s = session(); return s?.cloud ? s.user : ""; };
/** Another account (or none): everything known so far is forgotten before anything else is shown. */
function scope() { const u = accountNow(); if (u !== owner) { owner = u; stopWatch(); publish({ ...EMPTY }); } return u; }
if (typeof window !== "undefined") window.addEventListener("pgl-account", () => { const before = owner; if (scope() !== before && owner) void loadAccess(); });

export const deviceLabel = () => {
  const ua = navigator.userAgent, os = /iPhone/.test(ua) ? "iPhone" : /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? "iPad" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows-PC" : /Mac/.test(ua) ? "Mac" : t("Gerät");
  const b = /Edg\//.test(ua) ? "Edge" : /Firefox|FxiOS/.test(ua) ? "Firefox" : /CriOS|Chrome\//.test(ua) ? "Chrome" : /Safari/.test(ua) ? "Safari" : ""; return b ? `${os} (${b})` : os;
};
/** What this device proves itself with – made here, one per account, gone when signing out. Without the cloud's yes it opens nothing. */
const DEVICE_KEY = "pgl.wake.device";
const secrets = () => readJson<Record<string, string>>(DEVICE_KEY) ?? {};
function deviceSecret(user: string): string {
  const all = secrets(); if (all[user]) return all[user];
  const s = Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) => b.toString(16).padStart(2, "0")).join(""); writeJson(DEVICE_KEY, { ...all, [user]: s }); return s;
}
const cloudCall = (action: string, body: Record<string, unknown>) => plainCall(action, { dev: deviceSecret(accountNow()), ...body });
/** Signing out: this device gives its right back. Never holds up the sign-out. */
export async function wakeLeave() {
  const user = accountNow(), all = secrets(); if (!user || !all[user]) return;
  await Promise.race([cloudCall("wakeleave", {}).catch(() => undefined), new Promise((r) => setTimeout(r, 2500))]);
  delete all[user]; writeJson(DEVICE_KEY, Object.keys(all).length ? all : null);
}
const newKey = () => { let s = ""; for (const x of crypto.getRandomValues(new Uint8Array(32))) s += String.fromCharCode(x); return btoa(s); };
const enc = () => { const s = session(); if (!s?.cloud) throw new Error(t("Dafür musst du mit deinem Cloud-Konto angemeldet sein.")); return s.enc; };

/** Asks the cloud what this device may see. */
export async function loadAccess(): Promise<WakeAccess | null> {
  const user = scope(); if (!user) return null;
  try {
    const r = await cloudCall("wakestatus", {}) as unknown as Partial<WakeAccess>;
    if (accountNow() !== user) return null;                                      // switched meanwhile: not this account's answer any more
    const access: WakeAccess = { state: r.state ?? "none", rekeyed: r.rekeyed === true, name: r.name, wrap: r.wrap, devices: r.devices ?? [], shares: r.shares ?? [], log: r.log ?? [], shared: r.shared ?? [], invites: r.invites ?? [] };
    publish({ access, configured: access.state === "ok", accessError: null });
    if (readJson(OLD_KEY)) return await takeOver(access);
    return access;
  } catch (e) { if (accountNow() === user) publish({ accessError: (e as Error).message }); return null; }
}

/** The access an older version kept on the device goes into the protected place; the copy here and in the account is removed. */
async function takeOver(access: WakeAccess): Promise<WakeAccess | null> {
  const box = readJson<{ box?: string }>(OLD_KEY)?.box; let c: WakeConfig | null = null;
  if (access.state === "none" && box) try { c = JSON.parse(await openBlob(enc(), box)) as WakeConfig; } catch { /* sealed with an older password */ }
  if (c) await store(c, state.info?.name || "PC");
  writeJson(OLD_KEY, null); window.dispatchEvent(new Event("pgl-keys"));
  return c ? loadAccess() : access;
}

async function store(c: WakeConfig, name: string) {
  const open = newKey(), s = session()!;
  await cloudCall("wakesetup", { name, device: deviceLabel(), key: s.auth, box: await sealBlob(open, JSON.stringify({ ...c, host: cleanHost(c.host), mac: normalizeMac(c.mac) })), wrap: await sealBlob(enc(), open) });
}
/** Set-up by hand: tested first, then stored; this device is the first allowed one. */
export async function saveWakeConfig(c: WakeConfig, name = "PC"): Promise<void> { enc(); await store(c, name); await loadAccess(); void joinPc(); }

export interface AutoResult { state: "ok" | "user" | "email" | "mail-sent"; message: string; users?: string[] | null; warning?: string | null }
/** Set-up by the PC: it finds the FRITZ!Box, gets an own small access there and stores it for this device. */
export async function autoSetup(p: { pass: string; user?: string; email?: string }): Promise<AutoResult> {
  const s = session(); enc();
  const { ticket } = await cloudCall("wakeprepare", { key: s!.auth, name: deviceLabel() }) as { ticket: string };
  const local = !!client.status.me?.isLocal, sealed = local ? null : client.sealSecret("wol.pass", p.pass);
  if (!local && !sealed) throw new Error(t("Bitte dieses Gerät zuerst mit dem PC koppeln – oder die Einrichtung direkt am PC machen."));
  const r = await client.call<AutoResult>("wol.setup", { account: s!.user, ticket, user: p.user || undefined, email: p.email || undefined, ...(local ? { pass: p.pass } : { sealed }) });
  if (r.state === "ok") await loadAccess();
  return r;
}
/** The PC itself becomes one of the allowed devices, so a new device can also be allowed at the PC. Quietly; without it everything else works. */
export async function joinPc() {
  const a = state.access; if (!pcOnline() || a?.state !== "ok" || a.devices.some((d) => d.kind === "pc" && d.state === "ok")) return;
  try { const { id } = await client.call<{ id: string | null }>("wol.join", { account: owner }); if (id) { await cloudCall("wakeapprove", { id }); await loadAccess(); } } catch { /* older companion or another account at the PC */ }
}

const act = async (action: string, body: Record<string, unknown> = {}) => { await cloudCall(action, body); await loadAccess(); };
export const askAccess = () => act("wakeask", { name: deviceLabel() });
export const approveDevice = (id: string) => act("wakeapprove", { id });
export const dropDevice = (id: string) => act("wakedrop", { id });
export const unshare = (id: string) => act("wakeunshare", { id });
export const removeWake = () => act("wakeoff");
/** At the PC itself: the PC says yes for the waiting device in front of it. */
export async function approveAtPc() { const { id } = await cloudCall("wakeask", { name: deviceLabel() }) as { id: string }; await client.call("wol.approve", { account: owner, id }); await loadAccess(); }

async function openKey(wrap?: string): Promise<string> {
  if (!wrap) throw new Error(t("Dieses Gerät ist noch nicht freigegeben."));
  try { return await openBlob(enc(), wrap); } catch { throw new Error(t("Die Einrichtung passt nicht zu deinem Passwort – bitte „PC einschalten“ neu einrichten.")); }
}
/** Invites one other account. The link carries a secret only that account can use; the cloud never sees it. */
export async function shareWith(user: string): Promise<string> {
  const secret = newKey(), { id } = await cloudCall("wakeshare", { to: user.trim().toLowerCase(), invite: await sealBlob(secret, await openKey(state.access?.wrap)) }) as { id: string };
  await loadAccess(); return `${location.href.split("#")[0]}#/control?pc=${id}.${secret.replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "")}`;
}
export async function acceptInvite(code: string): Promise<void> {
  const m = /^([0-9a-f]{24})\.([A-Za-z0-9_-]{43})$/.exec(code); if (!m) throw new Error(t("Dieser Link ist unvollständig."));
  const me = enc(), { invite } = await cloudCall("wakeopen", { id: m[1] }) as { invite: string };
  const open = await openBlob(m[2].replace(/-/g, "+").replace(/_/g, "/") + "=", invite).catch(() => { throw new Error(t("Dieser Link ist unvollständig.")); });
  await act("wakeaccept", { id: m[1], wrap: await sealBlob(me, open) });
}

/** Before a new password: the keys this device can open … */
export async function wakeKeys(): Promise<{ open: string | null; shares: { id: string; open: string }[] }> {
  const a = await loadAccess(), shares: { id: string; open: string }[] = [];
  for (const s of a?.shared ?? []) try { shares.push({ id: s.id, open: await openBlob(enc(), s.wrap) }); } catch { /* not readable: it has to be shared again */ }
  return { open: a?.wrap ? await openKey(a.wrap).catch(() => null) : null, shares };
}
/** … and afterwards the same keys, sealed with the new one. This device stays allowed, the others ask again. */
export async function wakeRewrap(k: Awaited<ReturnType<typeof wakeKeys>>) {
  if (!k.open && !k.shares.length) return; const s = session()!;
  await act("wakerewrap", { key: s.auth, name: deviceLabel(), ...(k.open ? { wrap: await sealBlob(s.enc, k.open) } : {}), shares: await Promise.all(k.shares.map(async (x) => ({ id: x.id, wrap: await sealBlob(s.enc, x.open) }))) });
}

/** What the FRITZ!Box knows about the PC right now; with typed-in data: the test of them. */
export async function wakeHostInfo(c?: WakeConfig): Promise<WakeHostInfo> {
  const r = c ? await cloudCall("waketest", { ...c }) : await cloudCall("wakeinfo", { open: await openKey(state.access?.wrap) });
  const info: WakeHostInfo = { known: r.known === true, active: r.active === true, name: typeof r.name === "string" ? r.name : undefined, iface: typeof r.iface === "string" ? r.iface : undefined, ip: typeof r.ip === "string" ? r.ip : undefined };
  if (!c) publish({ info, infoAt: Date.now() });
  return info;
}
/** The PC of another account: on or off, and the start signal. */
export const sharedInfo = async (p: SharedPc) => { const r = await cloudCall("wakeinfo", { share: p.id, open: await openKey(p.wrap) }); return r.known === true ? r.active === true : null; };
export const sharedWake = async (p: SharedPc) => { await cloudCall("wake", { share: p.id, open: await openKey(p.wrap) }); };

let timer: number | undefined;
function stopWatch() { if (timer) window.clearInterval(timer); timer = undefined; }
const pcOnline = () => client.status.phase === "online" && client.status.auth === "ok";

/** Follows the start: FRITZ!Box sees the PC → the PC reports to the cloud → the connection is back. Stops by itself. */
function watch(sentAt: number) {
  stopWatch();
  let n = 0;
  timer = window.setInterval(async () => {
    n++;
    if (pcOnline()) { stopWatch(); publish({ phase: "idle", sentAt: null, error: null }); return; }
    if (Date.now() - sentAt > WAKE_TIMEOUT_MS) {
      stopWatch();
      publish({ phase: "failed", error: state.info?.active
        ? t("Der PC ist im Heimnetz angekommen, aber der Begleiter hat sich nicht gemeldet. Startet er automatisch mit Windows, und ist Windows angemeldet?")
        : t("Der PC ist nicht gestartet. Das Startsignal wurde gesendet – vermutlich nimmt der Laptop es nicht an (LAN-Kabel, Netzteil, BIOS- und Windows-Einstellungen prüfen).") });
      return;
    }
    if (n % 2 === 0) void pullNow().catch(() => undefined);
    const synced = cloudSyncStatus().pcSyncedAt;
    if (synced && synced > sentAt) { publish({ phase: "connecting" }); client.reconnectNow(); return; }
    if (canWakePc()) { await lookAround(); if (mainIsOn() && state.phase === "sent") { publish({ phase: "booting" }); client.reconnectNow(); } if (!state.configured) return; }
    try { const info = await wakeHostInfo(); if (info.active && state.phase === "sent") publish({ phase: "booting" }); } catch { /* the next round tries again */ }
  }, POLL_MS);
}

/** Sends the start signal. Never twice at once; a second tap within 20 s is refused (also by the cloud). */
export async function sendWake(): Promise<void> {
  if (state.phase === "sending" || (state.sentAt && Date.now() - state.sentAt < 20_000)) return;
  publish({ phase: "sending", error: null });
  try {
    // At home the phone does it itself – no cloud, no router. Outside (not in the Wi-Fi) the FRITZ!Box takes over where it is set up.
    let direct = false;
    if (canWakePc()) try { await wakeDevices([mainDevice()!]); direct = true; } catch (e) { if (!state.configured && !(await loadAccess())?.wrap) throw e; }
    if (!direct && !state.access) await loadAccess();
    if (!direct) await cloudCall("wake", { open: await openKey(state.access?.wrap) });
    const sentAt = Date.now();
    publish({ phase: "sent", sentAt });
    watch(sentAt);
  } catch (e) { publish({ phase: "failed", error: (e as Error).message, sentAt: null }); void loadAccess(); }
}

/** The real test: the PC is shut down (or goes into hibernation), and once the FRITZ!Box no longer sees it, the start signal brings it back. */
export async function runWakeTest(how: "shutdown" | "hibernate"): Promise<void> {
  if (state.phase !== "idle" && state.phase !== "failed") return;
  publish({ phase: "testing", error: null });
  try {
    await client.call("power.run", { action: how, delay: 5 });
    const end = Date.now() + 180_000; let gone = 0;
    while (Date.now() < end && gone < 2) { await new Promise((r) => setTimeout(r, 8000)); if (wakeState().phase !== "testing") return; if (!pcOnline() && !(await wakeHostInfo().catch(() => ({ active: false }))).active) gone++; else gone = 0; }
    if (gone < 2 && pcOnline()) throw new Error(t("Der PC ist angeblieben. Vielleicht wartet ein Programm auf eine Antwort, oder der Ruhezustand ist in Windows ausgeschaltet."));
    publish({ phase: "idle" }); await sendWake();
  } catch (e) { publish({ phase: "failed", error: (e as Error).message }); }
}

/** The start by voice or chat: does it when allowed, otherwise says the next step. */
export async function wakeByVoice(): Promise<string> {
  if (canWakePc()) { await sendWake(); return state.phase === "failed" ? state.error ?? t("Das hat nicht geklappt.") : t("Startsignal gesendet. In ein bis zwei Minuten sollte dein PC da sein."); }
  if (!accountNow()) return t("Dafür musst du mit deinem Cloud-Konto angemeldet sein.");
  const a = await loadAccess(); if (!a) return state.accessError ?? t("Die Cloud antwortet gerade nicht.");
  if (a.state === "none") {
    if (a.shared.length === 1) { try { await sharedWake(a.shared[0]); return t("Startsignal gesendet: {n} von {u}.", { n: a.shared[0].name, u: a.shared[0].owner }); } catch (e) { return (e as Error).message; } }
    return t("„PC einschalten“ ist noch nicht eingerichtet. Das geht unter Steuerung → PC-Steuerung in einem Schritt.");
  }
  if (a.state !== "ok") return t("Dieses Gerät darf den PC noch nicht einschalten. Frag die Freigabe unter Steuerung → PC-Steuerung an.");
  await sendWake(); return state.phase === "failed" ? state.error ?? t("Das hat nicht geklappt.") : t("Startsignal gesendet. In ein bis zwei Minuten sollte dein PC da sein.");
}

/** The PC is back (seen by the page): the start is over. */
export function wakeDone() { if (state.phase !== "idle" && state.phase !== "testing") { stopWatch(); publish({ phase: "idle", sentAt: null, error: null }); } }
export function wakeReset() { stopWatch(); publish({ phase: "idle", sentAt: null, error: null }); }

/** The one line the UI shows, by state (see the table in docs/WAKE-ON-LAN.md). */
export function wakeLabel(s: WakeState, online: boolean, signedIn: boolean): { key: "connected" | "off" | "sent" | "booting" | "connecting" | "unreachable" | "unavailable"; text: string } {
  if (s.phase === "testing") return { key: "sent", text: t("Test läuft: Der PC geht aus") };
  if (online) return { key: "connected", text: t("PC verbunden") };
  if (s.phase === "sending" || s.phase === "sent") return { key: "sent", text: t("PC wird gestartet") };
  if (s.phase === "booting") return { key: "booting", text: t("PC startet gerade") };
  if (s.phase === "connecting") return { key: "connecting", text: t("Verbindung wird hergestellt") };
  if (canWakePc()) return s.phase === "failed" ? { key: "unreachable", text: t("PC nicht erreichbar") } : { key: "off", text: t("PC ausgeschaltet") };
  if (!signedIn) return { key: "unavailable", text: t("Nicht angemeldet") };
  if (!s.access) return { key: "unavailable", text: s.accessError ? (/falsch/i.test(s.accessError) ? t("Anmeldung abgelaufen") : t("Cloud nicht erreichbar")) : t("Wird geprüft …") };
  if (s.access.state === "blocked" || s.access.state === "wait") return { key: "unavailable", text: s.access.state === "wait" ? t("Wartet auf Freigabe") : t("Dieses Gerät ist nicht freigegeben") };
  if (!s.configured) return { key: "unavailable", text: t("Noch nicht eingerichtet") };
  if (s.phase === "failed") return { key: "unreachable", text: t("PC nicht erreichbar") };
  if (s.info && s.info.known && s.info.active === false) return { key: "off", text: t("PC ausgeschaltet") };
  if (s.info && s.info.active) return { key: "unreachable", text: t("PC nicht erreichbar") };       // on in the home network, but the companion does not answer
  return { key: "off", text: t("PC ausgeschaltet") };
}
