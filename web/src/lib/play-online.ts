// Online play for the mini games (3.79): a room on the Nexus cloud (cloud-account-worker/src/play.js) that only passes messages
// between the players. The room code is the only key; nothing is stored. Works from any network, no PC needed.
import { useCallback, useEffect, useRef, useState } from "react";
import { cloudApi } from "./cloud-account";
import { readJson, writeJson } from "./rpc";
import { PeerMesh, type Signal } from "./play-direct";

export const ROOM_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O, 1/I – easy to read out loud
export const ROOM_RX = /^[A-HJ-NP-Z2-9]{6}$/;
export function newRoomCode(rnd: () => number = Math.random): string {
  let s = ""; for (let i = 0; i < 6; i++) s += ROOM_ALPHABET[Math.floor(rnd() * ROOM_ALPHABET.length)]; return s;
}
export const normalizeRoom = (s: string) => s.toUpperCase().replace(/[^A-HJ-NP-Z2-9]/g, "").slice(0, 6);
/** The address of a room, or null when this build has no cloud (or only an http one on an https page). */
export function roomUrl(room: string, game: string, name: string, back?: { key: string; seat: number }): string | null {
  const base = cloudApi(); if (!base) return null;
  try {
    const u = new URL(base); u.protocol = u.protocol === "https:" ? "wss:" : "ws:";
    if (typeof location !== "undefined" && location.protocol === "https:" && u.protocol === "ws:") return null;
    u.pathname = u.pathname.replace(/\/+$/, "") + "/api/play/ws";
    u.search = new URLSearchParams({ room, game, name, ...(back ? { key: back.key, ...(back.seat >= 0 ? { seat: String(back.seat) } : {}) } : {}) }).toString();
    return u.toString();
  } catch { return null; }
}
export const onlineAvailable = () => roomUrl("AAAAAA", "x", "x") !== null;

/** What a room needs from its connection – a WebSocket to the cloud, or a direct link between two friends (friend-direct.ts). */
export interface RoomSocket { direct?: boolean; readyState: number; onmessage: ((e: { data: unknown }) => void) | null; onclose: (() => void) | null; send: (s: string) => void; close: (code?: number, reason?: string) => void }
const directRooms = new Map<string, (name: string) => RoomSocket>();
export const registerRoom = (code: string, open: (name: string) => RoomSocket) => { directRooms.set(code, open); };
/** Can this device open rooms at all – through the cloud or over a direct link? */
export const roomsAvailable = () => onlineAvailable() || directRooms.size > 0;
export function inviteLink(path: string, room: string): string {
  const base = typeof location !== "undefined" ? location.href.split("#")[0] : "";
  return `${base}#${path}?room=${room}`;
}
export const playerName = () => readJson<string>("pgl.play.name") || "";
export const setPlayerName = (n: string) => writeJson("pgl.play.name", n.trim().slice(0, 24) || null);

export interface Peer { seat: number; name: string; j?: number }
export type RoomStatus = "off" | "connecting" | "open" | "closed";
export interface Room { status: RoomStatus; code: string; seat: number; peers: Peer[]; error: string }
const OFF: Room = { status: "off", code: "", seat: -1, peers: [], error: "" };

const newKey = () => Array.from({ length: 20 }, () => ROOM_ALPHABET[Math.floor(Math.random() * ROOM_ALPHABET.length)]).join("");

/** No answer from the room for this long: the connection is dead, get a new one. */
export const DEAD_MS = 5000;
export const RETRY_MS = [300, 1000, 2000, 4000, 8000, 8000];
type Frame<M> = { t: string; seat?: number; peers?: Peer[]; from?: number; d?: M & { $rtc?: Signal; $f?: number; d?: M }; message?: string };

/** One online room. `onMessage` gets what the other players send; `onPeers` fires when someone joins or leaves.
 * `send` always arrives and in order. `fast` is for positions sent many times a second: it takes the direct way between the
 * devices when there is one (play-direct.ts), old packets are dropped. A broken connection comes back by itself (3.213). */
