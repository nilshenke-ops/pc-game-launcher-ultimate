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
import { type ChatBox, type ChatMsg, cleanText, markSent, newMsgId, pendingFor, pushMsg, validMsgId } from "./friend-chat";
import { isInviteGame, joinPath, selectOnline } from "./friend-games";
import { acceptFrom, answerFrom, closeDirect, configureDirect, directSupported, directUp, offerTo, openDirectRoom, sendDirect } from "./friend-direct";
import { acceptCall, type CallMsg, declineCall, SDP_MAX, incomingCall, onCallSignal, setCallIdentity, startCall, validCallMsg } from "./friend-call";

import { type Ask, type AskMsg, asks, newAsk, setAsk, takeAsk, validAsk } from "./asks";
import type { Vote } from "./group-core";
import { keepRing, myRing, type Ring, ringFrom, ringOf, sendRing, takeRing, tellRing, validRing } from "./ring";
import { appReach, hideReach, takeReach, tellReach } from "./reach";

/** Lichess friends only work for people signed in to this site (the account here is the one that is linked to Lichess). */
export const siteSignedIn = () => !!readJson<{ cloud?: boolean }>("pgl.designAccount")?.cloud;

export interface Friend { code: string; name: string; added: number; /** Lichess name, when known (shared by the friend's own site) */ li?: string; /** user name of the account, when added through the search */ user?: string; /** the name only you see */ nick?: string }
export interface Activity { game: "chess"; room: string; players: number; white?: string; black?: string; moves?: number }
export interface FriendStatus { online: boolean; name?: string; act?: Activity | null; /** connected without the cloud */ direct?: boolean; /** Nexus is closed there, but the phone rings */ away?: boolean }
export interface Invite { id: number; from: string; code: string; room: string; game: string; at: number; /** voice channel or group: its code, and the owner or name */ voice?: string; group?: string; owner?: string }
export type Msg =
  | { a: "st"; n: string; act: Activity | null; c?: string; li?: string; aw?: number }
  /** the address to ring this friend with the page closed (null = switched off) */
  | { a: "ra"; c: string; r: Ring | null }
  | { a: "inv"; n: string; c: string; room: string; g: string }
  | { a: "dec"; n: string; room: string }
  | { a: "chat"; n: string; c: string; id: string; x: string }
  /** typing right now */
  | { a: "ty"; c: string }
  /** sets up a direct link through the cloud: question, offer, answer */
  | { a: "vc"; n: string; c: string; /** room and secret */ v: string; /** whose channel */ o: string }
  /** invitation into a group (code, name) · an entry of a group for somebody who is not in its room (sealed) */
  | { a: "gi"; n: string; c: string; v: string; o: string } | { a: "gm"; n: string; c: string; r: string; e: string }
  | AskMsg
  | { a: "dl"; k: "q" | "o" | "a"; c: string; id: string; sdp?: string }
  | CallMsg;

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
  if (m.a === "inv") return typeof m.n === "string" && typeof m.c === "string" && ROOM_RX.test(m.c) && typeof m.room === "string" && ROOM_RX.test(m.room) && isInviteGame(m.g);
  if (m.a === "vc") return typeof m.n === "string" && typeof m.c === "string" && ROOM_RX.test(m.c) && typeof m.v === "string" && /^[A-HJ-NP-Z2-9]{16}$/.test(m.v) && typeof m.o === "string";
  if (m.a === "ask" || m.a === "ans") return validAsk(m);
  if (m.a === "gi") return typeof m.n === "string" && typeof m.c === "string" && ROOM_RX.test(m.c) && typeof m.v === "string" && /^[A-HJ-NP-Z2-9]{22}$/.test(m.v) && typeof m.o === "string";
  if (m.a === "gm") return typeof m.n === "string" && typeof m.c === "string" && ROOM_RX.test(m.c) && typeof m.r === "string" && ROOM_RX.test(m.r) && typeof m.e === "string" && m.e.length < 6000;
  if (m.a === "ra") return typeof m.c === "string" && ROOM_RX.test(m.c) && (m.r === null || validRing(m.r));
  if (m.a === "call") return validCallMsg(m);
  if (m.a === "ty") return typeof m.c === "string" && ROOM_RX.test(m.c);
  if (m.a === "dl") return typeof m.c === "string" && ROOM_RX.test(m.c) && validMsgId(m.id) && (m.k === "q" || ((m.k === "o" || m.k === "a") && typeof m.sdp === "string" && m.sdp.startsWith("v=0") && m.sdp.length <= SDP_MAX));
  if (m.a === "chat") return typeof m.n === "string" && typeof m.c === "string" && ROOM_RX.test(m.c) && validMsgId(m.id) && typeof m.x === "string" && m.x.length > 0 && m.x.length <= 600;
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
export const myName = () => playerName() || readJson<{ user?: string }>("pgl.designAccount")?.user || "Gast";
/** The Lichess name linked on this device (shared with friends so they can find you there). */
export const myLichess = (): string => { const v = readJson<string>("pgl.mg.ch.liAccount"); return typeof v === "string" && LI_RX.test(v) ? v : ""; };

