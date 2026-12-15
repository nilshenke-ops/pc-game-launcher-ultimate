// Orders that wait for the PC: "Auftrag: Immer wenn ich den PC verbinde, starte Steam" or – offline – "Starte Steam". They are kept on this
// device; as soon as the PC is reachable JARVIS asks it and runs what it may run directly (like in the chat). "Every time" orders stay, the
// others are done once. The last results are kept so the "Aufträge" tab can show what happened. No PC needed to create, see or delete them.
import { readJson, writeJson } from "./rpc";

export interface Order { id: string; text: string; every: boolean; created: number; lastRun?: number }
export interface OrderLog { id: string; text: string; at: number; ok: boolean | null; note: string }
const KEY = "pgl.orders", LOG = "pgl.orders.log";

export const orders = (): Order[] => { const v = readJson<Order[]>(KEY); return Array.isArray(v) ? v : []; };
export const orderLog = (): OrderLog[] => { const v = readJson<OrderLog[]>(LOG); return Array.isArray(v) ? v : []; };
const save = (o: Order[]) => { writeJson(KEY, o); try { window.dispatchEvent(new Event("pgl-orders")); } catch { /* no window */ } };
const pushLog = (l: OrderLog) => { writeJson(LOG, [l, ...orderLog()].slice(0, 20)); try { window.dispatchEvent(new Event("pgl-orders")); } catch { /* no window */ } };

const COND = /(?:immer\s+|jedes\s*mal\s+)?(?:,?\s*)(?:wenn|sobald|sowie|falls)\s+(?:ich\s+)?(?:den\s+|meinen\s+|der\s+|mein\s+|dein\s+)?(?:pc|computer|rechner)\s+(?:ist\s+|wird\s+|geht\s+)?(?:wieder\s+)?(?:verbinde|verbunden|online|an\b|angeschaltet|eingeschaltet|erreichbar|anmache|einschalte|hochfahre|startet|l[äa]uft)\w*(?:\s+(?:ist|wird|wurde|habe|bin|geht|kommt))*/i;

export type OrderIntent = { text: string; every: boolean };
const clean = (s: string) => s.replace(/^[\s,:;–-]+|[\s,.!]+$/g, "").replace(/\bautomatisch\b\s*/i, "").replace(/^dann\s+/i, "").trim();
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const ACTION = /^(?:starte|öffne|schlie[ßs]e|beende|aktiviere|deaktiviere|stell|schalt|mach|spiel|setz|lade|pr[üu]f|zeig|leg)\w*/i;

/** "Auftrag immer wenn ich den PC verbinde starte automatisch Steam" → { text: "Starte Steam", every: true }; "Starte Steam wenn der PC online ist" → once. */
export function orderIntent(raw: string): OrderIntent | null {
  let q = raw.trim().replace(/^(?:ein\s+)?(?:auftrag|aufgabe)[\s:,-]*/i, "").replace(/^(?:jarvis[\s,:]*)/i, "");
  const m = COND.exec(q);
  if (!m) return null;
  const every = /\b(immer|jedes\s*mal|wenn|sobald)\b/i.test(m[0]) && /\b(immer|jedes\s*mal)\b/i.test(raw);
  const before = clean(q.slice(0, m.index)), after = clean(q.slice(m.index + m[0].length));
  const action = ACTION.test(after) ? after : ACTION.test(before) ? before : after || before;
  if (!action || action.length < 3 || action.length > 200) return null;
  return { text: cap(action), every };
}

/** The PC is away and the person gives a plain command: it is kept for later (JARVIS says so and it can be deleted). */
const OFFLINE_ACTION = /^(?:starte|öffne|schlie[ßs]e|beende|aktiviere|deaktiviere|installiere|aktualisiere)\w*\b/i;
export const offlineCommand = (raw: string): boolean => OFFLINE_ACTION.test(raw.trim().replace(/^jarvis[\s,:]*/i, "")) && !/\?\s*$/.test(raw) && raw.trim().split(/\s+/).length <= 14;

export function addOrder(i: OrderIntent, now = Date.now()): Order {
  const all = orders();
  const dup = all.find((o) => o.text.toLowerCase() === i.text.toLowerCase());
  if (dup) { dup.every = dup.every || i.every; save(all); return dup; }
  const o: Order = { id: Math.random().toString(36).slice(2, 10), text: i.text, every: i.every, created: now };
  save([...all, o].slice(-30)); return o;
}
export const removeOrder = (id: string) => save(orders().filter((o) => o.id !== id));

let running = false;
/** The PC just became reachable: do every waiting order. */
export async function runOrders(now = Date.now()): Promise<number> {
  if (running) return 0;
  const list = orders(); if (!list.length) return 0;
  running = true;
  try {
    const { client } = await import("./rpc");
    const { runAuto } = await import("./jarvis-run");
    let n = 0;
    for (const o of list) {
      let ok: boolean | null = null, note = "";
      try {
        const r = await client.call<{ reply: { text: string; actions: { auto?: boolean; method?: string | null; kind: string; label: string; params?: Record<string, unknown> }[] } }>("assistant.ask", { conversationId: null, text: o.text });
        const autos = r.reply.actions.filter((a) => a.auto && a.method && a.kind !== "navigate");
        const results: string[] = [];
        for (const a of autos) { const x = await runAuto(a as never); results.push(x.text); if (x.ok === false) ok = false; else if (ok === null) ok = x.ok; }
        note = results.length ? results.join(" ") : r.reply.text.slice(0, 160);
        if (!autos.length) ok = null;
      } catch (e) { ok = false; note = e instanceof Error ? e.message : String(e); }
      pushLog({ id: o.id, text: o.text, at: now, ok, note: note.slice(0, 200) });
      n++;
      if (ok === false && !o.every) continue;           // a failed one-time order stays for the next connection
      save(orders().flatMap((x) => (x.id !== o.id ? [x] : o.every ? [{ ...x, lastRun: now }] : [])));
    }
    return n;
  } finally { running = false; }
}
