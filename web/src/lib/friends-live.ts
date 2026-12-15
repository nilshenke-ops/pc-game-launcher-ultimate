// Friends live (3.103): add friends by their friend code, see who is online and what they play, watch their chess game
// and invite them to a game. Uses the same Nexus-cloud rooms as online play (cloud-account-worker/src/play.js), which
// only forward messages and store nothing:
//   – every device opens its own "presence" room under its friend code and tells visitors its status;
//   – for every friend it visits that friend's room (as a guest) and listens for the status;
//   – an invite is a message to the room owner: "join chess room ABC123".
// Who knows your friend code can see whether you are online and what you play; "Online sichtbar" switches it off.
import { useSyncExternalStore } from "react";
import { newRoomCode, normalizeRoom, playerName, roomUrl, ROOM_RX } from "./play-online";
import { readJson, writeJson } from "./rpc";
import { session } from "./design-account";

/** Lichess friends only work for people signed in to this site (the account here is the one that is linked to Lichess). */
export const siteSignedIn = () => !!session()?.cloud;

export interface Friend { code: string; name: string; added: number; /** Lichess name, when known (shared by the friend's own site) */ li?: string }
export interface Activity { game: "chess"; room: string; players: number; white?: string; black?: string; moves?: number }
export interface FriendStatus { online: boolean; name?: string; act?: Activity | null }
export interface Invite { id: number; from: string; code: string; room: string; game: "chess"; at: number }
export type Msg =
  | { a: "st"; n: string; act: Activity | null; c?: string; li?: string }
  | { a: "inv"; n: string; c: string; room: string; g: "chess" }
  | { a: "dec"; n: string; room: string };

export const MAX_FRIENDS = 40;
export const LI_RX = /^[A-Za-z0-9_-]{2,30}$/;
/** The presence room of a Lichess name: everyone who knows the name computes the same room (no directory on any server). */
export function liRoom(name: string): string {
  const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", str = "pgl-li:" + name.trim().toLowerCase();
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < str.length; i++) { const c = str.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  let out = "", x = (h2 >>> 0) * 4294967296 + (h1 >>> 0);
  for (let i = 0; i < 6; i++) { out += A[x % A.length]; x = Math.floor(x / A.length); }
  return out;
}
const ME_KEY = "pgl.fr.me", LIST_KEY = "pgl.fr.list", VIS_KEY = "pgl.fr.visible";

// ---------------------------------------------------------------------------------- pure helpers (tested)