// ---------------------------------------------------------------------------------- live connections

interface Conn { ws: WebSocket | null; ping?: number; retry?: number; tries: number; seat: number; owner: number }
interface Snap { status: Record<string, FriendStatus>; invites: Invite[]; act: Activity | null; mine: "off" | "connecting" | "open"; typing: Record<string, boolean> }

let snap: Snap = { status: {}, invites: [], act: null, mine: "off", typing: {} };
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
    if (d.a === "chat") chatSeat.set(d.c, from);
    fromFriend(d, (m) => sendOn(own, m, from));
  }, (peers) => {
    for (const [c, seat] of chatSeat) if (!peers.some((p) => p.seat === seat)) chatSeat.delete(c); // that device has left
    broadcastStatus();
  }, (o) => set({ mine: o ? "open" : "connecting" }));
}
/** Answers the sender of an invite (by room code), over whatever way it came in. */
const inviteReply = new Map<string, (m: Msg) => boolean>();

/** Something a friend sent to us – through our cloud room or over a direct link. */
function fromFriend(d: Msg, reply: (m: Msg) => boolean) {
  if (d.a === "inv") {
    if (blocked().includes(d.c)) return;
    const inv: Invite = { id: inviteId++, from: cleanName(d.n) || d.c, code: d.c, room: d.room, game: d.g, at: Date.now() };
    // one invite per friend at a time; the newest wins
    set({ invites: [...snap.invites.filter((x) => x.code !== inv.code), inv].slice(-5) });
    inviteReply.set(inv.room, reply);
  } else if (d.a === "vc") { if (isFriend(d.c) && !blocked().includes(d.c)) { const inv: Invite = { id: inviteId++, from: friendName(d.c), code: d.c, room: d.v.slice(0, 6), game: "voice", voice: d.v, owner: cleanName(d.o), at: Date.now() }; set({ invites: [...snap.invites.filter((x) => x.code !== inv.code), inv].slice(-5) }); } }
  else if (d.a === "chat") { setTyping(d.c, false); receiveChat(d); }
  else if (d.a === "ty") { if (isFriend(d.c) && !blocked().includes(d.c)) setTyping(d.c, true); }
  else if (d.a === "dl") void onDirectSetup(d);
  else if (d.a === "gi") { if (isFriend(d.c) && !blocked().includes(d.c)) { const inv: Invite = { id: inviteId++, from: friendName(d.c), code: d.c, room: d.v.slice(0, 6), game: "group", group: d.v, owner: cleanName(d.o), at: Date.now() }; set({ invites: [...snap.invites.filter((x) => x.code !== inv.code), inv].slice(-5) }); } }
  else if (d.a === "gm") { if (isFriend(d.c)) void import("./groups").then((g) => g.takeMail(d)); }
  else if (d.a === "ask" || d.a === "ans") { if (isFriend(d.c) && !blocked().includes(d.c)) { const a = takeAsk(d, friendName(d.c)); if (a) onAsk?.(a, d); } }
  else if (d.a === "ra") { if (isFriend(d.c) && !blocked().includes(d.c)) { keepRing(d.c, d.r); set({}); } }
  else if (d.a === "call") {
    // only friends can ring us; everything else of a call comes from the person we are talking to
    if (d.k !== "offer") void onCallSignal(d);
    else if (isFriend(d.c) && !blocked().includes(d.c)) incomingCall({ ...d, n: friendName(d.c) }, reply);
  }
}
const typingOff = new Map<string, number>();
function setTyping(code: string, on: boolean) {
  window.clearTimeout(typingOff.get(code));
  if (on) typingOff.set(code, window.setTimeout(() => setTyping(code, false), 4000));
  if (!!snap.typing[code] !== on) set({ typing: { ...snap.typing, [code]: on } });
}
let typedAt = 0;
/** Tells the friend that we are writing (at most every 2.5 seconds). */
export function sendTyping(code: string) { if (Date.now() - typedAt < 2500 || !isFriend(code)) return; typedAt = Date.now(); sendTo(code, { a: "ty", c: myCode() }); }

