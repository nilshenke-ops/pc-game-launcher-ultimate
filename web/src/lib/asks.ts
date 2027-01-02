// "Wer hat Zeit?": one tap asks all friends for a game; they answer yes, later or no. Goes from device to device like the chat (friends-live.ts).
import { useSyncExternalStore } from "react";
import { ROOM_RX } from "./play-online";
import { newMsgId, validMsgId } from "./friend-chat";
import type { Vote } from "./group-core";
import { readJson, writeJson } from "./rpc";
export interface Ask { id: string; c: string; n: string; /** what */ g: string; /** when */ w: string; at: number; mine: boolean; /** answers (own asks) */ a: Record<string, { n: string; v: Vote }>; /** my answer (asks of others) */ my?: Vote; /** who already has it */ to?: string[] }
export type AskMsg = { a: "ask"; id: string; c: string; n: string; g: string; w: string } | { a: "ans"; id: string; c: string; n: string; v: Vote };
const KEY = "pgl.fr.asks", LIFE = 12 * 3_600_000;
export const VOTES: Vote[] = ["yes", "later", "no"];
export function validAsk(d: unknown): d is AskMsg { const m = d as Record<string, unknown>; if (!m || !validMsgId(m.id) || typeof m.c !== "string" || !ROOM_RX.test(m.c) || typeof m.n !== "string") return false; return m.a === "ask" ? typeof m.g === "string" && m.g.length > 0 && m.g.length <= 60 && typeof m.w === "string" && m.w.length <= 40 : m.a === "ans" && VOTES.includes(m.v as Vote); }
export const addAnswer = (l: Ask[], id: string, c: string, n: string, v: Vote) => l.map((x) => (x.id === id && x.mine ? { ...x, a: { ...x.a, [c]: { n, v } } } : x));
export const liveAsks = (l: Ask[], now = Date.now()) => l.filter((x) => now - x.at < LIFE);
let box: Ask[] | null = null; const ls = new Set<() => void>();
const load = () => (box ??= liveAsks((readJson<Ask[]>(KEY) ?? []).filter((x) => x && typeof x.id === "string" && typeof x.at === "number")));
const save = (l: Ask[]) => { box = liveAsks(l).slice(-20); writeJson(KEY, box); ls.forEach((f) => f()); };
export const asks = load;
export const useAsks = () => useSyncExternalStore((f) => { ls.add(f); return () => { ls.delete(f); }; }, load);
export function newAsk(c: string, n: string, g: string, w: string): Ask { const a: Ask = { id: newMsgId(), c, n, g: g.trim().slice(0, 60), w: w.slice(0, 40), at: Date.now(), mine: true, a: {}, to: [] }; save([...load(), a]); return a; }
/** An ask or an answer that arrived; the name is the one this person uses here. Returns what is new, or null. */
export function takeAsk(m: AskMsg, name: string): Ask | null {
  if (m.a === "ask") { if (load().some((x) => x.id === m.id)) return null; const a: Ask = { id: m.id, c: m.c, n: name, g: m.g, w: m.w, at: Date.now(), mine: false, a: {} }; save([...load(), a]); return a; }
  const was = load().find((x) => x.id === m.id && x.mine); if (!was || was.a[m.c]?.v === m.v) return null; save(addAnswer(load(), m.id, m.c, name, m.v)); return load().find((x) => x.id === m.id)!;
}
export const setAsk = (id: string, p: Partial<Ask>) => save(load().map((x) => (x.id === id ? { ...x, ...p } : x)));
export const dropAsk = (id: string) => save(load().filter((x) => x.id !== id));
