// Online rooms for the mini games (3.79): two or more browsers meet under a short room code and pass game moves to each other.
// One Durable Object per room ("GameRoom"), WebSockets with hibernation (an idle room costs nothing).
//
//   GET /api/play/ws?room=<CODE>&game=<id>&name=<nick>[&key=<random>&seat=<n>]   (WebSocket)
//     key: a random word of this browser tab – after a lost connection it gives the player the old seat back;
//     seat: the seat the player had before, taken when it is free
//   server -> client  {t:"hello", seat, peers}            your seat (0 = host) and who is in the room
//                     {t:"peers", peers}                  someone joined or left
//                     {t:"msg", from, d}                  a message from another player (d is whatever that player sent)
//                     {t:"error", code, message}          and the socket is closed (room full, other game, too fast …)
//   client -> server  {t:"msg", d, to?}                   to everyone else, or only to seat `to`
//                     {"t":"ping"} -> {"t":"pong"}         heartbeat, answered without waking the room
//
// The room only forwards. It keeps no game state, no history and no account data; the code is the only key, so it is
// short-lived by nature: when the last player leaves, nothing remains. Limits keep it from being misused as a general relay.

import { fail } from "./http.js";

export const PLAY_VERSION = "1.1.0";
export const ROOM_RX = /^[A-HJ-NP-Z2-9]{6}$/;
const GAME_RX = /^[a-z0-9-]{2,24}$/;
export const MAX_PLAYERS = 8;
export const MAX_FRAME = 8 * 1024;
// 1.1: action games send their state 30 times a second in each direction. The old limit (40 messages in 10 seconds) threw
// both players out after a moment. The byte limit still keeps the room from being used to move files.
export const RATE = { n: 1500, ms: 10_000, bytes: 2_000_000 };
const KEY_RX = /^[A-Za-z0-9-]{8,40}$/;

const cleanName = (s) => String(s ?? "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 24) || "Gast";

const NO_STORE = { "Cache-Control": "no-store" };

export function handlePlay(request, env, url) {
  if (!env.PLAY_ROOM) return fail("play-unavailable", "Online-Spielräume sind auf diesem Server nicht eingerichtet (Durable-Object-Bindung PLAY_ROOM fehlt).", 503, NO_STORE);
  if (url.pathname !== "/api/play/ws") return fail("not-found", "Unbekannter Pfad.", 404, NO_STORE);
  if ((request.headers.get("Upgrade") || "").toLowerCase() !== "websocket") return fail("upgrade-required", "Hier wird eine WebSocket-Verbindung erwartet.", 426, NO_STORE);
  const room = (url.searchParams.get("room") || "").toUpperCase();
  const game = (url.searchParams.get("game") || "").toLowerCase();
  if (!ROOM_RX.test(room) || !GAME_RX.test(game)) return fail("invalid-params", "Ungültiger Raumcode oder ungültiges Spiel.", 400, NO_STORE);
  return env.PLAY_ROOM.get(env.PLAY_ROOM.idFromName("play:" + room)).fetch(request);
}

export class GameRoom {
  constructor(ctx, env) {
    this.ctx = ctx; this.env = env;
    try { ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('{"t":"ping"}', '{"t":"pong"}')); } catch { /* older runtime / tests */ }
  }

  async fetch(request) {
    const url = new URL(request.url);
    const pair = new WebSocketPair();
    this.join(pair[1], { game: (url.searchParams.get("game") || "").toLowerCase(), name: url.searchParams.get("name"), key: url.searchParams.get("key"), seat: url.searchParams.get("seat") });
    return new Response(null, { status: 101, webSocket: pair[0] });
  }

  /** Everyone who is in the room right now, by seat. */
  players() {
    const out = [];
    for (const ws of this.ctx.getWebSockets()) { const a = ws.deserializeAttachment(); if (a && a.seat >= 0) out.push({ ws, a }); }
    return out.sort((x, y) => x.a.seat - y.a.seat);
  }
  peers() { return this.players().map(({ a }) => ({ seat: a.seat, name: a.name, j: a.j })); } // j: which connection – changes when somebody comes back
  send(ws, obj) { try { ws.send(JSON.stringify(obj)); return true; } catch { return false; } }
  refuse(ws, code, message) { this.send(ws, { t: "error", code, message }); try { ws.close(4400, code); } catch { /* gone */ } }

  join(ws, { game, name, key, seat: wish }) {
    this.ctx.acceptWebSocket(ws);
    const id = KEY_RX.test(key || "") ? key : null;
    let old = -1; // the same tab is back before the room noticed that the old connection is dead
    if (id) for (const p of this.players()) if (p.a.key === id && p.a.game === game) { old = p.a.seat; p.ws.serializeAttachment({ seat: -1 }); try { p.ws.close(4001, "replaced"); } catch { /* gone */ } }
    const others = this.players();
    if (others.length && others[0].a.game !== game) { ws.serializeAttachment({ seat: -1 }); return this.refuse(ws, "other-game", "In diesem Raum wird ein anderes Spiel gespielt."); }
    if (others.length >= MAX_PLAYERS) { ws.serializeAttachment({ seat: -1 }); return this.refuse(ws, "room-full", "Der Raum ist voll."); }
    const taken = new Set(others.map((p) => p.a.seat));
    let seat = 0; while (taken.has(seat)) seat++;
    const want = old >= 0 ? old : /^[0-7]$/.test(wish ?? "") ? Number(wish) : -1;
    if (want >= 0 && !taken.has(want)) seat = want;
    this.count = (this.count ?? 0) + 1;
    ws.serializeAttachment({ seat, game, name: cleanName(name), key: id, j: Date.now() * 100 + (this.count % 100), win: Date.now(), n: 0, b: 0 });
    const peers = this.peers();
    this.send(ws, { t: "hello", seat, peers, version: PLAY_VERSION });
    for (const p of others) this.send(p.ws, { t: "peers", peers });
  }

  async webSocketMessage(ws, message) {
    const a = ws.deserializeAttachment();
    if (!a || a.seat < 0) return;
    if (typeof message !== "string" || message.length > MAX_FRAME) return this.refuse(ws, "too-big", "Nachricht zu groß.");
    const now = Date.now();
    const win = now - a.win > RATE.ms ? { win: now, n: 1, b: message.length } : { win: a.win, n: a.n + 1, b: (a.b ?? 0) + message.length };
    ws.serializeAttachment({ ...a, ...win });
    if (win.n > RATE.n || win.b > RATE.bytes) return this.refuse(ws, "too-fast", "Zu viele Nachrichten in kurzer Zeit.");
    let f; try { f = JSON.parse(message); } catch { return; }
    if (f?.t !== "msg" || f.d === undefined) return;
    for (const p of this.players()) {
      if (p.ws === ws || (typeof f.to === "number" && p.a.seat !== f.to)) continue;
      this.send(p.ws, { t: "msg", from: a.seat, d: f.d });
    }
  }

  async webSocketClose(ws) { this.gone(ws); try { ws.close(1000, "bye"); } catch { /* already closed */ } } // answer the goodbye, or the browser waits for it
  async webSocketError(ws) { this.gone(ws); }
  gone(ws) {
    const a = ws.deserializeAttachment();
    if (!a || a.seat < 0) return;
    ws.serializeAttachment({ seat: -1 });
    const peers = this.peers();
    for (const p of this.players()) this.send(p.ws, { t: "peers", peers });
  }
}
