// Which games a friend can be invited to (3.198): every two-player (or table) game that already has an online room.
// An invite carries the game id and a fresh room code; accepting opens that game in "online" mode and joins the room.
import { GAMES, type GameId } from "./games-meta";
import { writeJson } from "./rpc";

/** `key`/`value`: the stored setting that switches the game page to online play (same as picking "Online" there). */
export interface InviteSpec { id: GameId; key?: string; value?: string }

export const INVITE_GAMES: InviteSpec[] = [
  { id: "chess" }, // opened by its own join logic (friends-live.requestChessJoin)
  { id: "ttt", key: "pgl.mg.ttt.opp", value: "online" },
  { id: "c4", key: "pgl.mg.c4.opp", value: "online" },
  { id: "dame", key: "pgl.mg.dm.opp", value: "online" },
  { id: "muehle", key: "pgl.mg.ml.opp", value: "online" },
  { id: "reversi", key: "pgl.mg.rv.opp", value: "online" },
  { id: "gomoku", key: "pgl.mg.gm.opp", value: "online" },
  { id: "dots", key: "pgl.mg.kk.opp", value: "online" },
  { id: "ships", key: "pgl.mg.bs.opp", value: "online" },
  { id: "rps", key: "pgl.mg.rps.opp", value: "online" },
  { id: "dice", key: "pgl.mg.wb.opp", value: "online" },
  { id: "wirbel", key: "pgl.mg.wb.mode", value: "online" },
  { id: "romme", key: "pgl.mg.rm.mode", value: "online" },
  { id: "ladders", key: "pgl.mg.ld.mode", value: "online" },
  { id: "poker", key: "pgl.mg.pk.mode", value: "online" },
  { id: "words", key: "pgl.mg.wr.mode", value: "online" },
  { id: "soccer", key: "pgl.mg.so.mode", value: "online" },
  { id: "hockey", key: "pgl.mg.ah.mode", value: "online" },
  { id: "tugofwar", key: "pgl.mg.tw.mode", value: "online" },
  { id: "welt", key: "pgl.mg.wt.mode", value: "online" },
  // 3.213: games everybody plays on their own field – the duel opens by itself from the link
  { id: "walljump", key: "pgl.mg.wj.mode", value: "online" },
  { id: "gravityrun", key: "pgl.mg.gr.mode", value: "online" },
  { id: "golf", key: "pgl.mg.golf.mode", value: "online" },
  { id: "flags", key: "pgl.mg.flags.mode", value: "duel" },
  { id: "hoehenrausch" }, // opens or joins the round by itself
  { id: "nullpegel" }, // its lobby joins from the link
  { id: "gezeitenwerk" }, // opens its own window with the code
  { id: "blocks" },
  { id: "blockpuzzle" },
  { id: "flutter" },
  { id: "invaders" },
  { id: "bricks" },
  { id: "snake" },
  { id: "simon" },
  { id: "lights" },
  { id: "slide" },
  { id: "mines" },
  { id: "tiles" },
  { id: "pairs" },
  { id: "sudoku" },
  { id: "solitaire" },
  { id: "typing" },
  { id: "math" },
  { id: "reaction" },
  { id: "wortle" },
  { id: "nutsbolts" },
  { id: "blackjack" },
  { id: "geo" },
  { id: "chess4", key: "pgl.mg.c4.opp", value: "online" },
];
export const INVITE_IDS: ReadonlySet<string> = new Set(INVITE_GAMES.map((g) => g.id));
export const isInviteGame = (g: unknown): g is GameId => typeof g === "string" && INVITE_IDS.has(g);
export const gameLabel = (g: string) => (g in GAMES ? GAMES[g as GameId].label : g);
export const gamePath = (g: string) => (g in GAMES ? GAMES[g as GameId].path : "/minigames");

/** The address of a game page that joins the room by itself (OnlinePanel reads `room` and `auto`). */
export const joinPath = (g: string, room: string) => `${gamePath(g)}?room=${room}&auto=1`;

/** Switches the game page to online play. Fires an event so a page that is already open follows (see useStored). */
export function selectOnline(g: string): void {
  const spec = INVITE_GAMES.find((x) => x.id === g);
  if (!spec?.key) return;
  writeJson(spec.key, spec.value ?? "online");
  try { window.dispatchEvent(new CustomEvent("pgl-store", { detail: spec.key })); } catch { /* no window */ }
}