// ---- direct links without codes: set up through the cloud while it is there, so everything goes on when it is gone.
// Off by default, because the friend's device learns our network address; works when both have it on.
const AUTO_KEY = "pgl.fr.auto";
export const autoDirect = () => readJson<boolean>(AUTO_KEY) === true;
export function setAutoDirect(on: boolean) { writeJson(AUTO_KEY, on); asked.clear(); set({}); if (!on) return; linkAll();
  for (const { code } of friends()) if (myCode() > code && !directUp(code)) toRoom(code, { a: "dl", k: "q", c: myCode(), id: newMsgId() }); // wakes the side that asks
}
const asked = new Map<string, { id: string; at: number; tries: number }>();
const offered = new Map<string, number>();
/** Only through the friend's own room, never back to whoever wrote to us – a stranger could claim any code. */
const toRoom = (code: string, m: Msg) => { const c = visits.get(code); return !!c && c.owner >= 0 && sendOn(c, m, c.owner); };
function linkAll() {
  if (!autoDirect() || !directSupported()) return;
  for (const { code } of friends()) {
    if (directUp(code) || myCode() > code || blocked().includes(code)) continue; // the smaller code asks
    const a = asked.get(code), tries = a?.tries ?? 0;
    if (a && Date.now() - a.at < Math.min(15_000 * 2 ** tries, 300_000)) continue;
    const id = newMsgId();
    if (toRoom(code, { a: "dl", k: "q", c: myCode(), id })) asked.set(code, { id, at: Date.now(), tries: tries + 1 });
  }
}
async function onDirectSetup(d: Extract<Msg, { a: "dl" }>) {
  const code = d.c, name = snap.status[code]?.name ?? "";
  if (!autoDirect() || !directSupported() || !isFriend(code) || blocked().includes(code) || directUp(code)) return;
  try {
    if (d.k === "q") {
      if (Date.now() - (offered.get(code) ?? 0) < 5000) return;
      offered.set(code, Date.now());
      if (myCode() < code) { asked.delete(code); linkAll(); return; } // the friend has just switched it on
      toRoom(code, { a: "dl", k: "o", c: myCode(), id: d.id, sdp: await offerTo(code, d.id) });
    } else if (d.k === "o") {
      const a = asked.get(code); if (!a || a.id !== d.id) return; // not our question
      a.id = ""; toRoom(code, { a: "dl", k: "a", c: myCode(), id: d.id, sdp: await answerFrom(code, name, d.sdp!) });
    } else await acceptFrom(code, name, d.id, d.sdp!);
  } catch { /* the next round tries again */ }
}