/** A friend code or a friend link ("…#/friends?tab=live&add=ABC123&n=Nils") → code and name, or null. */
export function parseFriend(input: string): { code: string; name: string } | null {
  const s = input.trim();
  const m = /[?&]add=([A-Za-z0-9]+)(?:&n=([^&#]*))?/.exec(s);
  if (m) { const code = normalizeRoom(m[1]); if (!ROOM_RX.test(code)) return null; let name = ""; try { name = decodeURIComponent(m[2] ?? ""); } catch { /* keep empty */ } return { code, name: cleanName(name) }; }
  const code = normalizeRoom(s);
  return ROOM_RX.test(code) && s.replace(/[\s-]/g, "").length === 6 ? { code, name: "" } : null;
}
export const cleanName = (s: string) => String(s ?? "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 24);
/** Adds (or renames) a friend; refuses the own code, bad codes and a full list. */
export function addFriendTo(list: Friend[], f: { code: string; name: string }, own: string, now = Date.now()): { list: Friend[]; error?: string } {
  if (!ROOM_RX.test(f.code)) return { list, error: "Ungültiger Freundescode." };
  if (f.code === own) return { list, error: "Das ist dein eigener Code." };
  const i = list.findIndex((x) => x.code === f.code);
  if (i >= 0) return { list: list.map((x, k) => (k === i && f.name ? { ...x, name: f.name } : x)) };
  if (list.length >= MAX_FRIENDS) return { list, error: "Höchstens 40 Freunde." };
  return { list: [...list, { code: f.code, name: f.name || f.code, added: now }] };
}
/** Only well-formed messages are used – anything else from the room is ignored. */
export function validMsg(d: unknown): d is Msg {
  if (!d || typeof d !== "object") return false;
  const m = d as Record<string, unknown>;
  if (m.a === "st") {
    if (typeof m.n !== "string") return false;
    if (m.c !== undefined && !(typeof m.c === "string" && ROOM_RX.test(m.c))) return false;
    if (m.li !== undefined && !(typeof m.li === "string" && LI_RX.test(m.li))) return false;
    if (m.act === null || m.act === undefined) return true;
    const a = m.act as Record<string, unknown>;
    return a.game === "chess" && typeof a.room === "string" && ROOM_RX.test(a.room) && typeof a.players === "number";
  }
  if (m.a === "inv") return typeof m.n === "string" && typeof m.c === "string" && ROOM_RX.test(m.c) && typeof m.room === "string" && ROOM_RX.test(m.room) && m.g === "chess";
  if (m.a === "dec") return typeof m.n === "string" && typeof m.room === "string";
  return false;
}
export const friendLink = (code: string, name: string) => {
  const base = typeof location !== "undefined" ? location.href.split("#")[0] : "";
  return `${base}#/friends?tab=live&add=${code}${name ? `&n=${encodeURIComponent(name)}` : ""}`;
};

// ---------------------------------------------------------------------------------- stored settings

export function myCode(): string {
  let c = readJson<string>(ME_KEY);
  if (!c || !ROOM_RX.test(c)) { c = newRoomCode(); writeJson(ME_KEY, c); }
  return c;
}
export const friends = (): Friend[] => (readJson<Friend[]>(LIST_KEY) ?? []).filter((f) => f && ROOM_RX.test(f.code));
export const visible = () => readJson<boolean>(VIS_KEY) !== false;
export const myName = () => playerName() || "Gast";
/** The Lichess name linked on this device (shared with friends so they can find you there). */
export const myLichess = (): string => { const v = readJson<string>("pgl.mg.ch.liAccount"); return typeof v === "string" && LI_RX.test(v) ? v : ""; };

// ---------------------------------------------------------------------------------- live connections

interface Conn { ws: WebSocket | null; ping?: number; retry?: number; tries: number; seat: number; owner: number }
interface Snap { status: Record<string, FriendStatus>; invites: Invite[]; act: Activity | null; mine: "off" | "connecting" | "open" }

let snap: Snap = { status: {}, invites: [], act: null, mine: "off" };
const listeners = new Set<() => void>();
const set = (p: Partial<Snap>) => { snap = { ...snap, ...p }; listeners.forEach((l) => l()); };
const own: Conn = { ws: null, tries: 0, seat: -1, owner: -1 };
const ownLi: Conn = { ws: null, tries: 0, seat: -1, owner: -1 };
const visits = new Map<string, Conn>();
let started = false, inviteId = 1;

function open(code: string, conn: Conn, onMsg: (d: Msg, from: number) => void, onPeers: (peers: { seat: number }[]) => void, onState: (open: boolean) => void) {
  const url = roomUrl(code, "presence", myName());
  if (!url) return;
  let s: WebSocket;
  try { s = new WebSocket(url); } catch { return; }
  conn.ws = s;
  s.onmessage = (e) => {
    let f: { t: string; seat?: number; peers?: { seat: number }[]; from?: number; d?: unknown };
    try { f = JSON.parse(String(e.data)); } catch { return; }
    if (f.t === "hello") { conn.seat = f.seat ?? -1; conn.tries = 0; onState(true); onPeers(f.peers ?? []); }
    else if (f.t === "peers") onPeers(f.peers ?? []);
    else if (f.t === "msg" && validMsg(f.d) && typeof f.from === "number") onMsg(f.d, f.from);
  };
  s.onclose = () => {
    if (conn.ws !== s) return;
    conn.ws = null; window.clearInterval(conn.ping); onState(false);
    const wait = [3000, 10000, 30000, 60000][Math.min(conn.tries++, 3)];
    conn.retry = window.setTimeout(() => { if (started) open(code, conn, onMsg, onPeers, onState); }, wait);
  };
  conn.ping = window.setInterval(() => { try { s.send('{"t":"ping"}'); } catch { /* closing */ } }, 25000);
}
function close(conn: Conn) {
  window.clearInterval(conn.ping); window.clearTimeout(conn.retry);
  const s = conn.ws; conn.ws = null; try { s?.close(1000, "bye"); } catch { /* gone */ }
}
const sendOn = (conn: Conn, d: Msg, to?: number) => {
  const s = conn.ws; if (!s || s.readyState !== WebSocket.OPEN) return false;
  try { s.send(JSON.stringify(to === undefined ? { t: "msg", d } : { t: "msg", d, to })); return true; } catch { return false; }
};
const broadcastStatus = () => {
  const li = myLichess();
  sendOn(own, { a: "st", n: myName(), act: snap.act, ...(li ? { li } : {}) });
  if (li && siteSignedIn()) sendOn(ownLi, { a: "st", n: myName(), act: snap.act, c: myCode(), li });
};
function openOwnLi() {
  const li = myLichess();
  if (ownLi.ws || !li || !visible() || !siteSignedIn()) return;
  open(liRoom(li), ownLi, () => {}, () => broadcastStatus(), () => {});
}

function openOwn() {
  if (own.ws || !visible()) return;
  set({ mine: "connecting" });
  open(myCode(), own, (d, from) => {
    if (d.a === "inv") {
      const inv: Invite = { id: inviteId++, from: cleanName(d.n) || d.c, code: d.c, room: d.room, game: "chess", at: Date.now() };
      // one invite per friend at a time; the newest wins
      set({ invites: [...snap.invites.filter((x) => x.code !== inv.code), inv].slice(-5) });
      lastInviteFrom.set(inv.room, from);
    }
  }, () => broadcastStatus(), (o) => set({ mine: o ? "open" : "connecting" }));
}
const lastInviteFrom = new Map<string, number>();

function visit(f: Friend) {
  if (visits.has(f.code)) return;
  const conn: Conn = { ws: null, tries: 0, seat: -1, owner: -1 };
  visits.set(f.code, conn);
  const put = (st: FriendStatus) => set({ status: { ...snap.status, [f.code]: st } });
  open(f.code, conn, (d, from) => {
    if (d.a === "st") {
      conn.owner = from; put({ online: true, name: cleanName(d.n), act: d.act ?? null });
      if (d.li && f.li !== d.li) writeJson(LIST_KEY, friends().map((x) => (x.code === f.code ? { ...x, li: d.li } : x)));
    }
    else if (d.a === "dec") onDecline?.(cleanName(d.n) || f.name, d.room);
  }, (peers) => {
    if (conn.owner >= 0 && !peers.some((p) => p.seat === conn.owner)) { conn.owner = -1; put({ online: false }); }
  }, (o) => { if (!o) { conn.owner = -1; put({ online: false }); } });
}

let onDecline: ((name: string, room: string) => void) | null = null;
export const onInviteDeclined = (fn: (name: string, room: string) => void) => { onDecline = fn; };

/** Starts (or refreshes) all connections – called once by the app shell and again after any change. */
export function startFriendsLive() {
  if (!roomUrl("AAAAAA", "presence", "x")) return;
  started = true;
  if (visible()) { openOwn(); openOwnLi(); } else { if (own.ws) { close(own); set({ mine: "off" }); } close(ownLi); }
  const list = friends(), codes = new Set(list.map((f) => f.code));
  for (const [code, conn] of visits) if (!codes.has(code)) { close(conn); visits.delete(code); const { [code]: _gone, ...rest } = snap.status; set({ status: rest }); }
  for (const f of list) visit(f);
}
export function stopFriendsLive() { started = false; close(own); close(ownLi); for (const c of visits.values()) close(c); visits.clear(); set({ mine: "off", status: {} }); }

export function addFriend(input: string, name = ""): string | null {
  const p = parseFriend(input);
  if (!p) return "Ungültiger Freundescode.";
  const r = addFriendTo(friends(), { code: p.code, name: cleanName(name) || p.name }, myCode());
  if (r.error) return r.error;
  writeJson(LIST_KEY, r.list); set({}); startFriendsLive(); return null;
}
export function removeFriend(code: string) { writeJson(LIST_KEY, friends().filter((f) => f.code !== code)); set({}); startFriendsLive(); }
export function renameFriend(code: string, name: string) { writeJson(LIST_KEY, friends().map((f) => (f.code === code ? { ...f, name: cleanName(name) || f.name } : f))); set({}); }
export function setVisible(on: boolean) { writeJson(VIS_KEY, on); startFriendsLive(); set({}); }

/** What this device is playing right now (shown to friends). Null = nothing. */
export function setActivity(act: Activity | null) {
  const same = JSON.stringify(act) === JSON.stringify(snap.act);
  if (same) return;
  set({ act }); broadcastStatus();
}

/** Invites a friend to a new chess room; returns the room code (the caller joins it) or null when the friend is offline. */
export function inviteToChess(code: string): string | null {
  const conn = visits.get(code);
  if (!conn || conn.owner < 0) return null;
  const room = newRoomCode();
  return sendOn(conn, { a: "inv", n: myName(), c: myCode(), room, g: "chess" }, conn.owner) ? room : null;
}
export function dismissInvite(id: number, decline = false) {
  const inv = snap.invites.find((x) => x.id === id);
  if (inv && decline) { const to = lastInviteFrom.get(inv.room); sendOn(own, { a: "dec", n: myName(), room: inv.room }, to); }
  set({ invites: snap.invites.filter((x) => x.id !== id) });
}

export function useFriendsLive() {
  return useSyncExternalStore((fn) => { listeners.add(fn); return () => listeners.delete(fn); }, () => snap);
}

// ---------------------------------------------------------------------------------- open a chess room from anywhere

export const CHESS_JOIN_EVENT = "pgl-chess-join";
/** Puts the chess page into "online, join this room" – works when the page is already open and when it opens next. */
export function requestChessJoin(room: string, navigate: (to: string) => void) {
  writeJson("pgl.mg.ch.join", { room, at: Date.now() });
  writeJson("pgl.mg.ch.tab", "play"); writeJson("pgl.mg.ch.opp", "online");
  navigate("/schach");
  window.setTimeout(() => window.dispatchEvent(new Event(CHESS_JOIN_EVENT)), 50);
}
/** The room a friend invite or "Zuschauen" asked for (kept until the room is open, so a remount cannot lose it). */
export function pendingChessJoin(): string | null {
  const j = readJson<{ room: string; at: number }>("pgl.mg.ch.join");
  if (!j) return null;
  if (Date.now() - j.at > 120_000 || !ROOM_RX.test(j.room)) { writeJson("pgl.mg.ch.join", null); return null; }
  return j.room;
}
export const clearChessJoin = () => writeJson("pgl.mg.ch.join", null);


// ---------------------------------------------------------------------------------- Lichess friends

/** Asks the presence room of a Lichess name whether someone from this site answers (their site shares its friend code there). */
export function probeLichess(name: string, timeoutMs = 4000): Promise<{ code: string; name: string } | null> {
  return new Promise((resolve) => {
    if (!siteSignedIn() || !LI_RX.test(name) || !roomUrl("AAAAAA", "presence", "x")) { resolve(null); return; }
    const conn: Conn = { ws: null, tries: 0, seat: -1, owner: -1 };
    let done = false;
    const fin = (r: { code: string; name: string } | null) => { if (done) return; done = true; window.clearTimeout(tm); close(conn); resolve(r); };
    const tm = window.setTimeout(() => fin(null), timeoutMs);
    open(liRoom(name), conn, (d) => { if (d.a === "st" && d.c && d.li && d.li.toLowerCase() === name.toLowerCase() && d.c !== myCode()) fin({ code: d.c, name: cleanName(d.n) || name }); }, () => {}, () => {});
  });
}
/** Adds the friend from a Lichess name when that person is on this site; returns what happened. */
export async function addFromLichess(name: string): Promise<"added" | "known" | "absent"> {
  const hit = await probeLichess(name);
  if (!hit) return "absent";
  const list = friends();
  if (list.some((x) => x.code === hit.code)) { writeJson(LIST_KEY, list.map((x) => (x.code === hit.code ? { ...x, li: name } : x))); set({}); return "known"; }
  const r = addFriendTo(list, hit, myCode());
  if (r.error) return "absent";
  writeJson(LIST_KEY, r.list.map((x) => (x.code === hit.code ? { ...x, li: name } : x))); set({}); startFriendsLive();
  return "added";
}
