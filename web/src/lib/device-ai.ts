// The AI inside the browser ("built-in AI" of Chrome/Edge, Prompt API): runs completely on this device – no cloud, no key, also offline. Free for everybody whose
// browser and hardware can do it; elsewhere it simply is not there. It is used by itself only when the model is on the device already; loading it (several GB)
// starts with a tap in the KI-Verwaltung. https://developer.chrome.com/docs/ai/prompt-api
import { buildMessages, cleanAnswer, FreeAiError, type Turn } from "./free-ai";

export type DeviceAiState = "none" | "downloadable" | "downloading" | "ready";
interface Session { prompt(text: string, o?: { signal?: AbortSignal }): Promise<string>; destroy(): void }
interface Api { availability(o?: object): Promise<"unavailable" | "downloadable" | "downloading" | "available">; create(o?: object): Promise<Session> }
const api = (): Api | null => { const a = (globalThis as { LanguageModel?: Api }).LanguageModel; return a && typeof a.availability === "function" && typeof a.create === "function" ? a : null; };
// The same options for asking and creating: some models do not know every language.
const LANGS = { expectedInputs: [{ type: "text", languages: ["de", "en"] }], expectedOutputs: [{ type: "text", languages: ["de"] }] };

export async function deviceAiState(): Promise<DeviceAiState> {
  try { const s = await api()?.availability(LANGS); return s === "available" ? "ready" : s === "downloadable" || s === "downloading" ? s : "none"; } catch { return "none"; }
}
/** Loads the model onto this device; must be called from a tap. */
export async function loadDeviceAi(onPart: (part: number) => void): Promise<void> {
  const a = api(); if (!a) throw new FreeAiError("Dieser Browser hat keine eingebaute KI.");
  const s = await a.create({ ...LANGS, monitor: (m: EventTarget) => m.addEventListener("downloadprogress", (e) => onPart(Number((e as unknown as { loaded?: number }).loaded) || 0)) });
  s.destroy();
}
export async function askDeviceAi(question: string, history: Turn[], o: { signal?: AbortSignal; timeoutMs?: number } = {}): Promise<{ text: string; model: string }> {
  const a = api(); if (!a || (await deviceAiState()) !== "ready") throw new FreeAiError("Auf diesem Gerät ist keine KI bereit.");
  const all = buildMessages(question, history.slice(-4)), last = all.pop()!, ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), o.timeoutMs ?? 40_000);
  o.signal?.addEventListener("abort", () => ctl.abort(), { once: true });
  let s: Session | null = null;
  try {
    s = await a.create({ ...LANGS, initialPrompts: all, signal: ctl.signal });
    const text = cleanAnswer(await s.prompt(last.content.slice(0, 4500), { signal: ctl.signal }));
    if (!text) throw new FreeAiError("Die KI auf diesem Gerät hat nichts geantwortet.");
    return { text, model: "Browser-KI" };
  } catch (e) { if (o.signal?.aborted) throw new FreeAiError("Abgebrochen."); throw e instanceof FreeAiError ? e : new FreeAiError("Die KI auf diesem Gerät konnte nicht antworten."); }
  finally { clearTimeout(timer); s?.destroy(); }
}
