// "Klingeln, wenn Nexus zu ist": a friend can reach this browser although the page is closed (Web Push). The push address goes only to friends, device
// to device; the message is encrypted here for the friend's browser, the cloud only passes it on (cloud-account-worker/src/ring.js) and keeps nothing.
// In the Android app the app itself stays reachable instead (reach.ts).
import { cloudApi } from "./cloud-account";
import { b64, fromB64, pushSupport } from "./push";
import { ROOM_RX } from "./play-online";
import { validMsgId } from "./friend-chat";
import { type AskMsg, validAsk } from "./asks";
import { readJson, writeJson } from "./rpc";

export interface Ring { /** address, public key, secret */ e: string; p: string; a: string }
export type RingMsg = { k: "call" | "miss"; n: string; c: string } | { k: "chat"; n: string; c: string; id: string; x: string } | { k: "voice"; n: string; c: string; v: string; o: string }
  /** a group (groups.ts): r = its room, e = the sealed entry, x = what is shown */
  | { k: "group"; n: string; c: string; r: string; e: string; x: string } | { k: "ginv"; n: string; c: string; v: string; o: string }
  | { k: "ask"; n: string; c: string; id: string; g: string; w: string } | { k: "ans"; n: string; c: string; id: string; v: string };
const MINE = "pgl.ring.mine", OF = "pgl.ring.of";
const HOSTS = /(^|\.)(fcm\.googleapis\.com|push\.apple\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/;
const B = /^[A-Za-z0-9_-]+$/;
export function validRing(r: unknown): r is Ring {
  const x = r as Ring; if (!x || typeof x.e !== "string" || x.e.length > 1000 || typeof x.p !== "string" || x.p.length !== 87 || !B.test(x.p) || typeof x.a !== "string" || x.a.length !== 22 || !B.test(x.a)) return false;
  try { const u = new URL(x.e); return u.protocol === "https:" && !u.port && HOSTS.test(u.hostname); } catch { return false; }
}
export const myRing = (): Ring | null => { const r = readJson<Ring>(MINE); return validRing(r) ? r : null; };
const all = () => readJson<Record<string, Ring>>(OF) ?? {};
export const ringOf = (code: string): Ring | null => { const r = all()[code]; return validRing(r) ? r : null; };
export function keepRing(code: string, r: Ring | null) { const m = all(); if (r) m[code] = { e: r.e, p: r.p, a: r.a }; else delete m[code]; writeJson(OF, m); }

// ---- encryption (RFC 8291, the same bytes as push.js of the cloud – compared in the test)
const enc = new TextEncoder();
const cat = (...a: Uint8Array[]) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let p = 0; for (const x of a) { o.set(x, p); p += x.length; } return o; };
const P256 = { name: "ECDH", namedCurve: "P-256" } as const, src = (x: Uint8Array) => x as BufferSource;
async function hkdf(salt: Uint8Array, ikm: Uint8Array, info: Uint8Array, len: number) { const k = await crypto.subtle.importKey("raw", src(ikm), "HKDF", false, ["deriveBits"]); return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt: src(salt), info: src(info) }, k, len * 8)); }
export async function sealPush(r: Ring, text: string, test: { eph?: CryptoKeyPair; salt?: Uint8Array } = {}): Promise<Uint8Array> {
  const ua = fromB64(r.p), pair = test.eph ?? await crypto.subtle.generateKey(P256, true, ["deriveBits"]) as CryptoKeyPair, own = new Uint8Array(await crypto.subtle.exportKey("raw", pair.publicKey)), salt = test.salt ?? crypto.getRandomValues(new Uint8Array(16));
  const secret = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: await crypto.subtle.importKey("raw", src(ua), P256, false, []) }, pair.privateKey, 256));
  const prk = await hkdf(fromB64(r.a), secret, cat(enc.encode("WebPush: info\0"), ua, own), 32), cek = await hkdf(salt, prk, enc.encode("Content-Encoding: aes128gcm\0"), 16), iv = await hkdf(salt, prk, enc.encode("Content-Encoding: nonce\0"), 12);
  const body = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: src(iv) }, await crypto.subtle.importKey("raw", src(cek), "AES-GCM", false, ["encrypt"]), src(cat(enc.encode(text), new Uint8Array([2])))));
  return cat(salt, new Uint8Array([0, 0, 0x10, 0]), new Uint8Array([own.length]), own, body);
}
/** Rings the closed page of a friend. False: no address, or it does not work any more. */
export async function sendRing(code: string, m: RingMsg): Promise<boolean> { const r = ringOf(code); return !!r && sendRingTo(r, m, () => keepRing(code, null)); }
export async function sendRingTo(r: Ring, m: RingMsg, gone?: () => void): Promise<boolean> {
  const base = cloudApi(); if (!base) return false;
  try {
    const body = await sealPush(r, JSON.stringify(m)), res = await fetch(`${base}/api/play/ring`, { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "omit", body: JSON.stringify({ e: r.e, b: b64(body.buffer as ArrayBuffer), ttl: m.k === "call" ? 45 : 86_400 }), signal: AbortSignal.timeout(10_000) });
    if (res.status === 410) gone?.(); return res.ok;
  } catch { return false; }
}