/** Sends to a friend: over the direct link when there is one, else through the cloud. False when they cannot be reached. */
export const reachable = (code: string) => directUp(code) || (visits.get(code)?.owner ?? -1) >= 0;
/** A friend with Nexus closed can still be rung. */
export const canRing = (code: string) => !reachable(code) && !!ringOf(code);
function sendTo(code: string, m: Msg): boolean {
  if (directUp(code) && sendDirect(code, m)) return true;
  const conn = visits.get(code);
  return !!conn && conn.owner >= 0 && sendOn(conn, m, conn.owner);
}
/** The cloud says offline: with a direct link the friend is still there. */
const cloudGone = (code: string) => {
  const st = snap.status[code];
  set({ status: { ...snap.status, [code]: directUp(code) ? { ...st, online: true, direct: true, act: null } : { online: false } } });
};
configureDirect({
  me: () => ({ c: myCode(), n: myName() }),
  onUp: (code, name) => {
    const r = addFriendTo(friends(), { code, name: isFriend(code) ? "" : cleanName(name) }, myCode());
    if (!r.error) writeJson(LIST_KEY, r.list);
    set({ status: { ...snap.status, [code]: { act: null, ...snap.status[code], name: cleanName(name), online: true, direct: true } } });
    asked.delete(code); startFriendsLive(); flushChat(code);
  },
  onDown: (code) => { window.setTimeout(linkAll, 1500); const c = visits.get(code); set({ status: { ...snap.status, [code]: c && c.owner >= 0 ? { ...snap.status[code], direct: false } : { online: false } } }); },
  onMsg: (code, raw) => {
    if (!validMsg(raw) || blocked().includes(code)) return;
    if (raw.a === "st") return;
    if (raw.a === "dec") { onDecline?.(cleanName(raw.n) || friendName(code), raw.room); return; }
    if (raw.a === "inv") openDirectRoom(code, raw.room, false);
    fromFriend({ ...raw, c: code }, (m) => sendDirect(code, m)); // the link decides who it is, not the message
  },
});

function visit(f: Friend) {
  if (visits.has(f.code)) return;
  const conn: Conn = { ws: null, tries: 0, seat: -1, owner: -1 };
  visits.set(f.code, conn);
  const put = (st: FriendStatus) => set({ status: { ...snap.status, [f.code]: st } });
  open(f.code, conn, (d, from) => {
    if (d.a === "st") {
      const was = conn.owner;
      conn.owner = from; put({ online: true, name: cleanName(d.n), act: d.act ?? null, direct: directUp(f.code), away: d.aw === 1 });
      if (was !== from && d.aw !== 1 && myRing()) toRoom(f.code, { a: "ra", c: myCode(), r: myRing() });
      if (was !== from) { flushChat(f.code); flushAsks(f.code); asked.delete(f.code); linkAll(); }
      if (d.li && f.li !== d.li) writeJson(LIST_KEY, friends().map((x) => (x.code === f.code ? { ...x, li: d.li } : x)));
    }
    else if (d.a === "dec") onDecline?.(cleanName(d.n) || f.name, d.room);
    else if (d.a === "call" && d.k !== "offer") void onCallSignal(d);
  }, (peers) => {
    if (conn.owner >= 0 && !peers.some((p) => p.seat === conn.owner)) { conn.owner = -1; cloudGone(f.code); }
  }, (o) => { if (!o) { conn.owner = -1; cloudGone(f.code); } });
}

let onDecline: ((name: string, room: string) => void) | null = null;
export const onInviteDeclined = (fn: (name: string, room: string) => void) => { onDecline = fn; };

