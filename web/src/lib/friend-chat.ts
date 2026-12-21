// Chat between friends (3.198): short text messages that travel through the friends' presence rooms on the Nexus cloud.
// The cloud only forwards them; the history lives on each device (localStorage). A message to a friend who is offline
// waits on the sender's device ("p" = pending) and goes out as soon as the friend shows up online.

export interface ChatMsg { id: string; mine: boolean; x: string; at: number; /** p = waits for the friend, s = sent */ st?: "p" | "s" }
export type ChatBox = Record<string, { n: string; m: ChatMsg[] }>;

export const CHAT_MAX = 100;
export const TEXT_MAX = 500;
const ID_RX = /^[a-z0-9]{6,24}$/;

export const cleanText = (s: unknown): string => String(s ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, TEXT_MAX);
export const validMsgId = (s: unknown): s is string => typeof s === "string" && ID_RX.test(s);
export function newMsgId(now = Date.now(), rnd: () => number = Math.random): string {
  return now.toString(36) + Math.floor(rnd() * 36 ** 5).toString(36).padStart(5, "0");
}

/** Adds a message to a conversation (newest last). A known id is ignored; the list keeps the last CHAT_MAX messages. */
export function pushMsg(box: ChatBox, code: string, name: string, msg: ChatMsg): ChatBox {
  const cur = box[code] ?? { n: name, m: [] };
  if (cur.m.some((x) => x.id === msg.id)) return box;
  const m = [...cur.m, msg].sort((a, b) => a.at - b.at).slice(-CHAT_MAX);
  return { ...box, [code]: { n: name || cur.n, m } };
}
export function markSent(box: ChatBox, code: string, id: string): ChatBox {
  const cur = box[code]; if (!cur) return box;
  return { ...box, [code]: { ...cur, m: cur.m.map((x) => (x.id === id ? { ...x, st: "s" as const } : x)) } };
}
/** Own messages still waiting for the friend, oldest first. */
export const pendingFor = (box: ChatBox, code: string): ChatMsg[] => (box[code]?.m ?? []).filter((x) => x.mine && x.st === "p");
/** Conversations with the newest message first (for the list of people who wrote to you). */
export const lastActivity = (box: ChatBox, code: string): number => box[code]?.m.at(-1)?.at ?? 0;