// ---- this browser
const PROBLEM: Record<string, string> = { "ios-home-screen": "Auf dem iPhone geht das nur, wenn du die Website zum Home-Bildschirm hinzufügst (Teilen → Zum Home-Bildschirm) und von dort öffnest.", denied: "Benachrichtigungen sind für diese Seite im Browser gesperrt – erlaube sie in den Website-Einstellungen.", insecure: "Das geht nur über die https-Website, nicht über eine lokale Adresse." };
export const ringProblem = (): string | null => { const s = pushSupport(); return s === "ok" ? null : PROBLEM[s] ?? "Dieser Browser kann keine Benachrichtigungen im Hintergrund empfangen."; };
const reg = () => navigator.serviceWorker.register("ring/sw.js");
export async function ringOn(): Promise<Ring> {
  const no = ringProblem(), base = cloudApi(); if (no) throw new Error(no); if (!base) throw new Error("Dafür ist die Cloud nötig, die gerade nicht eingerichtet ist.");
  if (await Notification.requestPermission() !== "granted") throw new Error("Ohne deine Erlaubnis kann es nicht klingeln.");
  const { publicKey } = await (await fetch(`${base}/api/play/ringkey`, { credentials: "omit", signal: AbortSignal.timeout(10_000) })).json() as { publicKey?: string }; if (!publicKey) throw new Error("Die Cloud ist gerade nicht erreichbar.");
  const g = await reg(); await new Promise<void>((ok) => { const w = g.active ? null : g.installing ?? g.waiting; if (!w) { ok(); return; } w.addEventListener("statechange", () => { if (w.state === "activated") ok(); }); window.setTimeout(ok, 8000); });
  let s = await g.pushManager.getSubscription(); const k = s?.options.applicationServerKey; if (s && k && b64(k) !== publicKey) { await s.unsubscribe(); s = null; }
  s ??= await g.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: fromB64(publicKey) });
  const r = { e: s.endpoint, p: b64(s.getKey("p256dh")), a: b64(s.getKey("auth")) }; if (!validRing(r)) throw new Error("Der Push-Dienst dieses Browsers wird nicht unterstützt."); writeJson(MINE, r); return r;
}
export async function ringOff() { writeJson(MINE, null); try { const g = await navigator.serviceWorker.getRegistration("ring/"); await (await g?.pushManager.getSubscription())?.unsubscribe(); await g?.unregister(); } catch { /* gone already */ } }

const db = () => new Promise<IDBDatabase>((ok, no) => { const r = indexedDB.open("pgl-ring", 1); r.onupgradeneeded = () => { r.result.createObjectStore("kv"); r.result.createObjectStore("box", { autoIncrement: true }); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const done = (t: IDBTransaction) => new Promise<void>((ok, no) => { t.oncomplete = () => ok(); t.onerror = () => no(t.error); });
/** The worker names only these people and groups. */
export async function tellRing(friends: { c: string; n: string }[] | null, groups?: { r: string; n: string }[]) { if (!myRing()) return; try { const d = await db(), t = d.transaction("kv", "readwrite"); if (friends) t.objectStore("kv").put(friends, "friends"); if (groups) t.objectStore("kv").put(groups, "groups"); await done(t); d.close(); } catch { /* private window */ } }
/** What arrived while the page was closed (and empties the box). */
export async function takeRing(): Promise<unknown[]> { if (!myRing()) return []; try { const d = await db(), t = d.transaction("box", "readwrite"), s = t.objectStore("box"), r = s.getAll(); s.clear(); await done(t); d.close(); return r.result as unknown[]; } catch { return []; } }
/** A kept message as the message it would have been live. */
export function ringFrom(m: unknown): { a: "chat"; n: string; c: string; id: string; x: string } | { a: "vc" | "gi"; n: string; c: string; v: string; o: string } | { a: "gm"; n: string; c: string; r: string; e: string } | AskMsg | null {
  const x = m as Record<string, unknown>; if (!x || typeof x.n !== "string" || typeof x.c !== "string" || !ROOM_RX.test(x.c)) return null;
  if (x.k === "chat" && validMsgId(x.id) && typeof x.x === "string" && x.x && x.x.length <= 600) return { a: "chat", n: x.n, c: x.c, id: x.id, x: x.x };
  if (x.k === "voice" && typeof x.v === "string" && /^[A-HJ-NP-Z2-9]{16}$/.test(x.v) && typeof x.o === "string") return { a: "vc", n: x.n, c: x.c, v: x.v, o: x.o };
  if (x.k === "ginv" && typeof x.v === "string" && /^[A-HJ-NP-Z2-9]{22}$/.test(x.v) && typeof x.o === "string") return { a: "gi", n: x.n, c: x.c, v: x.v, o: x.o };
  if (x.k === "group" && typeof x.r === "string" && ROOM_RX.test(x.r) && typeof x.e === "string") return { a: "gm", n: x.n, c: x.c, r: x.r, e: x.e };
  const a = { ...x, a: x.k } as unknown; if (validAsk(a)) return a;
  return null;
}