let linkTimer: number | undefined;
/** Starts (or refreshes) all connections – called once by the app shell and again after any change. */
export function startFriendsLive() {
  if (!roomUrl("AAAAAA", "presence", "x")) return; // no cloud: direct links still work
  if (!started) linkTimer = window.setInterval(linkAll, 15_000);
  started = true;
  if (visible()) { openOwn(); openOwnLi(); } else { if (own.ws) { close(own); set({ mine: "off" }); } close(ownLi); }
  const list = friends(), codes = new Set(list.map((f) => f.code));
  for (const [code, conn] of visits) if (!codes.has(code)) { close(conn); visits.delete(code); const { [code]: _gone, ...rest } = snap.status; set({ status: rest }); }
  for (const f of list) visit(f);
  const known = list.filter((f) => !blocked().includes(f.code)).map((f) => ({ c: f.code, n: f.nick || f.name || f.code }));
  void tellRing(known); void fromRing();
  hideReach(!visible());
  if (appReach()) void fromApp().then(() => tellReach({ code: myCode(), name: myName(), friends: known }));
}
/** A friend whose app is closed but keeps reachable: entries of groups go there too. */
export const friendAway = (code: string) => reachable(code) && !!snap.status[code]?.away;
export const mailTo = (code: string, m: Msg) => sendTo(code, m);
export const inviteToGroup = (code: string, g: { room: string; key: string; name: string }): boolean => { const x = { n: myName(), c: myCode(), v: g.room + g.key, o: g.name }; if (sendTo(code, { a: "gi", ...x })) return true; if (!ringOf(code)) return false; void sendRing(code, { k: "ginv", ...x }); return true; };
let onAsk: ((a: Ask, m: AskMsg) => void) | null = null; export const onAskNews = (f: typeof onAsk) => { onAsk = f; };
/** "Wer hat Zeit?": to every friend who can be reached now; the others get it when they come within six hours. Returns how many have it. */
export function askFriends(g: string, w: string): number { const a = newAsk(myCode(), myName(), g, w); let n = 0; for (const f of friends()) if (!blocked().includes(f.code) && giveAsk(a, f.code)) n++; return n; }
function giveAsk(a: Ask, code: string): boolean {
  const cur = asks().find((x) => x.id === a.id); if (!cur || cur.to?.includes(code)) return false; const x = { n: myName(), c: myCode(), id: a.id, g: a.g, w: a.w };
  if (!sendTo(code, { a: "ask", ...x })) { if (!ringOf(code)) return false; void sendRing(code, { k: "ask", ...x }); } setAsk(a.id, { to: [...(cur.to ?? []), code] }); return true;
}
const flushAsks = (code: string) => { for (const a of asks()) if (a.mine && Date.now() - a.at < 6 * 3_600_000) giveAsk(a, code); for (const a of asks()) if (!a.mine && a.my && a.c === code && !a.to?.length) answerAskTo(a, a.my); };
export function answerAskTo(a: Ask, v: Vote) { const x = { n: myName(), c: myCode(), id: a.id, v }; const ok = sendTo(a.c, { a: "ans", ...x }); if (!ok && ringOf(a.c)) void sendRing(a.c, { k: "ans", ...x }); setAsk(a.id, { my: v, to: ok || ringOf(a.c) ? [a.c] : [] }); }
/** What rang while the page was closed. */
async function fromRing() { for (const x of await takeRing()) { const d = ringFrom(x); if (d?.a === "gm") void import("./groups").then((g) => g.takeMail(d)); else if (d && isFriend(d.c)) fromFriend(d, () => false); } }
/** The same from the Android app, which was reachable in our place: messages, and a call that rings right now. */
let took = false;
async function fromApp() {
  if (took) return; took = true;
  const got = await takeReach(); if (!got) return;
  for (const d of got.box) if (validMsg(d) && d.a !== "call" && d.a !== "st") fromFriend(d, (m) => sendOn(own, m));
  const c = got.call; if (!c || !validMsg(c.m) || c.m.a !== "call" || c.m.k !== "offer" || !isFriend(c.m.c)) return;
  const msg = { ...c.m, n: friendName(c.m.c) };
  for (let i = 0; i < 100 && own.ws?.readyState !== WebSocket.OPEN; i++) await new Promise((r) => window.setTimeout(r, 100));
  incomingCall(msg, (m) => sendOn(own, m, c.from)); if (c.take) void acceptCall();
}
/** Tells the friends that are here a new (or no) address. */
export function shareRing() { for (const f of friends()) if (reachable(f.code)) toRoom(f.code, { a: "ra", c: myCode(), r: myRing() }); startFriendsLive(); set({}); }
if (typeof navigator !== "undefined" && navigator.serviceWorker?.addEventListener) navigator.serviceWorker.addEventListener("message", (e: MessageEvent<{ ring?: number; go?: string }>) => { if (e.data?.ring !== 1) return; void fromRing(); if (typeof e.data.go === "string" && /^\/(friends|gruppen)\?/.test(e.data.go)) location.hash = "#" + e.data.go; });
if (typeof window !== "undefined" && typeof window.addEventListener === "function") window.addEventListener("pgl-app-call", (e) => { const d = (e as CustomEvent<string>).detail; if (d === "take") void acceptCall(); else if (d === "drop") declineCall(); });
export function stopFriendsLive() { started = false; window.clearInterval(linkTimer); close(own); close(ownLi); for (const c of visits.values()) close(c); visits.clear(); set({ mine: "off", status: {} }); }