export function useRoom<M>(game: string, onMessage: (d: M, from: number) => void, onPeers?: (peers: Peer[], seat: number) => void) {
  const [room, setRoom] = useState<Room>(OFF);
  const ws = useRef<RoomSocket | null>(null), ping = useRef<number | undefined>(undefined), retry = useRef<number | undefined>(undefined);
  const mesh = useRef<PeerMesh | null>(null), peersRef = useRef<Peer[]>([]), seatRef = useRef(-1), codeRef = useRef(""), key = useRef(""), last = useRef(new Map<number, number>()), num = useRef(0);
  const handlers = useRef({ onMessage, onPeers }); handlers.current = { onMessage, onPeers };
  const stop = useCallback(() => {
    window.clearInterval(ping.current); window.clearTimeout(retry.current); mesh.current?.close(); mesh.current = null; peersRef.current = [];
    const s = ws.current; ws.current = null; try { s?.close(1000, "bye"); } catch { /* gone */ }
  }, []);
  useEffect(() => stop, [stop]);

  const connect = useCallback((code: string, name: string, tries: number) => {
    stop();
    const direct = directRooms.get(code), url = direct ? "" : roomUrl(code, game, name || "Gast", { key: key.current, seat: seatRef.current });
    if (url === null) { setRoom({ ...OFF, status: "closed", error: "Online-Spielen ist in dieser Version nicht verfügbar." }); return; }
    setRoom((r) => (tries >= 0 ? { ...r, status: "connecting", code, error: "" } : { ...OFF, status: "connecting", code }));
    let s: RoomSocket, opened = false, refused = false;
    try { s = direct ? direct(name || "Gast") : (new WebSocket(url) as unknown as RoomSocket); } catch { setRoom({ ...OFF, status: "closed", code, error: "Verbindung fehlgeschlagen." }); return; }
    ws.current = s;
    const fast = (from: number, d: { $f?: number; d?: M }) => { const n = Number(d.$f), before = last.current.get(from) ?? 0; if (!(n > before)) return; last.current.set(from, n); handlers.current.onMessage(d.d as M, from); };
    const roomSend = (o: unknown) => { try { if (s.readyState === 1) s.send(JSON.stringify(o)); } catch { /* closing */ } };
    if (!s.direct) mesh.current = new PeerMesh((to, sig) => roomSend({ t: "msg", d: { $rtc: sig }, to }), (from, text) => { try { fast(from, JSON.parse(text)); } catch { /* broken packet */ } });
    const people = (peers: Peer[]) => { peersRef.current = peers; for (const k of [...last.current.keys()]) if (!peers.some((p) => p.seat === k)) last.current.delete(k); mesh.current?.sync(peers, seatRef.current); };
    // A line that broke silently (phone locked, WLAN changed) never says so: the room answers every ping, no answer = gone.
    let heard = Date.now(), asked = 0;
    const check = () => {
      if (ws.current !== s || s.direct) return;
      const now = Date.now();
      if (s.readyState > 1 || (asked && heard < asked && now - asked > DEAD_MS)) { lost(); try { s.close(); } catch { /* gone */ } return; }
      if (s.readyState === 1 && now - Math.max(heard, asked) > 5000) { asked = now; try { s.send('{"t":"ping"}'); } catch { /* closing */ } }
    };
    s.onmessage = (e) => {
      heard = Date.now();
      if (ws.current !== s) return;
      let f: Frame<M>; try { f = JSON.parse(String(e.data)); } catch { return; }
      if (f.t === "hello") { opened = true; seatRef.current = f.seat!; setRoom({ status: "open", code, seat: f.seat!, peers: f.peers!, error: "" }); people(f.peers!); handlers.current.onPeers?.(f.peers!, f.seat!); }
      else if (f.t === "peers") { setRoom((r) => ({ ...r, peers: f.peers! })); people(f.peers!); handlers.current.onPeers?.(f.peers!, seatRef.current); }
      else if (f.t === "msg") {
        if (f.d?.$rtc) void mesh.current?.take(f.from!, f.d.$rtc);
        else if (f.d && typeof f.d === "object" && f.d.$f !== undefined) fast(f.from!, f.d);
        else handlers.current.onMessage(f.d as M, f.from!);
      }
      else if (f.t === "error") { refused = true; setRoom((r) => ({ ...r, status: "closed", error: f.message || "Fehler im Raum." })); }
    };
    const lost = () => {
      if (ws.current !== s) return;
      ws.current = null; window.clearInterval(ping.current); mesh.current?.close(); mesh.current = null;
      if (refused) return;
      const n = opened ? 0 : tries < 0 ? -1 : tries + 1; // the very first attempt fails at once, a lost room is tried again
      if (!s.direct && n >= 0 && n < RETRY_MS.length) {
        setRoom((r) => ({ ...r, status: "connecting", peers: r.peers.filter((p) => p.seat === r.seat) }));
        retry.current = window.setTimeout(() => connect(code, name, n), RETRY_MS[n]);
      } else setRoom((r) => ({ ...r, status: "closed", error: opened || tries >= 0 ? "Verbindung getrennt." : "Der Spielserver ist nicht erreichbar." }));
    };
    s.onclose = lost;
    ping.current = window.setInterval(s.direct ? () => { try { s.send('{"t":"ping"}'); } catch { /* closing */ } } : check, s.direct ? 25000 : 1000);
  }, [game, stop]);
  const join = useCallback((code: string, name: string) => { if (codeRef.current !== code) seatRef.current = -1; codeRef.current = code; if (!key.current) key.current = newKey(); last.current.clear(); connect(code, name, -1); }, [connect]);

  const leave = useCallback(() => { stop(); seatRef.current = -1; codeRef.current = ""; setRoom(OFF); }, [stop]);
  const send = useCallback((d: M, to?: number) => {
    const s = ws.current; if (!s || s.readyState !== 1) return false;
    try { s.send(JSON.stringify(to === undefined ? { t: "msg", d } : { t: "msg", d, to })); return true; } catch { return false; }
  }, []);
  const fast = useCallback((d: M) => {
    const s = ws.current, others = peersRef.current.filter((p) => p.seat !== seatRef.current); if (!s || s.readyState !== 1 || !others.length) return;
    num.current = Math.max(num.current + 1, Date.now()); // still grows after the page was loaded again
    const o = { $f: num.current, d }, text = JSON.stringify(o), rest = others.filter((p) => !mesh.current?.send(p.seat, text));
    // several without a direct line: one message to all (whoever has it already drops the second copy) instead of one each
    try { if (rest.length === others.length || rest.length > 1) s.send(JSON.stringify({ t: "msg", d: o })); else for (const p of rest) s.send(JSON.stringify({ t: "msg", d: o, to: p.seat })); } catch { /* closing */ }
  }, []);
  /** Do all other devices talk to this one directly right now? */
  const isDirect = useCallback(() => peersRef.current.every((p) => p.seat === seatRef.current || !!mesh.current?.up(p.seat)), []);
  return { room, join, leave, send, fast, isDirect };
}
