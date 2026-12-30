// "Nexus-KI": the last reserve when no other AI answered. Open models on our own cloud service (cloud-account-worker/src/ai.js), free for everybody, without a key
// or an account. As little cloud as possible: it is only asked after the own keys, the free services and the AI on this device, and can be switched off.
import { cloudApi } from "./cloud-account";
import { buildMessages, cleanAnswer, FreeAiError, type Turn } from "./free-ai";
import { readJson, writeJson } from "./rpc";

const KEY = "pgl.reserveai";
export const reserveOn = (): boolean => readJson<boolean>(KEY) !== false;
export const setReserveOn = (v: boolean) => writeJson(KEY, v ? null : false);
export const RESERVE_NAME = "Nexus-KI";
let pausedUntil = 0;
export const resetReservePause = () => { pausedUntil = 0; };

export async function askReserveAi(question: string, history: Turn[], o: { fetcher?: typeof fetch; signal?: AbortSignal; now?: number } = {}): Promise<{ text: string; model: string }> {
  const base = cloudApi(), now = o.now ?? Date.now();
  if (!reserveOn() || !base) throw new FreeAiError("Die Nexus-KI ist auf diesem Gerät ausgeschaltet.");
  if (pausedUntil > now) throw new FreeAiError("Die Nexus-KI macht gerade Pause.");
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 35_000);
  o.signal?.addEventListener("abort", () => ctl.abort(), { once: true });
  try {
    const messages = buildMessages(question, history).filter((m) => m.role !== "system");   // the service has its own instructions
    const res = await (o.fetcher ?? fetch)(`${base}/api/ai/chat`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages }), signal: ctl.signal, referrerPolicy: "no-referrer", credentials: "omit" });
    const j = await res.json().catch(() => null) as { choices?: { message?: { content?: unknown } }[]; model?: unknown; message?: string; error?: string } | null;
    if (!res.ok) { pausedUntil = now + (j?.error === "ai-busy" ? 30_000 : 10 * 60_000); throw new FreeAiError(j?.message ?? "Die Nexus-KI antwortet gerade nicht.", res.status); }
    const c = j?.choices?.[0]?.message?.content, text = typeof c === "string" ? cleanAnswer(c) : "";
    if (!text) throw new FreeAiError("Die Nexus-KI hat eine leere Antwort geschickt.");
    return { text, model: typeof j?.model === "string" ? j.model.slice(0, 40) : "" };
  } catch (e) { if (o.signal?.aborted) throw new FreeAiError("Abgebrochen."); throw e instanceof FreeAiError ? e : new FreeAiError("Die Nexus-KI ist nicht erreichbar."); }
  finally { clearTimeout(timer); }
}