export function addFriend(input: string, name = ""): string | null {
  const p = parseFriend(input);
  if (!p) return "Ungültiger Freundescode.";
  const r = addFriendTo(friends(), { code: p.code, name: cleanName(name) || p.name }, myCode());
  if (r.error) return r.error;
  writeJson(LIST_KEY, r.list); set({}); startFriendsLive(); return null;
}
export function removeFriend(code: string) { closeDirect(code); writeJson(LIST_KEY, friends().filter((f) => f.code !== code)); set({}); startFriendsLive(); }
/** The own name for a friend – only on this device; empty = the friend's name again. */
export function renameFriend(code: string, name: string) { writeJson(LIST_KEY, friends().map((f) => (f.code === code ? { ...f, nick: cleanName(name) || undefined } : f))); set({}); }
/** A friend from the search (lib/people.ts): code, shown name and user name. */
export function addPerson(code: string, name: string, user: string): string | null {
  const r = addFriendTo(friends().filter((f) => f.user !== user || f.code === code), { code, name: cleanName(name) || user }, myCode()); if (r.error) return r.error;
  writeJson(LIST_KEY, r.list.map((f) => (f.code === code ? { ...f, user } : f))); set({}); startFriendsLive(); return null;
}
export function setVisible(on: boolean) { writeJson(VIS_KEY, on); startFriendsLive(); set({}); }

/** What this device is playing right now (shown to friends). Null = nothing. */
export function setActivity(act: Activity | null) {
  const same = JSON.stringify(act) === JSON.stringify(snap.act);
  if (same) return;
  set({ act }); broadcastStatus();
}

