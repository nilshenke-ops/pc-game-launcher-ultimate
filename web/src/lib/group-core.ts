// A group of friends ("Die Jungs"): a room of the cloud that only passes messages on, and a secret only the members have. Everything that goes through
// the room is sealed with that secret (AES-256-GCM); the cloud sees random bytes and keeps nothing. The history lies on the members' devices.
import { newRoomCode, ROOM_ALPHABET, ROOM_RX } from "./play-online";
import { validMsgId } from "./friend-chat";
import { sha256, utf8 } from "./sha256";

export interface Group { room: string; key: string; name: string }
export type Vote = "yes" | "later" | "no";
/** m = message (with or without a picture), c = clip, p = "Wer hat Zeit?", v = an answer to it */
export interface Entry { id: string; k: "m" | "c" | "p" | "v"; c: string; n: string; at: number; x?: string; pic?: { id: string; w: number; h: number }; file?: { id: string; name: string; size: number; type: string }; ask?: string; v?: Vote }
export const KEEP = 300, TEXT = 500, MAX_FILE = 300 * 1024 * 1024;
const KEY_RX = /^[A-HJ-NP-Z2-9]{16}$/;
const letters = (b: Uint8Array, n: number, from = 0) => Array.from(b.slice(from, from + n), (x) => ROOM_ALPHABET[x % ROOM_ALPHABET.length]).join("");
export const cleanGroup = (s: string) => String(s ?? "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 30);
export const validGroup = (g: unknown): g is Group => { const x = g as Group; return !!x && ROOM_RX.test(x.room) && KEY_RX.test(x.key) && typeof x.name === "string"; };
export const newGroup = (name: string): Group => ({ room: newRoomCode(), key: letters(crypto.getRandomValues(new Uint8Array(16)), 16), name: cleanGroup(name) });
export const groupCode = (g: Group) => g.room + g.key;
export const groupLink = (g: Group) => `${typeof location !== "undefined" ? location.href.split("#")[0] : ""}#/gruppen?join=${groupCode(g)}&n=${encodeURIComponent(g.name)}`;
export function parseGroup(text: string, name = ""): Group | null {
  const m = /join=([A-Za-z0-9]{22})(?![A-Za-z0-9])/.exec(text) ?? /^\s*([A-Za-z0-9]{22})\s*$/.exec(text); if (!m) return null;
  const s = m[1].toUpperCase(), n = /[?&]n=([^&#]+)/.exec(text)?.[1]; let who = name; try { if (n) who = decodeURIComponent(n); } catch { /* as it is */ }
  const g = { room: s.slice(0, 6), key: s.slice(6), name: cleanGroup(who) }; return validGroup(g) ? g : null;
}
/** The voice channel of the group: the same for everybody, without telling anyone. */
export function voiceOf(g: Group) { const h = sha256(utf8(`voice|${g.room}|${g.key}`)); return { room: letters(h, 6), key: letters(h, 10, 6), name: g.name, group: true }; }

const keys = new Map<string, Promise<CryptoKey>>();
const keyOf = (g: Group) => { const id = groupCode(g); let k = keys.get(id); if (!k) keys.set(id, (k = crypto.subtle.importKey("raw", sha256(utf8(`group|${g.key}`)) as BufferSource, "AES-GCM", false, ["encrypt", "decrypt"]))); return k; };
const b64 = (u: Uint8Array) => { let s = ""; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
export async function seal(g: Group, o: unknown): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: utf8(g.room) as BufferSource }, await keyOf(g), utf8(JSON.stringify(o)) as BufferSource)), a = new Uint8Array(12 + c.length); a.set(iv); a.set(c, 12); return b64(a);
}
export async function openSealed(g: Group, s: unknown): Promise<unknown> {
  if (typeof s !== "string" || s.length > 12_000) return null;
  try { const a = Uint8Array.from(atob(s), (c) => c.charCodeAt(0)); return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: a.slice(0, 12), additionalData: utf8(g.room) as BufferSource }, await keyOf(g), a.slice(12)))); } catch { return null; }
}

export function validEntry(e: unknown): e is Entry {
  const x = e as Entry; if (!x || !validMsgId(x.id) || typeof x.c !== "string" || !ROOM_RX.test(x.c) || typeof x.n !== "string" || x.n.length > 40 || !(Number.isFinite(x.at) && x.at >= 0)) return false;
  if (x.x !== undefined && (typeof x.x !== "string" || x.x.length > TEXT)) return false;
  if (x.pic && !(validMsgId(x.pic.id) && x.pic.w > 0 && x.pic.h > 0 && x.pic.w <= 4000 && x.pic.h <= 4000)) return false;
  if (x.k === "m") return !!x.x || !!x.pic;
  if (x.k === "c") return !!x.file && validMsgId(x.file.id) && typeof x.file.name === "string" && x.file.name.length <= 200 && x.file.size > 0 && x.file.size <= MAX_FILE && /^(video|image)\/[a-z0-9.+-]{2,30}$/.test(x.file.type);
  if (x.k === "p") return !!x.x;
  return x.k === "v" && validMsgId(x.ask) && ["yes", "later", "no"].includes(x.v as string);
}
export function mergeEntries(have: Entry[], more: Entry[], now = Date.now()): Entry[] {
  const m = new Map(have.map((e) => [e.id, e])); for (const e of more) if (!m.has(e.id)) m.set(e.id, e.at > now + 60_000 ? { ...e, at: now } : e);   // a clock that is far ahead does not pin a message to the end
  return [...m.values()].sort((a, b) => a.at - b.at || (a.id < b.id ? -1 : 1)).slice(-KEEP);
}
export const missingFor = (have: Entry[], theirs: string[]) => { const s = new Set(theirs); return have.filter((e) => !s.has(e.id)); };
export function tally(l: Entry[], ask: string): Record<Vote, string[]> { const last = new Map<string, Entry>(); for (const e of l) if (e.k === "v" && e.ask === ask && e.at >= (last.get(e.c)?.at ?? 0)) last.set(e.c, e); const r: Record<Vote, string[]> = { yes: [], later: [], no: [] }; for (const e of last.values()) r[e.v!].push(e.n); return r; }
