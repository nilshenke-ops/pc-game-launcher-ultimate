// Online play for the mini games (3.79): a room on the Nexus cloud (cloud-account-worker/src/play.js) that only passes messages
// between the players. The room code is the only key; nothing is stored. Works from any network, no PC needed.
import { useCallback, useEffect, useRef, useState } from "react";
import { cloudApi } from "./cloud-account";
import { readJson, writeJson } from "./rpc";

export const ROOM_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O, 1/I – easy to read out loud
export const ROOM_RX = /^[A-HJ-NP-Z2-9]{6}$/;
export function newRoomCode(rnd: () => number = Math.random): string {
  let s = ""; for (let i = 0; i < 6; i++) s += ROOM_ALPHABET[Math.floor(rnd() * ROOM_ALPHABET.length)]; return s;
}
export const normalizeRoom = (s: string) => s.toUpperCase().replace(/[^A-HJ-NP-Z2-9]/g, "").slice(0, 6);
/** The address of a room, or null when this build has no cloud (or only an http one on an https page). */
export function roomUrl(room: string, game: string, name: string): string | null {
  const base = cloudApi(); if (!base) return null;
  try {
    const u = new URL(base); u.protocol = u.protocol === "https:" ? "wss:" : "ws:";
    if (typeof location !== "undefined" && location.protocol === "https:" && u.protocol === "ws:") return null;
    u.pathname = u.pathname.replace(/\/+$/, "") + "/api/play/ws";
    u.search = new URLSearchParams({ room, game, name }).toString();
    return u.toString();
  } catch { return null; }
}
export const onlineAvailable = () => roomUrl("AAAAAA", "x", "x") !== null;

/** What a room needs from its connection – a WebSocket to the cloud, or a direct link between two friends (friend-direct.ts). */
export interface RoomSocket { readyState: number; onmessage: ((e: { data: unknown }) => void) | null; onclose: (() => void) | null; send: (s: string) => void; close: (code?: number, reason?: string) => void }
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

export interface Peer { seat: number; name: string }
export type RoomStatus = "off" | "connecting" | "open" | "closed";
export interface Room { status: RoomStatus; code: string; seat: number; peers: Peer[]; error: string }
const OFF: Room = { status: "off", code: "", seat: -1, peers: [], error: "" };

/** One online room. `onMessage` gets what the other players send; `onPeers` fires when someone joins or leaves. */
export function useRoom<M>(game: string, onMessage: (d: M, from: number) => void, onPeers?: (peers: Peer[], seat: number) => void) {
  const [room, setRoom] = useState<Room>(OFF);
  const ws = useRef<RoomSocket | null>(null), ping = useRef<number | undefined>(undefined);
  const handlers = useRef({ onMessage, onPeers }); handlers.current = { onMessage, onPeers };
  const stop = useCallback(() => { window.clearInterval(ping.current); const s = ws.current; ws.current = null; try { s?.close(1000, "bye"); } catch { /* gone */ } }, []);
  useEffect(() => stop, [stop]);

  const join = useCallback((code: string, name: string) => {
    stop();
    const direct = directRooms.get(code), url = direct ? "" : roomUrl(code, game, name || "Gast");
    if (url === null) { setRoom({ ...OFF, status: "closed", error: "Online-Spielen ist in dieser Version nicht verfügbar." }); return; }
    setRoom({ ...OFF, status: "connecting", code });
    let s: RoomSocket;
    try { s = direct ? direct(name || "Gast") : (new WebSocket(url) as unknown as RoomSocket); } catch { setRoom({ ...OFF, status: "closed", code, error: "Verbindung fehlgeschlagen." }); return; }
    ws.current = s;
    s.onmessage = (e) => {
      let f: { t: string; seat?: number; peers?: Peer[]; from?: number; d?: M; message?: string };
      try { f = JSON.parse(String(e.data)); } catch { return; }
      if (f.t === "hello") { setRoom({ status: "open", code, seat: f.seat!, peers: f.peers!, error: "" }); handlers.current.onPeers?.(f.peers!, f.seat!); }
      else if (f.t === "peers") setRoom((r) => { handlers.current.onPeers?.(f.peers!, r.seat); return { ...r, peers: f.peers! }; });
      else if (f.t === "msg") handlers.current.onMessage(f.d as M, f.from!);
      else if (f.t === "error") setRoom((r) => ({ ...r, status: "closed", error: f.message || "Fehler im Raum." }));
    };
    s.onclose = () => { if (ws.current === s) { ws.current = null; window.clearInterval(ping.current); setRoom((r) => (r.status === "closed" ? r : { ...r, status: "closed", error: r.status === "connecting" ? "Der Spielserver ist nicht erreichbar." : "Verbindung getrennt." })); } };
    ping.current = window.setInterval(() => { try { s.send('{"t":"ping"}'); } catch { /* closing */ } }, 25000);
  }, [game, stop]);

  const leave = useCallback(() => { stop(); setRoom(OFF); }, [stop]);
  const send = useCallback((d: M, to?: number) => {
    const s = ws.current; if (!s || s.readyState !== WebSocket.OPEN) return false;
    try { s.send(JSON.stringify(to === undefined ? { t: "msg", d } : { t: "msg", d, to })); return true; } catch { return false; }
  }, []);
  return { room, join, leave, send };
}