/** Invites a friend to a new room of a game; returns the room code (the caller joins it) or null when the friend is offline. */
export function inviteToGame(code: string, game: string): string | null {
  if (!isInviteGame(game)) return null;
  const room = newRoomCode(), m: Msg = { a: "inv", n: myName(), c: myCode(), room, g: game }, conn = visits.get(code);
  if (conn && conn.owner >= 0 && sendOn(conn, m, conn.owner)) return room; // a cloud room: others can watch
  if (!sendDirect(code, m)) return null;
  openDirectRoom(code, room, true); return room;
}
/** Brings a friend into the voice channel we are in. */
export const inviteToVoice = (code: string, c: { room: string; key: string; name: string }): boolean => {
  if (sendTo(code, { a: "vc", n: myName(), c: myCode(), v: c.room + c.key, o: c.name })) return true;
  if (!ringOf(code)) return false; void sendRing(code, { k: "voice", n: myName(), c: myCode(), v: c.room + c.key, o: c.name }); return true;
};
export const inviteToChess = (code: string) => inviteToGame(code, "chess");
export function dismissInvite(id: number, decline = false) {
  const inv = snap.invites.find((x) => x.id === id);
  if (inv && decline) inviteReply.get(inv.room)?.({ a: "dec", n: myName(), room: inv.room });
  if (inv) inviteReply.delete(inv.room);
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

/** Opens the game of an invite (or of our own invitation) in online mode and joins the room by itself. */
export function requestGameJoin(game: string, room: string, navigate: (to: string) => void) {
  if (game === "chess") { requestChessJoin(room, navigate); return; }
  selectOnline(game);
  navigate(joinPath(game, room));
}

// ---------------------------------------------------------------------------------- voice call

setCallIdentity(() => ({ n: myName(), c: myCode() }));
/** Rings a friend (only while their device is online). Returns false when they cannot be reached. */
export function callFriend(code: string): boolean {
  const shut = canRing(code); if (!reachable(code) && !shut) return false;
  const who = () => ({ n: myName(), c: myCode() });
  void startCall(code, friendName(code), (m) => sendTo(code, m), shut ? { call: () => void sendRing(code, { k: "call", ...who() }), gone: () => void sendRing(code, { k: "miss", ...who() }) } : undefined);
  return true;
}

// ---------------------------------------------------------------------------------- chat

const CHAT_KEY = "pgl.fr.chat", BLOCK_KEY = "pgl.fr.blocked", READ_KEY = "pgl.fr.read";
export const chatBox = (): ChatBox => { const v = readJson<ChatBox>(CHAT_KEY); return v && typeof v === "object" ? v : {}; };
const saveBox = (b: ChatBox) => { writeJson(CHAT_KEY, b); set({}); };
export const blocked = (): string[] => (readJson<string[]>(BLOCK_KEY) ?? []).filter((c) => ROOM_RX.test(c));
export const chatHistory = (code: string): ChatMsg[] => chatBox()[code]?.m ?? [];
/** Per conversation: when it was last opened; newer messages from the friend count as unread. */
const readAt = (): Record<string, number> => readJson<Record<string, number>>(READ_KEY) ?? {};
export const unreadOf = (code: string): number => { const t0 = readAt()[code] ?? 0; return chatHistory(code).filter((m) => !m.mine && m.at > t0).length; };
export const unreadTotal = (): number => Object.keys(chatBox()).reduce((n, c) => n + unreadOf(c), 0);
let chatOpen: string | null = null;
let onChat: ((code: string, name: string, text: string) => void) | null = null;
export const onChatMessage = (fn: (code: string, name: string, text: string) => void) => { onChat = fn; };
/** The conversation on screen: its messages count as read while it stays open. */
export function setChatOpen(code: string | null) { chatOpen = code; if (code) markRead(code); }
export function markRead(code: string) { writeJson(READ_KEY, { ...readAt(), [code]: Date.now() }); set({}); }
export const friendName = (code: string) => ((f) => f?.nick || f?.name)(friends().find((f) => f.code === code)) ?? chatBox()[code]?.n ?? code;
export const isFriend = (code: string) => friends().some((f) => f.code === code);

/** Seat of an unknown sender in our own room, so we can still answer while they are connected. */
const chatSeat = new Map<string, number>();
function receiveChat(d: Extract<Msg, { a: "chat" }>) {
  if (blocked().includes(d.c) || d.c === myCode()) return;
  const x = cleanText(d.x); if (!x) return;
  const name = cleanName(d.n) || d.c;
  const before = chatBox();
  const box = pushMsg(before, d.c, name, { id: d.id, mine: false, x, at: Date.now() });
  if (box === before) return; // a repeat
  writeJson(CHAT_KEY, box);
  if (chatOpen === d.c) markRead(d.c); else { set({}); onChat?.(d.c, friendName(d.c) === d.c ? name : friendName(d.c), x); }
}
/** Tries to deliver one of our messages: through the visit to the friend's room, or – for someone not on our list – back through our own room. */
function deliver(code: string, m: ChatMsg): boolean {
  const msg: Msg = { a: "chat", n: myName(), c: myCode(), id: m.id, x: m.x };
  if (directUp(code) || visits.has(code)) return sendTo(code, msg); // a friend: only while their device is there
  const seat = chatSeat.get(code);
  return seat !== undefined && sendOn(own, msg, seat);
}
function flushChat(code: string) {
  let box = chatBox(), changed = false;
  for (const m of pendingFor(box, code)) { if (!deliver(code, m)) break; box = markSent(box, code, m.id); changed = true; }
  if (changed) saveBox(box);
}
/** Writes to a friend. Returns "sent" now, or "queued" when the friend is offline (goes out when they come online). */
export function sendChat(code: string, text: string): "sent" | "queued" | "empty" {
  const x = cleanText(text); if (!x) return "empty";
  const m: ChatMsg = { id: newMsgId(), mine: true, x, at: Date.now(), st: "p" };
  let box = pushMsg(chatBox(), code, friendName(code), m);
  saveBox(box);
  if (deliver(code, m)) { box = markSent(chatBox(), code, m.id); saveBox(box); return "sent"; }
  // Rung as well: the message itself goes along, encrypted for the friend's browser. It stays in the queue, a repeat is recognised there.
  if (canRing(code)) void sendRing(code, { k: "chat", n: myName(), c: myCode(), id: m.id, x });
  return "queued";
}
export function clearChat(code: string) { const { [code]: _gone, ...rest } = chatBox(); saveBox(rest); }
export function blockCode(code: string) { writeJson(BLOCK_KEY, [...new Set([...blocked(), code])]); clearChat(code); }
export function unblockCode(code: string) { writeJson(BLOCK_KEY, blocked().filter((c) => c !== code)); set({}); }
/** Conversations with someone who is not on the friends list yet (they wrote to us first). */
export const strangers = (): { code: string; name: string; unread: number; last: string }[] => {
  const box = chatBox(), known = new Set(friends().map((f) => f.code));
  return Object.keys(box).filter((c) => !known.has(c) && box[c].m.some((m) => !m.mine)).map((c) => ({ code: c, name: box[c].n || c, unread: unreadOf(c), last: box[c].m.at(-1)?.x ?? "" }));
};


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
